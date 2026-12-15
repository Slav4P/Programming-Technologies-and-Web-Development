import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
export default function PhotoModal({ categories, onClose, onSubmit }) {
  const [form,setForm]=useState({title:'',description:'',photo_date:'',category_id:''});
  const [file,setFile]=useState(null); const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  async function submit(e){e.preventDefault(); if(!file){setError('Выберите изображение');return;} if(!form.title.trim()){setError('Введите название фотографии');return;} setBusy(true);setError('');try{const data=new FormData();Object.entries(form).forEach(([k,v])=>{if(v)data.append(k,v)});data.append('image',file);await onSubmit(data);onClose();}catch(err){setError(err.message)}finally{setBusy(false)}}
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><form className="modal" onSubmit={submit}><div className="modal-head"><div><h2>Добавить фотографию</h2><p>Сохрани новый момент из путешествия</p></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div>
    <label className="upload-area"><ImagePlus size={30}/><b>{file?file.name:'Выберите фотографию'}</b><span>JPG, PNG или WEBP · до 10 МБ</span><input type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0]||null)} hidden/></label>
    <label className="field">Название *<input name="title" value={form.title} onChange={change} placeholder="Например, Вечерний Рим" required/></label>
    <label className="field">Описание<textarea name="description" value={form.description} onChange={change} placeholder="Расскажите об этом моменте..." rows="3"/></label>
    <div className="form-row"><label className="field">Дата<input type="date" name="photo_date" value={form.photo_date} onChange={change}/></label><label className="field">Категория<select name="category_id" value={form.category_id} onChange={change}><option value="">Без категории</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>
    {error&&<div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Отмена</button><button className="primary-btn" disabled={busy}>{busy?'Загрузка...':'Сохранить фотографию'}</button></div>
  </form></div>;
}
