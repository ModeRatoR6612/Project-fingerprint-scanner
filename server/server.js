import express from 'express';
import axios from 'axios';
import cors from 'cors';
import { addUser } from './addUser.js';
import { delUser } from "./delUser.js";
import mysql from 'mysql2/promise';
import { start_delFingerprint, startEnroll, start_delAllFingerprints } from './listening.js';
import { FIND_FINGERPRINT, SHOW_LOGS } from './func.js';


const app = express()
const port = process.env.PORT || 3000
app.use(express.json())
app.use(express.urlencoded({ extended: true })) // добавлено для form-data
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
      const [rows] = await pool.query('SELECT * FROM users WHERE USER_ID = ?', [USER_ID]);
      if (!rows || rows.length === 0) {
        console.log(`Пользователь с USER_ID=${USER_ID} не найден`);
        return res.status(404).send('Пользователь не найден');
      }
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
      const [rs] = await pool.query('SELECT * FROM users WHERE USER_ID = ?', [USER_ID]);
      if (!rs || rs.length === 0) {
        console.log(`Пользователь с USER_ID=${USER_ID} не найден`);
        return res.status(404).send('Пользователь не найден');
      }

      try {
        const [rows] = await pool.query('SELECT ID FROM fingerprints WHERE USER_ID = ?', [USER_ID]);
        if (!rows || rows.length === 0) {
          console.log(`Отпечатки пользователя ${USER_ID} не найдены`);
        } else{
          const ids = rows.map(r => r.ID);
          for (let ID of ids){
            await axios.post('http://localhost:3000/delFingerprint', { ID });
            console.log(`Удален отпечаток с ID ${ID}`);
          }
        }
      } catch (error) {
        console.log(error);
      }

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
  if (isNaN(ID)) return res.status(400).send('ID был передан неверно');
  
  try {
    const [rows] = await pool.query(FIND_FINGERPRINT, [ID])

    if (rows[0].cnt === 0) {
      return res.status(400).send('Отпечаток с таким ID не найден')
    } else{
      start_delFingerprint(ID)
      res.status(200).send('Отправлено на удаление')
    }

  } catch (error) {
    console.error(error);
    res.status(500).send('❌ Не удалось удалить отпечаток пальца');
  }
});

app.post('/delAllFingerprints', async (req, res) => {
  try {
    const res = await start_delAllFingerprints();
    res.status(200).send(res);
  } catch (error) {
    console.error(error);
    res.status(500).send('❌ Не удалось удалить все отпечатки');
  }
});

app.post('/delAll', async (req, res) => {
  try {
    const [users] = await pool.query('SELECT USER_ID FROM users');
    if (users.length === 0) {
      return res.status(200).send('Пользователи отсутствуют');
    }

    for (let user of users) {
      try {
        await axios.post('http://localhost:3000/delUser', { USER_ID: user.USER_ID });
        console.log(`Пользователь ${user.USER_ID} удалён`);
      } catch (err) {
        console.error(`Не удалось удалить пользователя ${user.USER_ID}:`, err.message);
      }
    }

    res.status(200).send('Все данные были успешно удалены');
  } catch (error) {
    console.error(error);
    res.status(500).send('Ошибка при удалении');
  }
});

app.get('/table/:name', async (req, res) => {
  const { name } = req.params
  let query = `SELECT * FROM ${name}`;
  if (name == 'logs') {
    query = SHOW_LOGS;
  }
  if (name == 'users' || name == 'fingerprints' || name == 'logs') {
    try {
      const [ rows ] = await pool.query(query);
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

app.post('/register', async (req, res) => {
  const { id, name, chat_id } = req.body;
  
  if (!id || !name) {
    return res.status(400).json({ error: 'ID и имя обязательны' });
  }
  
  try {
    await pool.query('INSERT INTO tg (USER_ID, Nickname, chat_id) VALUES (?, ?, ?)', [id, name, chat_id]);
    res.status(200).send('Пользователь успешно зарегистрирован');
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});


app.get('/check-id/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).send('ID был передан неверно');

  try {
    const [rows] = await pool.query('SELECT 1 FROM users WHERE USER_ID = ? LIMIT 1', [id]);
    const exists = rows.length > 0;
    return res.status(200).json(exists);
  } catch (error) {
    console.error('Ошибка проверки USER_ID:', error);
    return res.status(500).json(false);
  }
});