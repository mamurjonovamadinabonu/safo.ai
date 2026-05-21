const app = {
    tg: window.Telegram ? window.Telegram.WebApp : null,
    currentUser: null,

    init() {
        if (this.tg) {
            this.tg.expand();
            this.tg.ready();
            if (this.tg.themeParams && this.tg.themeParams.bg_color) {
                document.documentElement.style.setProperty('--bg-color', this.tg.themeParams.bg_color);
            }
        }
        this.cacheDOM();
        this.bindEvents();
        this.checkLoginState();
    },

    cacheDOM() {
        this.loginScreen = document.getElementById('login-screen');
        this.mainApp = document.getElementById('main-app');
        this.loginForm = document.getElementById('login-form');
        this.userNameInput = document.getElementById('user-name');
        
        this.displayName = document.getElementById('display-name');
        this.profileNameDisplay = document.getElementById('profile-name-display');
        
        this.navItems = document.querySelectorAll('.nav-item');
        this.tabContents = document.querySelectorAll('.tab-content');
        this.screensContainer = document.querySelector('.screens-container');
        
        this.chatInput = document.getElementById('chat-input');
        this.chatSendBtn = document.getElementById('chat-send-btn');
        this.chatMessagesContainer = document.getElementById('chat-messages');
        this.cameraBtn = document.getElementById('camera-btn');
        this.cameraInput = document.getElementById('camera-input');

        // Dynamic Elements
        this.statStreaks = document.getElementById('stat-streaks');
        this.statScanned = document.getElementById('stat-scanned');
        this.skinTypeBadge = document.getElementById('skin-type-badge');
        this.allergenList = document.getElementById('allergen-list');
        this.homeAllergyAlert = document.getElementById('home-allergy-alert');
        this.hydrationVal = document.getElementById('hydration-val');
        this.oilinessVal = document.getElementById('oiliness-val');
    },

    bindEvents() {
        this.loginForm.addEventListener('submit', this.handleLogin.bind(this));
        
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.haptic('light');
                const target = item.getAttribute('data-target');
                this.switchTab(target);
            });
        });
        
        if(this.chatSendBtn && this.chatInput) {
            this.chatSendBtn.addEventListener('click', () => {
                this.haptic('medium');
                this.handleChatSend();
            });
            this.chatInput.addEventListener('keypress', (e) => {
                if(e.key === 'Enter') {
                    this.haptic('medium');
                    this.handleChatSend();
                }
            });
        }
        
        if (this.cameraBtn && this.cameraInput) {
            this.cameraBtn.addEventListener('click', () => {
                this.haptic('light');
                this.cameraInput.click();
            });
            this.cameraInput.addEventListener('change', this.handleImageUpload.bind(this));
        }
    },

    async handleLogin(e) {
        e.preventDefault();
        const name = this.userNameInput.value.trim();
        const telegram_id = (this.tg && this.tg.initDataUnsafe && this.tg.initDataUnsafe.user) 
            ? this.tg.initDataUnsafe.user.id.toString() 
            : 'test_user_' + Date.now();

        if(name) {
            try {
                const res = await fetch('/api/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ telegram_id, name })
                });
                const user = await res.json();
                this.currentUser = user;
                localStorage.setItem('safo_telegram_id', telegram_id);
                this.showMainApp();
            } catch (err) {
                this.showToast("Xatolik yuz berdi");
            }
        }
    },

    async checkLoginState() {
        let telegram_id = localStorage.getItem('safo_telegram_id');
        let name = "";
        
        if (this.tg && this.tg.initDataUnsafe && this.tg.initDataUnsafe.user) {
            telegram_id = this.tg.initDataUnsafe.user.id.toString();
            name = this.tg.initDataUnsafe.user.first_name || '';
        }

        if (telegram_id) {
            try {
                const res = await fetch(`/api/users/${telegram_id}`);
                const user = await res.json();
                if (user) {
                    this.currentUser = user;
                    localStorage.setItem('safo_telegram_id', telegram_id);
                    this.showMainApp();
                    return;
                } else if (name) {
                    // Auto register
                    const res2 = await fetch('/api/users', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ telegram_id, name })
                    });
                    this.currentUser = await res2.json();
                    localStorage.setItem('safo_telegram_id', telegram_id);
                    this.showMainApp();
                    return;
                }
            } catch (e) { console.error(e); }
        }

        // Show login if not authenticated
        this.loginScreen.classList.remove('hidden');
        this.loginScreen.classList.add('active');
        this.mainApp.classList.add('hidden');
        this.mainApp.classList.remove('active');
    },

    showMainApp() {
        this.loginScreen.classList.remove('active');
        this.loginScreen.classList.add('hidden');
        this.mainApp.classList.remove('hidden');
        this.mainApp.classList.add('active');
        
        this.updateUIWithUser();
        this.switchTab('home');
    },

    updateUIWithUser() {
        if (!this.currentUser) return;
        
        this.displayName.textContent = this.currentUser.name;
        this.profileNameDisplay.textContent = this.currentUser.name;
        
        this.statStreaks.textContent = this.currentUser.days_streaks || 0;
        this.statScanned.textContent = this.currentUser.products_scanned || 0;
        this.hydrationVal.textContent = this.currentUser.hydration_level || 0;
        this.oilinessVal.textContent = this.currentUser.oiliness_level || 0;
        
        this.skinTypeBadge.textContent = this.currentUser.skin_type || 'UNKNOWN';

        let allergens = [];
        try { allergens = JSON.parse(this.currentUser.allergens || '[]'); } catch(e){}
        
        if (allergens.length > 0) {
            this.allergenList.innerHTML = allergens.map(a => `
                <div class="allergen-item" style="background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.2); color: #fff; padding: 16px; border-radius: 16px; display: flex; align-items: center; gap: 12px; font-size: 13px; margin-bottom: 20px;">
                    <i class="ph-bold ph-warning" style="color: #ffca28; font-size:20px;"></i>
                    <span>${a}</span>
                </div>
            `).join('');
            this.homeAllergyAlert.style.display = 'flex';
        } else {
            this.allergenList.innerHTML = `
                <div class="allergen-item" style="background: transparent; border: 1px dashed #ddd; color: #fff; padding: 16px; border-radius: 16px; display: flex; align-items: center; gap: 12px; font-size: 13px; margin-bottom: 20px;">
                    <span>No allergens identified yet</span>
                </div>
            `;
            this.homeAllergyAlert.style.display = 'none';
        }
    },

    switchTab(tabId) {
        this.navItems.forEach(item => {
            item.classList.remove('active');
            if(item.getAttribute('data-target') === tabId) {
                item.classList.add('active');
            }
        });

        this.tabContents.forEach(content => {
            content.classList.add('hidden');
            content.classList.remove('active');
        });
        
        const targetTab = document.getElementById(`tab-${tabId}`);
        if(targetTab) {
            targetTab.classList.remove('hidden');
            targetTab.classList.add('active');
        }

        if (tabId === 'shop') {
            this.loadProducts();
        }
    },

    async loadProducts() {
        try {
            const response = await fetch('/api/products');
            const products = await response.json();
            this.renderProducts(products);
        } catch (err) {
            document.getElementById('products-grid').innerHTML = '<div class="empty-state"><p>Xatolik yuz berdi</p></div>';
        }
    },

    renderProducts(products) {
        const container = document.getElementById('products-grid');
        if (!products.length) {
            container.innerHTML = '<div class="empty-state"><p>Mahsulotlar yo\'q.</p></div>';
            return;
        }

        container.innerHTML = products.map(p => `
            <div class="shop-card">
                <div class="shop-img-box">
                    ${p.is_allergen_free ? '<span class="badge-ai-pick" style="top:10px;right:10px;position:absolute;">AI RECOMMENDED</span>' : ''}
                    <img src="${p.image_url}" alt="${p.name}">
                </div>
                ${p.is_allergen_free ? '<span class="badge-clean" style="font-size:9px; font-weight:bold; background:#ece7fb; color:#4b2ac8; padding:4px 8px; border-radius:8px; margin-bottom:8px; display:inline-block;">100% CLEAN</span>' : '<span class="badge-allergen" style="font-size:9px; font-weight:bold; background:#fce8e8; color:#d32f2f; padding:4px 8px; border-radius:8px; margin-bottom:8px; display:inline-flex; align-items:center; gap:4px;"><i class="ph-bold ph-warning"></i> Contains Allergen</span>'}
                <h4 style="font-size:14px; margin-bottom:4px; font-weight:500;">${p.name}</h4>
                <p class="price" style="font-size:13px; color:#8b8599; margin-bottom:12px;">$${(p.price / 10000).toFixed(2)}</p>
                <button class="btn-pay" onclick="app.handleProductBuy('${p.name}', ${p.price})" style="background:#4b2ac8; color:#fff; border:none; padding:10px; border-radius:12px; width:100%; display:flex; justify-content:center; align-items:center; gap:6px; font-weight:600; cursor:pointer;"><i class="ph ph-telegram-logo"></i> Pay via Telegram</button>
            </div>
        `).join('');
    },

    handleProductBuy(productName, price) {
        this.haptic('medium');
        this.showToast(`${productName} sotib olinmoqda...`);
        // Telegram invoice integration would go here
    },

    async handleChatSend() {
        const text = this.chatInput.value.trim();
        if(!text) return;

        this.addChatMessage(text, 'user-message');
        this.chatInput.value = '';

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ telegram_id: this.currentUser.telegram_id, message: text })
            });
            const data = await res.json();
            
            if (data.allergen) {
                // Add Allergen Card UI
                const allergenCard = `
                    <div class="chat-scan-card" style="background:white; border-radius:20px; padding:20px; margin-top:8px; border-left:4px solid #a05e4c; box-shadow:0 4px 20px rgba(0,0,0,0.03);">
                        <div class="scan-card-header" style="display:flex; align-items:center; gap:8px; color:#a05e4c; font-size:11px; font-weight:700; margin-bottom:12px;">
                            <i class="ph-bold ph-flask"></i> INGREDIENT SCAN COMPLETE
                        </div>
                        <div class="scan-desc" style="font-size:14px; line-height:1.5; margin-bottom:16px;">
                            ${data.reply.replace('"Chemical X"', '<span style="color:#4b2ac8;font-weight:600;">"Chemical X"</span>').replace('blocked!', 'blocked! <i class="ph-bold ph-prohibit" style="color:#d32f2f;"></i>')}
                        </div>
                        <div class="scan-action-success" style="background:#ece7fb; color:#4b2ac8; padding:12px 16px; border-radius:12px; display:flex; justify-content:space-between; align-items:center; font-size:13px; font-weight:500;">
                            Allergy Profile Updated <i class="ph-bold ph-check-circle" style="font-size:18px;"></i>
                        </div>
                    </div>
                `;
                this.addChatMessage(allergenCard, 'ai-message', true);
                
                // Refresh User to show new allergen
                this.checkLoginState();
            } else {
                this.addChatMessage(data.reply, 'ai-message');
            }
        } catch(err) {
            this.addChatMessage("Tarmoq xatosi.", 'ai-message');
        }
    },

    async handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const tempUrl = URL.createObjectURL(file);
        const imageHtml = `<img src="${tempUrl}" alt="Uploaded" style="max-width: 100%; border-radius: 12px; margin-top: 5px;"/>`;
        this.addChatMessage(imageHtml, 'user-message', true);

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const uploadData = await response.json();
                
                // Show loading message
                this.addChatMessage("🔍 AI yuzni analiz qilmoqda, kuting...", 'ai-message', true);

                // Call Scan API
                const scanRes = await fetch('/api/scan', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        telegram_id: this.currentUser.telegram_id,
                        image_url: uploadData.url
                    })
                });

                if (!scanRes.ok) {
                    const errData = await scanRes.json();
                    this.addChatMessage("❌ Xatolik yuz berdi: " + (errData.error || "Noma'lum xato"), 'ai-message', true);
                    return;
                }

                const scanData = await scanRes.json();
                
                const scanHtml = `<div class="msg-bubble">${scanData.message.replace(/\n/g, '<br>')}</div>`;
                this.addChatMessage(scanHtml, 'ai-message', true);
                
                // Refresh User to update hydration and streaks
                this.checkLoginState();
            }
        } catch (error) {
            this.showToast("Xatolik");
        } finally {
            this.cameraInput.value = '';
        }
    },

    addChatMessage(text, type, htmlContent = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${type}`;
        
        if (htmlContent) {
            msgDiv.innerHTML = text;
        } else {
            const style = type === 'user-message' 
                ? 'background: #4b2ac8; color: white; border-top-right-radius: 4px; border-radius: 20px 20px 4px 20px; padding: 16px; font-size: 14px; line-height: 1.5; max-width: 85%; margin-left: auto;' 
                : 'background: white; border: 1px solid rgba(0,0,0,0.05); border-top-left-radius: 4px; border-radius: 20px 20px 20px 4px; color: #1f1b2d; padding: 16px; font-size: 14px; line-height: 1.5; max-width: 85%;';
            msgDiv.innerHTML = `<div style="${style}">${text}</div>`;
        }

        this.chatMessagesContainer.appendChild(msgDiv);
        this.scrollToBottom();
    },

    scrollToBottom() {
        if(this.screensContainer) {
            this.screensContainer.scrollTop = this.screensContainer.scrollHeight;
        }
    },

    logout() {
        this.haptic('medium');
        localStorage.removeItem('safo_telegram_id');
        this.currentUser = null;
        
        this.mainApp.classList.add('hidden');
        this.mainApp.classList.remove('active');
        this.loginScreen.classList.remove('hidden');
        this.loginScreen.classList.add('active');
    },

    haptic(type = 'light') {
        if (this.tg && this.tg.HapticFeedback) {
            this.tg.HapticFeedback.impactOccurred(type);
        }
    },

    showToast(message) {
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toast-message');
        if(toast && toastMsg) {
            toastMsg.textContent = message;
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
