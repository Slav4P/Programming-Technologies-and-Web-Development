import { Search, X } from 'lucide-react';
export default function SearchBar({ value, onChange }) { return <div className="search-box"><Search size={19}/><input value={value} onChange={e=>onChange(e.target.value)} placeholder="Поиск по фотографиям, местам и странам..."/>{value && <button onClick={()=>onChange('')} aria-label="Очистить"><X size={17}/></button>}</div>; }
