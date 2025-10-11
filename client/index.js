import axios from "axios";

const select1 = document.getElementById('select1')
const select2 = document.getElementById('select2')
const addUser = document.querySelector('.addUser')
const delUser = document.querySelector('.delUser')
const addFingerprint = document.querySelector('.addFingerprint')
const delFingerprint = document.querySelector(`.delFingerprint`)
const delAllFingerprints = document.querySelector(`.delAllFingerprints`)
const delAll = document.querySelector('.delAll')


select1.addEventListener('change', () => {
  if (select1.value == 0) {
    addUser.classList.remove('hidden')
    delUser.classList.add('hidden')
    addFingerprint.classList.add('hidden')
    delFingerprint.classList.add('hidden')
    delAllFingerprints.classList.add('hidden')
    delAll.classList.add('hidden')
  }
  else if (select1.value == 1){
    delUser.classList.remove('hidden')
    addUser.classList.add('hidden')
    addFingerprint.classList.add('hidden')
    delFingerprint.classList.add('hidden')
    delAllFingerprints.classList.add('hidden')
    delAll.classList.add('hidden')
  }
  else if (select1.value == 2){
    addFingerprint.classList.remove('hidden')
    addUser.classList.add('hidden')
    delUser.classList.add('hidden')
    delFingerprint.classList.add('hidden')
    delAllFingerprints.classList.add('hidden')
    delAll.classList.add('hidden')
  }
  else if (select1.value == 3){
    delFingerprint.classList.remove('hidden')
    addUser.classList.add('hidden')
    delUser.classList.add('hidden')
    addFingerprint.classList.add('hidden')
    delAllFingerprints.classList.add('hidden')
    delAll.classList.add('hidden')
  }
  else if (select1.value == 4){
    delAllFingerprints.classList.remove('hidden')
    addUser.classList.add('hidden')
    delUser.classList.add('hidden')
    addFingerprint.classList.add('hidden')
    delFingerprint.classList.add('hidden')
    delAll.classList.add('hidden')
  }
  else if (select1.value == 5){
    delAll.classList.remove('hidden');
    delAllFingerprints.classList.add('hidden')
    addUser.classList.add('hidden')
    delUser.classList.add('hidden')
    addFingerprint.classList.add('hidden')
    delFingerprint.classList.add('hidden')
  }
})

addUser.addEventListener('submit', async (e) => {
  e.preventDefault();

  let input = document.getElementById('1')

  const belief = confirm('Вы уверены? Проверьте данные.')
  if (belief) {
    try {
      let response = await axios.post('http://127.0.0.1:3000/addUser', { FIO: input.value })
      console.log(response)
    } catch (error) {
      console.log(error)
    }
  }
})

addFingerprint.addEventListener('submit', async (e) => {
  e.preventDefault();

  let input = document.getElementById('2')

  const belief = confirm('Вы уверены? Проверьте данные.')
  if (belief) {
    try {
      let response = await axios.post('http://127.0.0.1:3000/addFingerprint', { USER_ID: input.value })
      console.log(response)
    } catch (error) {
      console.log(error)
    }
  }
})

delUser.addEventListener('submit', async (e) => {
  e.preventDefault();

  let input = document.getElementById('3')

  const belief = confirm('Вы уверены? Проверьте данные.')
  if (belief) {
    try {
      let response = await axios.post('http://127.0.0.1:3000/delUser', { USER_ID: input.value })
      console.log(response)
    } catch (error) {
      console.log(error)
    }
  }
})

delFingerprint.addEventListener('submit', async (e) => {
  e.preventDefault();

  let input = document.getElementById('4')

  const belief = confirm('Вы уверены? Проверьте данные.')
  if (belief) {
    try {
      let response = await axios.post('http://127.0.0.1:3000/delFingerprint', { ID: input.value })
      console.log(response)
    } catch (error) {
      console.log(error)
    }
  }
})

delAllFingerprints.addEventListener('submit', async (e) => {
  e.preventDefault();

  const belief = confirm('Вы уверены, что хотите очистить всю базу данных отпечатков пальцев?')
  if (belief) {
    try {
      let response = await axios.post('http://127.0.0.1:3000/delAllFingerprints')
      console.log(response)
    } catch (error) {
      console.log(error)
    }
  }
})

delAll.addEventListener('submit', async (e) => {
  e.preventDefault();

  const belief = confirm('Вы уверены, что хотите очистить всю базу данных? ОСТОРОЖНО: ПРОПАДУТ АБСОЛЮТНО ВСЕ ДАННЫЕ')
  if (belief) {
    try {
      let response = await axios.post('http://127.0.0.1:3000/delAll')
      console.log(response)
    } catch (error) {
      console.log(error)
    }
  }
})

select2.addEventListener('change', async (e) => {
  let name = e.target.value
  let response = await axios.get(`http://localhost:3000/table/${name}`)
  let {data} = response; // приходит в виде массива обьектов [{ USER_ID: 5, FIO: 'Manokhin Igor Sergeevich' }, ...]
  
  const table = document.querySelector('.table')
  table.innerHTML = ''

  if (data) {
    const header = document.createElement('div')
    header.classList.add('table-header')
    table.appendChild(header)

    const keys = Object.keys(data[0])
    keys.forEach(key => {
      header.innerHTML += `<p>${key}</p>`
    })

    data.forEach(el => {
      let row = document.createElement('div')
      row.classList.add('row')
      table.appendChild(row)

      keys.forEach(key => {
        row.innerHTML += `<p>${el[key]}</p>`
      })
    })
  } else{
    table.innerHTML += 'Нет данных'
  }
})