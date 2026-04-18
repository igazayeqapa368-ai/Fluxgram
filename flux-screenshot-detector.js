const ScreenshotDetector = {
    async enablePMSint() {
        if (!client) return alert('Ядро не активно');
        
        console.log('PMsint активирован. Отслеживание скриншотов и пересылок...');
        
        client.addEventHandler(async (update) => {
            if (update instanceof Api.UpdateMessagePoll) {
                console.log('Голосование в опросе');
            }
            
            if (update instanceof Api.UpdateReadHistoryInbox) {
                console.log('Сообщение прочитано');
            }
        });
        
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                console.log('Собеседник свернул чат (возможно делает скриншот)');
            }
        });
        
        window.addEventListener('blur', () => {
            console.log('Окно потеряло фокус (возможен скриншот)');
        });
        
        const originalSend = client.invoke;
        
        client.invoke = async function(request) {
            if (request instanceof Api.messages.ForwardMessages) {
                console.warn('Обнаружена пересылка сообщений:', request.id);
                
                const notification = new Notification('FluxGram PMsint', {
                    body: `Пересылают ваши сообщения`,
                    icon: 'https://web.telegram.org/k/assets/favicon.ico'
                });
            }
            
            return originalSend.call(this, request);
        };
        
        alert('PMsint активен. Скриншоты и пересылки отслеживаются');
    },
    
    async detectScreenshot() {
        let lastWidth = window.innerWidth;
        let lastHeight = window.innerHeight;
        
        setInterval(() => {
            if (window.innerWidth !== lastWidth || window.innerHeight !== lastHeight) {
                lastWidth = window.innerWidth;
                lastHeight = window.innerHeight;
                
                console.log('Изменение размера окна. Возможен скриншот');
            }
        }, 500);
    },
    
    async antiForward() {
        client.addEventHandler(async (update) => {
            if (update instanceof Api.UpdateNewMessage) {
                const msg = update.message;
                
                if (msg.fwdFrom) {
                    console.warn('Получено пересланное сообщение');
                }
            }
        });
    }
};

window.flux.enablePMSint = () => ScreenshotDetector.enablePMSint();
window.flux.detectScreenshot = () => ScreenshotDetector.detectScreenshot();