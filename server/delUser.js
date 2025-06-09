import mysql from 'mysql2/promise';
import { DEL_USER } from './func.js';

const pool = await mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'project'
})

// const USER_ID = 2;

export async function delUser(USER_ID){
  try {
    const res = await pool.query(DEL_USER, [USER_ID])

    if (res[0].affectedRows === 0) {
      throw new Error('User not found');
    }

    console.log('\x1b[32m%s\x1b[0m', 'Success!')
    // process.exit(0)
  } catch (error) {
    console.log(error)
    // process.exit(1)
  }
}

// delUser(USER_ID)