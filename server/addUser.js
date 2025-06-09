import mysql from 'mysql2/promise';
import { ADD_USER } from './func.js';

const pool = await mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'project'
})

// const FIO = "Manokhin Igor Sergeevich"

export async function addUser(FIO){
  try {
    const res = await pool.query(ADD_USER, [FIO])
    console.log('\x1b[32m%s\x1b[0m', 'Success!')
    // process.exit(0)
  } catch (error) {
    console.log(error)
    // process.exit(1)
  }
}
