const db = require('../config/db');

class PhotoModel {
  async getAll(filters = {}) {
    const values = [];
    const conditions = [];
    const add = (sql, value) => { values.push(value); conditions.push(sql.replace('?', `$${values.length}`)); };

    if (filters.search) {
      values.push(`%${filters.search}%`);
      const p = `$${values.length}`;
      conditions.push(`(p.title ILIKE ${p} OR p.description ILIKE ${p} OR pl.name ILIKE ${p} OR pl.city ILIKE ${p} OR pl.country ILIKE ${p})`);
    }
    if (filters.trip_id) add('p.trip_id = ?', filters.trip_id);
    if (filters.place_id) add('p.place_id = ?', filters.place_id);
    if (filters.category_id) add('p.category_id = ?', filters.category_id);
    if (filters.country) { values.push(filters.country); conditions.push(`pl.country ILIKE $${values.length}`); }
    if (filters.city) { values.push(`%${filters.city}%`); conditions.push(`pl.city ILIKE $${values.length}`); }
    if (filters.favorite === 'true') conditions.push('p.is_favorite = TRUE');
    if (filters.favorite === 'false') conditions.push('p.is_favorite = FALSE');

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await db.query(
      `SELECT p.*, t.title AS trip_title, pl.name AS place_name, pl.country, pl.city,
              c.name AS category_name
       FROM photos p
       LEFT JOIN trips t ON t.id = p.trip_id
       LEFT JOIN places pl ON pl.id = p.place_id
       LEFT JOIN categories c ON c.id = p.category_id
       ${where} ORDER BY p.photo_date DESC NULLS LAST, p.id DESC`, values
    );
    return result.rows;
  }

  async getById(id) {
    const result = await db.query(
      `SELECT p.*, t.title AS trip_title, pl.name AS place_name, pl.country, pl.city,
              c.name AS category_name
       FROM photos p LEFT JOIN trips t ON t.id=p.trip_id
       LEFT JOIN places pl ON pl.id=p.place_id
       LEFT JOIN categories c ON c.id=p.category_id WHERE p.id=$1`, [id]
    );
    return result.rows[0];
  }

  async create(data) {
    const { title, description, image_url, photo_date, trip_id, place_id, category_id } = data;
    const result = await db.query(
      `INSERT INTO photos (title, description, image_url, photo_date, trip_id, place_id, category_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [title, description || null, image_url, photo_date || null, trip_id || null, place_id || null, category_id || null]
    );
    return result.rows[0];
  }

  async update(id, data) {
    const fields = ['title', 'description', 'image_url', 'photo_date', 'trip_id', 'place_id', 'category_id'];
    const values = [];
    const sets = [];
    fields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(data, field)) {
        values.push(data[field] === '' ? null : data[field]);
        sets.push(`${field} = $${values.length}`);
      }
    });
    if (!sets.length) return this.getById(id);
    values.push(id);
    const result = await db.query(`UPDATE photos SET ${sets.join(', ')} WHERE id=$${values.length} RETURNING *`, values);
    return result.rows[0];
  }

  async setFavorite(id, isFavorite) {
    const result = await db.query('UPDATE photos SET is_favorite=$1 WHERE id=$2 RETURNING *', [isFavorite, id]);
    return result.rows[0];
  }

  async delete(id) {
    const result = await db.query('DELETE FROM photos WHERE id=$1 RETURNING *', [id]);
    return result.rows[0];
  }
}

module.exports = new PhotoModel();
