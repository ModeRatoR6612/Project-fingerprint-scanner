import mysql from 'mysql2/promise';
import { ADD_LOG, FIND_USER_BY_FPRINT } from './func.js';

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
    const [rows] = await pool.query(FIND_USER_BY_FPRINT, [FINGERPRINT_ID]);
    if (!rows || rows.length === 0) throw new Error(`Fingerprint ID ${FINGERPRINT_ID} not found`);

    const userId = rows[0].USER_ID;
    if (userId === null || userId === undefined) throw new Error(`Fingerprint ID ${FINGERPRINT_ID} has no linked user`);

    const [res] = await pool.query(ADD_LOG, [userId, Type])

    if (res.affectedRows === 0) {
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