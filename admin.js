let currentUser = null;

async function login() {
    const telegramId = document.getElementById('telegram-id').value.trim();
    if (!telegramId) return alert('Iltimos, Telegram ID kiriting');

    try {
        const response = await fetch(`/api/users/${telegramId}`);
        const user = await response.json();

        if (!user) {
            const createResp = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ telegram_id: telegramId, role: 'user' })
            });
            const newUser = await createResp.json();
            return alert('Siz hali ro\'yxatdan o\'tmagan yoki admin/seller emassiz');
        }

        if (user.role === 'user') {
            return alert('Sizda admin yoki seller huquqlari yo\'q');
        }

        currentUser = user;
        showDashboard();
    } catch (err) {
        alert('Xatolik yuz berdi: ' + err.message);
    }
}

function logout() {
    currentUser = null;
    document.getElementById('login-section').classList.remove('hidden');
    document.getElementById('dashboard-section').classList.add('hidden');
    document.getElementById('telegram-id').value = '';
}

function showDashboard() {
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');

    document.getElementById('user-name').textContent = currentUser.name || 'Foydalanuvchi';
    const roleBadge = document.getElementById('user-role');
    roleBadge.textContent = currentUser.role;
    roleBadge.className = 'badge ' + currentUser.role;

    if (currentUser.role === 'admin') {
        document.getElementById('users-tab-btn').classList.remove('hidden');
        loadUsers();
    } else {
        document.getElementById('users-tab-btn').classList.add('hidden');
    }

    loadProducts();
}

function showTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.add('hidden'));
    document.getElementById(tabName + '-tab').classList.remove('hidden');

    if (tabName === 'products') loadProducts();
    if (tabName === 'users' && currentUser.role === 'admin') loadUsers();
}

async function loadProducts() {
    try {
        const url = currentUser.role === 'seller' 
            ? `/api/products?seller_id=${currentUser.id}`
            : '/api/products';
        const response = await fetch(url);
        const products = await response.json();
        renderProducts(products);
    } catch (err) {
        console.error(err);
    }
}

function renderProducts(products) {
    const container = document.getElementById('products-list');
    if (!products.length) {
        container.innerHTML = '<div class="empty-state"><p>Mahsulotlar yo\'q</p></div>';
        return;
    }

    container.innerHTML = products.map(p => `
        <div class="product-card">
            <img src="${p.image_url || 'https://placehold.co/400x300/fce7f3/ec4899?text=Safo+AI'}" class="product-image" alt="${p.name}">
            <div class="product-info">
                <h4>${p.name}</h4>
                <div class="product-price">${Number(p.price).toLocaleString()} so'm</div>
                <p class="product-desc">${p.description || 'Tavsif mavjud emas'}</p>
                <div class="product-meta">
                    ${p.is_allergen_free ? '<span class="allergen-badge">Allergen Free</span>' : ''}
                    <button onclick="deleteProduct(${p.id})" class="btn-delete">O\'chirish</button>
                </div>
            </div>
        </div>
    `).join('');
}

function showAddProductForm() {
    document.getElementById('add-product-form').classList.remove('hidden');
}

function hideAddProductForm() {
    document.getElementById('add-product-form').classList.add('hidden');
    document.getElementById('product-name').value = '';
    document.getElementById('product-price').value = '';
    document.getElementById('product-image').value = '';
    document.getElementById('product-desc').value = '';
    document.getElementById('product-allergen').checked = false;
}

async function addProduct() {
    const name = document.getElementById('product-name').value.trim();
    const price = document.getElementById('product-price').value;
    const image_url = document.getElementById('product-image').value.trim();
    const description = document.getElementById('product-desc').value.trim();
    const is_allergen_free = document.getElementById('product-allergen').checked;

    if (!name || !price) {
        return alert('Iltimos, mahsulot nomi va narxini kiriting');
    }

    try {
        await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                seller_id: currentUser.id,
                name,
                price: Number(price),
                image_url,
                description,
                is_allergen_free
            })
        });
        hideAddProductForm();
        loadProducts();
    } catch (err) {
        alert('Xatolik: ' + err.message);
    }
}

async function deleteProduct(id) {
    if (!confirm('Mahsulotni o\'chirmoqchimisiz?')) return;

    try {
        await fetch(`/api/products/${id}`, { method: 'DELETE' });
        loadProducts();
    } catch (err) {
        alert('Xatolik: ' + err.message);
    }
}

async function loadUsers() {
    try {
        const response = await fetch('/api/users');
        const users = await response.json();
        renderUsers(users);
    } catch (err) {
        console.error(err);
    }
}

function renderUsers(users) {
    const container = document.getElementById('users-list');
    if (!users.length) {
        container.innerHTML = '<div class="empty-state"><p>Foydalanuvchilar yo\'q</p></div>';
        return;
    }

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Telegram ID</th>
                    <th>Ism</th>
                    <th>Rol</th>
                    <th>Sana</th>
                </tr>
            </thead>
            <tbody>
                ${users.map(u => `
                    <tr>
                        <td>${u.id}</td>
                        <td>${u.telegram_id}</td>
                        <td>${u.name || '-'}</td>
                        <td>
                            <select onchange="changeRole('${u.telegram_id}', this.value)" class="role-select">
                                <option value="user" ${u.role === 'user' ? 'selected' : ''}>User</option>
                                <option value="seller" ${u.role === 'seller' ? 'selected' : ''}>Seller</option>
                                <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
                            </select>
                        </td>
                        <td>${new Date(u.created_at).toLocaleDateString('uz-UZ')}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function changeRole(telegramId, newRole) {
    try {
        await fetch('/api/set-role', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ telegram_id: telegramId, role: newRole })
        });
        alert('Rol muvaffaqiyatli o\'zgartirildi');
    } catch (err) {
        alert('Xatolik: ' + err.message);
    }
}