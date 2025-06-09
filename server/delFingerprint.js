import mysql from 'mysql2/promise';
import { DEL_FINGERPRINT } from './func.js';

const pool = await mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'project'
})

// const ID = 2;

export async function delFingerprint(ID){
  try {
    const res = await pool.query(DEL_FINGERPRINT, [ID])
    console.log('\x1b[32m%s\x1b[0m', 'Success!')
    // process.exit(0)
  } catch (error) {
    console.log(error)
    // process.exit(1)
  }
}

// delFingerprint(ID)