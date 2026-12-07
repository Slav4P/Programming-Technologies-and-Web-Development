import { useState } from 'react';

const regions = ['Европа', 'Азия', 'Америка', 'Африка', 'Океания'];

export default function AddPhotoButton({ onAdd = () => {} }) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ name: '', country: '', region: 'Европа', date: '', img: '', lat: '', lng: '' });
  const [preview, setPreview] = useState('');

  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  const chooseImage = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setForm(current => ({ ...current, img: String(reader.result) })); setPreview(String(reader.result)); };
    reader.readAsDataURL(file);
  };
  const close = () => { setIsOpen(false); setPreview(''); };
  const submit = event => {
    event.preventDefault();
    onAdd({
      ...form,
      lat: form.lat.trim() ? Number(form.lat) : null,
      lng: form.lng.trim() ? Number(form.lng) : null,
    });
    setForm({ name: '', country: '', region: 'Европа', date: '', img: '', lat: '', lng: '' });
    close();
  };

  return (
    <>
      <button className="add-photo-button" type="button" onClick={() => setIsOpen(true)}><img src="img/icons/camera.svg" alt="" /> Добавить фото</button>
      {isOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) close(); }}>
          <section className="photo-modal" role="dialog" aria-modal="true" aria-labelledby="add-photo-title">
            <button className="modal-close" type="button" onClick={close} aria-label="Закрыть">×</button>
            <p className="eyebrow">НОВОЕ ВОСПОМИНАНИЕ</p>
            <h2 id="add-photo-title">Добавить фотографию</h2>
            <form onSubmit={submit}>
              <label>Название места<input name="name" value={form.name} onChange={update} required placeholder="Например, Колизей" /></label>
              <label>Страна<input name="country" value={form.country} onChange={update} required placeholder="Италия" /></label>
              <div className="form-row">
                <label>Регион<select name="region" value={form.region} onChange={update}>{regions.map(region => <option key={region}>{region}</option>)}</select></label>
                <label>Дата поездки<input name="date" type="date" value={form.date} onChange={update} /></label>
              </div>
              <label className="upload-field">Фотография<input type="file" accept="image/*" onChange={chooseImage} />{preview && <img className="upload-preview" src={preview} alt="Предпросмотр" />}</label>
              <div className="form-row">
                <label>Широта (необязательно)<input name="lat" type="number" step="any" value={form.lat} onChange={update} placeholder="41.8902" /></label>
                <label>Долгота (необязательно)<input name="lng" type="number" step="any" value={form.lng} onChange={update} placeholder="12.4922" /></label>
              </div>
              <button className="submit-photo" type="submit">Сохранить фотографию</button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
