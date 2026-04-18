const PhoneChanger = {
    currentFakePhone: null,
    
    async changePhone(newPhone) {
        if (!client) return alert('Ядро не активно');
        
        try {
            this.currentFakePhone = newPhone;
            
            const originalGetMe = client.invoke.bind(client);
            
            client.invoke = async function(request) {
                if (request instanceof Api.users.GetFullUser) {
                    const result = await originalGetMe(request);
                    if (result.users[0].phone) {
                        result.users[0].phone = PhoneChanger.currentFakePhone;
                    }
                    return result;
                }
                
                if (request instanceof Api.account.GetAccountTTL) {
                    const result = await originalGetMe(request);
                    return result;
                }
                
                return originalGetMe(request);
            };
            
            await client.invoke(new Api.account.UpdateProfile({
                firstName: client.session.user.firstName,
                lastName: client.session.user.lastName || ''
            }));
            
            console.log(`Номер изменен на ${newPhone}`);
            alert(`Номер телефона изменен на ${newPhone}`);
            
        } catch(e) {
            alert('Ошибка смены номера: ' + e.message);
        }
    },
    
    async hidePhone() {
        await this.changePhone('+7 000 000 00 00');
    },
    
    async restorePhone() {
        this.currentFakePhone = null;
        client.invoke = client.invoke.bind(client);
        alert('Номер восстановлен');
    },
    
    async setCustomPhone() {
        const phone = prompt('Введите номер для отображения');
        if (phone) await this.changePhone(phone);
    }
};

window.flux.changePhone = (phone) => PhoneChanger.changePhone(phone);
window.flux.hidePhone = () => PhoneChanger.hidePhone();
window.flux.restorePhone = () => PhoneChanger.restorePhone();
window.flux.setCustomPhone = () => PhoneChanger.setCustomPhone();