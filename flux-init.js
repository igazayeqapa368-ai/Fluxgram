window.onload = () => {
    setTimeout(() => {
        initFlux().catch(e => console.log('Ошибка инициализации:', e));
    }, 3000);
};
