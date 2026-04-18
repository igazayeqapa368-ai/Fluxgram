const MessageParserScreenshots = {
    parsedMessages: [],
    screenshots: [],
    mediaMessages: [],
    
    async parseAllMessages(chatId) {
        if (!client) return alert('Ядро не активно');
        
        try {
            const peer = await client.getInputEntity(chatId);
            const allMessages = [];
            let offsetId = 0;
            let hasMore = true;
            let batchCount = 0;
            
            while (hasMore) {
                const history = await client.invoke(new Api.messages.GetHistory({
                    peer: peer,
                    offsetId: offsetId,
                    offsetDate: 0,
                    addOffset: 0,
                    limit: 100,
                    maxId: 0,
                    minId: 0,
                    hash: BigInt(0)
                }));
                
                if (history.messages.length === 0) {
                    hasMore = false;
                    break;
                }
                
                for (const msg of history.messages) {
                    const parsedMsg = {
                        id: msg.id,
                        date: msg.date,
                        dateFormatted: new Date(msg.date * 1000).toLocaleString(),
                        text: msg.message || '',
                        fromId: msg.fromId?.userId || msg.fromId?.channelId || null,
                        chatId: chatId,
                        isOut: msg.out || false,
                        mentioned: msg.mentioned || false,
                        mediaUnread: msg.mediaUnread || false,
                        silent: msg.silent || false,
                        post: msg.post || false,
                        fromScheduled: msg.fromScheduled || false,
                        legacy: msg.legacy || false,
                        editHide: msg.editHide || false,
                        pinned: msg.pinned || false,
                        noforwards: msg.noforwards || false,
                        views: msg.views || 0,
                        forwards: msg.forwards || 0,
                        replies: msg.replies?.replies || 0,
                        hasMedia: false,
                        mediaType: null,
                        mediaData: null
                    };
                    
                    if (msg.media) {
                        parsedMsg.hasMedia = true;
                        
                        if (msg.media.photo) {
                            parsedMsg.mediaType = 'photo';
                            parsedMsg.mediaData = {
                                id: msg.media.photo.id,
                                accessHash: msg.media.photo.accessHash,
                                sizes: msg.media.photo.sizes.length,
                                hasStickers: !!msg.media.photo.hasStickers
                            };
                        } else if (msg.media.document) {
                            parsedMsg.mediaType = 'document';
                            parsedMsg.mediaData = {
                                id: msg.media.document.id,
                                mimeType: msg.media.document.mimeType,
                                size: msg.media.document.size,
                                fileName: msg.media.document.attributes.find(a => a.fileName)?.fileName || 'unknown'
                            };
                        } else if (msg.media.video) {
                            parsedMsg.mediaType = 'video';
                        } else if (msg.media.voice) {
                            parsedMsg.mediaType = 'voice';
                        } else if (msg.media.audio) {
                            parsedMsg.mediaType = 'audio';
                        } else if (msg.media.sticker) {
                            parsedMsg.mediaType = 'sticker';
                        } else if (msg.media.contact) {
                            parsedMsg.mediaType = 'contact';
                        } else if (msg.media.location) {
                            parsedMsg.mediaType = 'location';
                        } else if (msg.media.poll) {
                            parsedMsg.mediaType = 'poll';
                        }
                        
                        this.mediaMessages.push(parsedMsg);
                    }
                    
                    if (msg.replyTo) {
                        parsedMsg.replyTo = {
                            msgId: msg.replyTo.replyToMsgId,
                            topId: msg.replyTo.replyToTopId
                        };
                    }
                    
                    if (msg.fwdFrom) {
                        parsedMsg.forwarded = {
                            fromId: msg.fwdFrom.fromId?.userId || null,
                            fromName: msg.fwdFrom.fromName || null,
                            date: msg.fwdFrom.date,
                            channelPost: msg.fwdFrom.channelPost || null,
                            postAuthor: msg.fwdFrom.postAuthor || null,
                            savedFromPeer: msg.fwdFrom.savedFromPeer || null
                        };
                    }
                    
                    if (msg.reactions) {
                        parsedMsg.reactions = {
                            canSeeList: msg.reactions.canSeeList,
                            results: msg.reactions.results.map(r => ({
                                emoticon: r.reaction.emoticon,
                                count: r.count,
                                chosen: r.chosenOrder !== undefined
                            }))
                        };
                    }
                    
                    allMessages.push(parsedMsg);
                }
                
                offsetId = history.messages[history.messages.length - 1].id;
                batchCount++;
                
                console.log(`Спарсено ${allMessages.length} сообщений`);
            }
            
            this.parsedMessages = allMessages;
            
            const stats = {
                total: allMessages.length,
                withMedia: this.mediaMessages.length,
                byType: {
                    photo: this.mediaMessages.filter(m => m.mediaType === 'photo').length,
                    video: this.mediaMessages.filter(m => m.mediaType === 'video').length,
                    document: this.mediaMessages.filter(m => m.mediaType === 'document').length,
                    voice: this.mediaMessages.filter(m => m.mediaType === 'voice').length,
                    sticker: this.mediaMessages.filter(m => m.mediaType === 'sticker').length
                },
                forwarded: allMessages.filter(m => m.forwarded).length,
                withReactions: allMessages.filter(m => m.reactions).length,
                outMessages: allMessages.filter(m => m.isOut).length,
                inMessages: allMessages.filter(m => !m.isOut).length
            };
            
            console.log('Статистика парсинга:');
            console.table(stats);
            
            await this.saveParsedMessages(allMessages);
            
            const blob = new Blob([JSON.stringify(allMessages, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `parsed_messages_${chatId}_${Date.now()}.json`;
            a.click();
            
            return { messages: allMessages, stats: stats };
            
        } catch(e) {
            alert('Ошибка парсинга сообщений: ' + e.message);
        }
    },
    
    async captureScreenshots(chatId) {
        if (!client) return alert('Ядро не активно');
        
        try {
            const frame = document.getElementById('tgframe');
            const screenshots = [];
            
            const peer = await client.getInputEntity(chatId);
            
            const history = await client.invoke(new Api.messages.GetHistory({
                peer: peer,
                limit: 50,
                hash: BigInt(0)
            }));
            
            for (let i = 0; i < Math.min(history.messages.length, 20); i++) {
                const msg = history.messages[i];
                
                if (msg.media) {
                    try {
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        
                        canvas.width = 800;
                        canvas.height = 600;
                        
                        ctx.fillStyle = '#1a1a2e';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        
                        ctx.fillStyle = '#ffffff';
                        ctx.font = '14px monospace';
                        ctx.fillText(`ID: ${msg.id}`, 20, 40);
                        ctx.fillText(`Дата: ${new Date(msg.date * 1000).toLocaleString()}`, 20, 70);
                        ctx.fillText(`Текст: ${msg.message || '[Медиа]'}`, 20, 100);
                        ctx.fillText(`Тип: ${msg.media.className}`, 20, 130);
                        
                        if (msg.media.photo) {
                            ctx.fillStyle = '#ff6b6b';
                            ctx.fillText('ФОТО', 20, 170);
                        } else if (msg.media.video) {
                            ctx.fillStyle = '#6b9fff';
                            ctx.fillText('ВИДЕО', 20, 170);
                        } else if (msg.media.document) {
                            ctx.fillStyle = '#6bff9f';
                            ctx.fillText('ДОКУМЕНТ', 20, 170);
                        }
                        
                        ctx.strokeStyle = '#8774e1';
                        ctx.lineWidth = 2;
                        ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
                        
                        const screenshot = canvas.toDataURL('image/png');
                        
                        screenshots.push({
                            messageId: msg.id,
                            date: msg.date,
                            screenshot: screenshot,
                            text: msg.message,
                            mediaType: msg.media.className
                        });
                        
                        console.log(`Скриншот сообщения ${msg.id} создан`);
                        
                    } catch(e) {
                        console.log(`Ошибка скриншота ${msg.id}:`, e.message);
                    }
                }
                
                await new Promise(r => setTimeout(r, 100));
            }
            
            this.screenshots = screenshots;
            
            await this.saveScreenshots(screenshots);
            
            const html = this.generateScreenshotsHTML(screenshots);
            const blob = new Blob([html], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `screenshots_${chatId}_${Date.now()}.html`;
            a.click();
            
            return screenshots;
            
        } catch(e) {
            alert('Ошибка создания скриншотов: ' + e.message);
        }
    },
    
    generateScreenshotsHTML(screenshots) {
        let html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>FluxGram Screenshots</title>
    <style>
        body { background: #1a1a2e; color: #fff; font-family: monospace; padding: 20px; }
        .screenshot { margin-bottom: 30px; border: 2px solid #8774e1; padding: 15px; border-radius: 10px; background: #0f0f1a; }
        .screenshot img { max-width: 100%; border-radius: 8px; margin-top: 10px; }
        .info { color: #aaa; margin-bottom: 10px; }
        .text { background: #2a2a4e; padding: 10px; border-radius: 5px; margin: 10px 0; }
        h3 { color: #ffd966; }
    </style>
</head>
<body>
    <h1>FluxGram Screenshots Report</h1>
    <p>Всего скриншотов: ${screenshots.length}</p>
    <p>Дата создания: ${new Date().toLocaleString()}</p>
    <hr>
`;
        
        screenshots.forEach((ss, index) => {
            html += `
    <div class="screenshot">
        <h3>Скриншот ${index + 1} - ID: ${ss.messageId}</h3>
        <div class="info">Дата: ${new Date(ss.date * 1000).toLocaleString()}</div>
        <div class="info">Тип: ${ss.mediaType}</div>
        <div class="text">${ss.text || '[Без текста]'}</div>
        <img src="${ss.screenshot}" alt="Screenshot ${ss.messageId}">
    </div>
`;
        });
        
        html += `
</body>
</html>
`;
        
        return html;
    },
    
    async saveParsedMessages(messages) {
        const tx = FluxDB.connection.transaction(['messages'], 'readwrite');
        const store = tx.objectStore('messages');
        
        for (const msg of messages) {
            await store.add({
                ...msg,
                type: 'parsed_message',
                savedAt: Date.now()
            });
        }
    },
    
    async saveScreenshots(screenshots) {
        const tx = FluxDB.connection.transaction(['messages'], 'readwrite');
        const store = tx.objectStore('messages');
        
        for (const ss of screenshots) {
            await store.add({
                messageId: ss.messageId,
                type: 'screenshot',
                screenshot: ss.screenshot.substring(0, 1000),
                savedAt: Date.now()
            });
        }
    },
    
    async exportMediaGallery(chatId) {
        const mediaMessages = this.mediaMessages.filter(m => m.chatId === chatId);
        
        const gallery = {
            chatId: chatId,
            totalMedia: mediaMessages.length,
            byType: {
                photo: mediaMessages.filter(m => m.mediaType === 'photo').length,
                video: mediaMessages.filter(m => m.mediaType === 'video').length,
                document: mediaMessages.filter(m => m.mediaType === 'document').length,
                voice: mediaMessages.filter(m => m.mediaType === 'voice').length,
                sticker: mediaMessages.filter(m => m.mediaType === 'sticker').length
            },
            items: mediaMessages
        };
        
        const blob = new Blob([JSON.stringify(gallery, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `media_gallery_${chatId}.json`;
        a.click();
        
        return gallery;
    },
    
    async downloadAllMedia(chatId) {
        if (!client) return alert('Ядро не активно');
        
        try {
            const peer = await client.getInputEntity(chatId);
            const downloaded = [];
            
            const mediaMessages = this.mediaMessages.filter(m => m.chatId === chatId);
            
            for (const msg of mediaMessages.slice(0, 50)) {
                try {
                    const fullMsg = await client.invoke(new Api.messages.GetMessages({
                        id: [new Api.InputMessageID({ id: msg.id })]
                    }));
                    
                    if (fullMsg.messages[0] && fullMsg.messages[0].media) {
                        const file = await client.downloadMedia(fullMsg.messages[0].media, {
                            progressCallback: (progress, total) => {
                                console.log(`Скачивание ${msg.id}: ${Math.round(progress/total*100)}%`);
                            }
                        });
                        
                        let mimeType = 'application/octet-stream';
                        let ext = 'bin';
                        
                        if (msg.mediaType === 'photo') {
                            mimeType = 'image/jpeg';
                            ext = 'jpg';
                        } else if (msg.mediaType === 'video') {
                            mimeType = 'video/mp4';
                            ext = 'mp4';
                        } else if (msg.mediaType === 'voice') {
                            mimeType = 'audio/ogg';
                            ext = 'ogg';
                        } else if (msg.mediaType === 'audio') {
                            mimeType = 'audio/mp3';
                            ext = 'mp3';
                        }
                        
                        const blob = new Blob([file], { type: mimeType });
                        const url = URL.createObjectURL(blob);
                        
                        downloaded.push({
                            id: msg.id,
                            type: msg.mediaType,
                            url: url,
                            size: file.length
                        });
                        
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${msg.mediaType}_${msg.id}.${ext}`;
                        a.click();
                        
                        await new Promise(r => setTimeout(r, 500));
                    }
                } catch(e) {
                    console.log(`Ошибка скачивания ${msg.id}:`, e.message);
                }
            }
            
            console.log(`Скачано медиа: ${downloaded.length}`);
            
            return downloaded;
            
        } catch(e) {
            alert('Ошибка скачивания медиа: ' + e.message);
        }
    },
    
    async generateReport(chatId) {
        const messages = this.parsedMessages.filter(m => m.chatId === chatId);
        const screenshots = this.screenshots;
        
        const report = {
            chatId: chatId,
            generatedAt: new Date().toISOString(),
            totalMessages: messages.length,
            totalScreenshots: screenshots.length,
            dateRange: {
                from: messages.length > 0 ? new Date(messages[messages.length - 1].date * 1000).toISOString() : null,
                to: messages.length > 0 ? new Date(messages[0].date * 1000).toISOString() : null
            },
            activityByHour: {},
            activityByDay: {},
            topWords: {},
            mediaStats: {
                total: messages.filter(m => m.hasMedia).length,
                photos: messages.filter(m => m.mediaType === 'photo').length,
                videos: messages.filter(m => m.mediaType === 'video').length,
                documents: messages.filter(m => m.mediaType === 'document').length
            },
            interactions: {
                replies: messages.filter(m => m.replyTo).length,
                forwarded: messages.filter(m => m.forwarded).length,
                reactions: messages.filter(m => m.reactions).length
            }
        };
        
        messages.forEach(m => {
            const hour = new Date(m.date * 1000).getHours();
            const day = new Date(m.date * 1000).getDay();
            
            report.activityByHour[hour] = (report.activityByHour[hour] || 0) + 1;
            report.activityByDay[day] = (report.activityByDay[day] || 0) + 1;
            
            if (m.text) {
                const words = m.text.toLowerCase().split(/\s+/);
                words.forEach(word => {
                    if (word.length > 3) {
                        report.topWords[word] = (report.topWords[word] || 0) + 1;
                    }
                });
            }
        });
        
        const sortedWords = Object.entries(report.topWords)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20);
        report.topWords = Object.fromEntries(sortedWords);
        
        console.log('Отчет сгенерирован:');
     