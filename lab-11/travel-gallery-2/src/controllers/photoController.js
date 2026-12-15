const photoModel = require('../models/photoModel');
const db = require('../config/db');

class PhotoController {
  async createPhoto(req, res) {
    const { title, description, photo_date, trip_id, place_id, category_id } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : req.body.image_url;
    if (!title || !String(title).trim()) return res.status(400).json({ message: 'Укажите название фотографии' });
    if (!image_url) return res.status(400).json({ message: 'Загрузите изображение или укажите image_url' });
    const photo = await photoModel.create({ title: String(title).trim(), description, image_url, photo_date, trip_id, place_id, category_id });
    res.status(201).json(photo);
  }
  async getPhotos(req, res) { res.json(await photoModel.getAll(req.query)); }
  async getOnePhoto(req, res) {
    const photo = await photoModel.getById(req.params.id);
    if (!photo) return res.status(404).json({ message: 'Фотография не найдена' });
    res.json(photo);
  }
  async updatePhoto(req, res) {
    const data = { ...req.body };
    if (req.file) data.image_url = `/uploads/${req.file.filename}`;
    const photo = await photoModel.update(req.params.id, data);
    if (!photo) return res.status(404).json({ message: 'Фотография не найдена' });
    res.json(photo);
  }
  async setFavorite(req, res) {
    const value = req.body.is_favorite;
    if (typeof value !== 'boolean') return res.status(400).json({ message: 'is_favorite должен быть true или false' });
    const photo = await photoModel.setFavorite(req.params.id, value);
    if (!photo) return res.status(404).json({ message: 'Фотография не найдена' });
    res.json(photo);
  }
  async deletePhoto(req, res) {
    const photo = await photoModel.delete(req.params.id);
    if (!photo) return res.status(404).json({ message: 'Фотография не найдена' });
    res.json({ message: 'Фотография удалена', photo });
  }
  async getStatistics(_req, res) {
    const result = await db.query(`SELECT
      (SELECT COUNT(*)::int FROM photos) AS photos_count,
      (SELECT COUNT(*)::int FROM trips) AS trips_count,
      (SELECT COUNT(*)::int FROM places) AS places_count,
      (SELECT COUNT(*)::int FROM photos WHERE is_favorite=TRUE) AS favorites_count`);
    res.json(result.rows[0]);
  }
}
module.exports = new PhotoController();
