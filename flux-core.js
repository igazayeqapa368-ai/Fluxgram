const API_ID = 123456; // Твой API ID (число)
const API_HASH = 'твой_api_hash'; // Твой API Hash (в кавычках)

let client;
let session;

async function initFlux() {
    // Проверка, загружена ли библиотека GramJS
    if (!window.gramjs) {
        console.error("Ошибка: Библиотека GramJS не загружена. Проверьте подключение скрипта.");
        return;
    }

    const { TelegramClient } = window.gramjs;
    const { StringSession } = window.gramjs.sessions;

    try {
        const saved = localStorage.getItem('flux_session');
        session = new StringSession(saved || '');
        
        client = new TelegramClient(session, API_ID, API_HASH, {
            connectionRetries: 5,
            useWSS: true
        });
        
        await client.start({
            phoneNumber: async () => prompt('Введите номер телефона (+7...)'),
            password: async () => prompt('Введите облачный пароль (2FA), если есть'),
            phoneCode: async () => prompt('Введите код подтверждения из Telegram'),
            onError: (e) => console.log('Ошибка выполнения:', e)
        });
        
        localStorage.setItem('flux_session', client.session.save());
        window.flux.client = client; // Сохраняем клиент в глобальный объект
        
        console.log('FluxCore активен');
        alert('Успешно подключено!');
        
    } catch (err) {
        console.error("Произошла ошибка при инициализации:", err);
    }
}

// Экспортируем в глобальную область видимости
window.flux = { client, initFlux };
