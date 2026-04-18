const FluxMode = {
    enabled: false,
    features: [],
    
    async enableFluxMode() {
        this.enabled = true;
        
        this.features = [
            'Скрытый онлайн',
            'Чтение без отметки',
            'Сохранение удаленных',
            'Вечные медиа',
            'Обход блокировок',
            'Парсинг аккаунтов',
            'Детектор скриншотов',
            'AI анализ',
            'Премиум функции'
        ];
        
        await PrivacyViewer.forceSeeOnline('me');
        await DeletedMessages.saveDeletedMessages('me');
        await DeletedMessages.saveDisappearingMedia('me');
        await AccountParser.bypassRestrictions();
        await ScreenshotDetector.enablePMSint();
        await PremiumFeatures.enablePremium();
        
        console.log('FluxMode активирован');
        console.log('Активные функции:', this.features);
        
        alert('FluxMode активирован. Все продвинутые функции включены');
    },
    
    async disableFluxMode() {
        this.enabled = false;
        this.features = [];
        console.log('FluxMode отключен');
    },
    
    async getFluxStatus() {
        return {
            enabled: this.enabled,
            features: this.features,
            activeTime: Date.now()
        };
    }
};

window.flux.enableFluxMode = () => FluxMode.enableFluxMode();
window.flux.disableFluxMode = () => FluxMode.disableFluxMode();