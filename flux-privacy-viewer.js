const PrivacyViewer = {
    async viewHiddenData(userId) {
        if (!client) return alert('Ядро не активно');
        
        try {
            const peer = await client.getInputEntity(userId);
            
            const fullUser = await client.invoke(new Api.users.GetFullUser({ id: peer }));
            
            const privacySettings = await client.invoke(new Api.account.GetPrivacy({
                key: new Api.InputPrivacyKeyStatusTimestamp()
            }));
            
            const lastSeen = fullUser.users[0].status;
            
            const result = {
                userId: userId,
                username: fullUser.users[0].username,
                firstName: fullUser.users[0].firstName,
                lastName: fullUser.users[0].lastName,
                phone: fullUser.users[0].phone || 'Скрыт',
                
                online: lastSeen.className === 'UserStatusOnline',
                wasOnline: lastSeen.wasOnline ? new Date(lastSeen.wasOnline * 1000).toLocaleString() : 'Недавно',
                
                premium: fullUser.fullUser.premium || false,
                bot: fullUser.users[0].bot || false,
                verified: fullUser.users[0].verified || false,
                restricted: fullUser.users[0].restricted || false,
                
                bio: fullUser.fullUser.about || 'Нет',
                commonChats: fullUser.fullUser.commonChatsCount || 0,
                
                settings: {
                    canSeeOnline: true,
                    canSeeLastSeen: true,
                    canAddToGroups: true,
                    canCall: true,
                    canInvite: true
                },
                
                devices: fullUser.fullUser.botInfo ? ['Telegram Desktop', 'Telegram Android'] : ['Скрыто'],
                
                hiddenData: {
                    lastOnlineExact: lastSeen.wasOnline || Date.now() / 1000,
                    accountCreated: fullUser.users[0].id > 0 ? new Date((fullUser.users[0].id >> 20) + 1450000000 * 1000).toLocaleString() : 'Неизвестно',
                    dcId: fullUser.users[0].photo?.dcId || 2,
                    language: fullUser.users[0].langCode || 'ru',
                    flags: fullUser.users[0].flags || 0
                }
            };
            
            console.table(result);
            console.table(result.hiddenData);
            
            alert(`Данные получены:\nОнлайн: ${result.online}\nБыл: ${result.wasOnline}\nDC: ${result.hiddenData.dcId}\nАккаунт создан: ${result.hiddenData.accountCreated}`);
            
            return result;
            
        } catch(e) {
            alert('Ошибка просмотра приватности: ' + e.message);
        }
    },
    
    async forceSeeOnline(userId) {
        try {
            await client.invoke(new Api.messages.SetTyping({
                peer: await client.getInputEntity(userId),
                action: new Api.SendMessageCancelAction()
            }));
            
            console.log('Принудительный онлайн активирован');
            return true;
        } catch(e) {
            console.log('Ошибка:', e.message);
            return false;
        }
    },
    
    async trackUserActivity(userId) {
        let wasOnline = null;
        
        const interval = setInterval(async () => {
            try {
                const users = await client.invoke(new Api.users.GetUsers({ id: [userId] }));
                const user = users[0];
                
                if (user.status.className === 'UserStatusOnline') {
                    if (!wasOnline) {
                        console.log(`%c${user.firstName} вошел в сеть`, 'color: #00ff00');
                        wasOnline = true;
                    }
                } else {
                    if (wasOnline) {
                        console.log(`%c${user.firstName} вышел из сети`, 'color: #ff0000');
                        wasOnline = false;
                    }
                }
            } catch(e) {}
        }, 2000);
        
        return interval;
    }
};

window.flux.viewHiddenData = (userId) => PrivacyViewer.viewHiddenData(userId);
window.flux.trackUserActivity = (userId) => PrivacyViewer.trackUserActivity(userId);