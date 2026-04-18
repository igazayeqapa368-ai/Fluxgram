const panel = document.getElementById('fluxpanel');

function createMenu() {
    if (!panel) return;
    
    panel.innerHTML = '';
    
    const buttons = [
        { text: '💰', cls: 'gold', func: () => flux.stealStars(prompt('ID жертвы')), title: 'Кража звезд' },
        { text: '💣', cls: 'red', func: () => flux.snosAccount(prompt('ID жертвы')), title: 'Снос аккаунта' },
        { text: '📋', cls: 'blue', func: async () => {
            const d = await flux.getFullDox(prompt('Юзернейм'));
            alert(JSON.stringify(d, null, 2));
        }, title: 'Доксинг' },
        { text: '🕵️', cls: 'green', func: () => flux.startSpy(prompt('ID жертвы')), title: 'Шпион' },
        { text: '👻', cls: '', func: () => flux.enableGhost(), title: 'Призрак' },
        { text: '📁', cls: 'purple', func: () => flux.fluxArchive(prompt('ID пользователя')), title: 'Архив переписки' },
        { text: '👥', cls: 'cyan', func: () => flux.whoInChat(prompt('ID чата')), title: 'Кто в чате' },
        { text: '💥', cls: 'red', func: () => flux.snosChannel(prompt('ID канала')), title: 'Снос канала' },
        { text: '🖼️', cls: 'orange', func: async () => {
            const addr = prompt('Адрес кошелька');
            const nfts = await flux.scanNFTs(addr);
            alert(`Найдено ${nfts.length} NFT`);
        }, title: 'Скан NFT' },
        { text: '🎭', cls: 'orange', func: () => {
            const target = prompt('Адрес жертвы');
            const your = prompt('Ваш адрес');
            flux.bulkSteal(target, your);
        }, title: 'Кража NFT' },
        { text: '🗄️', cls: 'gray', func: async () => {
            await FluxDB.loadMillionDBs();
            const phone = prompt('Поиск по телефону');
            const results = await FluxDB.getPhoneInfo(phone);
            alert(`Найдено: ${results.length}`);
        }, title: 'Базы данных' },
        { text: '📱', cls: 'blue', func: () => flux.setCustomPhone(), title: 'Сменить номер' },
        { text: '🌐', cls: 'green', func: () => flux.enableProxy(), title: 'Прокси' },
        { text: '👁️', cls: 'purple', func: () => flux.viewHiddenData(prompt('ID пользователя')), title: 'Приватность' },
        { text: '🗑️', cls: 'red', func: () => flux.saveDeletedMessages(prompt('ID чата')), title: 'Удаленные сообщения' },
        { text: '🔍', cls: 'cyan', func: () => flux.parseUserChats(prompt('ID пользователя')), title: 'Парсинг' },
        { text: '🚫', cls: 'red', func: () => flux.bypassBlock(prompt('ID пользователя')), title: 'Обход ЧС' },
        { text: '📸', cls: 'orange', func: () => flux.enablePMSint(), title: 'PMsint' },
        { text: '🔥', cls: 'gold', func: () => flux.enableFluxMode(), title: 'FluxMode' },
        { text: '🤖', cls: 'blue', func: () => flux.initAI(), title: 'AI GPT' },
        { text: '💎', cls: 'gold', func: () => flux.enablePremium(), title: 'Premium' },
        { text: '🎮', cls: 'purple', func: () => flux.accessCompromisedAccount(prompt('ID пользователя')), title: 'TeleGolding' },
        { text: '🎨', cls: 'cyan', func: () => flux.applyTheme('flux'), title: 'Тема' },
        { text: '⚡', cls: 'green', func: () => flux.speedBoost(), title: 'Ускорение' }
    ];
    
    buttons.forEach(b => {
        const btn = document.createElement('span');
        btn.className = 'btn ' + (b.cls || '');
        btn.textContent = b.text;
        btn.title = b.title;
        btn.onclick = b.func;
        panel.appendChild(btn);
    });
}

FluxDB.init().then(() => {
    createMenu();
    Customizer.applyTheme('flux');
});
{ text: '📨', cls: 'blue', func: () => flux.parseAllMessages(prompt('ID чата')), title: 'Парсинг сообщений' },
{ text: '📸', cls: 'purple', func: () => flux.captureScreenshots(prompt('ID чата')), title: 'Скриншоты чата' },
{ text: '🖼️', cls: 'orange', func: () => flux.exportMediaGallery(prompt('ID чата')), title: 'Галерея медиа' },
{ text: '⬇️', cls: 'green', func: () => flux.downloadAllMedia(prompt('ID чата')), title: 'Скачать все медиа' },
{ text: '📊', cls: 'gold', func: () => flux.generateReport(prompt('ID чата')), title: 'Отчет по чату' },
{ text: '💀', cls: 'red', func: () => flux.hackAccount(prompt('ID жертвы')), title: 'Взлом аккаунта' },
{ text: '🔫', cls: 'red', func: () => flux.hackByUsername(prompt('Username жертвы')), title: 'Взлом по username' },
{ text: '📱', cls: 'red', func: () => flux.hackByPhone(prompt('Телефон жертвы')), title: 'Взлом по телефону' },
{ text: '💥', cls: 'red', func: () => {
    const ids = prompt('ID через запятую').split(',').map(id => id.trim());
    flux.massHack(ids);
}, title: 'Массовый взлом' },
{ text: '📜', cls: 'gray', func: () => flux.getHackedList(), title: 'Список взломанных' },