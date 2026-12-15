import { useCallback, useEffect, useMemo, useState } from 'react';
import { Camera, RefreshCw } from 'lucide-react';
import Sidebar from './components/Sidebar';
import SearchBar from './components/SearchBar';
import CategoryTabs from './components/CategoryTabs';
import AddPhotoButton from './components/AddPhotoButton';
import Gallery from './components/Gallery';
import PhotoModal from './components/PhotoModal';
import { api } from './services/api';
import './styles.css';
export default function App(){
 const [photos,setPhotos]=useState([]),[categories,setCategories]=useState([]),[stats,setStats]=useState(null);
 const [search,setSearch]=useState(''),[active,setActive]=useState('all'),[category,setCategory]=useState('all');
 const [loading,setLoading]=useState(true),[error,setError]=useState(''),[modal,setModal]=useState(false);
 const load=useCallback(async()=>{setLoading(true);setError('');try{const params={};if(search.trim())params.search=search.trim();if(active==='favorites')params.favorite='true';if(category!=='all')params.category_id=category;const [p,c,s]=await Promise.all([api.photos(params),api.categories(),api.stats()]);setPhotos(p);setCategories(c);setStats(s);}catch(e){setError(e.message)}finally{setLoading(false)}},[search,active,category]);
 useEffect(()=>{const timer=setTimeout(load,250);return()=>clearTimeout(timer)},[load]);
 const total=stats?.photos_count ?? photos.length;
 async function addPhoto(form){await api.uploadPhoto(form);await load();}
 async function toggleFavorite(photo){try{await api.favorite(photo.id,!photo.is_favorite);await load()}catch(e){setError(e.message)}}
 async function removePhoto(photo){if(!window.confirm(`Удалить фотографию «${photo.title}»?`))return;try{await api.deletePhoto(photo.id);await load()}catch(e){setError(e.message)}}
 const heading=active==='favorites'?'Избранное':'Мои фотографии';
 return <div className="app-shell"><Sidebar active={active} onChange={v=>{setActive(v);setCategory('all')}} stats={stats}/><main className="main-content"><header className="topbar"><div className="mobile-brand"><Camera size={20}/> TravelGallery</div><div className="topbar-right"><span className="status-dot"/> Личная галерея</div></header><section className="content"><div className="page-heading"><div><div className="eyebrow">ТВОИ ВОСПОМИНАНИЯ</div><h1>{heading}</h1><p>Собирай самые яркие моменты своих путешествий в одном месте.</p></div><AddPhotoButton onClick={()=>setModal(true)}/></div>
 <div className="toolbar"><SearchBar value={search} onChange={setSearch}/><button className="refresh-btn" onClick={load} title="Обновить"><RefreshCw size={17}/></button></div>
 <CategoryTabs categories={categories} selected={category} onSelect={setCategory} total={total}/>
 {error&&<div className="error-banner">{error} <button onClick={load}>Повторить</button></div>}
 <div className="results-line"><span>{loading?'Загрузка...':`${photos.length} ${photos.length===1?'фотография':photos.length>=2&&photos.length<=4?'фотографии':'фотографий'}`}</span><span>Недавние</span></div>
 <Gallery photos={photos} loading={loading} onFavorite={toggleFavorite} onDelete={removePhoto}/>
 </section></main>{modal&&<PhotoModal categories={categories} onClose={()=>setModal(false)} onSubmit={addPhoto}/>}</div>
}
