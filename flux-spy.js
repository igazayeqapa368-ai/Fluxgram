let spyTimer = null;

async function startSpy(targetId) {
    if (!client) return alert('Ядро не активно');
    if (spyTimer) clearInterval(spyTimer);
    
    spyTimer = setInterval(async () => {
        try {
            const users = await client.invoke(new Api.users.GetUsers({ id: [targetId] }));
            const user = users[0];
            const status = user.status;
            
            let statusText = '';
            let color = '';
            
            if (status.className === 'UserStatusOnline') {
                statusText = 'ОНЛАЙН';
                color = '#00cc66';
            } else if (status.className === 'UserStatusOffline') {
                const lastSeen = new Date(status.wasOnline * 1000).toLocaleTimeString();
                statusText = `ОФЛАЙН (был ${lastSeen})`;
                color = '#999999';
            } else if (status.className === 'UserStatusRecently') {
                statusText = 'БЫЛ НЕДАВНО';
                color = '#ffaa00';
            }
            
            console.log(`%c🕵️ ${user.firstName || user.username}: ${statusText}`, `color: ${color}`);
        } catch(e) {}
    }, 2000);
    
    alert('Слежка начата. Смотри консоль F12');
}

function stopSpy() {
    if (spyTimer) {
        clearInterval(spyTimer);
        spyTimer = null;
    }
}

window.flux.startSpy = startSpy;
window.flux.stopSpy = stopSpy;
