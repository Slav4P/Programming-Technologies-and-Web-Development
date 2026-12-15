require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./src/config/db');

const photoRoutes = require('./src/routes/photoRoutes');
const tripRoutes = require('./src/routes/tripRoutes');
const placeRoutes = require('./src/routes/placeRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const photoController = require('./src/controllers/photoController');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/api/health', async (_req, res) => {
  await db.query('SELECT 1');
  res.json({ status: 'ok', database: 'connected' });
});
app.get('/api/statistics', photoController.getStatistics);
app.use('/api', photoRoutes);
app.use('/api', tripRoutes);
app.use('/api', placeRoutes);
app.use('/api', categoryRoutes);

app.use((req, res) => res.status(404).json({ message: `Маршрут ${req.method} ${req.originalUrl} не найден` }));
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === '23505') return res.status(409).json({ message: 'Такая запись уже существует' });
  if (err.code === '23503') return res.status(400).json({ message: 'Связанная запись не существует' });
  if (err.code === '23514' || err.code === '22P02') return res.status(400).json({ message: 'Проверьте переданные данные' });
  if (err.message?.includes('Разрешены только изображения')) return res.status(400).json({ message: err.message });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Размер изображения не должен превышать 10 МБ' });
  res.status(500).json({ message: 'Внутренняя ошибка сервера' });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`TravelGallery API запущен: http://localhost:${PORT}`));
