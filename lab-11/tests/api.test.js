import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import 'dotenv/config'

const base = 'http://127.0.0.1:' + (process.env.PORT || 5311) + '/api/'
async function request(path, status=200, method='GET', body) {
  const response = await fetch(base+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  assert.equal(response.status,status,path)
  if (status!==204) return response.json()
}
test('Путешествие, место, категория, фото, связь, фильтры и избранное',async t=>{
  const name=randomUUID()
  const created=[]
  async function add(table,data) {
    const row=await request(table,201,'POST',data)
    created.unshift(table+'/'+row.id)
    return row.id
  }
  t.after(async()=>{for(const path of created) await request(path,204,'DELETE')})
  const trip_id=await add('trips',{name,start_date:'2026-03-01',end_date:'2026-03-10'})
  const place_id=await add('places',{country:'Италия',city:name})
  const category_id=await add('categories',{name})
  const id=await add('photos',{title:'Проверка',trip_id,place_id,category_id,taken_on:'2026-03-04',image:'images/0.jpg'})
  await request('places/'+place_id,409,'DELETE')
  await request('photos/'+id,200,'PUT',{favorite:true,title:'Обновлено'})
  assert.equal((await request('photos/'+id)).title,'Обновлено')
  assert.ok((await request('favorites')).some(p=>p.id===id))
  assert.equal((await request('trips/'+trip_id+'/photos'))[0].id,id)
  assert.equal((await request('photos?q='+name+'&category_id='+category_id+'&place_id='+place_id))[0].id,id)
  await request('photos/invalid',400)
  await request('photos/'+id,400,'PUT',{taken_on:'2026-02-29'})
  await request('photos/'+id,409,'PUT',{place_id:2147483647})
  await request('photos',400,'POST',{})
  await request('photos/2147483647',404)
  assert.ok((await request('stats')).photos>0)
})
