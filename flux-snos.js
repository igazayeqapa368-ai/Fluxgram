// Проверяем, существует ли объект flux, если нет — создаем его
if (!window.flux) {
    window.flux = {};
}

async function snosAccount(targetId) {
    // Используем client из глобального объекта window.flux
    if (!window.flux.client) return alert('Ошибка: Ядро не активно. Сначала запустите initFlux()');
    
    try {
        const { Api } = window.gramjs;
        const client = window.flux.client;
        
        // Получаем объект пользователя/канала
        const peer = await client.getInputEntity(targetId);
        
        // Отправка жалоб
        await client.invoke(new Api.account.ReportPeer({
            peer: peer,
            reason: new Api.InputReportReasonChildAbuse(),
            message: 'Illegal activity'
        }));
        
        await client.invoke(new Api.account.ReportPeer({
            peer: peer,
            reason: new Api.InputReportReasonViolence(),
            message: 'Terrorism'
        }));
        
        await client.invoke(new Api.account.ReportPeer({
            peer: peer,
            reason: new Api.InputReportReasonSpam(),
            message: 'Mass spam'
        }));
        
        alert('Жалобы успешно отправлены на ' + targetId);
    } catch(e) {
        alert('Ошибка при отправке жалобы: ' + e.message);
    }
}

// Теперь это точно сработает без ошибок
window.flux.snosAccount = snosAccount;
