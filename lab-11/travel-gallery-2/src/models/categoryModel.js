const db = require('../config/db');
class CategoryModel {
  async getAll() {
    const r=await db.query(`SELECT c.*, COUNT(p.id)::int AS photos_count
      FROM categories c LEFT JOIN photos p ON p.category_id=c.id
      GROUP BY c.id ORDER BY c.name`);
    return r.rows;
  }
  async create(d) { const r=await db.query('INSERT INTO categories (name,icon,description) VALUES ($1,$2,$3) RETURNING *',[d.name,d.icon||null,d.description||null]); return r.rows[0]; }
  async update(id,d) {
    const fields=['name','icon','description']; const values=[]; const sets=[];
    fields.forEach(f=>{if(Object.prototype.hasOwnProperty.call(d,f)){values.push(d[f]===''?null:d[f]);sets.push(`${f}=$${values.length}`);}});
    if(!sets.length){const old=await db.query('SELECT * FROM categories WHERE id=$1',[id]);return old.rows[0];}
    values.push(id);const r=await db.query(`UPDATE categories SET ${sets.join(', ')} WHERE id=$${values.length} RETURNING *`,values);return r.rows[0];
  }
  async delete(id) { const r=await db.query('DELETE FROM categories WHERE id=$1 RETURNING *',[id]); return r.rows[0]; }
}
module.exports = new CategoryModel();
