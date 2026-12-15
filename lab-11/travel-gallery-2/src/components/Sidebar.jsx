import { Camera, Heart, Images, MapPin, Plane, Settings } from 'lucide-react';
export default function Sidebar({ active, onChange, stats }) {
  const items = [
    {id:'all', label:'Все фотографии', icon:Images, count:stats?.photos_count},
    {id:'favorites', label:'Избранное', icon:Heart, count:stats?.favorites_count},
  ];
  return <aside className="sidebar">
    <div className="brand"><div className="brand-icon"><Camera size={21}/></div><div><b>TravelGallery</b><span>ТВОЯ ИСТОРИЯ ПУТЕШЕСТВИЙ</span></div></div>
    <div className="side-caption">БИБЛИОТЕКА</div>
    <nav>{items.map(item => <button key={item.id} className={`nav-item ${active===item.id?'active':''}`} onClick={()=>onChange(item.id)}><item.icon size={18}/><span>{item.label}</span>{item.count != null && <small>{item.count}</small>}</button>)}</nav>
    <div className="sidebar-bottom"><div className="side-caption">МОЯ ГАЛЕРЕЯ</div><div className="mini-stat"><Plane size={17}/><span>Путешествий</span><b>{stats?.trips_count ?? 0}</b></div><div className="mini-stat"><MapPin size={17}/><span>Посещённых мест</span><b>{stats?.places_count ?? 0}</b></div><div className="sidebar-note"><div className="note-icon"><Camera size={17}/></div><b>Сохраняй моменты</b><p>Каждая фотография — часть твоей истории.</p></div></div>
  </aside>;
}
