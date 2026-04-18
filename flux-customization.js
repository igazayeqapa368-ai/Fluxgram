const Customizer = {
    themes: {
        dark: {
            bg: '#0f0f0f',
            text: '#ffffff',
            accent: '#8774e1'
        },
        flux: {
            bg: '#1a1a2e',
            text: '#e0e0e0',
            accent: '#ff6b6b'
        },
        matrix: {
            bg: '#000000',
            text: '#00ff00',
            accent: '#00cc00'
        },
        neon: {
            bg: '#0a0a0a',
            text: '#ffffff',
            accent: '#ff00ff'
        }
    },
    
    async applyTheme(themeName) {
        const theme = this.themes[themeName] || this.themes.flux;
        
        const style = document.createElement('style');
        style.id = 'flux-theme';
        style.textContent = `
            #tgframe {
                filter: brightness(0.9) contrast(1.1);
            }
            
            body {
                background: ${theme.bg} !important;
            }
            
            #fluxpanel {
                background: ${theme.bg}dd !important;
                color: ${theme.text} !important;
                border-color: ${theme.accent} !important;
            }
            
            .btn {
                background: ${theme.accent}22 !important;
                color: ${theme.text} !important;
            }
            
            .btn:hover {
                background: ${theme.accent}44 !important;
            }
        `;
        
        const oldStyle = document.getElementById('flux-theme');
        if (oldStyle) oldStyle.remove();
        
        document.head.appendChild(style);
        
        localStorage.setItem('flux_theme', themeName);
        
        console.log(`Тема ${themeName} применена`);
    },
    
    async customizeInterface() {
        const options = [
            'Скрыть панель',
            'Изменить прозрачность',
            'Сменить шрифт',
            'Изменить размер',
            'Скрыть аватарки',
            'Компактный режим'
        ];
        
        const choice = prompt('Выберите опцию:\n' + options.join('\n'));
        
        if (choice === '1') {
            document.getElementById('fluxpanel').style.display = 'none';
        } else if (choice === '2') {
            document.getElementById('fluxpanel').style.background = '#000000aa';
        } else if (choice === '3') {
            document.body.style.fontFamily = 'monospace';
        }
    },
    
    async speedBoost() {
        const frame = document.getElementById('tgframe');
        
        frame.style.willChange = 'transform';
        frame.style.transform = 'translateZ(0)';
        
        const originalPostMessage = frame.contentWindow.postMessage;
        
        console.log('Скорость работы увеличена');
    },
    
    async exportSettings() {
        const settings = {
            theme: localStorage.getItem('flux_theme'),
            premium: localStorage.getItem('flux_premium'),
            proxy: FluxProxy.activeProxy,
            customizations: {
                panelHidden: document.getElementById('fluxpanel').style.display === 'none'
            }
        };
        
        const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'flux_settings.json';
        a.click();
    },
    
    async importSettings(file) {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const settings = JSON.parse(e.target.result);
            
            if (settings.theme) {
                await this.applyTheme(settings.theme);
            }
            
            console.log('Настройки импортированы');
        };
        reader.readAsText(file);
    }
};

window.flux.applyTheme = (theme) => Customizer.applyTheme(theme);
window.flux.customizeInterface = () => Customizer.customizeInterface();
window.flux.speedBoost = () => Customizer.speedBoost();
window.flux.exportSettings = () => Customizer.exportSettings();