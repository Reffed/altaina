/* АЛТАЙНА — демо-концепт. Корзина, кабинет и бонусы работают в браузере (localStorage), без сервера и оплаты. */

// ---------- хранилище ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('alt_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('alt_' + k, JSON.stringify(v)); } catch (e) {} },
};
const rub = n => n.toLocaleString('ru-RU') + ' ₽';
const byId = id => PRODUCTS.find(p => p.id === id);
const qs = new URLSearchParams(location.search);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- бонусная программа ----------
const LEVELS = [
  { name: 'Росток', from: 0, pct: 5 },
  { name: 'Кедр', from: 15000, pct: 7 },
  { name: 'Белуха', from: 40000, pct: 10 },
];
const WELCOME = 300, MAX_BONUS_SHARE = 0.3, FREE_SHIP = 3000, SHIP = 350;
function levelOf(spent) { return [...LEVELS].reverse().find(l => spent >= l.from); }
function nextLevel(spent) { return LEVELS.find(l => l.from > spent); }

// ---------- корзина ----------
const cart = {
  items() { return store.get('cart', []); },
  save(i) { store.set('cart', i); updateCount(); },
  add(id, q = 1) { const i = this.items(); const x = i.find(a => a.id === id); x ? x.q += q : i.push({ id, q }); this.save(i); },
  setQ(id, q) { let i = this.items(); if (q <= 0) i = i.filter(a => a.id !== id); else i.find(a => a.id === id).q = q; this.save(i); },
  count() { return this.items().reduce((s, a) => s + a.q, 0); },
  sum() { return this.items().reduce((s, a) => s + (byId(a.id)?.price || 0) * a.q, 0); },
};
const user = () => store.get('user', null);

// ---------- картинки (SVG) ----------
const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M2 32 L14 12 L20 21 L26 8 L38 32 Z" fill="#24453A"/><path d="M22.5 14 L26 8 L29.5 14 L27.5 13 L26 15 L24.5 13 Z M11.5 16 L14 12 L16.5 16 L14 15 Z" fill="#F6F3EC"/><circle cx="33" cy="9" r="3" fill="#E0802A"/></svg>`;

function rand(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function ridge(seed, w, h, base, amp, n) {
  const r = rand(seed); let d = `M0 ${h} L0 ${base}`;
  for (let i = 0; i <= n; i++) { const x = (w / n) * i; const y = base - amp * (0.35 + r() * 0.65); d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; }
  return d + ` L${w} ${h} Z`;
}
function scene(kind, idSuffix = '') {
  const P = {
    river: { sky: ['#CFE6E4', '#F4E9D6'], m: ['#9BB8B5', '#6F948C', '#3E6656', '#24453A'], sun: '#F3C98B' },
    road: { sky: ['#F2D4B0', '#F7EBDD'], m: ['#C9A48A', '#A47B63', '#6E5A48', '#3B3A30'], sun: '#E0802A' },
    tea: { sky: ['#3A4A5C', '#B9826A'], m: ['#5B5A6E', '#40425A', '#2B2E40', '#1C1E2B'], sun: '#F0B070' },
    peak: { sky: ['#BFD7E6', '#EEF3F3'], m: ['#AFC3CF', '#7F9AA8', '#4D6B72', '#2A433F'], sun: '#FFFFFF' },
    about: { sky: ['#E5EEE6', '#F5EEDD'], m: ['#B7C8B5', '#88A28A', '#557A62', '#2C4E40'], sun: '#E0802A' },
  }[kind];
  const W = 800, H = 500, g = 'g' + kind + idSuffix;
  let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Иллюстрация: горы Алтая">
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset="1" stop-color="${P.sky[1]}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#${g})"/>
  <circle cx="${kind === 'tea' ? 600 : 560}" cy="${kind === 'tea' ? 260 : 130}" r="${kind === 'peak' ? 0 : 46}" fill="${P.sun}" opacity=".85"/>`;
  if (kind === 'peak') {
    s += `<path d="M120 500 L330 150 L380 205 L430 120 L680 500 Z" fill="${P.m[1]}"/>
    <path d="M330 150 L300 200 L325 192 L345 215 L362 190 L380 205 L400 170 L430 120 L455 162 L470 155 L500 200 L470 192 L430 160 L395 205 L380 205 Z" fill="#fff"/>`;
  }
  P.m.forEach((c, i) => { s += `<path d="${ridge(11 + i * 7 + kind.length, W, H, 250 + i * 60, 120 - i * 18, 9 + i * 2)}" fill="${c}" ${kind === 'peak' && i < 2 ? 'opacity=".55"' : ''}/>`; });
  if (kind === 'river' || kind === 'about') s += `<path d="M380 390 C 420 410, 300 430, 330 460 C 360 490, 260 500, 220 500 L 470 500 C 420 470, 480 440, 430 420 C 400 405, 410 395, 380 390 Z" fill="#6FC6C1" opacity=".9"/>`;
  if (kind === 'road') s += `<path d="M410 380 C 380 420, 470 440, 420 500 L 520 500 C 540 450, 440 420, 420 380 Z" fill="#8C8577"/><path d="M415 390 C 400 420, 480 445, 470 500" stroke="#F4E9D6" stroke-width="3" stroke-dasharray="10 10" fill="none"/>`;
  if (kind === 'tea') s += `<g transform="translate(300 360)"><path d="M0 20 L0 90 Q0 120 30 120 L110 120 Q140 120 140 90 L140 20 Z" fill="#D9B48A"/><path d="M140 40 Q185 40 180 75 Q176 105 140 100" stroke="#D9B48A" stroke-width="12" fill="none"/><ellipse cx="70" cy="20" rx="70" ry="12" fill="#6B3A22"/><path d="M45 0 C 35 -30, 60 -40, 50 -70 M80 0 C 70 -30, 95 -40, 85 -75" stroke="#F4E9D6" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/></g>`;
  return s + '</svg>';
}


function heroScene() {
  const W = 1600, H = 320;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMaxYMax slice" style="height:260px;width:100%" role="img" aria-label="Иллюстрация: Белуха и горные хребты Алтая">
  <path d="${ridge(5, W, H, 190, 110, 18)}" fill="#B9CCD3" opacity=".7"/>
  <path d="M880 320 L1090 80 L1135 118 L1185 46 L1430 320 Z" fill="#8CA5B1"/>
  <path d="M1090 80 L1062 118 L1084 112 L1100 128 L1118 110 L1135 118 L1160 84 L1185 46 L1210 82 L1228 76 L1250 116 L1222 106 L1196 92 L1170 120 L1135 118 Z" fill="#FFFFFF"/>
  <path d="${ridge(23, W, H, 245, 90, 15)}" fill="#7F9E98"/>
  <path d="${ridge(41, W, H, 285, 70, 20)}" fill="#4A7362"/>
  <path d="${ridge(57, W, H, 318, 38, 24)}" fill="#24453A"/>
  </svg>`;
}

function productArt(p) {
  const c = p.color, t = 'АЛТАЙНА';
  const label = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#FFFDF8"/><text x="200" y="${y + h / 2 - 2}" text-anchor="middle" font-family="Cormorant Garamond, serif" font-size="13" font-weight="700" letter-spacing="2" fill="#24453A">${t}</text><path d="M190 ${y + h / 2 + 12} q10 -14 20 0 q-10 8 -20 0 z" fill="${c}"/>`;
  const shapes = {
    dropper: `<ellipse cx="200" cy="112" rx="18" ry="24" fill="#2A2A28"/><rect x="182" y="132" width="36" height="40" rx="4" fill="#3A3A36"/><rect x="150" y="168" width="100" height="172" rx="20" fill="${c}"/>${label(162, 215, 76, 82)}`,
    jar: `<rect x="122" y="196" width="156" height="40" rx="10" fill="#2E2E2A"/><rect x="114" y="232" width="172" height="108" rx="24" fill="${c}"/>${label(150, 248, 100, 70)}`,
    tube: `<rect x="138" y="96" width="124" height="16" rx="3" fill="${c}" opacity=".85"/><path d="M140 110 L260 110 L238 300 L162 300 Z" fill="${c}"/><rect x="166" y="298" width="68" height="42" rx="8" fill="#2E2E2A"/>${label(168, 160, 64, 86)}`,
    bottle: `<rect x="172" y="108" width="56" height="46" rx="8" fill="#2E2E2A"/><rect x="150" y="150" width="100" height="190" rx="24" fill="${c}"/>${label(162, 205, 76, 90)}`,
    pump: `<rect x="170" y="94" width="58" height="18" rx="6" fill="#2E2E2A"/><rect x="222" y="98" width="40" height="9" rx="4" fill="#2E2E2A"/><rect x="195" y="110" width="10" height="34" fill="#2E2E2A"/><rect x="178" y="140" width="44" height="34" rx="6" fill="#2E2E2A"/><rect x="145" y="170" width="110" height="170" rx="26" fill="${c}"/>${label(160, 215, 80, 86)}`,
    box: `<rect x="108" y="150" width="184" height="190" rx="10" fill="#D8C2A0"/><rect x="108" y="150" width="184" height="36" rx="10" fill="#CBB28C"/><rect x="190" y="150" width="20" height="190" fill="${c}"/>${label(140, 225, 120, 70)}`,
  };
  return `<svg viewBox="0 0 400 400" role="img" aria-label="${esc(p.name)}">
  <rect width="400" height="400" fill="${c}" opacity=".12"/>
  <path d="${ridge(p.id.length * 13, 400, 400, 300, 70, 7)}" fill="${c}" opacity=".14"/>
  <ellipse cx="200" cy="345" rx="95" ry="12" fill="#1F2A24" opacity=".12"/>
  ${shapes[p.shape]}
  </svg>`;
}

// ---------- шапка и подвал ----------
function layout() {
  const page = document.body.dataset.nav || document.body.dataset.page;
  const nav = [['catalog', 'Магазин', 'catalog.html'], ['about', 'О бренде', 'about.html'], ['blog', 'Блог об Алтае', 'blog.html'], ['bonus', 'Бонусы', 'index.html#bonus']];
  document.body.insertAdjacentHTML('afterbegin', `
  <div class="demo-bar">Демо-концепт сайта. Ассортимент, цены и тексты — примерные; заказы не отправляются, оплата не проводится.</div>
  <header class="header"><div class="wrap">
    <a class="logo" href="index.html">${LOGO}АЛТАЙНА</a>
    <nav class="nav" id="nav">${nav.map(([k, t, h]) => `<a href="${h}" class="${k === page ? 'active' : ''}">${t}</a>`).join('')}</nav>
    <div class="icons">
      <a class="icon-btn" href="account.html" aria-label="Личный кабинет">👤 <span class="lbl">${user() ? esc(user().name.split(' ')[0]) : 'Войти'}</span></a>
      <a class="icon-btn" href="cart.html" aria-label="Корзина">🛒 <span class="lbl">Корзина</span> <span class="count" id="cartCount">0</span></a>
    </div>
    <button class="burger" aria-label="Меню" onclick="document.getElementById('nav').classList.toggle('open')">☰</button>
  </div></header>`);
  document.body.insertAdjacentHTML('beforeend', `
  <footer class="footer"><div class="wrap">
    <div class="cols">
      <div><a class="logo" href="index.html">${LOGO}АЛТАЙНА</a><p style="margin-top:14px;max-width:34ch">Умная природная косметика с Алтая: экстракты горных растений и современные активные компоненты.</p></div>
      <div><h4>Магазин</h4>${CATEGORIES.map(c => `<a href="catalog.html?cat=${c.id}">${c.name}</a>`).join('')}</div>
      <div><h4>Бренд</h4><a href="about.html">О нас</a><a href="blog.html">Блог об Алтае</a><a href="index.html#bonus">Бонусная программа</a></div>
      <div><h4>Покупателям</h4><a href="account.html">Личный кабинет</a><a href="cart.html">Корзина</a><a href="#">Доставка и оплата</a></div>
    </div>
    <div class="bottom">© 2026 АЛТАЙНА · демо-концепт сайта</div>
  </div></footer><div class="toast" id="toast"></div>`);
  updateCount();
}
function updateCount() { const el = document.getElementById('cartCount'); if (el) el.textContent = cart.count(); }
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); }
function addToCart(id, q = 1) { cart.add(id, q); toast('Добавлено в корзину: ' + byId(id).name); }

function cardHTML(p) {
  return `<article class="card">
    <a class="art" href="product.html?id=${p.id}">${productArt(p)}${p.badge ? `<span class="badge">${p.badge}</span>` : ''}</a>
    <div class="body">
      <a class="title" href="product.html?id=${p.id}">${esc(p.name)}</a>
      <span class="short">${esc(p.short)} · ${p.volume}</span>
      <div class="row"><span class="price">${rub(p.price)}${p.oldPrice ? `<span class="old">${rub(p.oldPrice)}</span>` : ''}</span>
      <button class="btn small" onclick="addToCart('${p.id}')">В корзину</button></div>
    </div></article>`;
}
function postCardHTML(p, i = 0) {
  return `<a class="post-card" href="article.html?id=${p.id}">
    <div class="art">${scene(p.scene, 'c' + i)}</div>
    <span class="tag">${p.tag}</span><h3>${esc(p.title)}</h3>
    <span class="meta">${p.date} · ${p.read} чтения</span></a>`;
}

// ---------- страницы ----------
const pages = {
  home() {
    document.getElementById('heroArt').innerHTML = heroScene();
    document.getElementById('hits').innerHTML = PRODUCTS.filter(p => ['serum-oblepikha', 'cream-kedr', 'serum-badan', 'set-katun'].includes(p.id)).map(cardHTML).join('');
    document.getElementById('homePosts').innerHTML = POSTS.slice(0, 3).map(postCardHTML).join('');
  },
  catalog() {
    let cat = qs.get('cat') || 'all';
    const f = document.getElementById('filters'), g = document.getElementById('grid'), sort = document.getElementById('sort');
    const draw = () => {
      f.innerHTML = [{ id: 'all', name: 'Все средства' }, ...CATEGORIES].map(c => `<button class="chip ${c.id === cat ? 'on' : ''}" data-c="${c.id}">${c.name}</button>`).join('');
      let list = PRODUCTS.filter(p => cat === 'all' || p.cat === cat);
      if (sort.value === 'asc') list = [...list].sort((a, b) => a.price - b.price);
      if (sort.value === 'desc') list = [...list].sort((a, b) => b.price - a.price);
      g.innerHTML = list.map(cardHTML).join('');
      document.getElementById('found').textContent = list.length + ' ' + plural(list.length, 'средство', 'средства', 'средств');
    };
    f.onclick = e => { if (e.target.dataset.c) { cat = e.target.dataset.c; draw(); } };
    sort.onchange = draw; draw();
  },
  product() {
    const p = byId(qs.get('id')) || PRODUCTS[0];
    document.title = p.name + ' — АЛТАЙНА';
    const cat = CATEGORIES.find(c => c.id === p.cat);
    const u = user(), pct = levelOf(u?.spent || 0).pct;
    let q = 1;
    document.getElementById('product').innerHTML = `
      <div class="gallery">${productArt(p)}</div>
      <div>
        <div class="eyebrow">${cat.name} · ${p.volume}</div>
        <h1 style="font-size:clamp(2rem,4vw,3rem)">${esc(p.name)}</h1>
        <p class="muted" style="font-size:1.1rem">${esc(p.desc)}</p>
        <div class="facts">
          <div class="fact"><span class="ic">🌿</span><div><small>Сила Алтая</small>${esc(p.plant)}</div></div>
          <div class="fact"><span class="ic">🧪</span><div><small>Активный компонент</small>${esc(p.active)}</div></div>
          <div class="fact"><span class="ic">✋</span><div><small>Как применять</small>${esc(p.use)}</div></div>
        </div>
        <p class="price" style="font-size:1.8rem">${rub(p.price)}${p.oldPrice ? `<span class="old">${rub(p.oldPrice)}</span>` : ''}</p>
        <p class="muted" style="font-size:.92rem">+ ${Math.floor(p.price * pct / 100)} бонусов на счёт ${u ? '' : '(после регистрации)'}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
          <div class="qty"><button id="minus">−</button><span id="q">1</span><button id="plus">+</button></div>
          <button class="btn" id="buy">Добавить в корзину</button>
        </div>
      </div>`;
    document.getElementById('crumb').textContent = p.name;
    const qEl = document.getElementById('q');
    document.getElementById('minus').onclick = () => { q = Math.max(1, q - 1); qEl.textContent = q; };
    document.getElementById('plus').onclick = () => { q++; qEl.textContent = q; };
    document.getElementById('buy').onclick = () => addToCart(p.id, q);
    document.getElementById('related').innerHTML = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4).map(cardHTML).join('') || PRODUCTS.slice(0, 4).map(cardHTML).join('');
  },
  cart() {
    const box = document.getElementById('cartBox');
    const draw = () => {
      const items = cart.items(), u = user();
      if (!items.length) { box.innerHTML = `<div class="panel empty" style="grid-column:1/-1"><h2>Корзина пуста</h2><p class="muted">Загляните в каталог — там сила Алтая.</p><a class="btn" href="catalog.html">В каталог</a></div>`; return; }
      const sum = cart.sum(), ship = sum >= FREE_SHIP ? 0 : SHIP;
      const maxBonus = u ? Math.min(u.bonus, Math.floor(sum * MAX_BONUS_SHARE)) : 0;
      const useB = u && document.getElementById('useBonus')?.checked ? maxBonus : 0;
      const total = sum - useB + ship, pct = levelOf(u?.spent || 0).pct, earn = Math.floor((sum - useB) * pct / 100);
      box.innerHTML = `
      <div class="panel">${items.map(a => { const p = byId(a.id); return `
        <div class="line-item"><a class="thumb" href="product.html?id=${p.id}">${productArt(p)}</a>
          <div><a href="product.html?id=${p.id}" style="text-decoration:none;font-weight:600">${esc(p.name)}</a><div class="muted" style="font-size:.85rem">${p.volume} · ${rub(p.price)}</div>
          <button class="link-btn" data-del="${p.id}">Удалить</button></div>
          <div style="text-align:right"><div class="qty"><button data-m="${p.id}">−</button><span>${a.q}</span><button data-p="${p.id}">+</button></div><div style="font-weight:700;margin-top:6px">${rub(p.price * a.q)}</div></div>
        </div>`; }).join('')}</div>
      <form class="panel" id="checkout">
        <h3>Оформление</h3>
        <div class="sum-row"><span>Товары</span><span>${rub(sum)}</span></div>
        <div class="sum-row"><span>Доставка</span><span>${ship ? rub(ship) : 'бесплатно'}</span></div>
        ${u ? `<label class="check"><input type="checkbox" id="useBonus" ${useB ? 'checked' : ''} ${maxBonus ? '' : 'disabled'}> Списать ${maxBonus} бонусов (у вас ${u.bonus})</label>` : ''}
        ${useB ? `<div class="sum-row"><span>Бонусы</span><span>−${rub(useB)}</span></div>` : ''}
        <div class="sum-row total"><span>Итого</span><span>${rub(total)}</span></div>
        <div class="note">${u ? `Начислим <b>${earn}</b> бонусов (уровень «${levelOf(u.spent).name}», ${pct}%)` : `<a href="account.html">Войдите</a>, чтобы получить ${WELCOME} приветственных бонусов и кешбэк ${LEVELS[0].pct}%`}${sum < FREE_SHIP ? `<br>До бесплатной доставки: ${rub(FREE_SHIP - sum)}` : ''}</div>
        <label for="n">Имя</label><input id="n" required value="${esc(u?.name || '')}">
        <label for="ph">Телефон</label><input id="ph" type="tel" required placeholder="+7" value="${esc(u?.phone || '')}">
        <label for="dl">Доставка</label><select id="dl"><option>Пункт выдачи СДЭК</option><option>Пункт выдачи Boxberry</option><option>Почта России</option><option>Курьер</option></select>
        <label for="ad">Город и адрес</label><input id="ad" required>
        <button class="btn accent" style="width:100%;margin-top:18px">Оформить заказ</button>
        <p class="muted" style="font-size:.8rem;margin-top:10px">Демо: заказ сохранится только в этом браузере, оплата не проводится.</p>
      </form>`;
      document.getElementById('useBonus')?.addEventListener('change', draw);
      document.getElementById('checkout').onsubmit = e => {
        e.preventDefault();
        const order = { no: 'А-' + String(Date.now()).slice(-6), date: new Date().toLocaleDateString('ru-RU'), items, total, bonusUsed: useB, bonusEarned: u ? earn : 0, status: 'Принят' };
        if (u) { u.bonus = u.bonus - useB + earn; u.spent += sum - useB; u.orders.unshift(order); u.phone = document.getElementById('ph').value; store.set('user', u); }
        cart.save([]);
        box.innerHTML = `<div class="panel empty" style="grid-column:1/-1"><div style="font-size:3rem">🏔️</div><h2>Заказ ${order.no} оформлен</h2><p class="muted">Сумма ${rub(total)}.${u ? ` Начислено ${earn} бонусов.` : ''} Это демо — на настоящем сайте здесь будет оплата и письмо с подтверждением.</p><a class="btn" href="${u ? 'account.html' : 'catalog.html'}">${u ? 'Мои заказы' : 'Вернуться в магазин'}</a></div>`;
      };
    };
    box.onclick = e => {
      const d = e.target.dataset, it = id => cart.items().find(a => a.id === id);
      if (d.del) { cart.setQ(d.del, 0); draw(); }
      if (d.m) { cart.setQ(d.m, it(d.m).q - 1); draw(); }
      if (d.p) { cart.setQ(d.p, it(d.p).q + 1); draw(); }
    };
    draw();
  },
  account() {
    const box = document.getElementById('acc');
    const u = user();
    if (!u) {
      box.innerHTML = `<div class="two-col" style="padding-bottom:0">
        <form class="panel" id="reg"><h2>Вход и регистрация</h2>
          <p class="muted">Получите ${WELCOME} бонусов за регистрацию и кешбэк до 10% с каждой покупки.</p>
          <label for="rn">Имя</label><input id="rn" required placeholder="Анна">
          <label for="re">Email или телефон</label><input id="re" required placeholder="anna@mail.ru">
          <button class="btn" style="margin-top:18px">Войти</button>
          <p class="muted" style="font-size:.8rem;margin-top:10px">Демо: данные хранятся только в вашем браузере. На настоящем сайте — вход по коду из SMS.</p>
        </form>
        <div class="bonus-card"><div class="eyebrow" style="color:#F6C48E">Бонусная программа</div><div class="big">${WELCOME}</div><p>бонусов сразу после регистрации</p><p style="opacity:.8;font-size:.92rem">1 бонус = 1 ₽. Оплачивайте бонусами до 30% заказа.</p></div>
      </div>`;
      document.getElementById('reg').onsubmit = e => {
        e.preventDefault();
        store.set('user', { name: document.getElementById('rn').value.trim(), login: document.getElementById('re').value.trim(), phone: '', bonus: WELCOME, spent: 0, orders: [], since: new Date().toLocaleDateString('ru-RU') });
        location.reload();
      };
      return;
    }
    const lv = levelOf(u.spent), nx = nextLevel(u.spent);
    const prog = nx ? Math.round((u.spent - lv.from) / (nx.from - lv.from) * 100) : 100;
    box.innerHTML = `<div class="two-col" style="padding-bottom:0">
      <div class="panel">
        <div class="tabs"><button class="chip on" data-t="orders">Мои заказы</button><button class="chip" data-t="profile">Профиль</button><button class="chip" data-t="rules">Как работают бонусы</button></div>
        <div id="tab"></div>
      </div>
      <div class="bonus-card">
        <div class="eyebrow" style="color:#F6C48E">Уровень «${lv.name}» · кешбэк ${lv.pct}%</div>
        <div class="big">${u.bonus}</div><p>бонусов на счёте</p>
        <div class="progress"><i style="width:${prog}%"></i></div>
        <p style="font-size:.88rem;opacity:.85">${nx ? `До уровня «${nx.name}» (${nx.pct}%) осталось купить на ${rub(nx.from - u.spent)}` : 'У вас максимальный уровень'}</p>
        <a class="btn accent small" href="catalog.html">Потратить бонусы</a>
      </div></div>`;
    const tabs = {
      orders: () => u.orders.length ? `<table><tr><th>Заказ</th><th>Дата</th><th>Сумма</th><th>Бонусы</th><th>Статус</th></tr>${u.orders.map(o => `<tr><td>${o.no}</td><td>${o.date}</td><td>${rub(o.total)}</td><td>${o.bonusUsed ? '−' + o.bonusUsed + ' / ' : ''}+${o.bonusEarned}</td><td>${o.status}</td></tr>`).join('')}</table>` : `<p class="muted">Заказов пока нет.</p><a class="btn small" href="catalog.html">Перейти в каталог</a>`,
      profile: () => `<p><b>${esc(u.name)}</b><br><span class="muted">${esc(u.login)}</span><br><span class="muted">С нами с ${u.since}</span></p><button class="btn light small" id="out">Выйти</button>`,
      rules: () => `<p>• ${WELCOME} бонусов за регистрацию.<br>• Кешбэк бонусами с каждой покупки: ${LEVELS.map(l => `«${l.name}» — ${l.pct}%${l.from ? ` от ${rub(l.from)} покупок` : ''}`).join(', ')}.<br>• 1 бонус = 1 ₽, оплатить можно до 30% заказа.<br>• Бесплатная доставка от ${rub(FREE_SHIP)}.</p>`,
    };
    const tab = document.getElementById('tab');
    const show = t => { tab.innerHTML = tabs[t](); box.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t)); const o = document.getElementById('out'); if (o) o.onclick = () => { store.set('user', null); location.reload(); }; };
    box.querySelector('.tabs').onclick = e => e.target.dataset.t && show(e.target.dataset.t);
    show('orders');
  },
  about() {
    document.getElementById('aboutPic').innerHTML = scene('about');
    document.getElementById('aboutPic2').innerHTML = scene('river', 'a2');
  },
  blog() {
    let tag = 'Все';
    const tags = ['Все', ...new Set(POSTS.map(p => p.tag))], f = document.getElementById('tags'), g = document.getElementById('posts');
    const draw = () => {
      f.innerHTML = tags.map(t => `<button class="chip ${t === tag ? 'on' : ''}" data-t="${t}">${t}</button>`).join('');
      g.innerHTML = POSTS.filter(p => tag === 'Все' || p.tag === tag).map(postCardHTML).join('');
    };
    f.onclick = e => { if (e.target.dataset.t) { tag = e.target.dataset.t; draw(); } };
    draw();
  },
  article() {
    const p = POSTS.find(x => x.id === qs.get('id')) || POSTS[0];
    document.title = p.title + ' — Блог АЛТАЙНА';
    const prods = { katun: 'set-katun', chuysky: 'cream-kedr', badan: 'serum-badan', belukha: 'eye-maral' };
    const pr = byId(prods[p.id]);
    document.getElementById('article').innerHTML = `
      <div class="crumbs"><a href="blog.html">Блог</a> / ${p.tag}</div>
      <span class="tag" style="margin-top:30px">${p.tag}</span>
      <h1 style="font-size:clamp(2.2rem,5vw,3.6rem)">${esc(p.title)}</h1>
      <p class="muted">${p.date} · ${p.read} чтения</p>
      <div class="cover">${scene(p.scene, 'art')}</div>
      <p class="lead">${esc(p.lead)}</p>
      ${p.body.map(t => `<p>${esc(t)}</p>`).join('')}
      <div class="video" style="margin:40px 0"><div><div class="play">▶</div>Место для видео из поездки<br><span style="opacity:.7;font-size:.9rem">VK Видео, RUTUBE или YouTube</span></div></div>
      <div class="panel" style="display:grid;grid-template-columns:110px 1fr;gap:18px;align-items:center">
        <a class="thumb" href="product.html?id=${pr.id}" style="border-radius:14px;overflow:hidden">${productArt(pr)}</a>
        <div><div class="eyebrow" style="margin-bottom:4px">Алтай в баночке</div><a href="product.html?id=${pr.id}" style="font-weight:600;text-decoration:none">${esc(pr.name)}</a><div style="margin-top:8px;display:flex;gap:12px;align-items:center"><span class="price">${rub(pr.price)}</span><button class="btn small" onclick="addToCart('${pr.id}')">В корзину</button></div></div>
      </div>`;
    document.getElementById('more').innerHTML = POSTS.filter(x => x.id !== p.id).slice(0, 3).map(postCardHTML).join('');
  },
};
function plural(n, a, b, c) { n = Math.abs(n) % 100; const n1 = n % 10; if (n > 10 && n < 20) return c; if (n1 > 1 && n1 < 5) return b; if (n1 === 1) return a; return c; }

document.addEventListener('DOMContentLoaded', () => { layout(); pages[document.body.dataset.page]?.(); });
