const API = 'http://localhost:8081';
 
    function switchTab(tab) {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.form-panel').forEach(p => p.classList.remove('active'));
        event.target.classList.add('active');
        document.getElementById(tab + 'Panel').classList.add('active');
    }
 
    async function handleLogin() {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const errorEl = document.getElementById('loginError');
        const btn = document.querySelector('#loginPanel .btn-primary');
 
        errorEl.style.display = 'none';
 
        if (!email || !password) {
            errorEl.textContent = 'Por favor, rellene todos los campos.';
            errorEl.style.display = 'block';
            return;
        }
 
        btn.classList.add('loading');
        btn.textContent = 'VERIFICANDO...';
 
        try {
            const res = await fetch(`${API}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
 
            const data = await res.json();
 
            if (!res.ok) {
                throw new Error(data.error || 'Credenciales inválidas');
            }
 
            // Guardar token y datos del usuario en sessionStorage
            sessionStorage.setItem('token', data.token);
            sessionStorage.setItem('user', JSON.stringify(data.user));
 
            // Redirigir según rol
            if (data.user.role === 'ADMIN') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'catalogo.html';
            }
 
        } catch (err) {
            errorEl.textContent = err.message;
            errorEl.style.display = 'block';
            btn.classList.remove('loading');
            btn.textContent = 'ACCEDER';
        }
    }
 
    async function handleRegister() {
        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const age = document.getElementById('regAge').value;
        const licenseType = document.getElementById('regLicense').value;
        const errorEl = document.getElementById('registerError');
        const successEl = document.getElementById('registerSuccess');
        const btn = document.querySelector('#registerPanel .btn-primary');
 
        errorEl.style.display = 'none';
        successEl.style.display = 'none';
 
        if (!name || !email || !password || !age) {
            errorEl.textContent = 'Por favor, rellene todos los campos.';
            errorEl.style.display = 'block';
            return;
        }
 
        if (password.length < 6) {
            errorEl.textContent = 'La contraseña debe tener al menos 6 caracteres.';
            errorEl.style.display = 'block';
            return;
        }
 
        btn.classList.add('loading');
        btn.textContent = 'REGISTRANDO...';
 
        try {
            const res = await fetch(`${API}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, age: parseInt(age), licenseType, role: 'USER' })
            });
 
            const data = await res.json();
 
            if (!res.ok) {
                throw new Error(data.error || 'Error al registrarse');
            }
 
            successEl.textContent = '¡Cuenta creada! Ya puede iniciar sesión.';
            successEl.style.display = 'block';
            btn.textContent = 'CREAR CUENTA';
            btn.classList.remove('loading');
 
            // Limpiar campos
            ['regName','regEmail','regPassword','regAge'].forEach(id => {
                document.getElementById(id).value = '';
            });
 
        } catch (err) {
            errorEl.textContent = err.message;
            errorEl.style.display = 'block';
            btn.classList.remove('loading');
            btn.textContent = 'CREAR CUENTA';
        }
    }
 
    // Enter key support
    document.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            const active = document.querySelector('.form-panel.active').id;
            if (active === 'loginPanel') handleLogin();
            else handleRegister();
        }
    });
 
    // Redirect if already logged in
    if (sessionStorage.getItem('token')) {
        const user = JSON.parse(sessionStorage.getItem('user') || '{}');
        window.location.href = user.role === 'ADMIN' ? 'admin.html' : 'catalogo.html';
    }