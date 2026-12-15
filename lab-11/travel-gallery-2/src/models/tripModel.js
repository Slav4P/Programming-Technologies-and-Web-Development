const db = require('../config/db');
class TripModel {
  async getAll() {
    const r = await db.query(`SELECT t.*, COUNT(p.id)::int AS photos_count
      FROM trips t LEFT JOIN photos p ON p.trip_id=t.id
      GROUP BY t.id ORDER BY t.start_date DESC NULLS LAST, t.id DESC`);
    return r.rows;
  }
  async getById(id) {
    const r = await db.query('SELECT * FROM trips WHERE id=$1', [id]);
    return r.rows[0];
  }
  async create(d) {
    const r = await db.query(`INSERT INTO trips (title, description, start_date, end_date, cover_image)
      VALUES ($1,$2,$3,$4,$5) RETURNING *`, [d.title, d.description || null, d.start_date || null, d.end_date || null, d.cover_image || null]);
    return r.rows[0];
  }
  async update(id, d) {
    const fields = ['title','description','start_date','end_date','cover_image'];
    const values=[]; const sets=[];
    fields.forEach(f => { if (Object.prototype.hasOwnProperty.call(d,f)) { values.push(d[f] === '' ? null : d[f]); sets.push(`${f}=$${values.length}`); } });
    if (!sets.length) return this.getById(id);
    values.push(id);
    const r=await db.query(`UPDATE trips SET ${sets.join(', ')} WHERE id=$${values.length} RETURNING *`, values);
    return r.rows[0];
  }
  async delete(id) { const r=await db.query('DELETE FROM trips WHERE id=$1 RETURNING *',[id]); return r.rows[0]; }
}
module.exports = new TripModel();
