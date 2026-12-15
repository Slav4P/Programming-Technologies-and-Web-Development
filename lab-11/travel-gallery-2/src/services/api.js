const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
export const SERVER = import.meta.env.VITE_SERVER_URL || 'http://localhost:8080';
async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Ошибка запроса: ${response.status}`);
  return data;
}
export const api = {
  photos: (params = {}) => request(`/photos${Object.keys(params).length ? `?${new URLSearchParams(params)}` : ''}`),
  categories: () => request('/categories'),
  stats: () => request('/statistics'),
  uploadPhoto: (form) => request('/photos', { method: 'POST', body: form }),
  favorite: (id, value) => request(`/photos/${id}/favorite`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({is_favorite:value}) }),
  deletePhoto: (id) => request(`/photos/${id}`, { method: 'DELETE' })
};
export function imageUrl(path) {
  if (!path) return '';
  return /^https?:\/\//i.test(path) ? path : `${SERVER}${path.startsWith('/') ? '' : '/'}${path}`;
}
