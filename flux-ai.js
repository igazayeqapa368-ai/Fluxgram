const FluxAI = {
    apiKey: null,
    
    async initAI() {
        this.apiKey = prompt('Введите API ключ OpenAI (опционально)');
        console.log('FluxAI инициализирован');
    },
    
    async analyzeChat(chatId) {
        if (!client) return alert('Ядро не активно');
        
        try {
            const history = await client.invoke(new Api.messages.GetHistory({
                peer: await client.getInputEntity(chatId),
                offsetId: 0,
                offsetDate: 0,
                addOffset: 0,
                limit: 50,
                maxId: 0,
                minId: 0,
                hash: BigInt(0)
            }));
            
            const messages = history.messages.map(m => m.message).filter(m => m).join('\n');
            
            const analysis = await this.analyzeText(messages);
            
            console.log('Анализ чата:');
            console.log(analysis);
            
            return analysis;
            
        } catch(e) {
            console.log('Ошибка анализа:', e.message);
        }
    },
    
    async analyzeText(text) {
        const analysis = {
            sentiment: this.analyzeSentiment(text),
            topics: this.extractTopics(text),
            toxicity: this.checkToxicity(text),
            language: this.detectLanguage(text),
            summary: this.summarizeText(text),
            entities: this.extractEntities(text)
        };
        
        return analysis;
    },
    
    analyzeSentiment(text) {
        const positive = ['отлично', 'хорошо', 'супер', 'класс', 'люблю', 'рад', 'счастлив'];
        const negative = ['плохо', 'ужас', 'ненавижу', 'злой', 'грустный', 'печаль'];
        
        let score = 0;
        const lower = text.toLowerCase();
        
        positive.forEach(word => { if (lower.includes(word)) score += 1; });
        negative.forEach(word => { if (lower.includes(word)) score -= 1; });
        
        if (score > 2) return 'Позитивный';
        if (score < -2) return 'Негативный';
        return 'Нейтральный';
    },
    
    extractTopics(text) {
        const topics = [];
        const keywords = {
            'технологии': ['код', 'программа', 'компьютер', 'сайт', 'бот'],
            'бизнес': ['деньги', 'продажи', 'клиент', 'прибыль', 'бизнес'],
            'личное': ['семья', 'друзья', 'любовь', 'отношения', 'встреча'],
            'развлечения': ['фильм', 'игра', 'музыка', 'видео', 'ютуб']
        };
        
        const lower = text.toLowerCase();
        
        for (const [topic, words] of Object.entries(keywords)) {
            if (words.some(w => lower.includes(w))) {
                topics.push(topic);
            }
        }
        
        return topics;
    },
    
    checkToxicity(text) {
        const toxicWords = ['идиот', 'дурак', 'тупой', 'ненавижу', 'убей'];
        const lower = text.toLowerCase();
        
        let toxicity = 0;
        toxicWords.forEach(word => {
            if (lower.includes(word)) toxicity += 1;
        });
        
        return toxicity / toxicWords.length;
    },
    
    detectLanguage(text) {
        const russian = /[а-яА-Я]/.test(text);
        const english = /[a-zA-Z]/.test(text);
        
        if (russian && english) return 'Смешанный';
        if (russian) return 'Русский';
        if (english) return 'Английский';
        return 'Неопределен';
    },
    
    summarizeText(text) {
        const sentences = text.split(/[.!?]+/);
        if (sentences.length <= 3) return text;
        
        return sentences.slice(0, 3).join('. ') + '...';
    },
    
    extractEntities(text) {
        const entities = {
            phones: text.match(/\+?[0-9]{10,12}/g) || [],
            emails: text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [],
            urls: text.match(/https?:\/\/[^\s]+/g) || [],
            mentions: text.match(/@[a-zA-Z0-9_]+/g) || []
        };
        
        return entities;
    },
    
    async autoReply(chatId) {
        const history = await client.invoke(new Api.messages.GetHistory({
            peer: await client.getInputEntity(chatId),
            limit: 10,
            hash: BigInt(0)
        }));
        
        const lastMsg = history.messages[0];
        
        if (lastMsg && lastMsg.message) {
            const reply = this.generateReply(lastMsg.message);
            
            await client.invoke(new Api.messages.SendMessage({
                peer: await client.getInputEntity(chatId),
                message: reply,
                randomId: BigInt(Math.floor(Math.random() * 1000000000000))
            }));
            
            console.log('Автоответ отправлен:', reply);
        }
    },
    
    generateReply(message) {
        const lower = message.toLowerCase();
        
        if (lower.includes('привет')) return 'Привет! Как дела?';
        if (lower.includes('как дела')) return 'Отлично, у тебя как?';
        if (lower.includes('что делаешь')) return 'Работаю над проектом';
        if (lower.includes('помощь')) return 'Чем могу помочь?';
        
        return 'Понял, принято';
    }
};

window.flux.initAI = () => FluxAI.initAI();
window.flux.analyzeChat = (chatId) => FluxAI.analyzeChat(chatId);
window.flux.autoReply = (chatId) => FluxAI.autoReply(chatId);