const db = require('../config/db');
class PlaceModel {
  async getAll() {
    const r = await db.query(`SELECT pl.*, COUNT(p.id)::int AS photos_count
      FROM places pl LEFT JOIN photos p ON p.place_id=pl.id
      GROUP BY pl.id ORDER BY pl.country, pl.city, pl.name`);
    return r.rows;
  }
  async getById(id) { const r=await db.query('SELECT * FROM places WHERE id=$1',[id]); return r.rows[0]; }
  async create(d) {
    const r=await db.query(`INSERT INTO places (name,country,city,latitude,longitude,description)
      VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`, [d.name,d.country||null,d.city||null,d.latitude??null,d.longitude??null,d.description||null]);
    return r.rows[0];
  }
  async update(id,d) {
    const fields=['name','country','city','latitude','longitude','description']; const values=[]; const sets=[];
    fields.forEach(f=>{if(Object.prototype.hasOwnProperty.call(d,f)){values.push(d[f]===''?null:d[f]);sets.push(`${f}=$${values.length}`);}});
    if(!sets.length) return this.getById(id);
    values.push(id); const r=await db.query(`UPDATE places SET ${sets.join(', ')} WHERE id=$${values.length} RETURNING *`,values); return r.rows[0];
  }
  async delete(id) { const r=await db.query('DELETE FROM places WHERE id=$1 RETURNING *',[id]); return r.rows[0]; }
}
module.exports = new PlaceModel();
