import React, { useEffect, useRef, useState } from 'react'
import { House, FolderHeart, MapPin, Heart, BaggageClaim, FolderOpen, X } from 'lucide-react'
import { save } from './api'


export const tabs = {
  home:['Главная',House],
  photos:['Фотографии',FolderOpen,'фотографию'], trips:['Путешествия',BaggageClaim,'поездку'],
  places:['Места',MapPin,'место'], categories:['Категории',FolderHeart,'категорию'], favorites:['Избранное',Heart]
}
export const linkFields = {trips:'trip_id',places:'place_id',categories:'category_id'}
export const label = row=>row.name || row.title || [row.city,row.country].join(', ')
export const day = value=>new Date(value+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'})
function today() {
  const date = new Date()
  date.setMinutes(date.getMinutes()-date.getTimezoneOffset())
  return date.toISOString().slice(0,10)
}
export function Modal({children,close,wide=false}) {
  const ref = useRef()
  useEffect(()=>{
    ref.current.showModal()
    const dialog = ref.current
    return ()=>dialog.close()
  },[])
  return <dialog ref={ref} className={wide?'viewer':''} onCancel={close} onClick={e=>{if(e.target===ref.current) close()}}>
    <div className="inside"><button className="close" type="button" aria-label="Закрыть" onClick={close}><X size={20}/></button>{children}</div>
  </dialog>
}

async function encode(file) {
  if (!file.type.startsWith('image/') || file.size>20*1024*1024) throw Error('Выберите изображение до 20 МБ')
  const photo = await createImageBitmap(file)
  const scale = Math.min(1,1600/Math.max(photo.width,photo.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1,Math.round(photo.width*scale))
  canvas.height = Math.max(1,Math.round(photo.height*scale))
  canvas.getContext('2d').drawImage(photo,0,0,canvas.width,canvas.height)
  photo.close()
  return canvas.toDataURL('image/jpeg',0.86)
}

export function Editor({table,row,db,close,done}) {
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const [preview,setPreview] = useState(row.image)
  const isPhoto = table==='photos'
  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    try {
      for (const key of Object.keys(fields)) if (typeof fields[key]==='string') {
        fields[key]=fields[key].trim()
        if (!fields[key] && key!=='description') throw Error('Заполните обязательные поля')
      }
      if (table==='trips' && fields.end_date < fields.start_date) throw Error('Дата окончания раньше начала поездки')
      if (isPhoto) {
        fields.favorite = !!fields.favorite
        fields.image = preview
        if (!preview) throw Error('Выберите фотографию')
        for (const field of Object.values(linkFields)) fields[field] = Number(fields[field])
      }
      await save(table,row.id,fields)
      done()
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }
  async function pick(event) {
    const file = event.target.files[0]
    if (!file) return
    setBusy(true);setError('')
    try { setPreview(await encode(file)) }
    catch { setPreview(null);setError('Выберите корректное изображение до 20 МБ') }
    finally { setBusy(false) }
  }
  const input=(key,title,type='text',limit=120)=><label>{title}<input name={key} type={type} required maxLength={limit}
    defaultValue={row[key] || (type==='date'?today():'')}/></label>
  return <Modal close={close}><form onSubmit={submit}><h2>{row.id?'Изменить':'Добавить'} {tabs[table][2]}</h2>
    {isPhoto && <><label className="upload">{preview && <img src={preview} alt="Предпросмотр"/>}Файл фотографии
      <input type="file" accept="image/*" onChange={pick} required={!row.id}/></label>
      {input('title','Название','text',140)}{input('taken_on','Дата съёмки','date')}
      {Object.entries(linkFields).map(([name,key])=><label key={name}>{tabs[name][0]}<select required name={key} defaultValue={row[key] || ''}>
        <option disabled value="">Выберите из списка</option>{db[name].map(x=><option key={x.id} value={x.id}>{label(x)}</option>)}</select>
        {!db[name].length && <a href={'#'+name}>Сначала создайте запись в разделе «{tabs[name][0]}»</a>}</label>)}</>}
    {table==='places' && <>{input('country','Страна','text',100)}{input('city','Город или достопримечательность')}</>}
    {['trips','categories'].includes(table) && input('name','Название')}
    {table==='trips' && <div className="dates">{input('start_date','Начало','date')}{input('end_date','Окончание','date')}</div>}
    {(table==='trips'||isPhoto) && <label>Описание<textarea name="description" rows="2" maxLength="3000" defaultValue={row.description}/></label>}
    {isPhoto && <label className="check"><input type="checkbox" name="favorite" defaultChecked={row.favorite}/>В избранное</label>}
    {error && <p role="alert">{error}</p>}<button disabled={busy} className="primary">{busy?'Подождите…':'Сохранить'}</button>
  </form></Modal>
}

