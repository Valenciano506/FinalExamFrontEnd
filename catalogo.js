const API = 'http://localhost:8081';
    let sortBy = 'name', sortDir = 'asc';
    let stockOnly = false;
 
    // Color name → CSS color
    const colorMap = {
        'amarillo': '#FFC500', 'belenus': '#FFC500', 'amarillo belenus': '#FFC500',
        'negro': '#111', 'nero': '#111', 'noctis': '#111', 'nero noctis': '#111',
        'blanco': '#f0f0f0', 'bianco': '#f0f0f0', 'monocerus': '#f0f0f0',
        'gris': '#888', 'grigio': '#888', 'lynx': '#888', 'grigio lynx': '#888',
        'rojo': '#c0392b', 'rosso': '#c0392b', 'mars': '#c0392b', 'rosso mars': '#c0392b',
        'azul': '#1a6fb5', 'blu': '#1a6fb5', 'astraeus': '#1a6fb5', 'blu astraeus': '#1a6fb5',
        'verde': '#2d7a4f', 'verde mantis': '#2d7a4f',
    };

    function getCategoryImage(category) {
    const images = {
        'Huracán':  'https://images.wallpaperscraft.com/image/single/lamborghini_huracan_lamborghini_car_1017392_3840x2160.jpg',
        'Urus':     'https://simonfurlonger.co.uk/wp-content/uploads/2025/03/DP9_6502.jpg',
        'Revuelto': 'https://i.redd.it/lamborghini-revuelto-4480-2520-v0-t537blx75kwa1.jpg?width=4480&format=pjpg&auto=webp&s=4b77366fd7a5c187af7275741cd8c1cc5f02da1b',
        'Temerario':'https://w0.peakpx.com/wallpaper/226/771/HD-wallpaper-lamborghini-aventador-2013-03-car-10-white.jpg',
        'Clasico':  'https://wallpaper.forfun.com/fetch/53/5376521a2e03d401befb219dbc77f93b.jpeg'
    };
    return images[category] || 'https://wallpaper.forfun.com/fetch/53/5376521a2e03d401befb219dbc77f93b.jpeg';
    }
 
    function getColor(colorStr) {
        if (!colorStr) return '#888';
        const key = colorStr.toLowerCase();
        return colorMap[key] || '#888';
    }
 
    // Lamborghini car SVG silhouette (generic supercar shape)
    function carSVG(color) {
        return ``;
    }
 
    function stockChip(stock) {
        if (stock <= 0) return `<span class="stock-chip out">Sin stock</span>`;
        if (stock <= 2) return `<span class="stock-chip low">${stock} en stock</span>`;
        return `<span class="stock-chip available">${stock} disponibles</span>`;
    }
 
    function formatPrice(price) {
        return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(price);
    }
 
    function renderCards(products) {
        const grid = document.getElementById('productGrid');
        document.getElementById('countDisplay').textContent = products.length;
        document.getElementById('heroCount').textContent = products.length;
 
        if (products.length === 0) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column: 1/-1">
                    <div class="empty-icon">🏎</div>
                    <p>Ningún vehículo encontrado</p>
                    <small>Prueba con otros filtros o categorías</small>
                </div>`;
            return;
        }
 
        grid.innerHTML = products.map((p, i) => {
            const color = getColor(p.color);
            return `
            <div class="car-card" style="animation-delay: ${i * 0.06}s">
                <div class="color-dot" style="background:${color}"></div>
                <span class="card-category">${p.category || '—'}</span>
                <div class="card-visual">
                    <img src="${getCategoryImage(p.category)}"
                        alt="${p.category}"
                        style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.85;transition:opacity 0.3s,transform 0.3s;z-index:1;"
                        onerror="this.style.display='none'">
                    ${carSVG(color)}
                </div>
                <div class="card-body">
                    <div class="card-name">${p.name}</div>
                    <p class="card-desc">${p.description || 'Superdeportivo de alta performance.'}</p>
                    <div class="card-specs">
                        <div class="spec">
                            <div class="spec-val">${p.horsepower || '—'}</div>
                            <div class="spec-key">CV</div>
                        </div>
                        <div class="spec">
                            <div class="spec-val">${p.year || '—'}</div>
                            <div class="spec-key">Año</div>
                        </div>
                        <div class="spec">
                            <div class="spec-val">${p.transmission ? p.transmission.charAt(0) : '—'}</div>
                            <div class="spec-key">Trans.</div>
                        </div>
                    </div>
                    <div class="card-footer">
                        <div class="card-price">
                            ${formatPrice(p.price)}
                            <small>IVA incluido</small>
                        </div>
                        ${stockChip(p.stock)}
                    </div>
                </div>
            </div>`;
        }).join('');
    }
 
    async function applyFilters() {
    const search = document.getElementById('searchInput').value.trim();
    const category = document.getElementById('categoryFilter').value;
    const minPrice = document.getElementById('minPrice').value;
    const maxPrice = document.getElementById('maxPrice').value;

    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    if (minPrice) params.append('minPrice', minPrice);
    if (maxPrice) params.append('maxPrice', maxPrice);
    if (stockOnly) params.append('onlyInStock', 'true');
    params.append('sortBy', sortBy);
    params.append('sortDir', sortDir);

    try {
        // Sin cabecera Authorization — productos son públicos
        const res = await fetch(`${API}/api/products?${params}`);
        if (!res.ok) throw new Error('Error de red');
        const data = await res.json();
        renderCards(data);
    } catch (err) {
        console.error(err);
    }
}
 
    function toggleStock() {
        stockOnly = !stockOnly;
        const box = document.getElementById('stockToggle');
        box.classList.toggle('on', stockOnly);
        applyFilters();
    }
 
    function resetFilters() {
        document.getElementById('searchInput').value = '';
        document.getElementById('categoryFilter').value = '';
        document.getElementById('minPrice').value = '';
        document.getElementById('maxPrice').value = '';
        stockOnly = false;
        document.getElementById('stockToggle').classList.remove('on');
        sortBy = 'name'; sortDir = 'asc';
        document.querySelectorAll('.sort-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
        applyFilters();
    }
 
    function setSort(by, dir, btn) {
        sortBy = by; sortDir = dir;
        document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyFilters();
    }
 
    function logout() {
        sessionStorage.clear();
        window.location.href = 'login.html';
    }
 
    // ─── INIT ───
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    if (!sessionStorage.getItem('token')) {
        window.location.href = 'login.html';
    }
 
    document.getElementById('userName').textContent = user.name || 'Usuario';
    document.getElementById('userRole').textContent = user.role || 'USER';
 
    if (user.role === 'ADMIN') {
        document.getElementById('adminNavLink').style.display = 'inline';
    }
 
    applyFilters();