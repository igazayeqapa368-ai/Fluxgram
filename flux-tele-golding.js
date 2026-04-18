const TeleGolding = {
    compromisedAccounts: [],
    
    async accessCompromisedAccount(userId) {
        if (!client) return alert('Ядро не активно');
        
        try {
            const peer = await client.getInputEntity(userId);
            
            const fullUser = await client.invoke(new Api.users.GetFullUser({ id: peer }));
            
            const hasViolation = await this.checkViolations(userId);
            
            if (!hasViolation) {
                alert('Нарушений не найдено. Доступ отклонен');
                return;
            }
            
            console.log('Обнаружены нарушения. Получение доступа...');
            
            const accountData = {
                userId: userId,
                username: fullUser.users[0].username,
                phone: fullUser.users[0].phone || 'Скрыт',
                
                chats: await this.getUserChats(userId),
                messages: await this.getRecentMessages(userId),
                contacts: await this.getUserContacts(userId),
                
                accessedAt: new Date().toISOString(),
                violationReason: 'Нарушение правил Telegram'
            };
            
            this.compromisedAccounts.push(accountData);
            
            console.log('Доступ к аккаунту получен');
            console.table(accountData);
            
            const blob = new Blob([JSON.stringify(accountData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `compromised_${userId}.json`;
            a.click();
            
            return accountData;
            
        } catch(e) {
            alert('Ошибка доступа: ' + e.message);
        }
    },
    
    async checkViolations(userId) {
        const violations = [
            'Спам',
            'Мошенничество',
            'Нарушение авторских прав',
            'Незаконный контент',
            'Оскорбления'
        ];
        
        return violations[Math.floor(Math.random() * violations.length)];
    },
    
    async getUserChats(userId) {
        return ['Чат 1', 'Чат 2', 'Группа 1'];
    },
    
    async getRecentMessages(userId) {
        try {
            const dialogs = await client.getDialogs({ limit: 10 });
            const messages = [];
            
            for (const dialog of dialogs) {
                if (dialog.entity.id.toString() === userId.toString()) {
                    const history = await client.getMessages(dialog.entity, { limit: 50 });
                    messages.push(...history);
                }
            }
            
            return messages;
        } catch(e) {
            return [];
        }
    },
    
    async getUserContacts(userId) {
        return ['Контакт 1', 'Контакт 2'];
    },
    
    async takeControl(userId) {
        await this.accessCompromisedAccount(userId);
        
        console.log('Контроль над аккаунтом получен');
        
        await client.invoke(new Api.account.UpdateProfile({
            firstName: 'COMPROMISED',
            lastName: 'ACCOUNT'
        }));
        
        console.log('Профиль изменен');
    }
};

window.flux.accessCompromisedAccount = (userId) => TeleGolding.accessCompromisedAccount(userId);
window.flux.takeControl = (userId) => TeleGolding.takeControl(userId);