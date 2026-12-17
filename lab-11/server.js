import express from 'express'
import { initialize } from './src/database.js'
import { router } from './src/routes.js'
import { ZodError } from 'zod'

await initialize()
const app=express()
app.use(express.json({limit:'5mb'}))
app.use('/api',router)
app.use(express.static('public'))
app.use((req,res)=>res.status(404).json({error:'Страница не найдена'}))
app.use((err,req,res,next)=>{
  if (err instanceof ZodError || err.status===400 || ['23514','22007','22008','22021'].includes(err.code))
    return res.status(400).json({error:'Проверьте поля и порядок дат'})
  if (err.status===413) return res.status(413).json({error:'Слишком большой файл'})
  if (['23001','23503','23505'].includes(err.code))
    return res.status(409).json({error:'Проверьте уникальность и связи с фотографиями'})
  if (['ECONNREFUSED','57P01','57P03','ECONNRESET'].includes(err.code))
    return res.status(503).json({error:'База данных недоступна'})
  console.error(err.code)
  res.status(500).json({error:'Ошибка сервера'})
})
app.listen(Number(process.env.PORT || 5311),'127.0.0.1',()=>console.log('Галерея запущена'))
