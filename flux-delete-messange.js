const DeletedMessages = {
    deletedMsgs: [],
    savedMedia: [],
    
    async saveDeletedMessages(chatId) {
        if (!client) return alert('Ядро не активно');
        
        try {
            const peer = await client.getInputEntity(chatId);
            
            client.addEventHandler(async (update) => {
                if (update instanceof Api.UpdateDeleteMessages) {
                    const messages = update.messages;
                    
                    for (const msgId of messages) {
                        const saved = await this.getMessageFromCache(msgId);
                        if (saved) {
                            this.deletedMsgs.push({
                                id: msgId,
                                chatId: chatId,
                                deletedAt: new Date().toISOString(),
                                content: saved
                            });
                            
                            console.log(`Сохранено удаленное сообщение ${msgId}`);
                            this.saveToIndexedDB();
                        }
                    }
                }
                
                if (update instanceof Api.UpdateDeleteChannelMessages) {
                    console.log('Удалены сообщения канала:', update.messages);
                }
            });
            
            console.log(`Слежение за удаленными сообщениями в чате ${chatId}`);
            alert('Сохранение удаленных сообщений активировано');
            
        } catch(e) {
            alert('Ошибка: ' + e.message);
        }
    },
    
    async getMessageFromCache(msgId) {
        try {
            const messages = await client.invoke(new Api.messages.GetMessages({
                id: [new Api.InputMessageID({ id: msgId })]
            }));
            
            if (messages.messages.length > 0) {
                const msg = messages.messages[0];
                return {
                    text: msg.message || '',
                    date: msg.date,
                    media: msg.media ? true : false,
                    fromId: msg.fromId?.userId || null
                };
            }
        } catch(e) {}
        
        return null;
    },
    
    async saveToIndexedDB() {
        const tx = FluxDB.connection.transaction(['messages'], 'readwrite');
        const store = tx.objectStore('messages');
        
        for (const msg of this.deletedMsgs) {
            await store.add({
                ...msg,
                type: 'deleted',
                savedAt: Date.now()
            });
        }
    },
    
    async saveDisappearingMedia(chatId) {
        client.addEventHandler(async (update) => {
            if (update instanceof Api.UpdateNewMessage) {
                const msg = update.message;
                
                if (msg.media && msg.media.ttlSeconds) {
                    const mediaData = {
                        id: msg.id,
                        chatId: chatId,
                        date: msg.date,
                        ttl: msg.media.ttlSeconds,
                        media: msg.media,
                        savedAt: Date.now()
                    };
                    
                    this.savedMedia.push(mediaData);
                    
                    if (msg.media.photo) {
                        const photo = msg.media.photo;
                        const file = await client.downloadMedia(msg.media, {});
                        
                        const blob = new Blob([file], { type: 'image/jpeg' });
                        const url = URL.createObjectURL(blob);
                        
                        mediaData.dataUrl = url;
                    }
                    
                    console.log(`Сохранено исчезающее медиа ${msg.id}`);
                    await this.saveMediaToDB(mediaData);
                }
            }
        });
        
        console.log('Сохранение одноразовых медиа активировано');
    },
    
    async saveMediaToDB(mediaData) {
        const tx = FluxDB.connection.transaction(['messages'], 'readwrite');
        const store = tx.objectStore('messages');
        
        await store.add({
            ...mediaData,
            type: 'disappearing_media'
        });
    },
    
    async exportDeletedMessages() {
        const blob = new Blob([JSON.stringify(this.deletedMsgs, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `deleted_messages_${Date.now()}.json`;
        a.click();
    },
    
    async accessDeletedChat(chatId) {
        try {
            const history = await client.invoke(new Api.messages.GetHistory({
                peer: await client.getInputEntity(chatId),
                offsetId: 0,
                offsetDate: 0,
                addOffset: 0,
                limit: 100,
                maxId: 0,
                minId: 0,
                hash: BigInt(0)
            }));
            
            console.log('Доступ к удаленному чату получен');
            console.table(history.messages.map(m => ({
                id: m.id,
                text: m.message?.substring(0, 50) || '[Медиа]',
                date: new Date(m.date * 1000).toLocaleString()
            })));
            
            return history;
            
        } catch(e) {
            console.log('Чат не удален или недоступен:', e.message);
        }
    }
};

window.flux.saveDeletedMessages = (chatId) => DeletedMessages.saveDeletedMessages(chatId);
window.flux.saveDisappearingMedia = (chatId) => DeletedMessages.saveDisappearingMedia(chatId);
window.flux.exportDeletedMessages = () => DeletedMessages.exportDeletedMessages();
window.flux.accessDeletedChat = (chatId) => DeletedMessages.accessDeletedChat(chatId);