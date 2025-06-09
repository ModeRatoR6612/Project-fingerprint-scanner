import mysql from 'mysql2/promise';
import { ADD_LOG } from './func.js';

const pool = await mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'project'
})

// const FINGERPRINT_ID = 1
// const Type = 'input'

export async function addLog(FINGERPRINT_ID, Type) {
  try {
    const res = await pool.query(ADD_LOG, [FINGERPRINT_ID, Type])

    if (res[0].affectedRows === 0) {
      throw new Error('FINGERPRINT_ID not found');
    }

    console.log('\x1b[32m%s\x1b[0m', 'Success!')
    // process.exit(0)
  } catch (error) {
    console.log(error)
    // process.exit(1)
  }
}

// addLog(FINGERPRINT_ID, Type)