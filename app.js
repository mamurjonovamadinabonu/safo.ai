const app = {
    tg: window.Telegram ? window.Telegram.WebApp : null,
    currentUser: null,

    init() {
        if (this.tg) { this.tg.expand(); this.tg.ready(); }
        this.cacheDOM();
        this.bindEvents();
        this.checkLoginState();
    },

    cacheDOM() {
        this.loginScreen   = document.getElementById('login-screen');
        this.mainApp       = document.getElementById('main-app');
        this.loginForm     = document.getElementById('login-form');
        this.firstNameInput = document.getElementById('user-firstname');
        this.lastNameInput  = document.getElementById('user-lastname');

        this.displayName         = document.getElementById('display-name');
        this.profileNameDisplay  = document.getElementById('profile-name-display');
        this.profileSkinTypeText = document.getElementById('profile-skin-type-text');

        this.navItems        = document.querySelectorAll('.nav-item');
        this.tabContents     = document.querySelectorAll('.tab-content');
        this.screensContainer = document.querySelector('.screens-container');

        this.chatInput           = document.getElementById('chat-input');
        this.chatSendBtn         = document.getElementById('chat-send-btn');
        this.chatMessagesContainer = document.getElementById('chat-messages');
        this.cameraBtn           = document.getElementById('camera-btn');
        this.cameraInput         = document.getElementById('camera-input');

        this.statStreaks    = document.getElementById('stat-streaks');
        this.statScanned    = document.getElementById('stat-scanned');
        this.skinTypeBadge  = document.getElementById('skin-type-badge');
        this.allergenList   = document.getElementById('allergen-list');
        this.homeAllergyAlert = document.getElementById('home-allergy-alert');
        this.hydrationVal   = document.getElementById('hydration-val');
        this.oilinessVal    = document.getElementById('oiliness-val');
    },

    bindEvents() {
        // Login
        this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));

        // Nav tabs
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.haptic('light');
                this.switchTab(item.getAttribute('data-target'));
            });
        });

        // Chat send
        if (this.chatSendBtn) {
            this.chatSendBtn.addEventListener('click', () => { this.haptic('medium'); this.handleChatSend(); });
        }
        if (this.chatInput) {
            this.chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') this.handleChatSend(); });
        }

        // Camera — to'g'ridan-to'g'ri kameraga kiradi va skanerlaydi
        if (this.cameraBtn && this.cameraInput) {
            this.cameraBtn.addEventListener('click', () => {
                this.haptic('light');
                this.cameraInput.click();
            });
            this.cameraInput.addEventListener('change', (e) => this.handleImageUpload(e));
        }

        // Home scan button
        const homeScanBtn = document.getElementById('home-start-scan-btn');
        if (homeScanBtn) {
            homeScanBtn.addEventListener('click', () => {
                this.switchTab('chat');
                setTimeout(() => {
                    this.haptic('light');
                    if (this.cameraInput) this.cameraInput.click();
                }, 400);
            });
        }

        // Logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) logoutBtn.addEventListener('click', () => this.logout());

        // Ingredient search
        const ingSearchBtn = document.getElementById('ingredient-search-btn');
        const ingInput     = document.getElementById('ingredient-search-input');
        if (ingSearchBtn && ingInput) {
            ingSearchBtn.addEventListener('click', () => this.searchIngredient());
            ingInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') this.searchIngredient(); });
        }

        // Shop search
        const shopSearch = document.getElementById('shop-search-input');
        if (shopSearch) {
            shopSearch.addEventListener('input', (e) => this.filterProducts(e.target.value));
        }

        // Buy bundle
        const buyBundle = document.getElementById('buy-bundle-btn');
        if (buyBundle) buyBundle.addEventListener('click', () => this.showToast("Yaqinda mavjud bo'ladi! 🌸"));

        // Manage allergens
        const manageAllergens = document.getElementById('manage-allergens-btn');
        if (manageAllergens) manageAllergens.addEventListener('click', () => this.showToast("Allergenlarni AI Chat orqali yangilang 💬"));

        // Settings items
        ['setting-personal-info', 'setting-notifications', 'setting-security'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('click', () => this.showToast("Yaqinda qo'shiladi ⚙️"));
        });

        // View full analysis
        const viewAnalysis = document.getElementById('view-full-analysis-btn');
        if (viewAnalysis) {
            viewAnalysis.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchTab('chat');
                this.showToast("AI Chat orqali to'liq tahlil oling 🔍");
            });
        }

        // Chat attach btn
        const attachBtn = document.getElementById('chat-attach-btn');
        if (attachBtn) attachBtn.addEventListener('click', () => { this.cameraInput.click(); });

        // Header settings
        const settingsBtn = document.getElementById('header-settings-btn');
        if (settingsBtn) settingsBtn.addEventListener('click', () => { this.switchTab('profile'); });
    },

    async handleLogin(e) {
        e.preventDefault();
        const firstName = this.firstNameInput.value.trim();
        const lastName  = this.lastNameInput.value.trim();
        if (!firstName || !lastName) {
            this.showToast("Ism va familiyangizni kiriting!");
            return;
        }
        const fullName = `${firstName} ${lastName}`;
        const telegram_id = (this.tg?.initDataUnsafe?.user)
            ? this.tg.initDataUnsafe.user.id.toString()
            : 'user_' + Date.now();

        const submitBtn = document.getElementById('login-submit-btn');
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Yuklanmoqda...'; }

        try {
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ telegram_id, name: fullName })
            });
            const user = await res.json();
            this.currentUser = user;
            localStorage.setItem('safo_telegram_id', telegram_id);
            localStorage.setItem('safo_user_name', fullName);
            this.showMainApp();
        } catch (err) {
            this.showToast("Xatolik yuz berdi, qayta urinib ko'ring");
        } finally {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = 'Boshlash <i class="ph ph-arrow-right"></i>'; }
        }
    },

    async checkLoginState() {
        const telegram_id = localStorage.getItem('safo_telegram_id');
        if (!telegram_id) {
            this.showLoginScreen();
            return;
        }
        try {
            const res  = await fetch(`/api/users/${telegram_id}`);
            const user = await res.json();
            if (user && user.name) {
                this.currentUser = user;
                this.showMainApp();
            } else {
                this.showLoginScreen();
            }
        } catch (e) {
            this.showLoginScreen();
        }
    },

    showLoginScreen() {
        this.loginScreen.classList.remove('hidden'); this.loginScreen.classList.add('active');
        this.mainApp.classList.add('hidden');        this.mainApp.classList.remove('active');
    },

    showMainApp() {
        this.loginScreen.classList.add('hidden');    this.loginScreen.classList.remove('active');
        this.mainApp.classList.remove('hidden');     this.mainApp.classList.add('active');
        this.updateUIWithUser();
        this.switchTab('home');
    },

    updateUIWithUser() {
        if (!this.currentUser) return;
        const name = this.currentUser.name || '';
        this.displayName.textContent        = name;
        this.profileNameDisplay.textContent = name;
        if (this.profileSkinTypeText) {
            this.profileSkinTypeText.textContent = this.currentUser.skin_type !== 'UNKNOWN'
                ? `Teri turi: ${this.currentUser.skin_type}` : '';
        }
        this.statStreaks.textContent  = this.currentUser.days_streaks     || 0;
        this.statScanned.textContent  = this.currentUser.products_scanned || 0;
        this.hydrationVal.textContent = this.currentUser.hydration_level  || 0;
        this.oilinessVal.textContent  = this.currentUser.oiliness_level   || 0;
        this.skinTypeBadge.textContent = this.currentUser.skin_type || 'UNKNOWN';

        let allergens = [];
        try { allergens = JSON.parse(this.currentUser.allergens || '[]'); } catch(e){}

        if (allergens.length > 0) {
            this.allergenList.innerHTML = allergens.map(a => `
                <div class="allergen-item" style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.2);color:#fff;padding:16px;border-radius:16px;display:flex;align-items:center;gap:12px;font-size:13px;margin-bottom:8px;">
                    <i class="ph-bold ph-warning" style="color:#ffca28;font-size:20px;"></i><span>${a}</span>
                </div>`).join('');
            this.homeAllergyAlert.style.display = 'flex';
            const alertText = document.getElementById('alert-allergen-text');
            if (alertText) alertText.textContent = allergens.join(', ');
        } else {
            this.allergenList.innerHTML = `<div class="allergen-item" style="background:transparent;border:1px dashed rgba(255,255,255,0.3);color:#fff;padding:16px;border-radius:16px;display:flex;align-items:center;gap:12px;font-size:13px;"><span>Hali allergenlar aniqlanmagan</span></div>`;
            this.homeAllergyAlert.style.display = 'none';
        }
    },

    switchTab(tabId) {
        this.navItems.forEach(item => {
            item.classList.toggle('active', item.getAttribute('data-target') === tabId);
        });
        this.tabContents.forEach(content => {
            content.classList.add('hidden'); content.classList.remove('active');
        });
        const target = document.getElementById(`tab-${tabId}`);
        if (target) { target.classList.remove('hidden'); target.classList.add('active'); }
        if (tabId === 'shop') this.loadProducts();
    },

    _allProducts: [],
    async loadProducts() {
        try {
            const res = await fetch('/api/products');
            this._allProducts = await res.json();
            this.renderProducts(this._allProducts);
        } catch {
            document.getElementById('products-grid').innerHTML = '<div class="empty-state"><p>Xatolik yuz berdi</p></div>';
        }
    },

    filterProducts(query) {
        if (!query) { this.renderProducts(this._allProducts); return; }
        const q = query.toLowerCase();
        this.renderProducts(this._allProducts.filter(p => p.name.toLowerCase().includes(q)));
    },

    renderProducts(products) {
        const container = document.getElementById('products-grid');
        if (!products || !products.length) {
            container.innerHTML = '<div class="empty-state"><p>Mahsulotlar yo\'q.</p></div>';
            return;
        }
        container.innerHTML = products.map(p => `
            <div class="shop-card">
                <div class="shop-img-box">
                    ${p.is_allergen_free ? '<span class="badge-ai-pick" style="top:10px;right:10px;position:absolute;">AI PICK</span>' : ''}
                    <img src="${p.image_url}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300&h=300&fit=crop'">
                </div>
                ${p.is_allergen_free
                    ? '<span class="badge-clean" style="font-size:9px;font-weight:bold;background:#ece7fb;color:#4b2ac8;padding:4px 8px;border-radius:8px;margin-bottom:8px;display:inline-block;">100% TOZA</span>'
                    : '<span style="font-size:9px;font-weight:bold;background:#fce8e8;color:#d32f2f;padding:4px 8px;border-radius:8px;margin-bottom:8px;display:inline-flex;align-items:center;gap:4px;"><i class="ph-bold ph-warning"></i> Allergen mavjud</span>'}
                <h4 style="font-size:14px;margin-bottom:4px;font-weight:500;">${p.name}</h4>
                <p style="font-size:13px;color:#8b8599;margin-bottom:12px;">${(p.price/10000).toFixed(2)} $</p>
                <button onclick="app.handleProductBuy('${p.name}',${p.price})" style="background:#4b2ac8;color:#fff;border:none;padding:10px;border-radius:12px;width:100%;display:flex;justify-content:center;align-items:center;gap:6px;font-weight:600;cursor:pointer;">
                    <i class="ph ph-telegram-logo"></i> Telegram orqali to'lash
                </button>
            </div>`).join('');
    },

    handleProductBuy(name, price) {
        this.haptic('medium');
        if (this.tg?.openInvoice) {
            this.showToast(`${name} — To'lov tizimi ulash kerak`);
        } else {
            this.showToast(`${name} qo'shimcha ko'rib chiqilmoqda... 🛍️`);
        }
    },

    async handleChatSend() {
        const text = this.chatInput.value.trim();
        if (!text) return;
        this.addChatMessage(text, 'user-message');
        this.chatInput.value = '';
        const telegram_id = this.currentUser?.telegram_id || localStorage.getItem('safo_telegram_id') || 'guest';
        this.showTyping();
        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ telegram_id, message: text })
            });
            this.removeTyping();
            if (!res.ok) throw new Error('Server xatosi');
            const data = await res.json();
            if (data.allergen) {
                const card = `<div class="chat-scan-card" style="background:white;border-radius:20px;padding:20px;margin-top:8px;border-left:4px solid #a05e4c;">
                    <div style="display:flex;align-items:center;gap:8px;color:#a05e4c;font-size:11px;font-weight:700;margin-bottom:12px;"><i class="ph-bold ph-flask"></i> INGREDIENT SKAN YAKUNLANDI</div>
                    <div style="font-size:14px;line-height:1.5;margin-bottom:16px;">${data.reply}</div>
                    <div style="background:#ece7fb;color:#4b2ac8;padding:12px 16px;border-radius:12px;display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:500;">
                        Allergen Profili Yangilandi <i class="ph-bold ph-check-circle" style="font-size:18px;"></i>
                    </div></div>`;
                this.addChatMessage(card, 'ai-message', true);
                this.checkLoginState();
            } else {
                this.addChatMessage(data.reply, 'ai-message');
            }
        } catch (err) {
            this.removeTyping();
            this.addChatMessage("Serverga ulanishda muammo. Qayta urinib ko'ring. 🔄", 'ai-message');
        }
    },

    async handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        const tempUrl = URL.createObjectURL(file);
        this.addChatMessage(`<img src="${tempUrl}" alt="Skanerlash" style="max-width:100%;border-radius:12px;margin-top:5px;">`, 'user-message', true);
        const formData = new FormData();
        formData.append('image', file);
        this.addChatMessage('🔍 AI yuzingizni tahlil qilmoqda, kuting...', 'ai-message');
        try {
            const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
            if (!uploadRes.ok) throw new Error('Yuklash xatosi');
            const { url } = await uploadRes.json();
            const telegram_id = this.currentUser?.telegram_id || localStorage.getItem('safo_telegram_id') || 'guest';
            const scanRes = await fetch('/api/scan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ telegram_id, image_url: url })
            });
            if (!scanRes.ok) throw new Error('Skan xatosi');
            const scanData = await scanRes.json();
            const scanHtml = `<div class="msg-bubble">${scanData.message.replace(/\n/g, '<br>')}</div>`;
            this.addChatMessage(scanHtml, 'ai-message', true);
            if (this.currentUser) {
                this.currentUser.hydration_level = scanData.hydration;
                this.currentUser.oiliness_level  = scanData.oiliness;
                this.currentUser.skin_type       = scanData.skinType;
                this.currentUser.products_scanned = (this.currentUser.products_scanned || 0) + 1;
                this.updateUIWithUser();
            }
        } catch (err) {
            this.addChatMessage('❌ Xatolik: ' + err.message, 'ai-message');
        } finally {
            this.cameraInput.value = '';
        }
    },

    async searchIngredient() {
        const q = document.getElementById('ingredient-search-input')?.value.trim();
        const resultDiv = document.getElementById('ingredient-result');
        if (!q || !resultDiv) return;
        resultDiv.innerHTML = '<div style="color:#a0a0b0;font-size:13px;">Qidirilmoqda...</div>';
        try {
            const res  = await fetch(`/api/ingredients/search?q=${encodeURIComponent(q)}`);
            const data = await res.json();
            if (!data.length) {
                resultDiv.innerHTML = '<div style="color:#a0a0b0;font-size:13px;">Natija topilmadi</div>';
                return;
            }
            resultDiv.innerHTML = data.map(ing => {
                const scoreColor = ing.safety_score >= 8 ? '#4caf50' : ing.safety_score >= 5 ? '#ff9800' : '#f44336';
                const allergenBadge = ing.is_allergen
                    ? '<span style="background:#fce8e8;color:#d32f2f;padding:2px 8px;border-radius:8px;font-size:11px;font-weight:700;">⚠️ ALLERGEN</span>'
                    : '<span style="background:#e8fce8;color:#2e7d32;padding:2px 8px;border-radius:8px;font-size:11px;font-weight:700;">✅ Xavfsiz</span>';
                return `<div style="background:rgba(255,255,255,0.1);border-radius:16px;padding:14px;margin-bottom:10px;border:1px solid rgba(255,255,255,0.15);">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <span style="font-weight:600;color:#fff;font-size:14px;">${ing.name}</span>
                        ${allergenBadge}
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
                        <span style="font-size:11px;color:#a0a0b0;">Xavfsizlik:</span>
                        <span style="font-weight:700;color:${scoreColor};font-size:13px;">${ing.safety_score}/10</span>
                    </div>
                    <p style="font-size:12px;color:#d0d0e0;line-height:1.5;margin-bottom:4px;">✨ ${ing.benefits}</p>
                    ${ing.warnings ? `<p style="font-size:11px;color:#ffca28;line-height:1.5;">⚠️ ${ing.warnings}</p>` : ''}
                </div>`;
            }).join('');
        } catch {
            resultDiv.innerHTML = '<div style="color:#f44336;font-size:13px;">Xatolik yuz berdi</div>';
        }
    },

    showTyping() {
        const div = document.createElement('div');
        div.className = 'message ai-message typing-indicator-msg';
        div.innerHTML = '<div class="msg-bubble" style="display:flex;gap:4px;align-items:center;padding:16px;"><span style="width:8px;height:8px;background:#4b2ac8;border-radius:50%;animation:blink 1s infinite;"></span><span style="width:8px;height:8px;background:#4b2ac8;border-radius:50%;animation:blink 1s infinite 0.2s;"></span><span style="width:8px;height:8px;background:#4b2ac8;border-radius:50%;animation:blink 1s infinite 0.4s;"></span></div>';
        this.chatMessagesContainer.appendChild(div);
        this.scrollToBottom();
    },
    removeTyping() {
        const t = this.chatMessagesContainer.querySelector('.typing-indicator-msg');
        if (t) t.remove();
    },

    addChatMessage(text, type, htmlContent = false) {
        const div = document.createElement('div');
        div.className = `message ${type}`;
        if (htmlContent) {
            div.innerHTML = text;
        } else {
            const style = type === 'user-message'
                ? 'background:#4b2ac8;color:white;border-radius:20px 20px 4px 20px;padding:16px;font-size:14px;line-height:1.5;max-width:85%;margin-left:auto;'
                : 'background:white;border:1px solid rgba(0,0,0,0.05);border-radius:20px 20px 20px 4px;color:#1f1b2d;padding:16px;font-size:14px;line-height:1.5;max-width:85%;';
            div.innerHTML = `<div style="${style}">${text}</div>`;
        }
        this.chatMessagesContainer.appendChild(div);
        this.scrollToBottom();
    },

    scrollToBottom() {
        if (this.screensContainer) this.screensContainer.scrollTop = this.screensContainer.scrollHeight;
    },

    logout() {
        this.haptic('medium');
        localStorage.removeItem('safo_telegram_id');
        localStorage.removeItem('safo_user_name');
        this.currentUser = null;
        this.showLoginScreen();
    },

    haptic(type = 'light') {
        if (this.tg?.HapticFeedback) this.tg.HapticFeedback.impactOccurred(type);
    },

    showToast(message) {
        const toast = document.getElementById('toast');
        const msg   = document.getElementById('toast-message');
        if (toast && msg) {
            msg.textContent = message;
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3000);
        }
    }
};

// Typing animation CSS
const style = document.createElement('style');
style.textContent = `@keyframes blink { 0%,100%{opacity:.3} 50%{opacity:1} }`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => app.init());
