import './App.css';
import { useMemo, useState } from 'react';
import initialImages from './images.json';
import Sidebar from './components/Sidebar';
import SearchBar from './components/SearchBar';
import AddPhotoButton from './components/AddPhotoButton';
import CategoryTabs from './components/CategoryTabs';
import TravelMap from './components/TravelMap';
import images from './images.json';

const categories = [
  { id: 'all', label: 'Все фото' },
  { id: 'Европа', label: 'Европа' },
  { id: 'Азия', label: 'Азия' },
  { id: 'Америка', label: 'Америка' },
  { id: 'Африка', label: 'Африка' },
  { id: 'Океания', label: 'Океания' },
  { id: 'favorites', label: 'Избранное' },
];

const normalizeImage = (image, index) => ({
  id: image.id ?? `photo-${index}`,
  name: image.name ?? image.title ?? 'Без названия',
  country: image.country ?? '',
  region: image.region ?? image.continent ?? '',
  date: image.date ?? '',
  img: image.img ?? image.image ?? '',
  description: image.description ?? '',
  lat: image.lat !== null && image.lat !== undefined && image.lat !== '' && Number.isFinite(Number(image.lat)) ? Number(image.lat) : null,
  lng: image.lng !== null && image.lng !== undefined && image.lng !== '' && Number.isFinite(Number(image.lng)) ? Number(image.lng) : null,
  favorite: Boolean(image.favorite),
});

export default function App() {
  const [photos, setPhotos] = useState(() => initialImages.map(normalizeImage));
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeSection, setActiveSection] = useState('Галерея');

  const countries = useMemo(
    () => [...new Set(photos.map(photo => photo.country).filter(Boolean))].sort(),
    [photos]
  );

  const counts = useMemo(() => {
    const result = { all: photos.length, favorites: photos.filter(p => p.favorite).length };
    categories.forEach(category => {
      if (!['all', 'favorites'].includes(category.id)) {
        result[category.id] = photos.filter(photo => photo.region === category.id).length;
      }
    });
    return result;
  }, [photos]);

  const visiblePhotos = useMemo(() => photos.filter(photo => {
    const query = search.trim().toLocaleLowerCase();
    const matchesSearch = !query || [photo.name, photo.country, photo.description]
      .some(value => value.toLocaleLowerCase().includes(query));
    const matchesCountry = country === 'all' || photo.country === country;
    const matchesCategory = activeCategory === 'all'
      || (activeCategory === 'favorites' ? photo.favorite : photo.region === activeCategory);
    const matchesSection = activeSection !== 'Избранное' || photo.favorite;
    return matchesSearch && matchesCountry && matchesCategory && matchesSection;
  }), [photos, search, country, activeCategory, activeSection]);

  const addPhoto = photo => {
    setPhotos(current => [{ ...photo, id: `photo-${Date.now()}`, favorite: false }, ...current]);
    setActiveCategory('all');
    setActiveSection('Галерея');
  };

  const toggleFavorite = id => {
    setPhotos(current => current.map(photo =>
      photo.id === id ? { ...photo, favorite: !photo.favorite } : photo
    ));
  };

  return (
    <div className="app-shell">
      <Sidebar activeSection={activeSection} onNavigate={setActiveSection} />
      <div className="workspace">
        <header className="topbar">
          <SearchBar
            search={search}
            onSearch={setSearch}
            country={country}
            onCountryChange={setCountry}
            countries={countries}
          />
          <AddPhotoButton onAdd={addPhoto} />
        </header>

        <main className="dashboard">
          <section className="gallery-column">
            <div className="section-heading">
              <div>
                <p className="eyebrow">ВАШИ ВОСПОМИНАНИЯ</p>
                <h2>{activeSection === 'Избранное' ? 'Избранные фотографии' : 'Моя галерея'}</h2>
              </div>
              <span className="photo-total">{visiblePhotos.length} фото</span>
            </div>

            <CategoryTabs
              categories={categories}
              counts={counts}
              activeCategory={activeCategory}
              onChange={setActiveCategory}
            />

            {visiblePhotos.length ? (
              <ul className="photo-grid">
                {visiblePhotos.map(photo => (
                  <li className="photo-card" key={photo.id}>
                    <div className="photo-frame">
                      {photo.img ? <img src={photo.img} alt={photo.name} /> : <div className="photo-placeholder">Нет изображения</div>}
                      <button
                        className={`favorite-button ${photo.favorite ? 'is-favorite' : ''}`}
                        type="button"
                        aria-label={photo.favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
                        onClick={() => toggleFavorite(photo.id)}
                      >{photo.favorite ? '♥' : '♡'}</button>
                    </div>
                    <div className="photo-info">
                      <h3>{photo.name}</h3>
                      <p>{photo.country || 'Страна не указана'}</p>
                      {photo.date && <time>{photo.date}</time>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="empty-state">
                <span>✈</span>
                <h3>Фотографии не найдены</h3>
                <p>Измените параметры поиска или добавьте новое путешествие.</p>
              </div>
            )}
          </section>

          <aside className="right-column">
            <TravelMap places={images} />
            <section className="popular-panel">
              <div className="panel-heading"><h3>Популярные направления</h3></div>
              {countries.slice(0, 5).map((name, index) => {
                const amount = photos.filter(photo => photo.country === name).length;
                const max = Math.max(1, ...countries.map(c => photos.filter(p => p.country === c).length));
                return <button className="country-stat" key={name} onClick={() => { setCountry(name); setActiveCategory('all'); setActiveSection('Галерея'); }}>
                  <span>{name}</span><span className="stat-track"><i style={{ width: `${amount / max * 100}%` }} /></span><b>{amount}</b>
                </button>;
              })}
              {!countries.length && <p className="muted">Добавьте фотографии, чтобы увидеть направления.</p>}
            </section>
          </aside>
        </main>
      </div>
    </div>
  );
}
