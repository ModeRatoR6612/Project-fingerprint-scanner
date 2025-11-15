import telebot
import requests
import os
from flask import Flask, request
from threading import Thread


bot = telebot.TeleBot('8523651255:AAGyYH5PgEEGHFE1QIO_krs3VqKjBafwKMY')

port = os.getenv('PORT', '3000')  # Получаем PORT из переменных окружения, задается в package.json
data = {}
url = f'http://localhost:{port}'

app = Flask(__name__)

def check_user_exists(id: int):
    try:
        response = requests.get(f'{url}/check-id/{id}', timeout=5)
        if response.status_code == 200:
            return bool(response.json())
        return False
    except Exception as err:
        print(f'Ошибка проверки ID: {err}')
        return False


@app.route('/notify', methods=['POST'])
def notify():
    try:
        data = request.json
        Nickname = data.get('Nickname')
        type = data.get('Type')
        time = data.get('time')
        chat_id = data.get('chat_id')
        
        if not chat_id:
            return {'status': 'error', 'message': 'chat_id не найден'}, 400
        
        if type == 'input':
            type = 'вошёл(-ла) в школу'
        elif type == 'output':
            type = 'вышел(-ла) из школы'
        
        message = f"👤 {Nickname} {type} в {time}"
        bot.send_message(chat_id, message)
        
        return {'status': 'success'}, 200
    except Exception as err:
        return {'status': 'error', 'message': str(err)}, 500


@bot.message_handler(commands=['start'])
def welcome(message):
    bot.send_message(message.chat.id, 'Здравствуйте! Этот бот был создан, чтобы вы были всегда в курсе, когда ваш ребенок посещает школу.\nДавайте пройдем регистрацию!  /register')


@bot.message_handler(commands=['register'])
def register(message):
    bot.send_message(message.chat.id, 'Введите ID пользователя в системе: ')
    bot.register_next_step_handler(message, process_id)
    
def process_id(message):
    global data
    
    text = message.text
    try: 
        id = int(text)
        data = {"id": id}
        if not check_user_exists(id):
            bot.send_message(message.chat.id, 'Пользователя с таким ID не существует, попробуйте ещё раз.')
            return
        bot.send_message(message.chat.id, 'Введите имя пользователя: ')
        bot.register_next_step_handler(message, process_name)
    except: bot.send_message(message.chat.id, 'Введен некорректный ID, попробуйте зарегистрироваться ещё раз.')
    
def process_name(message):
    name = message.text
    data["name"] = name
    data["chat_id"] = message.chat.id                 # Добавляем chat_id в data для уведомления нужного пользователя
    sendData(data, message)
    
def sendData(data, message):
    try:
        response = requests.post(f'{url}/register', json=data)
        if response.status_code == 200:
            bot.send_message(message.chat.id, 'Пользователь зарегистрирован!')
        else:
            bot.send_message(message.chat.id, 'Ошибка регистрации')
    except Exception as err:
        print(f'Ошибка отправки: {err}')
        bot.send_message(message.chat.id, 'Ошибка соединения с сервером')


if __name__ == '__main__':
    def run_flask():
        app.run(host='localhost', port=8000, debug=False, use_reloader=False)
    
    flask_thread = Thread(target=run_flask, daemon=True)
    flask_thread.start()
    
    
bot.polling(non_stop=True)