import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MountainSnow, Images, MapPin, Heart, Search, Plus, Pencil, Trash2, ArrowLeft, ArrowRight, ChevronRight, EllipsisVertical, Globe, SlidersHorizontal, X } from 'lucide-react'
import { load, save, remove } from './api'
import { tabs, linkFields, label, day, Modal, Editor } from './Editor'
import './app.css'

const emptyFilters = {q:'',trips:'',places:'',categories:'',region:''}
const currentTab = ()=>Object.hasOwn(tabs,location.hash.slice(1)) ? location.hash.slice(1) : 'photos'
const areas = {
  'Европа':'италия|франция|греция|испания|великобритания|германия|португалия|швейцария|исландия|чехия|австрия|норвегия|нидерланды|польша|венгрия|финляндия|дания|швеция|бельгия|хорватия|сербия|ирландия|беларусь|россия',
  'Азия':'япония|таиланд|тайланд|китай|индия|турция|вьетнам|индонезия|оаэ|малайзия|южная корея|сингапур|казахстан|узбекистан|непал|шри-ланка|мальдивы|грузия',
  'Америка':'сша|соединенные штаты|соединённые штаты|канада|мексика|бразилия|чили|перу|аргентина|куба|колумбия|коста-рика',
  'Африка':'кения|юар|египет|марокко|танзания|тунис|алжир|намибия',
  'Океания':'австралия|новая зеландия|фиджи'
}
function region(country) {
  return Object.keys(areas).find(key=>areas[key].split('|').includes(country.toLowerCase())) || 'Другие страны'
}
function PhotoMenu({row,actions}) {
  const [open,setOpen]=useState(false)
  return <div className="menu" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}
    onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
    <button aria-label={'Действия · '+row.title} aria-expanded={open} onClick={()=>setOpen(!open)}><EllipsisVertical size={18}/></button>
    {open && <div className="popover" onClick={()=>setOpen(false)}>{actions(row)}</div>}
  </div>
}
function Gallery() {
  const [db,setDb] = useState(null)
  const [tab,setTab] = useState(currentTab)
  const [filters,setFilters] = useState(emptyFilters)
  const [edit,setEdit] = useState(null)
  const [view,setView] = useState(null)
  const [advanced,setAdvanced]=useState(false)
  const [error,setError] = useState('')
  const sequence = useRef(0)
  async function refresh() {
    const version = ++sequence.current
    try {
      const result = await load()
      if (version===sequence.current) { setDb(result);setError('') }
    } catch (err) {setError(err.message)}
  }
  useEffect(()=>{
    refresh()
    const navigate=()=>{setTab(currentTab());setEdit(null);setView(null);setError('');window.scrollTo(0,0)}
    addEventListener('hashchange',navigate)
    return ()=>removeEventListener('hashchange',navigate)
  },[])
  if (!db) return <main>{error || 'Загрузка галереи…'}{error && <button onClick={refresh}>Повторить</button>}</main>
  const collection = Object.hasOwn(linkFields,tab)
  const table = collection ? tab : 'photos'
  const filter=(key,value)=>setFilters(prev=>({...prev,[key]:value}))
  const matches = db.photos.filter(photo=>{
    if (tab==='home') return true
    if (tab==='favorites' && !photo.favorite) return false
    if (Object.entries(linkFields).some(([key,field])=>filters[key] && +filters[key]!==photo[field])) return false
    const place = db.places.find(x=>x.id===photo.place_id)
    if (filters.region && region(place.country)!==filters.region) return false
    return [photo.title,photo.description,place.country,place.city].join(' ').toLowerCase().includes(filters.q.trim().toLowerCase())
  })
  const selected = matches.find(x=>x.id===view)
  const placeFor = photo=>db.places.find(x=>x.id===photo.place_id)
  const openCollection = id=>{setFilters({...emptyFilters,[tab]:String(id)}); location.hash='photos'}
  const changePhoto = shift=>setView(matches[(matches.indexOf(selected)+shift+matches.length)%matches.length].id)
  async function toggle(photo) {
    try {
      await save('photos',photo.id,{favorite:!photo.favorite})
      if(tab==='favorites') setView(null)
      await refresh()
    } catch (err) {setError(err.message)}
  }
  async function erase(row) {
    if (!confirm('Удалить «'+label(row)+'»?')) return
    try {
      await remove(table,row.id)
      setView(null);setFilters(emptyFilters);await refresh()
    } catch (err) { setError(err.message) }
  }
  const favoriteButton = photo=><button className="heart" aria-label={photo.favorite?'Убрать из избранного':'В избранное'}
    aria-pressed={!!photo.favorite} onClick={()=>toggle(photo)}><Heart size={18} fill={photo.favorite?'currentColor':'none'}/></button>
  const actions=row=><div className="actions">
    <button aria-label={'Изменить '+label(row)} onClick={()=>{setView(null);setEdit(row)}}><Pencil size={16}/>Изменить</button>
    <button aria-label={'Удалить '+label(row)} onClick={()=>erase(row)}><Trash2 size={16}/>Удалить</button></div>
  const regions = [...new Set(db.photos.map(p=>region(placeFor(p).country)))]
  const isList = !collection && tab!=='home'
  const cards = photos=><div className="grid">{photos.map(photo=><article key={photo.id}>
    <button className="cover" onClick={()=>setView(photo.id)}><img src={photo.image} alt={photo.title}/>
      <strong>{photo.title}</strong></button>{favoriteButton(photo)}
    <PhotoMenu row={photo} actions={actions}/>
    <div className="caption">{label(placeFor(photo))}</div><time>{photo.taken_on.split('-').reverse().join('.')}</time>
  </article>)}</div>
  const addButton=<button className="primary" onClick={()=>setEdit({})}><Plus size={18}/>Добавить {table==='photos'?'фото':tabs[table][2]}</button>
  return <div className="shell"><aside><a className="brand" href="#home" onClick={()=>setFilters(emptyFilters)}>
    <MountainSnow size={42} strokeWidth={1.8}/><span>TravelGallery<small>Мои путешествия</small></span></a>
    <nav>{Object.entries(tabs).map(([key,[title,Icon]])=><a key={key} href={'#'+key} aria-current={key===tab?'page':undefined} onClick={()=>setFilters(emptyFilters)}>
      <Icon size={20}/>{title}</a>)}</nav></aside>
    <main>
    {error && <p role="alert">{error}</p>}
    {isList ? <><div className="filters"><label className="search"><Search size={20}/><input aria-label="Поиск" placeholder="Поиск по названию, месту или описанию…" value={filters.q} onChange={e=>filter('q',e.target.value)}/></label>
      <select aria-label="Путешествия" value={filters.trips} onChange={e=>filter('trips',e.target.value)}>
        <option value="">Все путешествия</option>{db.trips.map(row=><option value={row.id} key={row.id}>{label(row)}</option>)}</select>{addButton}</div>
      <div className="chips"><button aria-pressed={!filters.categories&&!filters.region} onClick={()=>setFilters(emptyFilters)}>
        <Globe size={16}/>Все фото ({tab==='favorites'?db.stats.favorites:db.stats.photos})</button>
        {regions.map(r=><button key={r} aria-pressed={filters.region===r} onClick={()=>filter('region',filters.region===r?'':r)}>
          {r} ({db.photos.filter(p=>region(placeFor(p).country)===r && (tab!=='favorites'||p.favorite)).length})</button>)}
        {db.categories.map(c=><button key={c.id} aria-pressed={filters.categories===String(c.id)} onClick={()=>filter('categories',filters.categories===String(c.id)?'':String(c.id))}>
          {c.name} ({db.photos.filter(p=>p.category_id===c.id && (tab!=='favorites'||p.favorite)).length})</button>)}
        <button aria-label="Фильтр по месту" aria-expanded={advanced} onClick={()=>setAdvanced(!advanced)}><SlidersHorizontal size={17}/></button>
      </div>
      {(advanced || filters.places || Object.values(filters).some(Boolean)) && <div className="extra">
        <select aria-label="Места" value={filters.places} onChange={e=>filter('places',e.target.value)}><option value="">Все места</option>
          {db.places.map(row=><option key={row.id} value={row.id}>{label(row)}</option>)}</select>
        <span>Найдено: {matches.length}</span><button onClick={()=>{setFilters(emptyFilters);setAdvanced(false)}}>Сбросить <X size={15}/></button></div>}
      {cards(matches)}</> : <div className="heading"><h1>{tabs[tab][0]}</h1>{addButton}</div>}
    {tab==='home' && <><div className="summary">{['photos','trips','places','favorites'].map(key=>{
      const Icon=tabs[key][1]
      return <a key={key} href={'#'+key} onClick={()=>setFilters(emptyFilters)}><Icon/><span>{key==='places'?'Посещено мест':tabs[key][0]}</span><b>{db.stats[key]}</b></a>
    })}</div><h2>Последние фотографии</h2>{cards(db.photos.slice(0,8))}</>}
    {collection && <div className="grid collections">{db[tab].map(row=>{
      const photos=db.photos.filter(p=>p[linkFields[tab]]===row.id)
      return <article key={row.id}><button className="cover" onClick={()=>openCollection(row.id)}>
        {photos.length ? <img src={photos[0].image} alt={label(row)}/> : <span className="empty-cover"><Images size={38}/></span>}
        <strong>{label(row)}<ChevronRight size={18}/></strong></button>
        <div className="caption">Фотографий · {photos.length}</div>
        {row.start_date && <small>{day(row.start_date)} — {day(row.end_date)}</small>}{row.description && <p>{row.description}</p>}{actions(row)}</article>
    })}</div>}
    {(collection?!db[tab].length:!matches.length) && <p className="empty">{collection?'Коллекция пока пуста':tab==='favorites'?'В избранном нет подходящих снимков':'Фотографии не найдены'}</p>}
    {selected && <Modal wide close={()=>setView(null)}><div className="stage"><img src={selected.image} alt={selected.title}/>
      {matches.length>1 && <><button aria-label="Предыдущая" onClick={()=>changePhoto(-1)}><ArrowLeft/></button><button aria-label="Следующая" onClick={()=>changePhoto(1)}><ArrowRight/></button></>}</div>
      <div className="details"><div className="caption"><h2>{selected.title}</h2>{favoriteButton(selected)}{actions(selected)}</div>
        <p>{selected.description}</p><p><MapPin size={15}/> {label(placeFor(selected))} · {day(selected.taken_on)}</p>
        <p>{db.trips.find(t=>t.id===selected.trip_id).name} · {db.categories.find(c=>c.id===selected.category_id).name}</p></div></Modal>}
    {edit && <Editor table={table} row={edit} db={db} close={()=>setEdit(null)} done={()=>{setEdit(null);setFilters(emptyFilters);if(tab==='favorites'&&!edit.id)location.hash='photos';refresh()}}/>}
    </main></div>
}
createRoot(document.querySelector('#root')).render(<Gallery/>)
