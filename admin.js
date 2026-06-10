const API = 'http://localhost:8081';
    let allProducts = [], allUsers = [];
    let deleteCallback = null;
 
    // ─── AUTH HEADERS ───
    function authHeaders() {
        const token = sessionStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    }
 
    // ─── TOAST ───
    function showToast(msg, type = 'success') {
        const t = document.getElementById('toast');
        t.textContent = msg;
        t.className = `toast ${type} show`;
        setTimeout(() => t.classList.remove('show'), 3200);
    }
 
    // ─── SIDEBAR NAVIGATION ───
    function showPanel(name, el) {
        document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
        document.getElementById('panel-' + name).classList.add('active');
        el.classList.add('active');
 
        if (name === 'products') loadProducts();
        if (name === 'users')    loadUsers();
    }
 
    // ─── MODAL ───
    function openModal(id) { document.getElementById(id).classList.add('open'); }
    function closeModal(id) { document.getElementById(id).classList.remove('open'); }
 
    // Close modal clicking outside
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', e => {
            if (e.target === overlay) overlay.classList.remove('open');
        });
    });
 
    // ─── CONFIRM DELETE ───
    function askConfirm(msg, cb) {
        document.getElementById('confirmMsg').textContent = msg;
        document.getElementById('confirmOverlay').classList.add('open');
        deleteCallback = cb;
    }
    function closeConfirm() {
        document.getElementById('confirmOverlay').classList.remove('open');
        deleteCallback = null;
    }
    function confirmDeleteAction() {
        if (deleteCallback) deleteCallback();
        closeConfirm();
    }
 
    // ─── FORMAT ───
    function fPrice(p) {
        return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(p);
    }
 
    function stockChip(s) {
        if (s <= 0)  return `<span class="stock-chip out">Sin stock</span>`;
        if (s <= 2)  return `<span class="stock-chip low">${s} ud.</span>`;
        return `<span class="stock-chip ok">${s} ud.</span>`;
    }
 
    // ══════════════════════════════════════════
    // ─── PRODUCTS ───
    // ══════════════════════════════════════════
 
    async function loadProducts() {
        try {
            const res = await fetch(`${API}/api/products`, { headers: authHeaders() });
            allProducts = await res.json();
            renderProductTable(allProducts);
            document.getElementById('statProducts').textContent = allProducts.length;
            const inStock = allProducts.filter(p => p.stock > 0).length;
            document.getElementById('statStock').textContent = inStock;
        } catch (e) {
            showToast('Error cargando vehículos', 'error');
        }
    }
 
    function renderProductTable(products) {
        const tbody = document.getElementById('productTableBody');
        if (products.length === 0) {
            tbody.innerHTML = `<tr class="empty-row"><td colspan="9">No hay vehículos</td></tr>`;
            return;
        }
        tbody.innerHTML = products.map(p => `
            <tr>
                <td class="td-mono">#${p.id}</td>
                <td><strong>${p.name}</strong></td>
                <td class="td-muted">${p.category || '—'}</td>
                <td>${fPrice(p.price)}</td>
                <td>${stockChip(p.stock)}</td>
                <td class="td-muted">${p.horsepower ? p.horsepower + ' CV' : '—'}</td>
                <td class="td-muted">${p.year || '—'}</td>
                <td class="td-muted">${p.color || '—'}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-edit" onclick="editProduct(${p.id})">EDITAR</button>
                        <button class="btn-delete" onclick="deleteProduct(${p.id}, '${p.name}')">ELIMINAR</button>
                    </div>
                </td>
            </tr>`).join('');
    }
 
    function filterProductTable() {
        const q = document.getElementById('productSearch').value.toLowerCase();
        renderProductTable(allProducts.filter(p =>
            p.name.toLowerCase().includes(q) ||
            (p.category || '').toLowerCase().includes(q) ||
            (p.color || '').toLowerCase().includes(q)
        ));
    }
 
    function openProductModal(product = null) {
        document.getElementById('productModalTitle').textContent = product ? 'EDITAR VEHÍCULO' : 'AÑADIR VEHÍCULO';
        document.getElementById('productId').value        = product?.id || '';
        document.getElementById('productName').value      = product?.name || '';
        document.getElementById('productDesc').value      = product?.description || '';
        document.getElementById('productPrice').value     = product?.price || '';
        document.getElementById('productStock').value     = product?.stock ?? '';
        document.getElementById('productCategory').value  = product?.category || 'Huracán';
        document.getElementById('productYear').value      = product?.year || '';
        document.getElementById('productHP').value        = product?.horsepower || '';
        document.getElementById('productTransmission').value = product?.transmission || 'Automático';
        document.getElementById('productColor').value     = product?.color || '';
        openModal('productModal');
    }
 
    async function editProduct(id) {
        const product = allProducts.find(p => p.id === id);
        if (product) openProductModal(product);
    }
 
    async function saveProduct() {
        const id = document.getElementById('productId').value;
        const body = {
            name:         document.getElementById('productName').value.trim(),
            description:  document.getElementById('productDesc').value.trim(),
            price:        parseFloat(document.getElementById('productPrice').value),
            stock:        parseInt(document.getElementById('productStock').value),
            category:     document.getElementById('productCategory').value,
            year:         parseInt(document.getElementById('productYear').value) || null,
            horsepower:   parseInt(document.getElementById('productHP').value) || null,
            transmission: document.getElementById('productTransmission').value,
            color:        document.getElementById('productColor').value.trim()
        };
 
        if (!body.name || isNaN(body.price) || isNaN(body.stock)) {
            showToast('Rellena los campos obligatorios', 'error'); return;
        }
 
        try {
            const url = id ? `${API}/api/products/${id}` : `${API}/api/products`;
            const method = id ? 'PUT' : 'POST';
            const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
            if (!res.ok) throw new Error();
            closeModal('productModal');
            showToast(id ? 'Vehículo actualizado' : 'Vehículo añadido');
            loadProducts();
        } catch {
            showToast('Error guardando vehículo', 'error');
        }
    }
 
    function deleteProduct(id, name) {
        askConfirm(`¿Eliminar "${name}" del catálogo?`, async () => {
            try {
                const res = await fetch(`${API}/api/products/${id}`, { method: 'DELETE', headers: authHeaders() });
                if (!res.ok) throw new Error();
                showToast('Vehículo eliminado');
                loadProducts();
            } catch {
                showToast('Error eliminando vehículo', 'error');
            }
        });
    }
 
    // ══════════════════════════════════════════
    // ─── USERS ───
    // ══════════════════════════════════════════
 
    async function loadUsers() {
        try {
            const res = await fetch(`${API}/api/users`, { headers: authHeaders() });
            allUsers = await res.json();
            renderUserTable(allUsers);
            document.getElementById('statUsers').textContent = allUsers.length;
            const admins = allUsers.filter(u => u.role === 'ADMIN').length;
            document.getElementById('statAdmins').textContent = admins;
        } catch {
            showToast('Error cargando usuarios', 'error');
        }
    }
 
    function renderUserTable(users) {
        const tbody = document.getElementById('userTableBody');
        if (users.length === 0) {
            tbody.innerHTML = `<tr class="empty-row"><td colspan="8">No hay usuarios</td></tr>`;
            return;
        }
        tbody.innerHTML = users.map(u => `
            <tr>
                <td class="td-mono">#${u.id}</td>
                <td><strong>${u.name}</strong></td>
                <td class="td-muted">${u.email}</td>
                <td><span class="role-chip ${u.role === 'ADMIN' ? 'admin' : 'user'}">${u.role}</span></td>
                <td class="td-muted">${u.age || '—'}</td>
                <td class="td-muted">${u.licenseType || '—'}</td>
                <td class="td-muted">${u.tlf || '—'}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-edit" onclick="editUser(${u.id})">EDITAR</button>
                        <button class="btn-delete" onclick="deleteUser(${u.id}, '${u.name}')">ELIMINAR</button>
                    </div>
                </td>
            </tr>`).join('');
    }
 
    function filterUserTable() {
        const q = document.getElementById('userSearch').value.toLowerCase();
        renderUserTable(allUsers.filter(u =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            (u.role || '').toLowerCase().includes(q)
        ));
    }
 
    function openUserModal(user = null) {
        const isEdit = !!user;
        document.getElementById('userModalTitle').textContent = isEdit ? 'EDITAR USUARIO' : 'AÑADIR USUARIO';
        document.getElementById('passHint').style.display = isEdit ? 'inline' : 'none';
        document.getElementById('userId').value      = user?.id || '';
        document.getElementById('userName').value    = user?.name || '';
        document.getElementById('userEmail').value   = user?.email || '';
        document.getElementById('userPassword').value = '';
        document.getElementById('userRole').value    = user?.role || 'USER';
        document.getElementById('userAge').value     = user?.age || '';
        document.getElementById('userLicense').value = user?.licenseType || 'B';
        document.getElementById('userTlf').value     = user?.tlf || '';
        document.getElementById('userBalance').value = user?.balance || '';
        document.getElementById('userDni').value     = user?.dni || '';
        document.getElementById('userAddress').value = user?.address || '';
        openModal('userModal');
    }
 
    function editUser(id) {
        const user = allUsers.find(u => u.id === id);
        if (user) openUserModal(user);
    }
 
    async function saveUser() {
        const id = document.getElementById('userId').value;
        const password = document.getElementById('userPassword').value;
 
        const body = {
            name:        document.getElementById('userName').value.trim(),
            email:       document.getElementById('userEmail').value.trim(),
            role:        document.getElementById('userRole').value,
            age:         parseInt(document.getElementById('userAge').value) || null,
            licenseType: document.getElementById('userLicense').value,
            tlf:         parseInt(document.getElementById('userTlf').value) || null,
            balance:     parseFloat(document.getElementById('userBalance').value) || null,
            dni:         parseInt(document.getElementById('userDni').value) || null,
            address:     document.getElementById('userAddress').value.trim()
        };
 
        // Solo incluir contraseña si se ha escrito algo (en edición)
        if (password) body.password = password;
        if (!id) {
            // En creación la contraseña es obligatoria
            if (!password) { showToast('La contraseña es obligatoria', 'error'); return; }
            body.password = password;
        }
 
        if (!body.name || !body.email) {
            showToast('Nombre y email son obligatorios', 'error'); return;
        }
 
        try {
            const url = id ? `${API}/api/users/${id}` : `${API}/api/users`;
            const method = id ? 'PUT' : 'POST';
            const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
            if (!res.ok) throw new Error();
            closeModal('userModal');
            showToast(id ? 'Usuario actualizado' : 'Usuario creado');
            loadUsers();
        } catch {
            showToast('Error guardando usuario', 'error');
        }
    }
 
    function deleteUser(id, name) {
        askConfirm(`¿Eliminar al usuario "${name}"?`, async () => {
            try {
                const res = await fetch(`${API}/api/users/${id}`, { method: 'DELETE', headers: authHeaders() });
                if (!res.ok) throw new Error();
                showToast('Usuario eliminado');
                loadUsers();
            } catch {
                showToast('Error eliminando usuario', 'error');
            }
        });
    }
 
    // ─── LOGOUT ───
    function logout() {
        sessionStorage.clear();
        window.location.href = 'login.html';
    }
 
    // ─── INIT ───
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    if (!sessionStorage.getItem('token') || user.role !== 'ADMIN') {
        window.location.href = 'login.html';
    }
    document.getElementById('adminName').textContent = (user.name || 'ADMIN').toUpperCase();
 
    // Cargar stats del dashboard al entrar
    loadProducts();
    loadUsers();