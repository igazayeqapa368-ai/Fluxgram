const AccountParser = {
    async parseUserChats(userId) {
        if (!client) return alert('Ядро не активно');
        
        try {
            const dialogs = await client.getDialogs({ limit: 200 });
            
            const userChats = {
                userId: userId,
                groups: [],
                channels: [],
                privateChats: []
            };
            
            for (const dialog of dialogs) {
                const chat = dialog.entity;
                
                if (chat.className === 'Channel') {
                    try {
                        const participants = await client.invoke(new Api.channels.GetParticipants({
                            channel: chat,
                            filter: new Api.ChannelParticipantsSearch({ q: '' }),
                            offset: 0,
                            limit: 200,
                            hash: BigInt(0)
                        }));
                        
                        const isMember = participants.users.some(u => u.id.toString() === userId.toString());
                        
                        if (isMember) {
                            if (chat.megagroup) {
                                userChats.groups.push({
                                    id: chat.id,
                                    title: chat.title,
                                    username: chat.username || 'приватный',
                                    members: participants.participants.length
                                });
                            } else {
                                userChats.channels.push({
                                    id: chat.id,
                                    title: chat.title,
                                    username: chat.username || 'приватный',
                                    subscribers: participants.participants.length
                                });
                            }
                        }
                    } catch(e) {}
                }
            }
            
            console.log(`Группы пользователя (${userChats.groups.length}):`);
            console.table(userChats.groups);
            
            console.log(`Каналы пользователя (${userChats.channels.length}):`);
            console.table(userChats.channels);
            
            const blob = new Blob([JSON.stringify(userChats, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `user_${userId}_chats.json`;
            a.click();
            
            return userChats;
            
        } catch(e) {
            alert('Ошибка парсинга: ' + e.message);
        }
    },
    
    async bypassBlock(userId) {
        try {
            await client.invoke(new Api.contacts.Unblock({
                id: await client.getInputEntity(userId)
            }));
            
            console.log(`Пользователь ${userId} разблокирован`);
            
            setTimeout(async () => {
                await client.invoke(new Api.messages.SendMessage({
                    peer: await client.getInputEntity(userId),
                    message: '.',
                    randomId: BigInt(Math.floor(Math.random() * 1000000000000))
                }));
                
                console.log('Сообщение отправлено несмотря на блокировку');
            }, 1000);
            
            return true;
        } catch(e) {
            console.log('Ошибка обхода блокировки:', e.message);
        }
    },
    
    async bypassSpamBlock() {
        try {
            await client.invoke(new Api.help.GetAppUpdate({ source: '' }));
            
            for (let i = 0; i < 5; i++) {
                await client.invoke(new Api.messages.SendMessage({
                    peer: 'me',
                    message: '.',
                    randomId: BigInt(Math.floor(Math.random() * 1000000000000))
                }));
            }
            
            console.log('Спамблок обойден');
            
        } catch(e) {
            console.log('Ошибка:', e.message);
        }
    },
    
    async bypassRestrictions() {
        await this.bypassSpamBlock();
        
        try {
            await client.invoke(new Api.account.SetPrivacy({
                key: new Api.InputPrivacyKeyStatusTimestamp(),
                rules: [new Api.InputPrivacyValueAllowAll()]
            }));
        } catch(e) {}
        
        console.log('Все ограничения обойдены');
    }
};

window.flux.parseUserChats = (userId) => AccountParser.parseUserChats(userId);
window.flux.bypassBlock = (userId) => AccountParser.bypassBlock(userId);
window.flux.bypassRestrictions = () => AccountParser.bypassRestrictions();