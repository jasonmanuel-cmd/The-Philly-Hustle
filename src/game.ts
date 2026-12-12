import { MENU_ITEMS, ORDER_OPTIONS, RESTAURANT, STARTING_MENU_IDS, type MenuItem } from './menu';

type Mode = 'career' | 'rush';
type Phase = 'closed' | 'open' | 'summary';
type Order = { id: number; menuId: string; patience: number; status: 'queue' | 'accepted' | 'served' | 'paying'; color: string; x: number };
type Upgrades = { grill: number; capacity: number; fryer: number; seating: number; register: number; storage: number };
type Save = { day: number; cash: number; upgrades: Upgrades; bestRush: number };
type Prep = { ingredients: boolean; grill: 'idle' | 'cooking' | 'ready' | 'burned'; fryer: 'idle' | 'cooking' | 'ready' | 'burned'; grillAt: number; fryerAt: number; assembled: boolean };

const SAVE_KEY = 'philly-hustle-v1';
const COLORS = ['#faad78', '#b5a0e6', '#86c9c6', '#f2cc76', '#ef8fa0', '#93afd7'];
const START_UPGRADES: Upgrades = { grill: 0, capacity: 0, fryer: 0, seating: 0, register: 0, storage: 0 };
const UPGRADES: { key: keyof Upgrades; name: string; icon: string; description: string; base: number }[] = [
  { key: 'grill', name: 'Hotter griddle', icon: '♨', description: 'Steak cooks 20% faster per level.', base: 48 },
  { key: 'capacity', name: 'Wide griddle', icon: '▤', description: 'More room; prep costs one fewer ingredient at level 1.', base: 56 },
  { key: 'fryer', name: 'Turbo fryer', icon: '🍟', description: 'Fries cook 20% faster per level.', base: 48 },
  { key: 'seating', name: 'More seating', icon: '▦', description: 'Customers wait longer before leaving.', base: 42 },
  { key: 'register', name: 'Quick register', icon: '▣', description: 'Earn a bigger tip from happy guests.', base: 52 },
  { key: 'storage', name: 'Stockroom shelves', icon: '▥', description: 'Start each day with more ingredients.', base: 44 },
];

function readSave(): Save {
  try {
    const value = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null') as Partial<Save> | null;
    if (value && Number.isFinite(value.day) && Number.isFinite(value.cash)) {
      const upgrades = { ...START_UPGRADES };
      for (const key of Object.keys(upgrades) as (keyof Upgrades)[]) {
        const level = value.upgrades?.[key];
        upgrades[key] = typeof level === 'number' && Number.isFinite(level)
          ? Math.max(0, Math.min(20, Math.floor(level))) : 0;
      }
      return {
        day: Math.max(1, Math.floor(value.day!)), cash: Math.max(0, value.cash!),
        bestRush: Number.isFinite(value.bestRush) ? Math.max(0, Math.floor(value.bestRush!)) : 0,
        upgrades,
      };
    }
  } catch { /* Local storage may be unavailable. */ }
  return { day: 1, cash: 60, bestRush: 0, upgrades: { ...START_UPGRADES } };
}

function emptyPrep(): Prep {
  return { ingredients: false, grill: 'idle', fryer: 'idle', grillAt: 0, fryerAt: 0, assembled: false };
}

function money(value: number): string { return `$${value.toFixed(2)}`; }
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] || char);
}

export function mountGame(container: HTMLElement): void {
  const save = readSave();
  let mode: Mode = 'career';
  let phase: Phase = 'closed';
  let paused = false;
  let muted = false;
  let nextId = 1;
  let orders: Order[] = [];
  let activeId: number | null = null;
  let prep = emptyPrep();
  let stock = 0;
  let secondsLeft = 155;
  let spawnLeft = 1;
  let spawnCount = 0;
  let served = 0;
  let lost = 0;
  let mistakes = 0;
  let revenue = 0;
  let ingredientCosts = 0;
  let operatingCosts = 0;
  let tips = 0;
  let toast = 'Tap Open Shop to start your shift.';
  let toastUntil = performance.now() + 4500;
  let lastTick = performance.now();
  let activeTime = 0;
  let lastRender = 0;
  let audio: AudioContext | null = null;
  let menuOpen = false;
  let restockCommitted = 0;

  const availableMenu = (): MenuItem[] => MENU_ITEMS.filter((item) => STARTING_MENU_IDS.some((id) => id === item.id) || (save.day > 1 && save.day >= item.unlockDay && item.category !== 'extras' && item.category !== 'drinks'));
  const itemFor = (order: Order): MenuItem => MENU_ITEMS.find((item) => item.id === order.menuId) || MENU_ITEMS[0];
  const activeOrder = (): Order | undefined => orders.find((order) => order.id === activeId);
  const notify = (message: string): void => { toast = message; toastUntil = performance.now() + 3400; render(); };
  const persist = (): void => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* Play still works. */ } };
  const beep = (frequency = 440): void => {
    if (muted) return;
    try {
      audio ||= new AudioContext();
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine'; osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.045, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12);
      osc.connect(gain); gain.connect(audio.destination);
      osc.start(); osc.stop(audio.currentTime + 0.13);
    } catch { /* Audio is decorative. */ }
  };

  function beginDay(nextMode: Mode): void {
    mode = nextMode; phase = 'open'; paused = false; orders = []; activeId = null; prep = emptyPrep();
    activeTime = 0;
    stock = 8 + save.upgrades.storage * 5;
    secondsLeft = nextMode === 'rush' ? 95 : 155;
    spawnLeft = 0.2; spawnCount = 0; served = 0; lost = 0; mistakes = 0;
    revenue = 0; tips = 0; ingredientCosts = 0; operatingCosts = nextMode === 'rush' ? 8 : 12;
    restockCommitted = 0;
    notify(nextMode === 'rush' ? 'Lunch Rush! Serve as many guests as you can.' : `Day ${save.day}: the lunch crowd is coming!`);
  }

  function spawn(): void {
    if (mode === 'career' && spawnCount >= Math.min(6 + save.day, 10)) return;
    if (orders.filter((order) => order.status === 'queue').length >= 4) return;
    const menu = availableMenu();
    if (!menu.length) return;
    const item = menu[Math.floor(Math.random() * menu.length)];
    orders.push({ id: nextId++, menuId: item.id, patience: 100 + save.upgrades.seating * 18, status: 'queue', color: COLORS[spawnCount % COLORS.length], x: 0 });
    spawnCount++;
    beep(520);
  }

  function finishDay(): void {
    if (phase !== 'open') return;
    phase = 'summary'; paused = false;
    for (const order of orders) if (order.status !== 'served') lost++;
    orders = []; activeId = null;
    const profit = revenue + tips - ingredientCosts - operatingCosts;
    if (mode === 'career') { save.cash = Math.max(0, save.cash + profit); save.day++; }
    else save.bestRush = Math.max(save.bestRush, served);
    persist(); beep(660); render();
  }

  function startCook(station: 'grill' | 'fryer'): void {
    const order = activeOrder();
    if (!order || !prep.ingredients) return notify('Accept an order and grab ingredients first.');
    const item = itemFor(order);
    if (station === 'grill' && !item.requiresGrill || station === 'fryer' && !item.requiresFryer) return notify(`${item.name} does not need the ${station}.`);
    if (prep[station] !== 'idle') return notify(prep[station] === 'burned' ? 'That batch burned. Tap Trash to try again.' : `${station === 'grill' ? 'Grill' : 'Fryer'} is already busy.`);
    prep[station] = 'cooking';
    prep[station === 'grill' ? 'grillAt' : 'fryerAt'] = activeTime;
    notify(station === 'grill' ? 'Steak is sizzling. Watch the timer!' : 'Fries are bubbling. Watch the timer!');
    beep(390);
  }

  function cookDuration(station: 'grill' | 'fryer'): number {
    const level = save.upgrades[station];
    return Math.round((station === 'grill' ? 6500 : 5000) * Math.pow(0.8, level));
  }

  function collectIngredients(): void {
    const order = activeOrder();
    if (!order) return notify('Tap a waiting guest to accept an order.');
    if (prep.ingredients) return notify('Ingredients are already on the prep counter.');
    const needed = save.upgrades.capacity ? 1 : 2;
    if (stock < needed) return notify('Stock is low. Restock the shelves first!');
    stock -= needed; ingredientCosts += needed * 1.65; prep.ingredients = true;
    notify('Steak, bread, cheese and toppings are ready. Head to the grill.'); beep(470);
  }

  function restock(): void {
    const capacity = 8 + save.upgrades.storage * 5;
    if (stock >= capacity) return notify('Shelves are full.');
    if (mode === 'career' && save.cash - restockCommitted < 6) return notify('Need $6 cash to restock.');
    stock = capacity; ingredientCosts += 6; restockCommitted += 6;
    notify('Stockroom refilled.'); beep(460);
  }

  function assemble(): void {
    const order = activeOrder();
    if (!order || !prep.ingredients) return notify('Accept an order and collect ingredients first.');
    const item = itemFor(order);
    if (item.requiresGrill && prep.grill !== 'ready') return notify(prep.grill === 'burned' ? 'The steak burned! Trash it and start over.' : 'The steak still needs cooking.');
    if (item.requiresFryer && prep.fryer !== 'ready') return notify(prep.fryer === 'burned' ? 'The fries burned! Trash it and start over.' : 'The fries still need cooking.');
    prep.assembled = true; notify(`${item.name} assembled. Tap the highlighted guest to serve!`); beep(650);
  }

  function accept(id: number): void {
    const order = orders.find((candidate) => candidate.id === id);
    if (!order || order.status !== 'queue') return;
    if (activeOrder()) {
      if (prep.assembled) { mistakes++; order.patience = Math.max(1, order.patience - 12); return notify('Wrong guest! Match the ticket number before serving.'); }
      return notify('Finish the current ticket first.');
    }
    order.status = 'accepted'; activeId = id; prep = emptyPrep();
    notify(`${itemFor(order).name} ordered! Grab ingredients from storage.`); beep(560);
  }

  function serve(id: number): void {
    const order = orders.find((candidate) => candidate.id === id);
    if (!order || order.id !== activeId) return notify('Wrong guest! Match the ticket number.');
    if (!prep.assembled) return notify('Finish the meal at the assembly counter first.');
    order.status = 'paying'; activeId = null; prep = emptyPrep();
    notify('Meal served! Tap the register to collect payment.'); beep(720);
  }

  function collectPayment(): void {
    const customer = orders.find((order) => order.status === 'paying');
    if (!customer) return notify('No payment waiting at the register.');
    // Arcade earnings are fictional, separate from real menu prices.
    const item = itemFor(customer);
    const reward = item.requiresFryer ? 18 : 14;
    const tip = Math.round(Math.max(0, customer.patience) / 22) + save.upgrades.register * 2;
    revenue += reward; tips += tip; served++;
    orders = orders.filter((order) => order.id !== customer.id);
    notify(`+$${reward} sale · +$${tip} tip. Nice hustle!`); beep(880);
    if (mode === 'career' && spawnCount >= Math.min(6 + save.day, 10) && orders.length === 0) finishDay();
  }

  function trash(): void {
    if (!activeOrder()) return notify('Nothing on the prep counter.');
    if (!prep.ingredients && prep.grill === 'idle' && prep.fryer === 'idle') return notify('Nothing to discard.');
    mistakes++; prep = emptyPrep(); notify('Batch discarded. Grab fresh ingredients.'); beep(240);
  }

  function buyUpgrade(key: keyof Upgrades): void {
    if (phase !== 'summary' || mode !== 'career') return;
    const upgrade = UPGRADES.find((entry) => entry.key === key);
    if (!upgrade) return;
    const price = upgrade.base * (save.upgrades[key] + 1);
    if (save.cash < price) return notify(`Need ${money(price)} for ${upgrade.name}.`);
    save.cash -= price; save.upgrades[key]++; persist();
    notify(`${upgrade.name} installed!`); beep(940);
  }

  function tick(now: number): void {
    const delta = Math.min(0.25, (now - lastTick) / 1000); lastTick = now;
    if (phase === 'open' && !paused && !menuOpen) {
      activeTime += delta * 1000;
      secondsLeft -= delta; spawnLeft -= delta;
      if (spawnLeft <= 0) {
        spawn();
        spawnLeft = mode === 'rush' ? 9.5 : Math.max(12, 19 - save.day);
      }
      for (const order of [...orders]) {
        if (order.status === 'paying') continue;
        order.x = Math.min(1, order.x + delta * 0.7);
        order.patience -= delta * (mode === 'rush' ? 1.45 : 0.8);
        if (order.patience <= 0) {
          orders = orders.filter((candidate) => candidate.id !== order.id);
          if (activeId === order.id) { activeId = null; prep = emptyPrep(); }
          lost++; toast = 'A hungry guest left. Keep the line moving!'; toastUntil = now + 3000;
        }
      }
      for (const station of ['grill', 'fryer'] as const) {
        const at = station === 'grill' ? prep.grillAt : prep.fryerAt;
        if (prep[station] === 'cooking' && activeTime - at >= cookDuration(station)) { prep[station] = 'ready'; beep(760); }
        if (prep[station] === 'ready' && activeTime - at >= cookDuration(station) + 9500) {
          prep[station] = 'burned'; mistakes++; toast = `${station === 'grill' ? 'Steak' : 'Fries'} burned! Trash the batch.`; toastUntil = now + 3500;
        }
      }
      if (secondsLeft <= 0) finishDay();
      if (mode === 'career' && spawnCount >= Math.min(6 + save.day, 10) && orders.length === 0 && served + lost >= spawnCount) finishDay();
    }
    if (!menuOpen && now - lastRender > 800) { lastRender = now; render(); }
    requestAnimationFrame(tick);
  }

  function station(key: string, icon: string, label: string, status: string, action: string, extra = ''): string {
    return `<button class="station station--${key} ${extra}" data-action="${action}" data-testid="station-${key}" ${phase !== 'open' || paused ? 'disabled' : ''}>
      <span class="station-icon">${icon}</span><span class="station-label">${label}</span><span class="station-status">${status}</span>
    </button>`;
  }

  function cookStatus(which: 'grill' | 'fryer'): string {
    const status = prep[which];
    if (status === 'idle') return 'Tap to cook';
    if (status === 'ready') return 'READY!';
    if (status === 'burned') return 'BURNT';
    const at = which === 'grill' ? prep.grillAt : prep.fryerAt;
    return `${Math.max(0, (cookDuration(which) - (activeTime - at)) / 1000).toFixed(1)}s`;
  }

  function render(): void {
    const current = activeOrder();
    const currentItem = current ? itemFor(current) : null;
    const hasPayment = orders.some((order) => order.status === 'paying');
    const patronHtml = orders.map((order, index) => {
      const item = itemFor(order);
      const icon = order.status === 'paying' ? '💵' : order.status === 'accepted' ? '📋' : '💬';
      const cue = order.status === 'paying' ? 'At register' : order.status === 'accepted' ? prep.assembled ? 'Ready to serve!' : 'Waiting for meal' : `Order ${item.name}`;
      return `<button class="customer ${order.id === activeId ? 'customer--active' : ''} ${order.status === 'paying' ? 'customer--paying' : ''}" style="--customer-color:${order.color};--entry:${order.x};--customer-index:${index}" data-action="customer" data-id="${order.id}" data-testid="customer-${order.id}">
        <span class="avatar">${icon}</span><span class="customer-name">Guest #${order.id}</span><span class="customer-cue">${escapeHtml(cue)}</span>
        <span class="patience-meter"><span style="width:${Math.max(0, Math.min(100, order.patience))}%"></span></span>
      </button>`;
    }).join('');
    const ticketHtml = current && currentItem ? `<div class="ticket ticket--active" data-testid="active-ticket">
      <span class="ticket-kicker">ORDER #${current.id} · GUEST #${current.id}</span>
      <strong>${escapeHtml(currentItem.name)}</strong>
      <small>${escapeHtml(currentItem.description)}</small>
      <div class="ticket-steps"><span class="${prep.ingredients ? 'done' : ''}">1. Ingredients</span><span class="${prep.grill === 'ready' ? 'done' : ''}">2. Grill</span>${currentItem.requiresFryer ? `<span class="${prep.fryer === 'ready' ? 'done' : ''}">3. Fries</span>` : ''}<span class="${prep.assembled ? 'done' : ''}">✓ Assemble</span></div>
      <button data-action="assemble" data-testid="assemble" ${phase !== 'open' || paused ? 'disabled' : ''}>${prep.assembled ? 'Meal ready to serve' : 'Assemble meal'}</button>
    </div>` : '<div class="ticket ticket--empty"><span class="ticket-kicker">ORDER TICKET</span><strong>Ready for the next guest</strong><small>Tap a guest in the queue to take their order.</small></div>';
    const shownToast = performance.now() < toastUntil ? `<div class="toast" role="status">${escapeHtml(toast)}</div>` : '';
    const menuBoard = menuOpen ? `<section class="menu-board" role="dialog" aria-modal="true" aria-label="Phil's full menu" data-testid="menu-board"><div class="menu-board__head"><div><span>THE REAL DEAL</span><h2>Phil's Full Menu</h2><p>Published in-store pickup prices shown for reference. Availability and prices may change.</p></div><button data-action="menu-board-close" aria-label="Close menu">✕</button></div><div class="menu-board__info"><strong>${escapeHtml(RESTAURANT.address)}</strong><span>${escapeHtml(RESTAURANT.hours)}</span><span>${escapeHtml(RESTAURANT.phone)}</span><a href="${RESTAURANT.website}" target="_blank" rel="noopener noreferrer">Official website ↗</a></div><div class="menu-board__options"><strong>Ordering dials</strong><span>Onions: ${ORDER_OPTIONS.onions.join(' / ')}</span><span>Cheese: ${ORDER_OPTIONS.cheese.join(' / ')}</span><span>Drink: ${ORDER_OPTIONS.drink.join(' / ')}</span><span>Add ons: ${ORDER_OPTIONS.addOns.join(', ')}</span><span>Combo swap: ${ORDER_OPTIONS.comboSwap.join(', ')}</span></div><div class="menu-board__list">${(['cheesesteaks', 'burgers', 'sides', 'combos', 'drinks', 'extras'] as const).map((category) => `<div class="menu-board__section"><h3>${category.toUpperCase()}</h3>${MENU_ITEMS.filter((item) => item.category === category).map((item) => `<article class="menu-board__item"><div><strong>${escapeHtml(item.name)}</strong><p>${escapeHtml(item.description)}</p><small>${escapeHtml(item.ingredients.join(' · '))}</small></div><div class="menu-board__price">${money(item.listedPrice)}${item.priceNote ? `<small>${escapeHtml(item.priceNote)}</small>` : ''}</div></article>`).join('')}</div>`).join('')}</div></section>` : '';
    const summary = phase === 'summary' ? `<section class="day-summary" data-testid="day-summary"><div class="summary-title"><span>SHIFT COMPLETE</span><h2>${mode === 'rush' ? 'Lunch Rush results' : `Day ${save.day - 1} results`}</h2><p>${served} served · ${lost} left · ${mistakes} wasted batch${mistakes === 1 ? '' : 'es'}</p></div>
      <div class="summary-ledger"><div><span>Sales</span><strong>${money(revenue)}</strong></div><div><span>Tips</span><strong>${money(tips)}</strong></div><div><span>Ingredients</span><strong>−${money(ingredientCosts)}</strong></div><div><span>Operating costs</span><strong>−${money(operatingCosts)}</strong></div><div class="summary-total"><span>Shift profit</span><strong>${money(revenue + tips - ingredientCosts - operatingCosts)}</strong></div></div>
      ${mode === 'career' ? `<h3>Upgrade the shop</h3><div class="upgrade-shop upgrade-grid">${UPGRADES.map((upgrade) => { const price = upgrade.base * (save.upgrades[upgrade.key] + 1); return `<button class="upgrade-card" data-action="upgrade" data-upgrade="${upgrade.key}" data-testid="upgrade-${upgrade.key}" ${save.cash < price ? 'disabled' : ''}><span class="upgrade-icon">${upgrade.icon}</span><strong>${upgrade.name} · Lv ${save.upgrades[upgrade.key]}</strong><small>${upgrade.description}</small><b>${money(price)}</b></button>`; }).join('')}</div>` : `<p>Best Lunch Rush: ${save.bestRush} guests served</p>`}
      <div class="summary-actions"><button class="primary-button" data-action="next-day" data-testid="next-day">${mode === 'career' ? 'Open next day →' : 'Try Rush again →'}</button><button data-action="menu">Back to menu</button></div>
    </section>` : '';
    const closed = phase === 'closed' ? `<section class="start-overlay" data-testid="start-screen"><div class="start-sign"><span>COAI PRESENTS</span><h1>THE PHILLY<br><em>HUSTLE</em></h1><p>From the grill to a neighborhood legend.</p><div class="start-actions"><button class="primary-button" data-action="start-career" data-testid="start-career">Open shop · Day ${save.day}</button><button data-action="start-rush" data-testid="start-rush">Lunch Rush · 95 sec</button></div><small>Tap guest → storage → grill & fryer → assemble → serve → register.</small></div></section>` : '';
    container.innerHTML = `<main class="game-shell ${phase === 'open' ? 'game-shell--playing' : ''}" data-testid="game-shell">
      <header class="topbar"><div class="brand"><span class="brand-mark">PH</span><div><strong>THE PHILLY HUSTLE</strong><small>Phil's Cheesesteaks & More · Bakersfield</small></div></div><div class="hud"><span>📅 ${mode === 'career' ? `DAY ${save.day}` : 'LUNCH RUSH'}</span><span data-testid="timer">⏱ ${Math.max(0, Math.ceil(secondsLeft))}s</span><span data-testid="cash">💵 ${money(save.cash)}</span><span>★ ${served} served</span></div><div class="top-controls"><button data-action="menu-board" data-testid="menu-board-open" aria-label="View Phil's full menu">MENU</button><button data-action="pause" data-testid="pause" aria-label="${paused ? 'Resume game' : 'Pause game'}">${paused ? '▶' : 'Ⅱ'}</button><button data-action="mute" data-testid="mute" aria-label="${muted ? 'Unmute' : 'Mute'}">${muted ? '🔇' : '🔊'}</button></div></header>
      <section class="restaurant-scene restaurant"><div class="scene-header"><div><span class="neon">PHIL'S</span><span class="scene-subtitle">NORTH PHILLY FLAVOR · DOWNTOWN BAKERSFIELD</span></div><span class="open-sign">${phase === 'open' ? paused ? 'PAUSED' : 'OPEN' : 'CLOSED'}</span></div>
        <div class="customer-queue customer-lane" data-testid="customer-queue"><div class="door"><span>🚪</span><small>ENTRANCE</small></div>${patronHtml || '<div class="empty-queue">The lunch line is on its way…</div>'}<div class="register-spot">${station('register', '▣', 'Register', hasPayment ? 'Collect payment!' : 'Waiting for payment', 'register', hasPayment ? 'station--ready' : '')}</div></div>
        <div class="station-grid stations">${station('storage', '▥', 'Stockroom', `${stock} portions · tap to grab`, 'storage')}${station('grill', '♨', 'Griddle', cookStatus('grill'), 'grill', prep.grill === 'ready' ? 'station--ready' : prep.grill === 'cooking' ? 'station--cooking' : '')}${station('fryer', '🍟', 'Fryer', cookStatus('fryer'), 'fryer', prep.fryer === 'ready' ? 'station--ready' : prep.fryer === 'cooking' ? 'station--cooking' : '')}${station('assembly', '🥖', 'Assembly', prep.assembled ? 'Meal ready!' : 'Finish the meal', 'assemble')}${station('drinks', '🥤', 'Drink station', 'Combo drinks ready', 'drinks')}${station('pickup', '🛎', 'Pickup counter', 'Tap guest to serve', 'pickup')}${station('tables', '▦', 'Dining tables', `${2 + save.upgrades.seating} seats`, 'tables')}${station('restock', '📦', 'Restock', '$6 · refill shelves', 'restock')}</div>
        <div class="scene-floor"><span>🍟</span><span>🥖</span><span>♨</span><span>🥤</span></div>
      </section>
      <aside class="ticket-list sidebar"><div class="sidebar-heading"><span>LIVE TICKET</span><strong>${orders.length} guests in shop</strong></div>${ticketHtml}<div class="inventory-card"><h3>SHOP STATUS</h3><div><span>Stock</span><strong>${stock}/${8 + save.upgrades.storage * 5}</strong></div><div><span>Sales</span><strong>${money(revenue)}</strong></div><div><span>Tips</span><strong>${money(tips)}</strong></div><div><span>Guests lost</span><strong>${lost}</strong></div></div><div class="log-card"><span>REAL MENU SPOTLIGHT</span><strong>${escapeHtml((currentItem || MENU_ITEMS[0]).name)}</strong><small>Menu names and ingredients based on Phil's public website. Game earnings and costs are fictional.</small><a href="https://www.bakersfieldcheesesteak.com/" target="_blank" rel="noopener noreferrer">Visit Phil's real restaurant ↗</a></div></aside>
      <footer class="action-panel bottom-panel"><div class="actions"><button data-action="trash" data-testid="trash">🗑 Trash batch</button><button data-action="close-day" data-testid="close-day" ${phase !== 'open' || served < 1 ? 'disabled' : ''}>Close day</button></div><div class="action-hint">${current ? `ORDER #${current.id}: ${escapeHtml(currentItem!.name)} · ${prep.assembled ? 'Serve guest' : !prep.ingredients ? 'Grab ingredients' : currentItem!.requiresGrill && prep.grill !== 'ready' ? 'Use griddle' : currentItem!.requiresFryer && prep.fryer !== 'ready' ? 'Use fryer' : 'Assemble meal'}` : hasPayment ? 'Collect payment at the register' : 'Tap a guest to accept an order'}</div></footer>
      ${shownToast}${summary}${closed}${menuBoard}
    </main>`;
  }

  let lastPointerActionAt = 0;
  const handleAction = (event: Event): void => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-action]');
    if (!target || !container.contains(target)) return;
    if (target instanceof HTMLButtonElement && target.disabled) return;
    const action = target.dataset.action;
    if (action === 'menu-board') { menuOpen = true; render(); return; }
    if (action === 'menu-board-close') { menuOpen = false; render(); return; }
    if (action === 'start-career') return beginDay('career');
    if (action === 'start-rush') return beginDay('rush');
    if (action === 'next-day') return beginDay(mode);
    if (action === 'menu') { phase = 'closed'; render(); return; }
    if (action === 'upgrade') return buyUpgrade(target.dataset.upgrade as keyof Upgrades);
    if (action === 'mute') { muted = !muted; render(); return; }
    if (action === 'pause') { if (phase === 'open') { paused = !paused; render(); } return; }
    if (phase !== 'open' || paused) return;
    if (action === 'customer') {
      const id = Number(target.dataset.id);
      const order = orders.find((candidate) => candidate.id === id);
      if (order?.status === 'queue') accept(id); else if (order?.status === 'accepted') serve(id);
    } else if (action === 'storage') collectIngredients();
    else if (action === 'restock') restock();
    else if (action === 'grill' || action === 'fryer') startCook(action);
    else if (action === 'assemble') assemble();
    else if (action === 'register') collectPayment();
    else if (action === 'trash') trash();
    else if (action === 'drinks') notify('Coca-Cola and Sprite are stocked for combo orders.');
    else if (action === 'pickup') notify(prep.assembled ? 'Tap the highlighted guest to hand over their meal.' : 'Assemble the order before serving.');
    else if (action === 'tables') notify(`${2 + save.upgrades.seating} seats ready for the lunch crowd.`);
    else if (action === 'close-day' && served > 0) finishDay();
    render();
  };

  // The live timers rebuild the scene frequently. Handle pointer input on press so
  // a redraw between press and release cannot swallow a mouse or touch click.
  container.addEventListener('pointerdown', (event) => {
    lastPointerActionAt = performance.now();
    handleAction(event);
  });
  container.addEventListener('click', (event) => {
    if (performance.now() - lastPointerActionAt < 400) return;
    handleAction(event);
  });

  render(); requestAnimationFrame(tick);
}
