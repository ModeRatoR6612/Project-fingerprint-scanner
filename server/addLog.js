import mysql from 'mysql2/promise';
import axios from 'axios';
import { ADD_LOG, FIND_USER_BY_FPRINT } from './func.js';

const pool = await mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'project'
})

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

    // Проверяем наличие пользователя в таблице tg
    const [tgUser] = await pool.query('SELECT Nickname, chat_id FROM tg WHERE USER_ID = ?', [userId]);
    
    if (tgUser && tgUser.length > 0) {
      const nickname = tgUser[0].Nickname;
      const chat_id = tgUser[0].chat_id;
      let date = new Date().toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      // Отправляем уведомление напрямую на Python бот
      try {
        await axios.post('http://localhost:8000/notify', {
          Nickname: nickname,
          Type: Type,
          chat_id: chat_id,
          time: date
        });
      } catch (err) {
        console.error('Ошибка отправки уведомления на бот:', err.message);
      }
    }

    console.log('\x1b[32m%s\x1b[0m', 'Success!')
  } catch (error) {
    console.log(error)
  }
}