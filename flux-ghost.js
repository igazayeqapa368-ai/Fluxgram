async function enableGhost() {
    if (!client) return alert('Ядро не активно');
    
    await client.invoke(new Api.account.UpdateStatus({ offline: true }));
    await client.invoke(new Api.account.SetPrivacy({
        key: new Api.InputPrivacyKeyStatusTimestamp(),
        rules: [new Api.InputPrivacyValueDisallowAll()]
    }));
    
    alert('Режим призрака активен. Ты невидим');
}

window.flux.enableGhost = enableGhost;
