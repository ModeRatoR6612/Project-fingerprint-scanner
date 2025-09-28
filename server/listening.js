import { SerialPort } from 'serialport';
import pkg from '@serialport/parser-readline';
const { ReadlineParser } = pkg;

import { addLog } from './addLog.js';
import { addFingerprint } from './addFingerprint.js';
import { delFingerprint } from './delFingerprint.js';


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

let mode = 'READ'; // либо 'READ' либо 'ENROLL'
let pendingUserId, id;

let type = 'input'

export function startEnroll(USER_ID) {
  if (USER_ID) {
    mode = 'ENROLL';
    pendingUserId = USER_ID;
    console.log(`Начало записи отпечатка для пользователя ${USER_ID}`);
  }
}

export function start_delFingerprint(ID){
  if (ID) {
    mode = 'DELETE_FINGERPRINT';
    id = ID;
    port.write('3');
    console.log(`Начало удаления отпечатка с ID: ${id}`)
  }
}

function init(){
  parser.on('data', async (data) => {
    data = data.trim();
    console.log(data, mode)

    if (data.includes('Палец считан, запуск функции...')) {
      if (mode == 'READ') {
        port.write('2')
      } else if (mode == 'ENROLL'){
        port.write('1')
      }
    }

    if (data.includes('Удален отпечаток с ID:')) {
      await delFingerprint(); // Обработка ошибок уже в скриптах
      console.log(`✅ Отпечаток удален. ID отпечатка: ${id}`)

      mode = 'READ'
      id = null
    }

    if (mode === 'READ') {
      if (data.includes('Отпечаток найден!')) {
        const id = Number(data.slice(22));
        if (id) {
          await addLog(id, type);
          console.log(`✅ Лог записан. ID отпечатка: ${id}`);
        }
        else{
          throw new Error('ID не был получен')
        }
      }
    } else if (mode === 'ENROLL') {
      if (data.includes('Отпечаток сохранён!')) {
        const id = Number(data.slice(24));
        if (id && pendingUserId) {
          await addFingerprint(id, pendingUserId);
          console.log(`✅ Отпечаток ${id} привязан к пользователю ${pendingUserId}`);
          // Сброс в режим чтения
          mode = 'READ';
          pendingUserId = null;
        } else{
          throw new Error('Ошибка получения ID')
        }
      }
    } else if (mode === 'DELETE_FINGERPRINT'){
      port.write(id.toString());
    }
  });
}

init();


// import { SerialPort } from "serialport";
// import pkg from '@serialport/parser-readline';
// const { ReadlineParser } = pkg;

// import { addLog } from './addLog.js'
// import { addFingerprint } from "./addFingerprint.js";

// const port = new SerialPort({
//   path: 'COM5',
//   baudRate: 9600
// });
// const parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

// const type = 'input'
// const USER_ID = 5;

// export function startEnroll(USER_ID) {
//   mode = 'ENROLL';
//   pendingUserId = USER_ID;
//   port.write('1');
//   console.log(`Начало записи отпечатка для пользователя ${USER_ID}`);
// }

// process.stdin.setEncoding('utf-8');
// process.stdin.resume();

// process.stdin.on('data', (input) => {
//   const command = input.trim();
//   if (command === '1' || command === '2') {
//     port.write(command);
//   } else {
//     console.log('⚠️ Введите только 1 или 2');
//   }
// });

// parser.on('data', (data) => {
//   data = data.trim()
//   if (data.includes('Отпечаток найден!')) {
//     // console.log(data)
//     const id = Number(data.slice(22))
//     // console.log(id)

//     if (id) {
//       addLog(id, type)
//     } else{
//       throw new Error('ID wasn`t taken')
//     }
//   }
//   else if (data.includes('Отпечаток сохранён!')){
//     console.log(data)
//     const id = Number(data.slice(24))
//     console.log(id)

//     if (id) {
//       addFingerprint(id, USER_ID)
//     } else{
//       throw new Error('ID wasn`t taken')
//     }
//   }
//   else{
//     console.log(data)
//   }

// })
