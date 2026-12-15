const API = '/api';
const state = { photos: [], categories: [], trips: [], places: [], view: 'all', categoryId: '', search: '', tripId: '' };
const $ = (selector) => document.querySelector(selector);
const gallery = $('#gallery');
const dialog = $('#photo-dialog');
let toastTimer;

async function request(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Ошибка запроса: ${response.status}`);
  return data;
}
function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
}
function showToast(message) {
  const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function imageUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return path.startsWith('/') ? path : `/${path}`;
}
function formatDate(value) {
  if (!value) return 'Дата не указана';
  const date = new Date(`${String(value).slice(0,10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('ru-RU');
}
function currentPhotos() {
  let items = [...state.photos];
  if (state.view === 'favorites') items = items.filter(p => p.is_favorite);
  if (state.categoryId) items = items.filter(p => String(p.category_id) === String(state.categoryId));
  if (state.tripId) items = items.filter(p => String(p.trip_id) === String(state.tripId));
  if (state.search.trim()) {
    const term = state.search.trim().toLocaleLowerCase('ru');
    items = items.filter(p => [p.title,p.description,p.place_name,p.city,p.country,p.trip_title].some(v => String(v || '').toLocaleLowerCase('ru').includes(term)));
  }
  return items;
}
function renderCategories() {
  const counts = new Map(state.categories.map(c => [String(c.id), state.photos.filter(p => String(p.category_id) === String(c.id)).length]));
  $('#all-count').textContent = state.photos.length;
  $('#category-tabs').innerHTML = `<button class="category-tab ${!state.categoryId?'active':''}" data-category="">Все фото <span>${state.photos.length}</span></button>` +
    state.categories.map(c => `<button class="category-tab ${String(state.categoryId)===String(c.id)?'active':''}" data-category="${c.id}">${escapeHtml(c.icon || '•')} ${escapeHtml(c.name)} <span>${counts.get(String(c.id)) || 0}</span></button>`).join('');
  $('#category-tabs').querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => { state.categoryId = button.dataset.category; renderCategories(); renderGallery(); }));
}
function renderStats() {
  const total = state.photos.length, favorites = state.photos.filter(p => p.is_favorite).length;
  $('#stats-row').innerHTML = `<span class="stat"><strong>${total}</strong> фотографий</span><span class="stat"><strong>${state.trips.length}</strong> путешествий</span><span class="stat"><strong>${state.places.length}</strong> мест</span><span class="stat"><strong>${favorites}</strong> в избранном</span>`;
}
function renderGallery() {
  const items = currentPhotos();
  $('#page-title').textContent = state.view === 'favorites' ? 'Избранное' : state.view === 'trips' ? 'Путешествия' : state.view === 'places' ? 'Места' : 'Все фотографии';
  if (!items.length) {
    gallery.innerHTML = `<div class="empty-state"><strong>Пока здесь пусто</strong>${state.photos.length ? 'Попробуйте изменить фильтры или поисковый запрос.' : 'Добавьте первую фотографию из путешествия.'}</div>`;
    return;
  }
  gallery.innerHTML = items.map(photo => {
    const location = [photo.place_name, photo.city, photo.country].filter(Boolean).join(', ');
    const category = photo.category_name || 'Без категории';
    return `<article class="photo-card">
      <div class="photo-image-wrap"><img class="photo-image" src="${escapeHtml(imageUrl(photo.image_url))}" alt="${escapeHtml(photo.title)}" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='linear-gradient(135deg,#dce8f3,#b9cddd)'" />
      <button class="favorite-button ${photo.is_favorite?'is-favorite':''}" data-favorite="${photo.id}" title="${photo.is_favorite?'Убрать из избранного':'В избранное'}">${photo.is_favorite?'♥':'♡'}</button></div>
      <div class="photo-info"><h3 class="photo-title" title="${escapeHtml(photo.title)}">${escapeHtml(photo.title)}</h3><p class="photo-location">${escapeHtml(location || photo.trip_title || 'Место не указано')}</p><span class="photo-date">${escapeHtml(formatDate(photo.photo_date))}</span>
      <div class="photo-card-footer"><span class="photo-category">${escapeHtml(category)}</span><button class="delete-button" data-delete="${photo.id}" title="Удалить фотографию">⌫</button></div></div>
    </article>`;
  }).join('');
  gallery.querySelectorAll('[data-favorite]').forEach(button => button.addEventListener('click', () => toggleFavorite(button.dataset.favorite)));
  gallery.querySelectorAll('[data-delete]').forEach(button => button.addEventListener('click', () => deletePhoto(button.dataset.delete)));
}
function fillSelect(selector, items, labelFn, emptyLabel) {
  const select = $(selector); const previous = select.value;
  select.innerHTML = `<option value="">${emptyLabel}</option>` + items.map(item => `<option value="${item.id}">${escapeHtml(labelFn(item))}</option>`).join('');
  if ([...select.options].some(o => o.value === previous)) select.value = previous;
}
async function loadData() {
  gallery.innerHTML = '<div class="loading-state">Загружаем фотографии…</div>';
  try {
    const [photos,categories,trips,places] = await Promise.all([
      request(`${API}/photos`), request(`${API}/categories`), request(`${API}/trips`), request(`${API}/places`)
    ]);
    state.photos = photos; state.categories = categories; state.trips = trips; state.places = places;
    fillSelect('#trip-filter', trips, t => t.title, 'Все путешествия');
    fillSelect('#form-trip', trips, t => t.title, 'Не выбрано');
    fillSelect('#form-place', places, p => [p.name,p.city,p.country].filter(Boolean).join(', '), 'Не выбрано');
    fillSelect('#form-category', categories, c => c.name, 'Без категории');
    renderCategories(); renderStats(); renderGallery();
  } catch (error) {
    gallery.innerHTML = `<div class="error-state"><strong>Не удалось загрузить данные</strong>${escapeHtml(error.message)}<br><br>Проверьте, что сервер и PostgreSQL запущены.</div>`;
  }
}
async function toggleFavorite(id) {
  const photo = state.photos.find(p => String(p.id) === String(id)); if (!photo) return;
  try { await request(`${API}/photos/${id}/favorite`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({is_favorite:!photo.is_favorite}) }); await loadData(); showToast('Избранное обновлено'); }
  catch (error) { showToast(error.message); }
}
async function deletePhoto(id) {
  if (!confirm('Удалить эту фотографию?')) return;
  try { await request(`${API}/photos/${id}`, {method:'DELETE'}); await loadData(); showToast('Фотография удалена'); }
  catch (error) { showToast(error.message); }
}
function closeDialog() { dialog.close(); $('#photo-form').reset(); $('#form-error').textContent = ''; }
$('#open-add').addEventListener('click', () => dialog.showModal());
$('#close-modal').addEventListener('click', closeDialog);
$('#cancel-modal').addEventListener('click', closeDialog);
dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });
$('#photo-form').addEventListener('submit', async event => {
  event.preventDefault(); const form = event.currentTarget; const button = $('#save-photo');
  $('#form-error').textContent = ''; button.disabled = true; button.textContent = 'Сохраняем…';
  try {
    const formData = new FormData(form);
    for (const key of ['trip_id','place_id','category_id']) if (!formData.get(key)) formData.delete(key);
    await request(`${API}/photos`, {method:'POST', body:formData});
    closeDialog(); await loadData(); showToast('Фотография добавлена в галерею');
  } catch (error) { $('#form-error').textContent = error.message; }
  finally { button.disabled = false; button.textContent = 'Сохранить фотографию'; }
});
$('#search').addEventListener('input', event => { state.search = event.target.value; renderGallery(); });
$('#trip-filter').addEventListener('change', event => { state.tripId = event.target.value; renderGallery(); });
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
  state.view = button.dataset.view; state.categoryId = ''; state.tripId = ''; $('#trip-filter').value = ''; $('#search').value = ''; state.search = '';
  document.querySelectorAll('[data-view]').forEach(item => item.classList.toggle('active', item === button)); renderCategories(); renderGallery();
}));
loadData();
