import { SerialPort } from 'serialport';
import pkg from '@serialport/parser-readline';
const { ReadlineParser } = pkg;

import { addLog } from './addLog.js';
import { addFingerprint } from './addFingerprint.js';
import { delFingerprint } from './delFingerprint.js';
import { delAllFingerprints } from './delAllFingerprints.js'


const port = new SerialPort({
  path: 'COM3',
  baudRate: 9600,
});

port.on('error', err => {
  console.error('❌ Ошибка порта:', err.message);
});
port.on('open', () => {
  console.log('✅ Порт открыт');
});

const parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

let user_id;

export function startEnroll(USER_ID) {
  if (!USER_ID) return console.log('⚠️ USER_ID не передан');

  user_id = USER_ID;

  port.write('E\n')
}

export function start_delFingerprint(ID) {
  if (!ID) return console.log('⚠️ ID не передан');

  port.write(`D\n`);
  port.write(`${ID}\n`)
}

export async function start_delAllFingerprints() {
  port.write('A\n');
}

parser.on('data', async (data) => {
  data = data.trim();
  console.log(data)

  if (data.includes('Type')) {
    try {
      const parts = data.split(/[:;]/);
      const type = parts[1].trim();
      const id = Number(parts[3].trim());
      
      if (isNaN(id)) throw new Error('⚠️ ID не был получен');
      if (!type) throw new Error('⚠️ Type не был получен');

      await addLog(id, type);
      
    } catch (error) {
      console.log('⚠️ Не получилось обработать вход пользователя', error);
    }
    
  }

  if (data.includes('Удален отпечаток с ID:')) {
    try {
      const id = Number(data.slice(25).trim());
      
      if (isNaN(id)) throw new Error('⚠️ ID не был получен');

      await delFingerprint(id); // Удаление отпечатка из БД (Обработка ошибок уже в скриптах)

      console.log(`✅ Отпечаток удален. ID отпечатка: ${id}`)
    } catch (error) {
      console.log('⚠️ Не удалить отпечаток', error);
    }
  }

  if (data.includes('Отпечаток сохранён!')) {
    try {
      const id = Number(data.slice(26).trim());
      if (isNaN(id)) throw new Error('⚠️ ID не был получен');
      if (isNaN(user_id)) throw new Error('⚠️ USER_ID не был получен');

      await addFingerprint(id, user_id);

      console.log(`✅ Отпечаток ${id} привязан к пользователю ${user_id}`);
      user_id = null;
    } catch (error) {
      console.log('⚠️ Не удалось сохранить отпечаток!', error);
    }
  }

  if (data.includes('Таймаут')) {
    console.log('Таймаут ожидания пальца');
  }

  if (data.includes('База отпечатков очищена')) {
    await delAllFingerprints();
  }
});