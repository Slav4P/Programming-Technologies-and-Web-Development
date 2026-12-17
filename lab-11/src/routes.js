import { Router } from 'express'
import { z } from 'zod'
import { pool } from './database.js'

const id = z.number().int().positive().max(2147483647)
const key = z.string().regex(/^[1-9]\d{0,9}$/).transform(Number).pipe(id)
const name = z.string().trim().min(1).max(120)
const date = z.string().date().refine(value => !value.startsWith('0000'))
const description = z.string().trim().max(3000).optional()
const image = z.string().regex(/^(images\/\d+\.jpg|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*)$/)
const schemas = {
  trips:z.object({name,start_date:date,end_date:date,description}),
  places:z.object({country:name.max(100),city:name}),
  categories:z.object({name}),
  photos:z.object({title:name.max(140),description,image,taken_on:date,trip_id:id,place_id:id,category_id:id,favorite:z.boolean().optional()})
}
const wrap = fn => (req,res,next) => Promise.resolve(fn(req,res)).catch(next)
export const router = Router()
router.get('/health', wrap(async (_,res) => {
  await pool.query('SELECT 1')
  res.json({status:'ok'})
}))
router.get('/stats', wrap(async (_,res) => {
  const result = await pool.query(`SELECT count(*)::int photos, count(DISTINCT place_id)::int places,
    count(*) FILTER(WHERE favorite)::int favorites, (SELECT count(*)::int FROM trips) trips FROM photos`)
  res.json(result.rows[0])
}))
async function photos(req,res) {
  const filters = z.object({trip_id:key.optional(),place_id:key.optional(),category_id:key.optional(),
    favorite:z.enum(['true','false']).optional(),q:z.string().trim().max(180).default('')}).parse(req.query)
  const trip = req.params.id ? key.parse(req.params.id) : filters.trip_id
  const fav = req.path==='/favorites' ? true : filters.favorite
  const result = await pool.query(`SELECT * FROM gallery WHERE
    ($1::int IS NULL OR trip_id=$1) AND ($2::int IS NULL OR place_id=$2)
    AND ($3::int IS NULL OR category_id=$3) AND ($4::boolean IS NULL OR favorite=$4)
    AND strpos(lower(concat_ws(' ',title,description,country,city)),lower($5))>0 ORDER BY id DESC`,
    [trip,filters.place_id,filters.category_id,fav,filters.q])
  res.json(result.rows)
}
router.get(['/photos','/favorites','/trips/:id/photos'],wrap(photos))
for (const [table,schema] of Object.entries(schemas)) {
  const path = '/' + table
  if (table !== 'photos') router.get(path,wrap(async (_,res) => {
    res.json((await pool.query('SELECT * FROM '+table+' ORDER BY id')).rows)
  }))
  router.post(path,wrap(async (req,res) => {
    const data = schema.strict().parse(req.body)
    const columns = Object.keys(data)
    const slots = columns.map((_,i)=>'$'+(i+1))
    const result = await pool.query(`INSERT INTO ${table} (${columns}) VALUES (${slots}) RETURNING *`,Object.values(data))
    res.status(201).json(result.rows[0])
  }))
  router.all(path+'/:id',wrap(async (req,res) => {
    const record = key.parse(req.params.id)
    let query = 'SELECT * FROM '+(table==='photos'?'gallery':table)+' WHERE id=$1'
    const values = [record]
    if (req.method==='PUT') {
      const data = schema.partial().strict().parse(req.body)
      if (!Object.keys(data).length) return res.status(400).json({error:'Нет полей для изменения'})
      const sets = Object.keys(data).map((field,i)=>field+'=$'+(i+2))
      values.push(...Object.values(data))
      query = `UPDATE ${table} SET ${sets} WHERE id=$1 RETURNING *`
    } else if (req.method==='DELETE') query = 'DELETE FROM '+table+' WHERE id=$1'
    else if (req.method!=='GET') return res.status(405).json({error:'Метод недоступен'})
    const result = await pool.query(query,values)
    if (!result.rowCount) return res.status(404).json({error:'Запись не найдена'})
    if (req.method==='DELETE') return res.status(204).end()
    res.json(result.rows[0])
  }))
}
