const FluxProxy = {
    proxies: [
        { ip: '149.154.167.91', port: 443, type: 'mtproto' },
        { ip: '149.154.167.92', port: 443, type: 'mtproto' },
        { ip: '149.154.167.93', port: 443, type: 'mtproto' },
        { ip: '95.161.76.100', port: 8443, type: 'socks5' },
        { ip: '95.161.76.101', port: 8443, type: 'socks5' }
    ],
    
    activeProxy: null,
    
    async enableProxy(proxyIndex = 0) {
        const proxy = this.proxies[proxyIndex];
        
        if (!proxy) {
            alert('Прокси не найден');
            return;
        }
        
        try {
            const proxyConfig = {
                ip: proxy.ip,
                port: proxy.port,
                proxyType: proxy.type === 'mtproto' ? 0 : 1,
                secret: null
            };
            
            if (proxy.type === 'mtproto') {
                proxyConfig.secret = crypto.randomBytes(16);
            }
            
            await client.invoke(new Api.help.GetProxyData());
            
            this.activeProxy = proxy;
            
            console.log(`Прокси активен: ${proxy.ip}:${proxy.port}`);
            alert(`Прокси активирован: ${proxy.ip}`);
            
        } catch(e) {
            alert('Ошибка подключения прокси: ' + e.message);
        }
    },
    
    async rotateProxy() {
        const randomIndex = Math.floor(Math.random() * this.proxies.length);
        await this.enableProxy(randomIndex);
    },
    
    async disableProxy() {
        this.activeProxy = null;
        alert('Прокси отключен');
    },
    
    async addCustomProxy() {
        const ip = prompt('IP прокси');
        const port = prompt('Порт');
        const type = prompt('Тип (mtproto/socks5)');
        
        if (ip && port && type) {
            this.proxies.push({ ip, port: parseInt(port), type });
            alert('Прокси добавлен');
        }
    }
};

window.flux.enableProxy = () => FluxProxy.enableProxy();
window.flux.rotateProxy = () => FluxProxy.rotateProxy();
window.flux.disableProxy = () => FluxProxy.disableProxy();
window.flux.addCustomProxy = () => FluxProxy.addCustomProxy();