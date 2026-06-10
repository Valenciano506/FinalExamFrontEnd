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
 
    function getColor(colorStr) {
        if (!colorStr) return '#888';
        const key = colorStr.toLowerCase();
        return colorMap[key] || '#888';
    }
 
    // Lamborghini car SVG silhouette (generic supercar shape)
    function carSVG(color) {
        return `<svg class="car-svg" viewBox="0 0 400 140" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Body -->
            <path d="M30 95 L60 95 Q65 70 100 58 L170 50 Q200 40 240 42 L310 46 Q350 50 370 70 L380 95 Z"
                  fill="${color}" fill-opacity="0.9" stroke="${color}" stroke-width="1"/>
            <!-- Roof -->
            <path d="M110 58 Q130 30 180 22 L260 20 Q300 22 310 46 L240 42 Q200 40 170 50 Z"
                  fill="${color}" fill-opacity="0.7"/>
            <!-- Windows -->
            <path d="M118 55 Q135 32 178 25 L240 24 Q270 26 285 42 L240 42 Q200 40 170 50 Z"
                  fill="rgba(100,200,255,0.12)" stroke="rgba(100,200,255,0.3)" stroke-width="1"/>
            <!-- Front wheel -->
            <circle cx="100" cy="97" r="22" fill="#111" stroke="${color}" stroke-width="2"/>
            <circle cx="100" cy="97" r="10" fill="${color}" fill-opacity="0.4"/>
            <circle cx="100" cy="97" r="4" fill="${color}"/>
            <!-- Rear wheel -->
            <circle cx="310" cy="97" r="22" fill="#111" stroke="${color}" stroke-width="2"/>
            <circle cx="310" cy="97" r="10" fill="${color}" fill-opacity="0.4"/>
            <circle cx="310" cy="97" r="4" fill="${color}"/>
            <!-- Ground line -->
            <line x1="20" y1="119" x2="390" y2="119" stroke="${color}" stroke-width="0.5" stroke-opacity="0.3"/>
            <!-- Headlight -->
            <path d="M370 72 L382 76 L380 82 L368 80 Z" fill="rgba(255,240,150,0.8)"/>
            <!-- Taillight -->
            <rect x="30" y="74" width="8" height="14" fill="rgba(255,60,60,0.7)" rx="1"/>
        </svg>`;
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