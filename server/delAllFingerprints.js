import mysql from 'mysql2/promise';
import { DEL_ALL_FINGERPRINTS } from './func.js';

const pool = await mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'project'
})

export async function delAllFingerprints() {
  try {
    const res = await pool.query(DEL_ALL_FINGERPRINTS);
    console.log('\x1b[32m%s\x1b[0m', 'Success!');
  } catch (error) {
    console.error(error)
  }
}