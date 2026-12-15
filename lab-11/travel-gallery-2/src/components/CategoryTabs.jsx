export default function CategoryTabs({ categories, selected, onSelect, total }) {
  return <div className="tabs"><button className={`tab ${selected==='all'?'selected':''}`} onClick={()=>onSelect('all')}>Все <span>{total}</span></button>{categories.map(c=><button key={c.id} className={`tab ${String(selected)===String(c.id)?'selected':''}`} onClick={()=>onSelect(String(c.id))}>{c.name} <span>{c.photos_count ?? 0}</span></button>)}</div>;
}
