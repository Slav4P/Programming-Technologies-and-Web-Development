import 'dotenv/config'
import pg from 'pg'
import { readFile } from 'node:fs/promises'

if (!process.env.DATABASE_URL) throw Error('Заполните .env по примеру .env.example')
pg.types.setTypeParser(1082, value => value)
export const pool = new pg.Pool({connectionString:process.env.DATABASE_URL})
pool.on('error', error => console.error(error.code))
export async function initialize() {
  const db = await pool.connect()
  try {
    await db.query('BEGIN')
    await db.query('SELECT pg_advisory_xact_lock(531103)')
    await db.query(await readFile('sql/schema.sql','utf8'))
    const setup = await db.query('SELECT 1 FROM gallery_setup WHERE version=1')
    if (!setup.rowCount) await db.query(await readFile('sql/seed.sql','utf8'))
    await db.query('COMMIT')
  } catch (error) {
    await db.query('ROLLBACK')
    throw error
  } finally { db.release() }
}
