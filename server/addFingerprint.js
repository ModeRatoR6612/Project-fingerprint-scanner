import mysql from 'mysql2/promise';
import { ADD_FINGERPRINT } from './func.js';

const pool = await mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'project'
})

// const ID = 1;
// const USER_ID = 1;

export async function addFingerprint(ID, USER_ID) {
  try {
    const res = await pool.query(ADD_FINGERPRINT, [ID, USER_ID])
    console.log('\x1b[32m%s\x1b[0m', 'Success!')
    return res;
    // process.exit(0)
  } catch (error) {
    console.log(error)
    return error
    // process.exit(1)
  }
}

// addFingerprint(ID, USER_ID)