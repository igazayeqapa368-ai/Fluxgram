async function getFullDox(username) {
    if (!client) return alert('Ядро не активно');
    
    try {
        const resolved = await client.invoke(new Api.contacts.ResolveUsername({ username }));
        const user = resolved.users[0];
        const full = await client.invoke(new Api.users.GetFullUser({ id: user.id }));
        
        const phoneFind = await client.invoke(new Api.contacts.ImportContacts({
            contacts: [{
                clientId: BigInt(Date.now()),
                phone: '',
                firstName: user.firstName || '',
                lastName: user.lastName || ''
            }]
        })).catch(() => null);
        
        const dox = {
            id: user.id,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone || 'Скрыт',
            bio: full.fullUser.about || 'Нет',
            premium: full.fullUser.premium ? 'Да' : 'Нет',
            commonGroups: resolved.chats.length,
            lastSeen: user.status?.wasOnline ? new Date(user.status.wasOnline * 1000).toLocaleString() : 'Недавно',
            isBot: user.bot || false,
            restricted: user.restricted || false
        };
        
        return dox;
    } catch(e) {
        alert('Ошибка: ' + e.message);
        return null;
    }
}

window.flux.getFullDox = getFullDox;
