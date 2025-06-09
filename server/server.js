import express from 'express';
import cors from 'cors';
import { addUser } from './addUser.js';
import { delUser } from "./delUser.js";
import mysql from 'mysql2/promise';
import { start_delFingerprint, startEnroll } from './listening.js';
import { FIND_FINGERPRINT } from './func.js';

const app = express()
const port = 3000
app.use(express.json())
app.use(cors({origin: 'http://localhost:5173'}))

const pool = await mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'project'
})

app.listen(port, () =>{
  console.log(`localhost:${port}`)
})

app.post('/addUser', async (req, res) => {
  const { FIO } = req.body
  if (FIO) {
    try {
      await addUser(FIO)
      res.status(201).send('Success!')
    } catch (error) {
      res.status(500)
    }
  } else{
    console.log('Неверно введены данные на клиенте')
    res.status(400)
  }
});

app.post('/addFingerprint', async (req, res) => {
  const { USER_ID } = req.body
  if (USER_ID) {
    try {
      startEnroll(USER_ID)
      res.status(200).send(`Начало записи отпечатка пальца. Приложите палец пока не погаснет светодиод, уберите и приложите палец снова, когда он загорится`)
    } catch (error) {
      console.log(error)
      res.status(500).send('Запись не началась, повторите попытку')
    }
  } else{
    console.log('Неверно введены данные на клиенте')
    res.status(400)
  }
});

app.post('/delUser', async (req, res) => {
  const { USER_ID } = req.body
  if (USER_ID) {
    try {
      await delUser(USER_ID)
      res.status(200).send('Success!')
    } catch (error) {
      res.status(500)
    }
  } else{
    console.log('Неверно введены данные на клиенте')
    res.status(400)
  }
});

app.post('/delFingerprint', async (req, res) => {
  const { ID } = req.body
  if (!ID) return res.status(400).send('ID был передан неверно');
  
  try {
    const [rows] = await pool.query(FIND_FINGERPRINT, [ID])

    if (rows[0].cnt === 0) {
      return res.status(400).send('Отпечаток с таким ID не найден')
    } else{
      start_delFingerprint(ID)
      res.status(200).send('Отправлено на удаление')
    }

  } catch (error) {
    
  }
});

app.get('/table/:name', async (req, res) => {
  const { name } = req.params
  if (name == 'users' || name == 'fingerprints' || name == 'logs') {
    try {
      const [ rows ] = await pool.query(`SELECT * FROM ${name}`)
      res.json(rows).status(200)
    } catch (error) {
      console.log(error)
      res.status(500)
    }
  } else{
    res.status(400).send('Неверный маршрут')
    throw new Error("Неверный маршрут");
  }
});