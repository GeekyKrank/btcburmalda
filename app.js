(() => {
  'use strict';

  /* ===================== helpers ===================== */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (n, d = 2) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const p2 = n => String(n).padStart(2, '0');
  const num = v => parseFloat(String(v).replace(/[,\s]/g, '')) || 0;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const timeStr = ts => { const d = new Date(ts); return p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds()); };
  const YEAR = 31536000000;
  const FEE_RATE = 0.001; // 0.1%

  /* ===================== pairs ===================== */
  const PAIRS = [
    { sym: 'BTC', name: 'Bitcoin', price: 104752, chg: 2.33, color: '#f7931a', cap: '$2.06T', rank: 1, desc: 'Первая децентрализованная криптовалюта и цифровой эталон стоимости.' },
    { sym: 'ETH', name: 'Ethereum', price: 2449.44, chg: 2.51, color: '#627eea', cap: '$295B', rank: 2, desc: 'Ведущая платформа смарт-контрактов и децентрализованных приложений.' },
    { sym: 'BNB', name: 'BNB', price: 447.53, chg: 1.56, color: '#f0b90b', cap: '$65B', rank: 4, desc: 'Нативный токен экосистемы BNB Chain; дает скидку 25% на торговые комиссии.' },
    { sym: 'SOL', name: 'Solana', price: 148.32, chg: -0.82, color: '#14f195', cap: '$71B', rank: 5, desc: 'Высокопроизводительный блокчейн с низкой задержкой и Proof-of-History.' },
    { sym: 'XRP', name: 'XRP', price: 2.184, chg: 4.12, color: '#23292f', cap: '$124B', rank: 3, desc: 'Платежный протокол для быстрых трансграничных расчетов.' },
    { sym: 'ADA', name: 'Cardano', price: 0.6231, chg: -1.35, color: '#0033ad', cap: '$22B', rank: 9, desc: 'Блокчейн-платформа третьего поколения, основанная на научных исследованиях.' },
    { sym: 'DOGE', name: 'Dogecoin', price: 0.1832, chg: 3.44, color: '#c2a633', cap: '$27B', rank: 8, desc: 'Популярная криптовалюта с открытым исходным кодом и активным сообществом.' },
    { sym: 'AVAX', name: 'Avalanche', price: 18.42, chg: -2.16, color: '#e84142', cap: '$7.5B', rank: 12, desc: 'Платформа для запуска кастомных блокчейнов и DeFi-приложений.' },
    { sym: 'LINK', name: 'Chainlink', price: 14.87, chg: 1.92, color: '#2a5ada', cap: '$9.4B', rank: 11, desc: 'Децентрализованная сеть оракулов для передачи данных в смарт-контракты.' },
    { sym: 'DOT', name: 'Polkadot', price: 4.281, chg: -0.64, color: '#e6007a', cap: '$6.4B', rank: 16, desc: 'Мультичейн-протокол, объединяющий специализированные блокчейны.' },
    { sym: 'TRX', name: 'TRON', price: 0.2491, chg: 0.87, color: '#ef0027', cap: '$21B', rank: 10, desc: 'Блокчейн с высокой пропускной способностью, популярный для переводов стейблкоинов.' },
    { sym: 'LTC', name: 'Litecoin', price: 92.16, chg: 1.24, color: '#a6a9aa', cap: '$6.9B', rank: 15, desc: 'Одноранговая криптовалюта, созданная как более легкая версия Bitcoin.' },
    { sym: 'ATOM', name: 'Cosmos', price: 4.632, chg: -1.08, color: '#2e3148', cap: '$1.8B', rank: 38, desc: 'Экосистема независимых взаимодействующих блокчейнов (Internet of Blockchains).' },
    { sym: 'APT', name: 'Aptos', price: 5.914, chg: 2.08, color: '#06f5b4', cap: '$3.4B', rank: 26, desc: 'Layer-1 блокчейн на языке Move с параллельным исполнением транзакций.' },
    { sym: 'SUI', name: 'Sui', price: 3.418, chg: 3.72, color: '#4da2ff', cap: '$10.2B', rank: 14, desc: 'Объектно-ориентированный блокчейн первого уровня для мгновенной финализации.' },
    { sym: 'NEAR', name: 'NEAR', price: 5.271, chg: 3.96, color: '#00ec97', cap: '$6.3B', rank: 17, desc: 'Масштабируемый блокчейн с шардингом Nightshade и удобной аутентификацией.' },
    { sym: 'ARB', name: 'Arbitrum', price: 0.9312, chg: 0.92, color: '#12aaff', cap: '$3.8B', rank: 24, desc: 'Ведущее Optimistic Rollup L2-решение для масштабирования Ethereum.' },
    { sym: 'OP', name: 'Optimism', price: 1.502, chg: -0.86, color: '#f00', cap: '$2.1B', rank: 34, desc: 'Layer-2 сеть на базе Ethereum и основа экосистемы Superchain.' }
  ];
  const pairBySym = s => PAIRS.find(p => p.sym === s) || PAIRS[0];
  const coinLogoUrl = s => 'img/coins/' + s + '.png';
  const coinIcon = (s, cls = '') => `<img class="coin-logo${cls ? ' ' + cls : ''}" src="${coinLogoUrl(s)}" alt="${s}" loading="lazy" draggable="false" />`;
  const priceDigits = pr => pr.price >= 10 ? 2 : pr.price >= 1 ? 3 : pr.price >= 0.1 ? 4 : 5;
  const amtDigits = pr => pr.price >= 1000 ? 5 : pr.price >= 100 ? 3 : pr.price >= 10 ? 2 : pr.price >= 1 ? 2 : pr.price >= 0.1 ? 1 : 0;

  /* ===================== live market data (REST + WebSocket) ===================== */
  const API_BASES = ['https://data-api.binance.vision', 'https://api.binance.com'];
  let apiBase = 0;
  async function apiGet(pathAndQuery, ms = 7000) {
    for (let i = 0; i < API_BASES.length; i++) {
      const base = API_BASES[(apiBase + i) % API_BASES.length];
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), ms);
        const res = await fetch(base + pathAndQuery, { signal: ctrl.signal, cache: 'no-store' });
        clearTimeout(timer);
        if (!res.ok) continue;
        apiBase = (apiBase + i) % API_BASES.length;
        return await res.json();
      } catch (e) {}
    }
    return null;
  }

  const KLINE_TF = { '1с': '1s', '15м': '15m', '1ч': '1h', '4ч': '4h', '1д': '1d', '1н': '1w' };
  const liveSeries = new Map();
  const liveChartAt = new Map();
  const liveTrades = new Set();
  const liveBooks = new Map();
  let liveOk = false;
  let chartLive = false;
  let priceLive = false;
  let ws = null;
  let wsConnected = false;

  let cur = PAIRS[0];
  let candles = [];
  const lastPrice = () => { const c = candlesArr(); return c[c.length - 1].c; };

  /* ===================== state ===================== */
  const LS_KEY = 'abra_f_demo_v4';
  const acct = {
    usdc: 25000, assets: {}, entries: {}, positions: [], favs: ['BTC', 'ETH', 'SOL'],
    stakes: [], orders: [], history: [], fills: [],
    notif: [], theme: 'dark', sound: true, autoStake: false,
    tf: '4ч', chartType: 'candle', leverage: 10,
    drawings: {}, rtLive: true, rtSpeed: 1, showEvents: true,
    layout: { bookW: 296, watchW: 326, formH: 226, ordersH: 156, watchH: 310 }
  };
  try {
    const raw = localStorage.getItem(LS_KEY) || localStorage.getItem('abra_f_demo_v3');
    const saved = raw ? JSON.parse(raw) : null;
    if (saved && typeof saved === 'object') Object.assign(acct, saved);
  } catch (e) {}

  if (!acct.assets || typeof acct.assets !== 'object') acct.assets = {};
  if (!acct.entries || typeof acct.entries !== 'object') acct.entries = {};
  if (!acct.drawings || typeof acct.drawings !== 'object') acct.drawings = {};
  if (typeof acct.rtLive !== 'boolean') acct.rtLive = true;
  acct.rtLive = true;
  if (!acct.rtSpeed) acct.rtSpeed = 1;
  if (typeof acct.showEvents !== 'boolean') acct.showEvents = true;
  if (!acct.layout || typeof acct.layout !== 'object') acct.layout = { bookW: 296, watchW: 326, formH: 226, ordersH: 156, watchH: 310 };
  if (!Array.isArray(acct.favs)) acct.favs = ['BTC', 'ETH', 'SOL'];
  ['orders', 'history', 'fills', 'notif', 'stakes', 'positions'].forEach(k => { if (!Array.isArray(acct[k])) acct[k] = []; });

  const save = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(acct)); } catch (e) {} };
  const assetOf = s => Number(acct.assets[s] || 0);
  const setAsset = (s, v, entryPrice) => {
    if (v > 1e-12) {
      acct.assets[s] = v;
      if (entryPrice !== undefined) acct.entries[s] = entryPrice;
    } else {
      delete acct.assets[s];
      delete acct.entries[s];
    }
  };

  /* ===================== theme & audio ===================== */
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    document.querySelector('meta[name=color-scheme]').setAttribute('content', t === 'light' ? 'light' : 'dark');
    const ic = $('#themeBtn .ic use');
    if (ic) ic.setAttribute('href', t === 'light' ? '#i-moon' : '#i-sun');
    acct.theme = t; save(); readPal(); if (candles.length) draw();
  }

  const toastEl = $('#toast');
  let toastTimer = 0;
  function toast(msg, err) {
    toastEl.textContent = msg;
    toastEl.classList.toggle('err', !!err);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  let audioCtx = null;
  function beep(ok = true) {
    if (!acct.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = ok ? 880 : 320;
      g.gain.setValueAtTime(.0001, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(.09, audioCtx.currentTime + .01);
      g.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + .17);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + .18);
    } catch (e) {}
  }

  /* ===================== notifications ===================== */
  const notifDot = $('#notifDot'), notifList = $('#notifList'), notifMenu = $('#notifMenu');
  function notify(text, kind) {
    acct.notif.unshift({ ts: Date.now(), text, read: false, kind: kind || 'info' });
    if (acct.notif.length > 40) acct.notif.length = 40;
    save(); renderNotif(); notifDot.hidden = false;
  }
  function renderNotif() {
    if (!acct.notif.length) { notifList.innerHTML = '<div class="notif-empty">Пока нет событий</div>'; return; }
    notifList.innerHTML = acct.notif.slice(0, 20).map(n =>
      `<div class="notif ${n.read ? '' : 'new'}"><i></i><span>${n.text}</span><time>${timeStr(n.ts)}</time></div>`
    ).join('');
  }
  renderNotif();
  if (acct.notif.some(n => !n.read)) notifDot.hidden = false;


  /* ===================== full drawing & real-time engine ===================== */
  let activeTool = 'cursor'; // 'cursor' | 'trend' | 'hline' | 'rect' | 'fib' | 'brush' | 'text'
  let drawColor = '#fcd535';
  let drawWidth = 2.5;
  let draftShape = null;

  const getDrawings = (sym = cur.sym) => {
    if (!Array.isArray(acct.drawings[sym])) acct.drawings[sym] = [];
    return acct.drawings[sym];
  };

  function setDrawTool(tool) {
    activeTool = tool;
    $$('#drawBar button[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === tool));
    canvas.style.cursor = tool === 'cursor' ? 'crosshair' : (tool === 'text' ? 'text' : (tool === 'eraser' ? 'not-allowed' : 'cell'));
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    let t = lenSq ? ((px - x1) * dx + (py - y1) * dy) / lenSq : 0;
    t = clamp(t, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function eraseShapeAt(x, y) {
    const list = getDrawings();
    const thr = 12;
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i];
      let hit = false;
      if (s.type === 'hline') {
        const sy = view.top + (view.hi - s.p) / Math.max(1e-9, view.hi - view.lo) * (view.mainB - view.top);
        hit = Math.abs(y - sy) <= thr;
      } else if (s.type === 'vline' && s.p1) {
        const a = xyFromDataPoint(s.p1);
        hit = Math.abs(x - a.x) <= thr;
      } else if ((s.type === 'trend' || s.type === 'arrow' || s.type === 'channel') && s.p1 && s.p2) {
        const a = xyFromDataPoint(s.p1), b = xyFromDataPoint(s.p2);
        hit = distToSegment(x, y, a.x, a.y, b.x, b.y) <= thr;
      } else if (s.type === 'ray' && s.p1 && s.p2) {
        const a = xyFromDataPoint(s.p1), b = xyFromDataPoint(s.p2);
        const dx = b.x - a.x, dy = b.y - a.y;
        const scale = Math.hypot(dx, dy) > 1 ? 2000 / Math.hypot(dx, dy) : 1;
        hit = distToSegment(x, y, a.x, a.y, a.x + dx * scale, a.y + dy * scale) <= thr;
      } else if ((s.type === 'rect' || s.type === 'fib' || s.type === 'circle') && s.p1 && s.p2) {
        const a = xyFromDataPoint(s.p1), b = xyFromDataPoint(s.p2);
        const minX = Math.min(a.x, b.x) - thr, maxX = Math.max(a.x, b.x) + thr;
        const minY = Math.min(a.y, b.y) - thr, maxY = Math.max(a.y, b.y) + thr;
        hit = x >= minX && x <= maxX && y >= minY && y <= maxY;
      } else if (s.type === 'brush' && Array.isArray(s.pts)) {
        hit = s.pts.some(pt => { const xy = xyFromDataPoint(pt); return Math.hypot(x - xy.x, y - xy.y) <= thr; });
      } else if (s.type === 'text' && s.p1) {
        const a = xyFromDataPoint(s.p1);
        hit = Math.abs(x - a.x) <= 70 && Math.abs(y - a.y) <= 18;
      }
      if (hit) {
        list.splice(i, 1);
        save(); draw(); beep(false);
        toast('Объект удалён ластиком');
        return true;
      }
    }
    return false;
  }

  $('#drawBar').addEventListener('click', e => {
    const b = e.target.closest('button[data-tool]');
    if (b) { setDrawTool(b.dataset.tool); return; }
    if (e.target.closest('#drawUndo')) {
      const list = getDrawings();
      if (list.length) { list.pop(); save(); draw(); toast('Последний объект удалён'); }
    }
    if (e.target.closest('#drawClear')) {
      if (getDrawings().length) {
        acct.drawings[cur.sym] = [];
        save(); draw(); toast('Все рисунки по ' + cur.sym + ' очищены');
      }
    }
  });
  $('#drawColor').addEventListener('input', e => { drawColor = e.target.value; });
  $('#drawWidth').addEventListener('change', e => { drawWidth = parseFloat(e.target.value) || 2; });

  function dataPointFromXY(x, y) {
    const idxFloat = view.startI + (x - 4) / Math.max(0.5, view.step) - 0.5;
    const clampedIdx = clamp(Math.round(idxFloat), 0, candles.length - 1);
    const t = candles[clampedIdx] ? candles[clampedIdx].t : Date.now();
    const p = view.hi - (y - view.top) / Math.max(1, view.mainB - view.top) * (view.hi - view.lo);
    return { idx: idxFloat, t, p };
  }

  function xyFromDataPoint(pt) {
    let idx = pt.idx;
    if (pt.t && candles.length > 1) {
      // Find closest candle by timestamp so drawings stay anchored across live ticks
      let best = 0, bestDiff = Infinity;
      for (let i = 0; i < candles.length; i++) {
        const diff = Math.abs(candles[i].t - pt.t);
        if (diff < bestDiff) { bestDiff = diff; best = i; }
      }
      const stepMs = TF[tf] || 60000;
      idx = best + (pt.t - candles[best].t) / stepMs;
    }
    const x = 4 + (idx - view.startI + 0.5) * view.step;
    const y = view.top + (view.hi - pt.p) / Math.max(1e-9, view.hi - view.lo) * (view.mainB - view.top);
    return { x, y };
  }

  function renderDrawings(c) {
    const list = draftShape ? [...getDrawings(), draftShape] : getDrawings();
    if (!list.length) return;
    c.save();
    c.beginPath();
    c.rect(0, view.top, view.plotR, view.mainB - view.top);
    c.clip();

    const pd = priceDigits(cur);
    list.forEach(s => {
      c.strokeStyle = s.color || '#fcd535';
      c.fillStyle = s.color || '#fcd535';
      c.lineWidth = s.width || 2;
      c.setLineDash([]);

      if (s.type === 'hline') {
        const y = Math.round(view.top + (view.hi - s.p) / Math.max(1e-9, view.hi - view.lo) * (view.mainB - view.top)) + 0.5;
        c.beginPath(); c.moveTo(0, y); c.lineTo(view.plotR, y); c.stroke();
        c.font = '600 11px ' + CFONT;
        const lbl = fmt(s.p, pd);
        const w = c.measureText(lbl).width + 10;
        roundRect(view.plotR - w - 4, y - 8, w, 16, 2); c.fill();
        c.fillStyle = '#0b0e11'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(lbl, view.plotR - w / 2 - 4, y);
      } else if (s.type === 'vline' && s.p1) {
        const a = xyFromDataPoint(s.p1);
        const x = Math.round(a.x) + 0.5;
        c.beginPath(); c.moveTo(x, view.top); c.lineTo(x, view.mainB); c.stroke();
        const d = new Date(s.p1.t || Date.now());
        const lbl = p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes());
        c.font = '600 10.5px ' + CFONT;
        const w = c.measureText(lbl).width + 8;
        roundRect(x - w / 2, view.mainB - 16, w, 15, 2); c.fill();
        c.fillStyle = '#0b0e11'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(lbl, x, view.mainB - 8);
      } else if (s.type === 'trend' && s.p1 && s.p2) {
        const a = xyFromDataPoint(s.p1), b = xyFromDataPoint(s.p2);
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        [a, b].forEach(pt => { c.beginPath(); c.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2); c.fill(); });
      } else if (s.type === 'ray' && s.p1 && s.p2) {
        const a = xyFromDataPoint(s.p1), b = xyFromDataPoint(s.p2);
        const dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        const scale = len > 1 ? 2400 / len : 1;
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x + dx * scale, a.y + dy * scale); c.stroke();
        [a, b].forEach(pt => { c.beginPath(); c.arc(pt.x, pt.y, 3, 0, Math.PI * 2); c.fill(); });
      } else if (s.type === 'channel' && s.p1 && s.p2) {
        const a = xyFromDataPoint(s.p1), b = xyFromDataPoint(s.p2);
        const offY = Math.max(24, Math.abs(b.y - a.y) * 0.45 + 18);
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        c.beginPath(); c.moveTo(a.x, a.y + offY); c.lineTo(b.x, b.y + offY); c.stroke();
        c.setLineDash([3, 3]);
        c.beginPath(); c.moveTo(a.x, a.y + offY / 2); c.lineTo(b.x, b.y + offY / 2); c.stroke();
        c.setLineDash([]);
        c.globalAlpha = 0.12;
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(b.x, b.y + offY); c.lineTo(a.x, a.y + offY); c.closePath(); c.fill();
        c.globalAlpha = 1;
      } else if (s.type === 'arrow' && s.p1 && s.p2) {
        const a = xyFromDataPoint(s.p1), b = xyFromDataPoint(s.p2);
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const head = 11;
        c.beginPath();
        c.moveTo(b.x, b.y);
        c.lineTo(b.x - head * Math.cos(ang - Math.PI / 6), b.y - head * Math.sin(ang - Math.PI / 6));
        c.lineTo(b.x - head * Math.cos(ang + Math.PI / 6), b.y - head * Math.sin(ang + Math.PI / 6));
        c.closePath(); c.fill();
      } else if (s.type === 'circle' && s.p1 && s.p2) {
        const a = xyFromDataPoint(s.p1), b = xyFromDataPoint(s.p2);
        const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        const rx = Math.max(4, Math.abs(b.x - a.x) / 2), ry = Math.max(4, Math.abs(b.y - a.y) / 2);
        c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        c.globalAlpha = 0.14; c.fill(); c.globalAlpha = 1; c.stroke();
      } else if (s.type === 'rect' && s.p1 && s.p2) {
        const a = xyFromDataPoint(s.p1), b = xyFromDataPoint(s.p2);
        const rx = Math.min(a.x, b.x), ry = Math.min(a.y, b.y);
        const rw = Math.abs(b.x - a.x), rh = Math.abs(b.y - a.y);
        c.globalAlpha = 0.16;
        c.fillRect(rx, ry, rw, rh);
        c.globalAlpha = 1;
        c.strokeRect(rx, ry, rw, rh);
      } else if (s.type === 'fib' && s.p1 && s.p2) {
        const a = xyFromDataPoint(s.p1), b = xyFromDataPoint(s.p2);
        const x1 = Math.min(a.x, b.x), x2 = Math.max(a.x, b.x, x1 + 60);
        const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
        c.font = '10.5px ' + CFONT; c.textAlign = 'left'; c.textBaseline = 'bottom';
        levels.forEach(lv => {
          const price = s.p2.p + (s.p1.p - s.p2.p) * lv;
          const y = Math.round(view.top + (view.hi - price) / Math.max(1e-9, view.hi - view.lo) * (view.mainB - view.top)) + 0.5;
          c.setLineDash(lv === 0 || lv === 1 ? [] : [3, 3]);
          c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
          c.fillText(`${(lv * 100).toFixed(1)}% (${fmt(price, pd)})`, x1 + 4, y - 2);
        });
        c.setLineDash([]);
      } else if (s.type === 'brush' && Array.isArray(s.pts) && s.pts.length > 1) {
        c.lineJoin = 'round'; c.lineCap = 'round';
        c.beginPath();
        s.pts.forEach((pt, i) => {
          const xy = xyFromDataPoint(pt);
          i === 0 ? c.moveTo(xy.x, xy.y) : c.lineTo(xy.x, xy.y);
        });
        c.stroke();
      } else if (s.type === 'text' && s.p1 && s.text) {
        const a = xyFromDataPoint(s.p1);
        c.font = '600 12.5px ' + CFONT;
        const tw = c.measureText(s.text).width + 12;
        c.fillStyle = 'rgba(24,26,32,0.88)';
        roundRect(a.x - 4, a.y - 10, tw, 20, 4); c.fill();
        c.strokeRect(a.x - 4, a.y - 10, tw, 20);
        c.fillStyle = s.color || '#fcd535';
        c.textAlign = 'left'; c.textBaseline = 'middle';
        c.fillText(s.text, a.x + 2, a.y);
      }
    });
    c.restore();
  }

  /* ===================== chart (Candles + Depth + Zoom/Pan + Entry Line) ===================== */
  const canvas = $('#chart'), ctx = canvas.getContext('2d');
  const wrap = $('#chartWrap'), tip = $('#tip');
  const dragEl = $('#dragPrice');
  let W = 0, H = 0, hover = null, PAL = {};
  const CFONT = '"IBM Plex Sans","Segoe UI",sans-serif';
  let chartView = 'candles'; // 'candles' | 'depth' | 'info'
  let chartZoom = 90; // количество видимых свечей (меньше = крупнее)
  let chartPan = 0;   // смещение от правого края в свечах
  const view = { startI: 0, endI: 0, n: 0, step: 8, top: 26, mainB: 0, plotR: 0 };
  const seriesCache = new Map();
  const TF = { '1с': 1000, '15м': 900000, '1ч': 3600000, '4ч': 14400000, '1д': 86400000, '1н': 604800000 };

  /* ===================== economic calendar (демо-данные) ===================== */
  const MON_RU = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const ECON_EVENTS = (() => {
    const list = [];
    const rnd = mulberry32(0xEC01);
    const push = (t, title, imp, fact, fc, prev) => list.push({ t, title, imp, fact, fc, prev });
    const weekShift = d => {
      const w = d.getUTCDay();
      if (w === 6) d.setUTCDate(d.getUTCDate() + 2);
      else if (w === 0) d.setUTCDate(d.getUTCDate() + 1);
      return d;
    };
    const pct = (v, d = 1) => v.toFixed(d) + '%';
    const signed = v => (v >= 0 ? '+' : '') + v.toFixed(1) + '%';
    for (let y = 2021; y <= 2027; y++) {
      for (let m = 0; m < 12; m++) {
        const cpi = 2.4 + rnd() * 1.4;
        const core = cpi - 0.2 - rnd() * 0.2;
        const dCpi = weekShift(new Date(Date.UTC(y, m, 12, 13, 30)));
        push(+dCpi, 'Инфляция CPI (США), г/г', 'high', pct(cpi), pct(cpi + 0.2), pct(cpi - 0.1));
        push(+dCpi + 60000, 'Базовая инфляция Core CPI', 'high', pct(core), pct(core + 0.1), pct(core - 0.1));

        const ff = new Date(Date.UTC(y, m, 1));
        ff.setUTCDate(1 + ((5 - ff.getUTCDay() + 7) % 7));
        ff.setUTCHours(13, 30, 0, 0);
        const nfp = Math.round(95 + rnd() * 190);
        push(+ff, 'Nonfarm Payrolls (США)', 'high', nfp + 'K', (nfp + Math.round((rnd() - 0.5) * 45)) + 'K', (nfp - Math.round((rnd() - 0.5) * 45)) + 'K');
        const une = 3.8 + rnd() * 0.6;
        push(+ff + 60000, 'Уровень безработицы (США)', 'medium', pct(une), pct(une + 0.1), pct(une - 0.1));

        const fomc = weekShift(new Date(Date.UTC(y, m, 18, 19, 0)));
        const rate = 3.5 + Math.round(rnd() * 4) * 0.25;
        push(+fomc, 'Решение ФРС по ставке', 'high', pct(rate, 2), pct(rate, 2), pct(rate - 0.25, 2));

        const ppi = weekShift(new Date(Date.UTC(y, m, 14, 13, 30)));
        const pv = (rnd() - 0.4) * 1.2;
        push(+ppi, 'Индекс цен производителей PPI', 'medium', signed(pv), signed(pv + 0.1), signed(pv - 0.2));

        const retail = weekShift(new Date(Date.UTC(y, m, 16, 13, 30)));
        const rv = (rnd() - 0.4) * 1.4;
        push(+retail, 'Розничные продажи (США)', 'medium', signed(rv), signed(rv + 0.1), signed(rv - 0.2));

        const pmi = new Date(Date.UTC(y, m, 1, 14, 0));
        const pmiV = 48 + rnd() * 6;
        push(+pmi, 'Индекс деловой активности PMI', 'low', pmiV.toFixed(1), (pmiV + 0.3).toFixed(1), (pmiV - 0.2).toFixed(1));

        if (m % 2 === 0) {
          const ecb = weekShift(new Date(Date.UTC(y, m, 24, 12, 15)));
          const er = 2.5 + Math.round(rnd() * 3) * 0.25;
          push(+ecb, 'Заседание ЕЦБ по ставке', 'medium', pct(er, 2), pct(er, 2), pct(er - 0.25, 2));
        }
        if (m % 3 === 0) {
          const gdp = weekShift(new Date(Date.UTC(y, m, 27, 12, 30)));
          const g = 1.2 + rnd() * 2.4;
          push(+gdp, 'ВВП США (кв/кв)', 'medium', pct(g), pct(g + 0.2), pct(g - 0.3));
        }
        const conf = new Date(Date.UTC(y, m, 25, 14, 0));
        const cf = 92 + rnd() * 14;
        push(+conf, 'Индекс потребительского доверия', 'low', cf.toFixed(1), (cf + 0.8).toFixed(1), (cf - 0.5).toFixed(1));
      }
    }
    list.sort((a, b) => a.t - b.t);
    return list;
  })();
  const EV_COL = { high: '#f6465d', medium: '#f0b90b', low: '#848e9c' };
  let eventHits = [];
  const evColor = imp => EV_COL[imp] || EV_COL.low;
  const evFmt = t => {
    const d = new Date(t);
    return p2(d.getDate()) + ' ' + MON_RU[d.getMonth()] + ' ' + d.getFullYear() + ', ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  };
  const evBadge = imp => `<span class="ev-badge ${imp}">${imp === 'high' ? 'высокая' : imp === 'medium' ? 'средняя' : 'низкая'}</span>`;
  let tf = TF[acct.tf] ? acct.tf : '4ч';

  function readPal() {
    const cs = getComputedStyle(document.documentElement);
    PAL = {
      bg: cs.getPropertyValue('--chart-bg').trim() || '#181a20',
      grid: cs.getPropertyValue('--chart-grid').trim() || 'rgba(255,255,255,.05)',
      axis: cs.getPropertyValue('--chart-axis').trim() || '#69727f',
      txt: cs.getPropertyValue('--txt').trim() || '#eaecef'
    };
  }
  readPal();

  function buildSeries(pr, ms) {
    const key = pr.sym + '|' + ms;
    const cached = seriesCache.get(key);
    if (cached) {
      const last = cached[cached.length - 1].c;
      if (last > 0 && Math.abs(last - pr.price) / pr.price > 0.0004) {
        const k = pr.price / last;
        cached.forEach(x => { x.o *= k; x.h *= k; x.l *= k; x.c *= k; });
      }
      return cached;
    }
    const rng = mulberry32(hash(key));
    const n = 300, t0 = Date.now() - n * ms;
    let p = 1;
    const out = [];
    for (let i = 0; i < n; i++) {
      const o = p;
      const drift = (rng() - 0.485) * 0.012 + Math.sin(i / 13) * 0.0016 + (i > n * 0.75 ? 0.0012 : 0);
      const c = Math.max(0.0002, o + drift);
      const h = Math.max(o, c) + rng() * 0.0035;
      const l = Math.min(o, c) - rng() * 0.0035;
      out.push({ t: t0 + i * ms, o, h, l, c, v: 0.2 + rng() * 4.2 });
      p = c;
    }
    const k = pr.price / out[out.length - 1].c;
    out.forEach(x => { x.o *= k; x.h *= k; x.l *= k; x.c *= k; });
    seriesCache.set(key, out);
    return out;
  }
  function candlesArr() {
    const live = liveSeries.get(cur.sym + '|' + tf);
    return live && live.length ? live : buildSeries(cur, TF[tf]);
  }

  function ema(arr, per) {
    const k = 2 / (per + 1), out = new Array(arr.length);
    let e = arr[0];
    for (let i = 0; i < arr.length; i++) { e = i ? arr[i] * k + e * (1 - k) : arr[i]; out[i] = e; }
    return out;
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function sizeCanvas() {
    const r = wrap.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(260, Math.round(r.width));
    H = Math.max(180, Math.round(r.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function drawDepthChart() {
    const c = ctx, pd = priceDigits(cur);
    c.clearRect(0, 0, W, H);
    c.fillStyle = PAL.bg; c.fillRect(0, 0, W, H);

    const bids = book.bids.slice().sort((a, b) => a.p - b.p);
    const asks = book.asks.slice().sort((a, b) => a.p - b.p);
    if (!bids.length || !asks.length) return;

    const padL = 20, padR = 20, padT = 32, padB = 28;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const midX = padL + plotW / 2;

    const bRev = bids.slice().reverse();
    let bCum = 0;
    const bPts = bRev.map(r => { bCum += r.a; return { p: r.p, v: bCum }; }).reverse();

    let aCum = 0;
    const aPts = asks.map(r => { aCum += r.a; return { p: r.p, v: aCum }; });

    const maxV = Math.max(bCum, aCum, 0.0001) * 1.12;
    const yOf = v => padT + plotH - (v / maxV) * plotH;

    c.strokeStyle = PAL.grid; c.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = Math.round(padT + plotH * (i / 4)) + 0.5;
      c.beginPath(); c.moveTo(padL, y); c.lineTo(W - padR, y); c.stroke();
    }

    c.beginPath();
    c.moveTo(padL, padT + plotH);
    bPts.forEach((pt, idx) => {
      const x = padL + (idx / Math.max(1, bPts.length - 1)) * (plotW / 2 - 6);
      c.lineTo(x, yOf(pt.v));
    });
    c.lineTo(midX - 6, padT + plotH);
    c.closePath();
    c.fillStyle = 'rgba(14, 203, 129, 0.22)'; c.fill();

    c.beginPath();
    bPts.forEach((pt, idx) => {
      const x = padL + (idx / Math.max(1, bPts.length - 1)) * (plotW / 2 - 6);
      idx === 0 ? c.moveTo(x, yOf(pt.v)) : c.lineTo(x, yOf(pt.v));
    });
    c.strokeStyle = '#0ecb81'; c.lineWidth = 2; c.stroke();

    c.beginPath();
    c.moveTo(midX + 6, padT + plotH);
    aPts.forEach((pt, idx) => {
      const x = midX + 6 + (idx / Math.max(1, aPts.length - 1)) * (plotW / 2 - 6);
      c.lineTo(x, yOf(pt.v));
    });
    c.lineTo(W - padR, padT + plotH);
    c.closePath();
    c.fillStyle = 'rgba(246, 70, 93, 0.22)'; c.fill();

    c.beginPath();
    aPts.forEach((pt, idx) => {
      const x = midX + 6 + (idx / Math.max(1, aPts.length - 1)) * (plotW / 2 - 6);
      idx === 0 ? c.moveTo(x, yOf(pt.v)) : c.lineTo(x, yOf(pt.v));
    });
    c.strokeStyle = '#f6465d'; c.lineWidth = 2; c.stroke();

    c.fillStyle = PAL.axis; c.font = '11px ' + CFONT;
    c.textAlign = 'left'; c.fillText(fmt(bPts[0].p, pd), padL, H - 10);
    c.textAlign = 'center'; c.fillStyle = PAL.txt;
    c.fillText('Спред: ' + fmt(lastPrice(), pd), midX, H - 10);
    c.textAlign = 'right'; c.fillStyle = PAL.axis;
    c.fillText(fmt(aPts[aPts.length - 1].p, pd), W - padR, H - 10);

    c.textAlign = 'left'; c.fillStyle = '#0ecb81';
    c.fillText('Bids: ' + fmt(bCum, 2) + ' ' + cur.sym, padL, 16);
    c.textAlign = 'right'; c.fillStyle = '#f6465d';
    c.fillText('Asks: ' + fmt(aCum, 2) + ' ' + cur.sym, W - padR, 16);
  }

  function timeToX(tt, startI, endI, step) {
    let lo = startI, hi = endI - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (candles[mid].t <= tt) lo = mid; else hi = mid - 1;
    }
    const k = candles[lo];
    const f = clamp((tt - k.t) / TF[tf], 0, 1);
    return 4 + (lo - startI + 0.5 + f) * step;
  }

  function drawEcon(c, startI, endI, step, y, plotR) {
    eventHits = [];
    if (!acct.showEvents) return;
    const t0 = candles[startI].t, t1 = candles[endI - 1].t + TF[tf];
    const groups = [];
    for (let i = 0; i < ECON_EVENTS.length; i++) {
      const ev = ECON_EVENTS[i];
      if (ev.t < t0 || ev.t >= t1) continue;
      const last = groups[groups.length - 1];
      if (last && Math.abs(last.t - ev.t) < 120000) last.evs.push(ev);
      else groups.push({ t: ev.t, evs: [ev] });
    }
    if (!groups.length) return;

    c.strokeStyle = 'rgba(132,142,156,.22)';
    c.setLineDash([2, 4]); c.lineWidth = 1;
    c.beginPath(); c.moveTo(0, Math.round(y) + 0.5); c.lineTo(plotR, Math.round(y) + 0.5); c.stroke();
    c.setLineDash([]);

    let lastX = -999;
    groups.forEach(g => {
      const x = timeToX(g.t, startI, endI, step);
      if (x < 6 || x > plotR - 6) return;
      if (x - lastX < 14) return;
      lastX = x;
      const imp = g.evs.some(e => e.imp === 'high') ? 'high' : g.evs.some(e => e.imp === 'medium') ? 'medium' : 'low';
      const col = evColor(imp);
      c.beginPath(); c.arc(x, y, 7.5, 0, Math.PI * 2);
      c.fillStyle = PAL.bg; c.fill();
      c.strokeStyle = col; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = col; c.font = '700 10px ' + CFONT;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(imp === 'high' ? '!' : imp === 'medium' ? 'i' : '·', x, y + 0.5);
      eventHits.push({ x, y, evs: g.evs });
    });
  }

  function showEventTip(hit) {
    tip.classList.add('ev');
    tip.innerHTML = hit.evs.map((ev, i) =>
      (i ? '<div class="ev-sep"></div>' : '') +
      `<div class="tip-head"><span>${evFmt(ev.t)}</span>${evBadge(ev.imp)}</div>` +
      `<div class="ev-title">${ev.title}</div>` +
      `<div class="ev-row"><span>Факт</span><b>${ev.fact}</b></div>` +
      `<div class="ev-row"><span>Прогноз</span><b>${ev.fc}</b></div>` +
      `<div class="ev-row"><span>Предыдущее</span><b>${ev.prev}</b></div>`
    ).join('') + '<div class="ev-sub" style="margin-top:6px">Клик — подробнее</div>';
    tip.style.display = 'block';
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let left = hit.x + 15, top = hit.y - th - 12;
    if (left + tw > W - 8) left = hit.x - tw - 15;
    if (top < 6) top = hit.y + 16;
    tip.style.left = Math.max(6, left) + 'px';
    tip.style.top = Math.max(6, top) + 'px';
  }

  function openEconEvent(evs) {
    const first = evs[0];
    openModal('Событие календаря', `
      <div class="mrow"><span>Дата и время</span><b>${evFmt(first.t)}</b></div>
      <div class="mrow"><span>Важность</span><b>${evBadge(first.imp)}</b></div>
      ${evs.map(ev => `<div class="ev-title" style="margin-top:2px">${ev.title}</div>
        <div class="ev-row"><span>Факт</span><b>${ev.fact}</b></div>
        <div class="ev-row"><span>Прогноз</span><b>${ev.fc}</b></div>
        <div class="ev-row"><span>Предыдущее</span><b>${ev.prev}</b></div>`).join('<div class="ev-sep"></div>')}
      <button class="mbtn ghost" id="evClose">Закрыть</button>
      <div class="mhint">Демо-календарь · время местное · значения иллюстративные</div>`);
    $('#evClose').addEventListener('click', closeModal);
  }

  function openEconCalendar() {
    const now = Date.now();
    const past = ECON_EVENTS.filter(e => e.t < now).slice(-8);
    const next = ECON_EVENTS.filter(e => e.t >= now).slice(0, 30);
    const row = ev => `<div class="econ-row"><span class="et">${evFmt(ev.t)}</span><span class="en">${ev.title}</span>${evBadge(ev.imp)}</div>`;
    openModal('Экономический календарь', `
      <label class="econ-toggle"><input type="checkbox" id="econShow" ${acct.showEvents ? 'checked' : ''}/> Показывать события на графике</label>
      <div class="econ-list">${past.map(row).join('')}${next.map(row).join('')}</div>
      <div class="mhint">Демо-календарь · время местное · значения иллюстративные</div>
      <button class="mbtn ghost" id="econClose">Закрыть</button>`);
    $('#econShow').addEventListener('change', e => {
      acct.showEvents = e.target.checked; save(); draw();
    });
    $('#econClose').addEventListener('click', closeModal);
  }

  function draw() {
    if (!W || !H || !candles.length) return;
    if (chartView === 'depth') return drawDepthChart();

    const c = ctx, pd = priceDigits(cur);
    c.clearRect(0, 0, W, H);
    c.fillStyle = PAL.bg; c.fillRect(0, 0, W, H);

    const axisR = 76, axisB = 20;
    const showMacd = H >= 260;
    const macdH = showMacd ? clamp(H * 0.15, 40, 62) : 0;
    const volH = clamp(H * 0.105, 26, 48);
    const top = 20;
    const mBot = H - axisB - 4;
    const mTop = showMacd ? mBot - macdH : mBot;
    const vBot = showMacd ? mTop - 11 : mBot;
    const vTop = vBot - volH;
    const mainB = vTop - 11;
    const plotR = W - axisR;

    const visibleN = clamp(chartZoom, 20, candles.length);
    const step = (plotR - 8) / visibleN;
    const maxPan = Math.max(0, candles.length - visibleN);
    chartPan = clamp(chartPan, 0, maxPan);
    const endI = candles.length - Math.round(chartPan);
    const startI = Math.max(0, endI - visibleN);

    const closes = candles.map(k => k.c);
    const e7 = ema(closes, 7), e25 = ema(closes, 25), e99 = ema(closes, 99);
    const e12 = ema(closes, 12), e26 = ema(closes, 26);
    const dif = e12.map((v, i) => v - e26[i]);
    const dea = ema(dif, 9);
    const hist = dif.map((v, i) => (v - dea[i]) * 2);

    let lo = Infinity, hi = -Infinity;
    const vols = [];
    for (let i = startI; i < endI; i++) {
      lo = Math.min(lo, candles[i].l);
      hi = Math.max(hi, candles[i].h);
      vols.push(Math.max(0, candles[i].v || 0));
    }
    if (!isFinite(lo) || !isFinite(hi) || !(hi > lo)) return;
    const pad = (hi - lo) * 0.09 || Math.abs(hi) * 0.001 || 1;
    lo -= pad; hi += pad;
    const vSorted = vols.slice().sort((a, b) => a - b);
    const vMax = vSorted[vSorted.length - 1] || 1e-9;
    const vP95 = vSorted[Math.max(0, Math.floor(vSorted.length * 0.95) - 1)] || vMax;
    const maxVol = Math.max(vP95 * 1.15, vMax * 0.32, 1e-9);

    const sx = i => 4 + (i - startI + 0.5) * step;
    const sy = p => top + (hi - p) / (hi - lo) * (mainB - top);
    Object.assign(view, { startI, endI, n: visibleN, step, top, mainB, plotR, lo, hi });

    /* ---------- сетка ---------- */
    c.font = '11px ' + CFONT;
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.lineWidth = 1; c.strokeStyle = PAL.grid;
    for (let i = 0; i <= 4; i++) {
      const p = lo + (hi - lo) * (i / 4);
      const y = Math.round(sy(p)) + 0.5;
      if (y < top || y > mainB) continue;
      c.beginPath(); c.moveTo(0, y); c.lineTo(plotR, y); c.stroke();
      c.fillStyle = PAL.axis;
      c.fillText(fmt(p, pd), plotR + 8, clamp(y, top + 7, mainB - 7));
    }
    const tStep = Math.max(3, Math.round(visibleN / (W < 480 ? 4 : 7)));
    c.textAlign = 'center'; c.textBaseline = 'top';
    for (let i = startI; i < endI; i += tStep) {
      const x = Math.round(sx(i)) + 0.5;
      c.strokeStyle = PAL.grid;
      c.beginPath(); c.moveTo(x, top); c.lineTo(x, H - axisB); c.stroke();
      const d = new Date(candles[i].t);
      let lab;
      const span = TF[tf] * tStep;
      if (span >= 86400000) lab = p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate());
      else if (TF[tf] < 60000) lab = p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + ':' + p2(d.getUTCSeconds());
      else lab = p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes());
      c.fillStyle = PAL.axis;
      c.fillText(lab, clamp(x, 24, plotR - 24), H - axisB + 5);
    }

    /* ---------- свечи + MA (внутри ценовой панели) ---------- */
    const bwF = Math.max(1.5, step * 0.66);
    c.save();
    c.beginPath(); c.rect(0, top - 2, plotR, mainB - top + 4); c.clip();
    if (acct.chartType === 'line') {
      c.beginPath();
      for (let i = startI; i < endI; i++) {
        const x = sx(i), y = sy(candles[i].c);
        i === startI ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.strokeStyle = '#0ecb81'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke();
    } else if (acct.chartType === 'bar') {
      for (let i = startI; i < endI; i++) {
        const k = candles[i], x = Math.round(sx(i)) + 0.5;
        const up = k.c >= k.o;
        c.strokeStyle = up ? '#0ecb81' : '#f6465d'; c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x, Math.round(sy(k.h))); c.lineTo(x, Math.round(sy(k.l)) + 1);
        c.moveTo(x - bwF / 2, Math.round(sy(k.o))); c.lineTo(x, Math.round(sy(k.o)));
        c.moveTo(x, Math.round(sy(k.c))); c.lineTo(x + bwF / 2, Math.round(sy(k.c)));
        c.stroke();
      }
    } else {
      for (let i = startI; i < endI; i++) {
        const k = candles[i], xc = sx(i), x = Math.round(xc);
        const up = k.c >= k.o, col = up ? '#0ecb81' : '#f6465d';
        c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x + 0.5, Math.round(sy(k.h)));
        c.lineTo(x + 0.5, Math.round(sy(k.l)) + 1);
        c.stroke();
        const yo = sy(k.o), yc = sy(k.c);
        const yTop = Math.round(Math.min(yo, yc));
        const h = Math.max(1, Math.round(Math.abs(yc - yo)));
        const left = Math.round(xc - bwF / 2);
        const right = Math.round(xc + bwF / 2);
        c.fillRect(left, yTop, Math.max(1, right - left), h);
      }
    }

    const line = (series, color, width) => {
      c.beginPath();
      for (let i = startI; i < endI; i++) {
        const x = sx(i), y = sy(series[i]);
        i === startI ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.strokeStyle = color; c.lineWidth = width || 1.2; c.lineJoin = 'round'; c.stroke();
    };
    line(e7, '#f0b90b'); line(e25, '#e0833f'); line(e99, '#8b6cf0');
    c.restore();

    /* ---------- объёмы ---------- */
    const vwF = Math.max(1.2, step * 0.62);
    const vy = v => vBot - clamp(v / maxVol, 0, 1) * (vBot - vTop);
    for (let i = startI; i < endI; i++) {
      const k = candles[i], up = k.c >= k.o;
      c.fillStyle = up ? 'rgba(14,203,129,.62)' : 'rgba(246,70,93,.62)';
      const y = Math.round(vy(k.v));
      const left = Math.round(sx(i) - vwF / 2);
      const right = Math.round(sx(i) + vwF / 2);
      c.fillRect(left, Math.min(y, vBot - 2), Math.max(1, right - left), Math.max(2, vBot - y));
    }
    const lastC = candles[endI - 1];
    c.font = '10px ' + CFONT; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = PAL.axis;
    c.fillText('Vol(' + cur.sym + '): ' + lastC.v.toFixed(3) + '   Vol(USDC): ' + fmt(lastC.v * lastC.c, 0), 10, vTop - 6);

    /* ---------- MACD ---------- */
    if (showMacd) {
      let mn = 0, mx = 0;
      for (let i = startI; i < endI; i++) {
        mn = Math.min(mn, dif[i], dea[i], hist[i]); mx = Math.max(mx, dif[i], dea[i], hist[i]);
      }
      const mPad = (mx - mn) * 0.14 || 1;
      mn -= mPad; mx += mPad;
      const my = v => mBot - (v - mn) / (mx - mn) * (mBot - mTop);
      c.strokeStyle = PAL.grid; c.lineWidth = 1;
      c.setLineDash([3, 3]);
      c.beginPath(); c.moveTo(0, Math.round(my(0)) + 0.5); c.lineTo(plotR, Math.round(my(0)) + 0.5); c.stroke();
      c.setLineDash([]);
      const hwF = Math.max(1.2, step * 0.55);
      for (let i = startI; i < endI; i++) {
        const y0 = my(0), y1 = my(hist[i]);
        c.fillStyle = hist[i] >= 0 ? 'rgba(14,203,129,.62)' : 'rgba(246,70,93,.62)';
        const left = Math.round(sx(i) - hwF / 2);
        const right = Math.round(sx(i) + hwF / 2);
        c.fillRect(left, Math.round(Math.min(y0, y1)), Math.max(1, right - left), Math.max(1, Math.round(Math.abs(y1 - y0))));
      }
      c.beginPath();
      for (let i = startI; i < endI; i++) { const x = sx(i), y = my(dif[i]); i === startI ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.strokeStyle = '#f0b90b'; c.lineWidth = 1.1; c.stroke();
      c.beginPath();
      for (let i = startI; i < endI; i++) { const x = sx(i), y = my(dea[i]); i === startI ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.strokeStyle = '#8b6cf0'; c.lineWidth = 1.1; c.stroke();

      c.font = '10px ' + CFONT;
      c.textBaseline = 'middle'; c.textAlign = 'left';
      const idxLast = endI - 1;
      const parts = [
        ['MACD(12,26,9)', PAL.axis],
        ['DIF: ' + fmt(dif[idxLast], 2), '#f0b90b'],
        ['DEA: ' + fmt(dea[idxLast], 2), '#8b6cf0'],
        ['MACD: ' + fmt(hist[idxLast], 2), hist[idxLast] >= 0 ? '#0ecb81' : '#f6465d']
      ];
      let lx = 10;
      parts.forEach(p => { c.fillStyle = p[1]; c.fillText(p[0], lx, mTop - 6); lx += c.measureText(p[0]).width + 10; });
    }

    /* ---------- разделители панелей ---------- */
    c.strokeStyle = PAL.grid; c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, Math.round(vTop) + 0.5); c.lineTo(plotR, Math.round(vTop) + 0.5);
    if (showMacd) { c.moveTo(0, Math.round(mTop) + 0.5); c.lineTo(plotR, Math.round(mTop) + 0.5); }
    c.stroke();

    /* ---------- легенда MA ---------- */
    c.font = '11px ' + CFONT;
    c.textAlign = 'left'; c.textBaseline = 'middle';
    let lx = 10;
    const seg2 = (txt, color) => { c.fillStyle = color; c.fillText(txt, lx, 11); lx += c.measureText(txt).width + 11; };
    const idxLast = endI - 1;
    seg2('MA(7): ' + fmt(e7[idxLast], pd), '#f0b90b');
    seg2('MA(25): ' + fmt(e25[idxLast], pd), '#e0833f');
    seg2('MA(99): ' + fmt(e99[idxLast], pd), '#8b6cf0');

    /* Средняя цена входа (Spot Entry Line) */
    const entryP = acct.entries[cur.sym];
    if (entryP && assetOf(cur.sym) > 1e-9) {
      const ey = Math.round(sy(entryP)) + 0.5;
      if (ey >= top && ey <= mainB) {
        c.setLineDash([4, 3]);
        c.strokeStyle = '#3b82f6'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(0, ey); c.lineTo(plotR, ey); c.stroke();
        c.setLineDash([]);
        c.fillStyle = '#3b82f6';
        roundRect(8, ey - 8, 92, 16, 2); c.fill();
        c.fillStyle = '#fff'; c.font = '600 10.5px ' + CFONT; c.textAlign = 'center';
        c.fillText('Вход: ' + fmt(entryP, pd), 54, ey + 0.5);
      }
    }

    /* Линии фьючерсных позиций */
    acct.positions.filter(p => p.sym === cur.sym).forEach(pos => {
      const py = Math.round(sy(pos.entry)) + 0.5;
      if (py >= top && py <= mainB) {
        c.setLineDash([3, 3]);
        c.strokeStyle = pos.side === 'long' ? '#0ecb81' : '#f6465d';
        c.beginPath(); c.moveTo(0, py); c.lineTo(plotR, py); c.stroke();
        c.setLineDash([]);
        c.fillStyle = pos.side === 'long' ? '#0ecb81' : '#f6465d';
        roundRect(8, py - 8, 118, 16, 2); c.fill();
        c.fillStyle = '#071912'; c.font = '700 10.5px ' + CFONT; c.textAlign = 'center';
        c.fillText((pos.side === 'long' ? 'LONG ' : 'SHORT ') + pos.lev + 'x @ ' + fmt(pos.entry, pd), 67, py + 0.5);
      }
    });

    /* open order lines */
    acct.orders.filter(o => o.sym === cur.sym).forEach(o => {
      const y = Math.round(sy(o.price)) + 0.5;
      if (y < top || y > mainB) return;
      const col = o.side === 'buy' ? '#0ecb81' : '#f6465d';
      c.setLineDash([5, 4]);
      c.strokeStyle = col; c.lineWidth = 1;
      c.beginPath(); c.moveTo(0, y); c.lineTo(plotR, y); c.stroke();
      c.setLineDash([]);
      c.fillStyle = col;
      roundRect(plotR + 3, y - 8, axisR - 6, 16, 2); c.fill();
      c.fillStyle = '#071912'; c.font = '600 10.5px ' + CFONT;
      c.textAlign = 'center';
      c.fillText(fmt(o.price, pd), plotR + 3 + (axisR - 6) / 2, y + 0.5);
    });

    /* user drawings */
    renderDrawings(c);

    /* last price */
    const lp = candles[candles.length - 1].c;
    const lpy = Math.round(sy(lp)) + 0.5;
    if (lpy >= top && lpy <= mainB) {
      c.setLineDash([4, 4]);
      c.strokeStyle = 'rgba(14,203,129,0.5)';
      c.beginPath(); c.moveTo(0, lpy); c.lineTo(plotR, lpy); c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#0ecb81';
      roundRect(plotR + 3, lpy - 9, axisR - 6, 18, 2); c.fill();
      c.fillStyle = '#071912'; c.font = '600 11px ' + CFONT;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(fmt(lp, pd), plotR + 3 + (axisR - 6) / 2, lpy + 0.5);
    }

    c.strokeStyle = PAL.grid; c.lineWidth = 1;
    c.beginPath();
    c.moveTo(plotR + 0.5, 0); c.lineTo(plotR + 0.5, H - axisB + 0.5);
    c.moveTo(0, H - axisB + 0.5); c.lineTo(W, H - axisB + 0.5);
    c.stroke();

    drawEcon(c, startI, endI, step, mainB - 26, plotR);

    if (hover && !drag.active && hover.x < plotR) {
      const idx = clamp(Math.floor((hover.x - 4) / step) + startI, startI, endI - 1);
      const x = Math.round(sx(idx)) + 0.5;
      c.strokeStyle = 'rgba(160,175,195,0.4)';
      c.setLineDash([4, 4]); c.lineWidth = 1;
      c.beginPath(); c.moveTo(x, top); c.lineTo(x, H - axisB); c.stroke();
      if (hover.y > top - 4 && hover.y < mainB) {
        const y = Math.round(hover.y) + 0.5;
        c.beginPath(); c.moveTo(0, y); c.lineTo(plotR, y); c.stroke();
        c.setLineDash([]);
        const p = hi - (hover.y - top) / (mainB - top) * (hi - lo);
        c.fillStyle = '#2b3139';
        roundRect(plotR + 3, y - 9, axisR - 6, 18, 2); c.fill();
        c.fillStyle = '#d9e0e9'; c.font = '11px ' + CFONT;
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(fmt(p, pd), plotR + 3 + (axisR - 6) / 2, y + 0.5);
      }
      c.setLineDash([]);
      c.fillStyle = '#2b3139';
      roundRect(x - 52, H - axisB + 1, 104, 16, 2); c.fill();
      c.fillStyle = '#d9e0e9';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      const d = new Date(candles[idx].t);
      c.fillText(p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + '  ·  ' + p2(d.getUTCDate()) + '.' + p2(d.getUTCMonth() + 1), x, H - axisB + 9);
    }
  }

  function updateTip() {
    if (chartView !== 'candles' || !hover || drag.active || hover.x > view.plotR) { tip.style.display = 'none'; return; }
    const hit = eventHits.find(h => Math.abs(h.x - hover.x) <= 8 && Math.abs(h.y - hover.y) <= 8);
    if (hit) { showEventTip(hit); return; }
    tip.classList.remove('ev');
    const i = clamp(Math.floor((hover.x - 4) / view.step) + view.startI, view.startI, view.endI - 1);
    const k = candles[i], d = new Date(k.t), pd = priceDigits(cur);
    const up = k.c >= k.o;
    tip.innerHTML =
      `<div class="tip-head"><span>${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}</span><span>${tf} ${up ? '▲' : '▼'}</span></div>` +
      `<div class="tip-row"><span>Открытие</span><b>${fmt(k.o, pd)}</b></div>` +
      `<div class="tip-row"><span>Максимум</span><b>${fmt(k.h, pd)}</b></div>` +
      `<div class="tip-row"><span>Минимум</span><b>${fmt(k.l, pd)}</b></div>` +
      `<div class="tip-row"><span>Закрытие</span><b class="${up ? 'up' : 'down'}">${fmt(k.c, pd)}</b></div>` +
      `<div class="tip-vol"><span>Объем</span><b>${k.v.toFixed(3)} ${cur.sym}</b></div>`;
    tip.style.display = 'block';
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let left = hover.x + 16, tp = hover.y + 14;
    if (left + tw > W - 8) left = hover.x - tw - 16;
    if (tp + th > H - 8) tp = hover.y - th - 14;
    tip.style.left = Math.max(6, left) + 'px';
    tip.style.top = Math.max(6, tp) + 'px';
  }

  /* chart mouse: drawing tools, zoom, pan & order drag */
  let drag = { active: false, mode: 'price', startY: 0, startX: 0, startPan: 0, price: 0 };
  canvas.addEventListener('wheel', e => {
    if (chartView !== 'candles') return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? 10 : -10;
    chartZoom = clamp(chartZoom + delta, 20, candles.length);
    draw();
    updateTip();
  }, { passive: false });

  canvas.addEventListener('mousedown', e => {
    if (chartView !== 'candles') return;
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (x >= view.plotR || y < view.top || y > view.mainB) return;

    if (e.button === 0) {
      const evHit = eventHits.find(h => Math.abs(h.x - x) <= 9 && Math.abs(h.y - y) <= 9);
      if (evHit) { openEconEvent(evHit.evs); return; }
    }

    const isPan = e.shiftKey || e.button === 1 || e.button === 2;
    if (!isPan && activeTool !== 'cursor') {
      if (activeTool === 'eraser') {
        eraseShapeAt(x, y);
        return;
      }
      const pt = dataPointFromXY(x, y);
      if (activeTool === 'hline') {
        getDrawings().push({ type: 'hline', p: pt.p, color: drawColor, width: drawWidth });
        save(); draw(); beep(true);
        setDrawTool('cursor');
        return;
      }
      if (activeTool === 'vline') {
        getDrawings().push({ type: 'vline', p1: pt, color: drawColor, width: drawWidth });
        save(); draw(); beep(true);
        setDrawTool('cursor');
        return;
      }
      if (activeTool === 'text') {
        const txt = prompt('Введите текст заметки на графике:', 'Уровень поддержки');
        if (txt && txt.trim()) {
          getDrawings().push({ type: 'text', p1: pt, text: txt.trim(), color: drawColor, width: drawWidth });
          save(); draw(); beep(true);
        }
        setDrawTool('cursor');
        return;
      }
      if (activeTool === 'brush') {
        draftShape = { type: 'brush', pts: [pt], color: drawColor, width: drawWidth };
      } else {
        draftShape = { type: activeTool, p1: pt, p2: pt, color: drawColor, width: drawWidth };
      }
      tip.style.display = 'none';
      draw();
      return;
    }

    drag = {
      active: false, mode: isPan ? 'pan' : 'price',
      startY: y, startX: x,
      startPan: chartPan, price: 0
    };
  });
  canvas.addEventListener('contextmenu', e => { if (chartView === 'candles') e.preventDefault(); });

  canvas.addEventListener('mousemove', e => {
    if (chartView !== 'candles') return;
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;

    if (draftShape) {
      const pt = dataPointFromXY(clamp(x, 4, view.plotR - 2), clamp(y, view.top, view.mainB));
      if (draftShape.type === 'brush') draftShape.pts.push(pt);
      else draftShape.p2 = pt;
      draw();
      return;
    }

    if (e.buttons && drag.startY !== undefined && (Math.abs(y - drag.startY) > 5 || Math.abs(x - drag.startX) > 5)) {
      drag.active = true;
      tip.style.display = 'none';
      if (drag.mode === 'pan') {
        const dx = x - drag.startX;
        chartPan = drag.startPan + Math.round(dx / Math.max(2, view.step));
        draw();
        return;
      }
      const p = priceAtY(y);
      drag.price = p;
      dragEl.hidden = false;
      dragEl.style.top = Math.round(y) + 'px';
      dragEl.innerHTML = `<b>${fmt(p, priceDigits(cur))}</b>`;
      draw();
      return;
    }
    hover = { x, y };
    draw(); updateTip();
  });

  canvas.addEventListener('mouseup', () => {
    if (draftShape) {
      getDrawings().push(draftShape);
      draftShape = null;
      save(); draw(); beep(true);
      if (activeTool !== 'brush') setDrawTool('cursor');
      return;
    }
    if (drag.active && drag.mode === 'price') {
      const p = drag.price;
      if (p > 0) {
        priceTouched = true;
        if (p <= lastPrice()) { buyPrice.value = fmt(p, priceDigits(cur)); sync(buyPrice, buyAmount, buyTotal); toast('Цена ' + fmt(p, priceDigits(cur)) + ' → покупка'); }
        else { sellPrice.value = fmt(p, priceDigits(cur)); sync(sellPrice, sellAmount, sellTotal); toast('Цена ' + fmt(p, priceDigits(cur)) + ' → продажа'); }
        beep(true);
      }
    }
    dragEl.hidden = true;
    drag = { active: false, startY: undefined };
    draw();
  });
  canvas.addEventListener('mouseleave', () => { hover = null; tip.style.display = 'none'; if (!drag.active) draw(); });
  function priceAtY(y) {
    const lo = view.lo, hi = view.hi;
    return hi - (y - view.top) / (view.mainB - view.top) * (hi - lo);
  }
  new ResizeObserver(sizeCanvas).observe(wrap);

  /* chart tabs */
  $('#chartViewTabs').addEventListener('click', e => {
    const b = e.target.closest('button[data-cview]'); if (!b) return;
    $$('#chartViewTabs button[data-cview]').forEach(x => x.classList.toggle('on', x === b));
    chartView = b.dataset.cview;
    const infoBox = $('#coinInfoBox');
    const toolbar = $('#chartToolbar');
    if (chartView === 'info') {
      infoBox.hidden = false;
      toolbar.hidden = true;
      infoBox.innerHTML = `
        <h4>${cur.name} (${cur.sym}) · Ранг #${cur.rank}</h4>
        <p style="color:var(--txt2);margin:0;line-height:1.5">${cur.desc}</p>
        <div class="coin-info-grid">
          <div class="ci-card"><span>Рыночная капитализация</span><b>${cur.cap}</b></div>
          <div class="ci-card"><span>Текущая цена</span><b>${fmt(cur.price, priceDigits(cur))} USDC</b></div>
          <div class="ci-card"><span>Макс / Мин 24ч</span><b>${fmt(cur.high || cur.price, priceDigits(cur))} / ${fmt(cur.low || cur.price, priceDigits(cur))}</b></div>
          <div class="ci-card"><span>Ваш баланс</span><b>${fmt(assetOf(cur.sym), amtDigits(cur))} ${cur.sym}</b></div>
        </div>`;
    } else {
      infoBox.hidden = true;
      toolbar.hidden = chartView === 'depth';
      draw();
    }
  });

  function resetChartView() {
    chartZoom = 90;
    chartPan = 0;
    draw();
    toast('Масштаб графика сброшен');
  }
  $('#resetViewBtn').addEventListener('click', resetChartView);
  $('#resetZoomTag').addEventListener('click', resetChartView);
  $('#econBtn').addEventListener('click', openEconCalendar);

  $('#tfTabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#tfTabs button').forEach(x => x.classList.toggle('on', x === b));
    tf = b.dataset.tf; acct.tf = tf; chartPan = 0; save();
    initChart(); draw(); loadChart(true);
    updateRtUi();
  connectWS();
  });
  $('#typeTabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#typeTabs button').forEach(x => x.classList.toggle('on', x === b));
    acct.chartType = b.dataset.type; save(); draw();
  });
  $('#fsBtn').addEventListener('click', () => {
    const p = $('#chartPanel');
    p.classList.toggle('fs');
    $('#fsBtn use').setAttribute('href', p.classList.contains('fs') ? '#i-collapse' : '#i-expand');
    setTimeout(sizeCanvas, 60);
  });

  /* ===================== header / pair / favorites ===================== */
  const el = {
    last: $('#lastPrice'), chg: $('#statChg'), high: $('#statHigh'), low: $('#statLow'),
    volC: $('#statVolC'), volQ: $('#statVolQ'), volSym: $('#statVolSym'),
    quoteSub: $('#quoteSub'), priceChg: $('#priceChg'),
    pairName: $('#pairName'), pairSub: $('#pairSub'), pairIcon: $('#pairIcon')
  };
  let lastShown = 0;

  function updateHeader(flash) {
    const p = cur.price || lastPrice(), pd = priceDigits(cur);
    const pct = cur.chg + (p - cur.price) / cur.price * 100;
    if (flash && lastShown && p !== lastShown) {
      el.last.classList.remove('flash-up', 'flash-down');
      void el.last.offsetWidth;
      el.last.classList.add(p < lastShown ? 'flash-down' : 'flash-up');
    }
    lastShown = p;
    el.last.textContent = fmt(p, pd);
    el.last.style.color = pct >= 0 ? 'var(--green)' : 'var(--red)';
    el.quoteSub.textContent = '≈ ' + fmt(p, pd) + ' USDC';
    el.priceChg.textContent = (pct >= 0 ? '+' : '') + pct.toFixed(2) + '%';
    el.priceChg.className = pct >= 0 ? 'up' : 'down';
    el.chg.textContent = (cur.chg >= 0 ? '+' : '') + cur.chg.toFixed(2) + '%';
    el.chg.className = 'v ' + (cur.chg >= 0 ? 'up' : 'down');
    const hi = cur.high || cur.price * (1 + Math.abs(cur.chg) / 100 * 0.55);
    const lo = cur.low || cur.price * (1 - Math.abs(cur.chg) / 100 * 0.45);
    const volC = cur.volC || 2400 / Math.sqrt(cur.price) * 8 + 120;
    el.high.textContent = fmt(hi, pd);
    el.low.textContent = fmt(lo, pd);
    el.volC.textContent = fmt(volC, 2);
    el.volQ.textContent = fmt(cur.volQ || volC * cur.price, 2);
    el.volSym.textContent = cur.sym;
  }

  function renderPair() {
    const isFutures = document.body.dataset.mode === 'futures';
    el.pairName.textContent = cur.sym + (isFutures ? 'USDT Perp' : '/USDC');
    el.pairSub.textContent = cur.name + (isFutures ? ' · Бессрочный' : ' · Spot');
    el.pairIcon.innerHTML = coinIcon(cur.sym);
    el.pairIcon.style.background = 'transparent';
    $('#favBtn').classList.toggle('on', acct.favs.includes(cur.sym));
    document.title = cur.sym + '/USDC · Binance Spot';
  }

  $('#favBtn').addEventListener('click', e => {
    e.stopPropagation();
    const idx = acct.favs.indexOf(cur.sym);
    if (idx >= 0) acct.favs.splice(idx, 1);
    else acct.favs.push(cur.sym);
    save();
    renderPair();
    renderWatch();
  });

  function initChart() {
    candles = candlesArr();
    sizeCanvas();
    draw();
  }

  function selectPair(sym) {
    const pr = pairBySym(sym);
    if (pr === cur) return;
    cur = pr;
    chartPan = 0;
    renderPair();
    initChart();
    loadChart(true);
    loadTrades();
    loadBook();
    updateRtUi();
  connectWS();
    makeBook(); renderBook(); renderDepthLabels();
    seedTrades(); renderTrades();
    renderWatch();
    updateHeader(false);
    resetForm();
    renderBalances();
    renderOrders();
    save();
    closeAllPops();
  }

  /* Pair dropdown in symbolbar (works on mobile too) */
  const pairMenu = $('#pairMenu'), pairDropList = $('#pairDropList');
  function renderPairDrop(q = '') {
    const list = PAIRS.filter(p => (p.sym + p.name).toLowerCase().includes(q.toLowerCase()));
    pairDropList.innerHTML = list.map(p => `
      <div class="pdrop-row ${p === cur ? 'on' : ''}" data-sym="${p.sym}">
        <div class="pdrop-left"><i class="coin-ic sm">${coinIcon(p.sym)}</i><b>${p.sym}/USDC</b></div>
        <div class="pdrop-right"><span>${fmt(p.price, priceDigits(p))}</span><em class="${p.chg >= 0 ? 'up' : 'down'}">${p.chg >= 0 ? '+' : ''}${p.chg.toFixed(2)}%</em></div>
      </div>`).join('');
  }
  $('#pairSelectorBtn').addEventListener('click', e => {
    if (e.target.closest('#favBtn')) return;
    e.stopPropagation();
    renderPairDrop($('#pairDropSearch').value);
    togglePop('#pairMenu');
  });
  pairMenu.addEventListener('click', e => {
    e.stopPropagation();
    const row = e.target.closest('.pdrop-row');
    if (row) selectPair(row.dataset.sym);
  });
  $('#pairDropSearch').addEventListener('input', e => renderPairDrop(e.target.value));

  /* ===================== WebSocket + REST Live Sync ===================== */
  const liveTag = $('#liveTag');
  function setLiveTag(ok, isWs = false) {
    liveOk = ok;
    if (!liveTag) return;
    liveTag.classList.toggle('off', !ok);
    const label = liveTag.querySelector('span');
    if (label) label.textContent = !ok ? 'offline' : (isWs ? 'ws live' : 'api live');
  }

  function connectWS() {
    if (ws) { try { ws.close(); } catch (e) {} ws = null; }
    const symLow = cur.sym.toLowerCase() + 'usdt';
    const interval = KLINE_TF[tf] || '4h';
    const streams = `${symLow}@trade/${symLow}@depth20@100ms/${symLow}@kline_${interval}`;
    try {
      ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
      ws.onopen = () => { wsConnected = true; setLiveTag(true, true); };
      ws.onclose = () => { wsConnected = false; setLiveTag(liveOk, false); };
      ws.onerror = () => { wsConnected = false; };
      ws.onmessage = ev => {
        try {
          const msg = JSON.parse(ev.data);
          if (!msg || !msg.data) return;
          const d = msg.data;

          if (msg.stream.endsWith('@trade')) {
            const p = Number(d.p), amt = Number(d.q), ts = Number(d.T);
            if (p > 0) {
              cur.price = p;
              priceLive = true;
              const arr = tradeCache.get(cur.sym) || [];
              arr.unshift({ p, amt, t: ts });
              if (arr.length > 25) arr.length = 25;
              tradeCache.set(cur.sym, arr);
              liveTrades.add(cur.sym);
              if (rightTradeTab === 'market') renderTrades();
              updateHeader(true);
              if (chartLive && priceLive) hideBoot();
              syncLivePricesIntoForm();
              checkFills();
              checkLiquidations();
              if (orTab === 'positions' || orTab === 'assets') renderOrders();
            }
          }

          if (msg.stream.includes('@depth20')) {
            const map = list => list.map(l => ({ p: Number(l[0]), a: Number(l[1]) })).filter(x => x.p > 0 && x.a > 0);
            liveBooks.set(cur.sym, { asks: map(d.asks), bids: map(d.bids), ts: Date.now() });
            makeBook();
            renderBook();
            if (chartView === 'depth') draw();
          }

          if (msg.stream.includes('@kline_') && d.k) {
            const k = d.k;
            const candle = { t: Number(k.t), o: Number(k.o), h: Number(k.h), l: Number(k.l), c: Number(k.c), v: Number(k.v) };
            const key = cur.sym + '|' + tf;
            const arr = liveSeries.get(key);
            if (arr && arr.length) {
              if (arr[arr.length - 1].t === candle.t) arr[arr.length - 1] = candle;
              else if (candle.t > arr[arr.length - 1].t) { arr.push(candle); if (arr.length > 320) arr.shift(); }
              candles = arr;
              if (chartView === 'candles') draw();
            }
          }
        } catch (e) {}
      };
    } catch (e) {}
  }

  function syncLivePricesIntoForm() {
    if (priceTouched || num(buyAmount.value) || num(sellAmount.value)) return;
    const p = fmt(cur.price, priceDigits(cur));
    buyPrice.value = p; sellPrice.value = p;
    sync(buyPrice, buyAmount, buyTotal);
    sync(sellPrice, sellAmount, sellTotal);
  }

  let bootT0 = Date.now(), bootHidden = false;
  function hideBoot() {
    if (bootHidden) return;
    bootHidden = true;
    const el = document.getElementById('bootLoader');
    if (!el) return;
    const wait = Math.max(0, 600 - (Date.now() - bootT0));
    setTimeout(() => {
      el.classList.add('done');
      setTimeout(() => el.remove(), 420);
    }, wait);
  }

  async function refreshTickers() {
    const syms = PAIRS.map(p => p.sym + 'USDC');
    let data = await apiGet('/api/v3/ticker/24hr?symbols=' + encodeURIComponent(JSON.stringify(syms)));
    if (!Array.isArray(data)) {
      const list = await Promise.all(PAIRS.map(p => apiGet('/api/v3/ticker/24hr?symbol=' + p.sym + 'USDC')));
      data = list.filter(x => x && x.symbol);
    }
    if (!Array.isArray(data) || !data.length) { if (!wsConnected) setLiveTag(false); return false; }
    priceLive = true;
    data.forEach(t => {
      const pr = PAIRS.find(x => x.sym + 'USDC' === t.symbol);
      if (!pr) return;
      const last = Number(t.lastPrice);
      if (last > 0 && !(wsConnected && pr === cur)) pr.price = last;
      pr.chg = Number(t.priceChangePercent) || 0;
      pr.high = Number(t.highPrice) || pr.price;
      pr.low = Number(t.lowPrice) || pr.price;
      pr.volC = Number(t.volume) || 0;
      pr.volQ = Number(t.quoteVolume) || 0;
    });
    setLiveTag(true, wsConnected);
    updateHeader(true);
    renderWatch();
    updateTickerPrices();
    if (chartLive && priceLive) hideBoot();
    renderBalances();
    checkFills();
    checkLiquidations();
    if (orTab === 'positions' || orTab === 'assets') renderOrders();
    if (!$('#profileMenu').hidden) renderProfile();
    return true;
  }

  async function loadChart(force) {
    const sym = cur.sym, t = tf, key = sym + '|' + t;
    if (!force && liveSeries.has(key) && Date.now() - (liveChartAt.get(key) || 0) < 25000) return true;
    const data = await apiGet('/api/v3/klines?symbol=' + sym + 'USDC&interval=' + (KLINE_TF[t] || '4h') + '&limit=300');
    if (!Array.isArray(data) || !data.length) return false;
    const arr = data.map(k => ({
      t: Number(k[0]), o: Number(k[1]), h: Number(k[2]), l: Number(k[3]), c: Number(k[4]), v: Number(k[5])
    }));
    liveSeries.set(key, arr);
    liveChartAt.set(key, Date.now());
    const pr = pairBySym(sym);
    if (arr[arr.length - 1].c > 0 && !wsConnected) pr.price = arr[arr.length - 1].c;
    setLiveTag(true, wsConnected);
    if (cur.sym === sym && tf === t) {
      candles = arr;
      chartLive = true;
      sizeCanvas();
      draw();
      updateHeader(false);
      syncLivePricesIntoForm();
      if (priceLive) hideBoot();
    }
    return true;
  }

  async function loadTrades() {
    if (wsConnected) return true;
    const sym = cur.sym;
    const data = await apiGet('/api/v3/trades?symbol=' + sym + 'USDC&limit=18');
    if (!Array.isArray(data) || !data.length) return false;
    const arr = data.slice().reverse().map(t => ({ p: Number(t.price), amt: Number(t.qty), t: Number(t.time) }));
    tradeCache.set(sym, arr);
    liveTrades.add(sym);
    if (cur.sym === sym && rightTradeTab === 'market') renderTrades();
    return true;
  }

  async function loadBook() {
    if (wsConnected) return true;
    const sym = cur.sym;
    const data = await apiGet('/api/v3/depth?symbol=' + sym + 'USDC&limit=200');
    if (!data || !Array.isArray(data.asks) || !Array.isArray(data.bids) || !data.asks.length) return false;
    const map = list => list.map(l => ({ p: Number(l[0]), a: Number(l[1]) })).filter(x => x.p > 0 && x.a > 0);
    liveBooks.set(sym, { asks: map(data.asks), bids: map(data.bids), ts: Date.now() });
    if (cur.sym === sym) { makeBook(); renderBook(); }
    return true;
  }

  /* ===================== demo balances & PnL ===================== */
  const balVal = $('#balVal');
  const avblUsdc = $('#avblUsdc'), avblCoin = $('#avblCoin'), avblSym = $('#avblSym');

  function posPnl(pos) {
    const mark = pairBySym(pos.sym).price;
    const diff = pos.side === 'long' ? (mark - pos.entry) : (pos.entry - mark);
    return diff * pos.amount;
  }

  function totalFuturesPnl() {
    return acct.positions.reduce((a, p) => a + posPnl(p), 0);
  }

  function totalFuturesMargin() {
    return acct.positions.reduce((a, p) => a + p.margin, 0);
  }

  function walletValue() {
    let v = acct.usdc + totalFuturesMargin() + totalFuturesPnl();
    Object.keys(acct.assets).forEach(s => { v += assetOf(s) * pairBySym(s).price; });
    acct.stakes.forEach(s => { v += s.amount + earnedOf(s); });
    return v;
  }

  function updateFeeDisplay() {
    const hasBnb = assetOf('BNB') > 0.0001;
    const txt = hasBnb ? 'Комиссия: 0.075% (BNB -25%)' : 'Комиссия: 0.10%';
    $('#feeTag').textContent = txt;
    $('#formFeeLabel').textContent = txt;
  }

  function renderBalances() {
    updateFeeDisplay();
    balVal.textContent = fmt(acct.usdc, 2);
    avblUsdc.textContent = fmt(acct.usdc, 2);
    avblCoin.textContent = fmt(assetOf(cur.sym), amtDigits(cur));
    avblSym.textContent = cur.sym;
    const sb = $('#stakeBal'); if (sb) sb.textContent = fmt(acct.usdc, 2);
    const amt = $('#amTotal'); if (amt) amt.textContent = fmt(walletValue(), 2);
    const amU = $('#amUsdc'); if (amU) amU.textContent = fmt(acct.usdc, 2);
    const amB = $('#amBtc'); if (amB) amB.textContent = fmt(assetOf('BTC'), 5);
    const amP = $('#amPnl');
    if (amP) {
      const fp = totalFuturesPnl();
      amP.textContent = (fp >= 0 ? '+' : '') + fmt(fp, 2);
      amP.className = fp >= 0 ? 'up' : 'down';
    }
    const pt = $('#pfTotal'); if (pt) pt.innerHTML = fmt(walletValue(), 2) + ' <em>USDC</em>';
  }

  /* ===================== order book ===================== */
  const asksEl = $('#asks'), bidsEl = $('#bids');
  let book = { asks: [], bids: [] };
  let depthIdx = 0;
  const tickPrice = () => Math.pow(10, -priceDigits(cur));
  const depthValues = () => {
    const t = tickPrice();
    return [t, t * 10, t * 100];
  };
  const depthStep = () => depthValues()[depthIdx];
  function renderDepthLabels() {
    const vals = depthValues();
    const sel = $('#bookDepthSel');
    sel.innerHTML = vals.map((v, i) => {
      const d = clamp(Math.ceil(-Math.log10(v) - 1e-9), 0, 8);
      return `<option value="${i}">${v.toFixed(d)}</option>`;
    }).join('');
    sel.value = String(depthIdx);
  }
  function groupBookSide(levels, step, isAsk) {
    const d = priceDigits(cur);
    const map = new Map();
    levels.forEach(l => {
      const raw = isAsk ? Math.ceil(l.p / step) * step : Math.floor(l.p / step) * step;
      const price = Number(raw.toFixed(d + 2));
      map.set(price, (map.get(price) || 0) + l.a);
    });
    const rows = Array.from(map, ([p, a]) => ({ p, a, t: p * a }))
      .sort((x, y) => isAsk ? x.p - y.p : y.p - x.p);
    let cum = 0;
    rows.forEach(r => { cum += r.t; r.t = cum; r.d = d; });
    return rows.slice(0, bookRowsN());
  }
  const BOOK_DEFAULTS = { total: true, spread: true, bars: true, rows: 16 };
  const bookCfg = () => {
    if (!acct.book || typeof acct.book !== 'object') acct.book = { ...BOOK_DEFAULTS };
    const b = acct.book;
    if (typeof b.total !== 'boolean') b.total = true;
    if (typeof b.spread !== 'boolean') b.spread = true;
    if (typeof b.bars !== 'boolean') b.bars = true;
    if (!b.rows) b.rows = 16;
    return b;
  };
  const bookRowsN = () => clamp(Number(bookCfg().rows) || 16, 4, 30);
  function rawBookSide(levels, isAsk) {
    const d = priceDigits(cur);
    const rows = levels.map(l => ({ p: l.p, a: l.a, t: l.p * l.a, d }))
      .sort((x, y) => isAsk ? x.p - y.p : y.p - x.p)
      .slice(0, bookRowsN());
    let cum = 0;
    rows.forEach(r => { cum += r.t; r.t = cum; });
    return rows;
  }
  function makeBook() {
    const live = liveBooks.get(cur.sym);
    if (live) {
      const step = depthStep();
      book = {
        asks: groupBookSide(live.asks, step, true),
        bids: groupBookSide(live.bids, step, false)
      };
      if (!book.asks.length || !book.bids.length) book = { asks: rawBookSide(live.asks, true), bids: rawBookSide(live.bids, false) };
      else if (book.asks.length < 6) book = { asks: rawBookSide(live.asks, true), bids: rawBookSide(live.bids, false) };
      return;
    }
    const p = cur.price || lastPrice(), step = depthStep(), pd = priceDigits(cur);
    let a = p, b = p;
    const asks = [], bids = [];
    const baseAmt = cur.price > 1000 ? 0.0002 + Math.random() * 0.4
      : cur.price > 100 ? 0.02 + Math.random() * 2
      : cur.price > 10 ? 0.5 + Math.random() * 60
      : cur.price > 1 ? 3 + Math.random() * 400
      : cur.price > 0.1 ? 100 + Math.random() * 19000
      : 2000 + Math.random() * 480000;
    for (let i = 0; i < bookRowsN(); i++) {
      const ai = Math.max(1, Math.round(1 + Math.random() * 2.6));
      const bi = Math.max(1, Math.round(1 + Math.random() * 2.6));
      a += step * ai;
      b -= step * bi;
      const aa = baseAmt * (0.25 + Math.random() * 1.6) * (1 + i * 0.08);
      const ba = baseAmt * (0.25 + Math.random() * 1.6) * (1 + i * 0.08);
      const pa = Number(a.toFixed(pd + 2)), pb = Number(b.toFixed(pd + 2));
      asks.push({ p: pa, a: aa, t: pa * aa, d: pd });
      bids.push({ p: pb, a: ba, t: pb * ba, d: pd });
    }
    let ca = 0, cb = 0;
    asks.sort((x, y) => x.p - y.p).forEach(r => { ca += r.t; r.t = ca; });
    bids.sort((x, y) => y.p - x.p).forEach(r => { cb += r.t; r.t = cb; });
    book = { asks, bids };
  }
  const rowHtml = (r, side, max) =>
    `<div class="orow ${side}" data-p="${r.p}">` +
      `<i class="depth" style="width:${Math.min(100, r.t / max * 100).toFixed(1)}%"></i>` +
      `<span class="op">${fmt(r.p, r.d)}</span>` +
      `<span class="oa">${fmt(r.a, amtDigits(cur))}</span>` +
      `<span class="ot">${fmt(r.t, 2)}</span>` +
    `</div>`;
  function renderBook() {
    const maxA = Math.max(...book.asks.map(r => r.t), 1);
    const maxB = Math.max(...book.bids.map(r => r.t), 1);
    const unit = $('#bookSumUnit');
    if (unit) unit.textContent = '(' + cur.sym + ')';
    asksEl.innerHTML = book.asks.slice().reverse().map(r => rowHtml(r, 'ask', maxA)).join('');
    bidsEl.innerHTML = book.bids.map(r => rowHtml(r, 'bid', maxB)).join('');
    const p = cur.price || lastPrice();
    const live = liveBooks.get(cur.sym);
    const sp = live && live.asks.length && live.bids.length
      ? Number(live.asks[0].p) - Number(live.bids[0].p)
      : (book.asks[0] && book.bids[0] ? book.asks[0].p - book.bids[0].p : 0);
    $('#spreadPrice').textContent = fmt(p, priceDigits(cur));
    $('#spreadPrice').style.color = cur.chg >= 0 ? 'var(--green)' : 'var(--red)';
    const arr = $('#spreadChg');
    arr.textContent = cur.chg >= 0 ? '↑' : '↓';
    arr.style.color = cur.chg >= 0 ? 'var(--green)' : 'var(--red)';
    $('#spreadApprox').textContent = '≈ ' + fmt(p, priceDigits(cur)) + ' · спред ' + fmt(Math.abs(sp), Math.max(2, priceDigits(cur)));
  }
  $('#bookRows').addEventListener('click', e => {
    const row = e.target.closest('.orow');
    if (!row) return;
    const p = fmt(parseFloat(row.dataset.p), priceDigits(cur));
    if (row.classList.contains('ask')) { priceTouched = true; buyPrice.value = p; sync(buyPrice, buyAmount, buyTotal); }
    else { priceTouched = true; sellPrice.value = p; sync(sellPrice, sellAmount, sellTotal); }
    toast('Цена ' + p + ' подставлена в форму');
  });
  $('#bookDepthSel').addEventListener('change', e => {
    depthIdx = Number(e.target.value) || 0;
    renderDepthLabels();
    makeBook(); renderBook();
  });

  function applyBookSettings() {
    const cfg = bookCfg();
    const col = $('#bookCol');
    col.classList.toggle('no-total', cfg.total === false);
    col.classList.toggle('no-spread', cfg.spread === false);
    col.classList.toggle('no-bars', cfg.bars === false);
    makeBook(); renderBook();
  }

  function openBookSettings() {
    const cfg = bookCfg();
    openModal('Настройки стакана', `
      <label class="chk-row"><input type="checkbox" id="bkTotal" ${cfg.total !== false ? 'checked' : ''}/> Колонка «Всего»</label>
      <label class="chk-row"><input type="checkbox" id="bkBars" ${cfg.bars !== false ? 'checked' : ''}/> Подсветка глубины</label>
      <label class="chk-row"><input type="checkbox" id="bkSpread" ${cfg.spread !== false ? 'checked' : ''}/> Строка спреда и средняя цена</label>
      <div class="mrow"><span>Строк с каждой стороны</span><b id="bkRowsVal">${bookRowsN()}</b></div>
      <input type="range" id="bkRows" min="4" max="24" step="2" value="${bookRowsN()}" style="width:100%;accent-color:var(--yellow)" />
      <div class="mhint">Группировка цены — кнопки внизу стакана. Клик по строке подставляет цену в форму ордера.</div>
      <button class="mbtn" id="bkSave">Готово</button>
      <button class="mbtn ghost" id="bkReset">Сбросить настройки</button>`);
    const syncCfg = () => {
      cfg.total = $('#bkTotal').checked;
      cfg.bars = $('#bkBars').checked;
      cfg.spread = $('#bkSpread').checked;
      cfg.rows = Number($('#bkRows').value);
      $('#bkRowsVal').textContent = cfg.rows;
      save(); applyBookSettings();
    };
    ['#bkTotal', '#bkBars', '#bkSpread', '#bkRows'].forEach(sel => {
      const el = $(sel);
      el.addEventListener(el.type === 'range' ? 'input' : 'change', syncCfg);
    });
    $('#bkReset').addEventListener('click', () => {
      Object.assign(cfg, BOOK_DEFAULTS);
      $('#bkTotal').checked = true; $('#bkBars').checked = true; $('#bkSpread').checked = true;
      $('#bkRows').value = BOOK_DEFAULTS.rows; $('#bkRowsVal').textContent = BOOK_DEFAULTS.rows;
      save(); applyBookSettings(); toast('Настройки стакана сброшены');
    });
    $('#bkSave').addEventListener('click', closeModal);
  }
  $('#bookMoreBtn').addEventListener('click', openBookSettings);

  /* ===================== market & my trades (right panel) ===================== */
  const tradesEl = $('#trades');
  const tradeCache = new Map();
  let rightTradeTab = 'market';

  function seedTrades() {
    if (tradeCache.has(cur.sym)) return;
    const arr = [];
    const base = lastPrice();
    for (let i = 0; i < 16; i++) arr.push(tradeObj(base, Date.now() - (16 - i) * 5000));
    tradeCache.set(cur.sym, arr);
  }
  function tradeObj(base, ts) {
    const p = base + (Math.random() - 0.5) * base * 0.0008;
    return { p, amt: (Math.random() * 0.8 + 0.01), t: ts || Date.now() };
  }
  function renderTrades() {
    if (rightTradeTab === 'mine') {
      const mine = acct.fills.filter(f => f.sym === cur.sym);
      if (!mine.length) {
        tradesEl.innerHTML = '<div class="orders-empty"><b>Нет ваших сделок по ' + cur.sym + '</b></div>';
        return;
      }
      tradesEl.innerHTML = mine.slice(0, 20).map(t =>
        `<div class="trow"><span class="tp ${t.side === 'sell' ? 'down' : ''}">${fmt(t.price, priceDigits(cur))}</span><span class="ta">${fmt(t.amount, amtDigits(cur))}</span><span class="tt">${timeStr(t.ts)}</span></div>`
      ).join('');
      return;
    }
    const arr = tradeCache.get(cur.sym) || [];
    if (!arr.length) { tradesEl.innerHTML = ''; return; }
    tradesEl.innerHTML = arr.slice(0, 18).map((t, i) => {
      const older = arr[i + 1];
      const down = older ? t.p < older.p : false;
      return `<div class="trow"><span class="tp ${down ? 'down' : ''}">${fmt(t.p, priceDigits(cur))}</span><span class="ta">${fmt(t.amt, amtDigits(cur))}</span><span class="tt">${timeStr(t.t)}</span></div>`;
    }).join('');
  }
  $('#rightTradesTabs').addEventListener('click', e => {
    const b = e.target.closest('button[data-rtab]'); if (!b) return;
    $$('#rightTradesTabs button').forEach(x => x.classList.toggle('on', x === b));
    rightTradeTab = b.dataset.rtab;
    renderTrades();
  });

  function addTrade() {
    if (liveTrades.has(cur.sym) || wsConnected) return;
    const arr = tradeCache.get(cur.sym) || [];
    const t = tradeObj(lastPrice());
    arr.unshift(t);
    if (arr.length > 18) arr.length = 18;
    tradeCache.set(cur.sym, arr);
    if (rightTradeTab === 'market') renderTrades();
  }

  /* ===================== watchlist ===================== */
  const watchRows = $('#watchRows');
  let wFilter = 'all', qFilter = 'USDC', wSearch = '';
  function renderWatch() {
    let list = PAIRS.slice();
    if (qFilter === 'ALTS') list = list.filter(p => p.sym !== 'BTC' && p.sym !== 'ETH');
    if (wFilter === 'fav') list = list.filter(p => acct.favs.includes(p.sym));
    if (wFilter === 'hot') list = list.slice(0, 5);
    if (wFilter === 'sol') list = list.filter(p => p.sym === 'SOL');
    if (wSearch) list = list.filter(p => (p.sym + p.name).toLowerCase().includes(wSearch.toLowerCase()));
    if (!list.length) { watchRows.innerHTML = '<div class="orders-empty"><b>Ничего не найдено</b></div>'; return; }
    watchRows.innerHTML = list.map(p => {
      const pd = priceDigits(p);
      return `<div class="wrow ${p === cur ? 'on' : ''}" data-sym="${p.sym}">
        <div class="wp"><span class="dot2">${coinIcon(p.sym)}</span><span class="nm">${p.sym}<em>/USDC</em></span></div>
        <span class="px">${fmt(p.price, pd)}</span>
        <span class="chg ${p.chg >= 0 ? 'up' : 'down'}">${p.chg >= 0 ? '+' : ''}${p.chg.toFixed(2)}%</span>
      </div>`;
    }).join('');
  }
  watchRows.addEventListener('click', e => {
    const r = e.target.closest('.wrow'); if (r) selectPair(r.dataset.sym);
  });
  $('#watchSearch').addEventListener('input', e => { wSearch = e.target.value.trim(); renderWatch(); });
  $('#watchTabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#watchTabs button').forEach(x => x.classList.toggle('on', x === b));
    wFilter = b.dataset.wfilter; renderWatch();
  });
  $('#qtabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#qtabs button').forEach(x => x.classList.toggle('on', x === b));
    qFilter = b.dataset.q; renderWatch();
  });

  /* ===================== ticker ===================== */
  const tickerTrack = $('#tickerTrack');
  function tickerItem(p) {
    const pd = priceDigits(p);
    return `<button class="tk" data-sym="${p.sym}">${coinIcon(p.sym, 'tk-logo')}<span class="nm">${p.sym}/USDC</span><b class="${p.chg >= 0 ? 'up' : 'down'}">${p.chg >= 0 ? '+' : ''}${p.chg.toFixed(2)}%</b><b class="px">${fmt(p.price, pd)}</b></button>`;
  }
  function tickerHtml() { return PAIRS.map(tickerItem).join(''); }
  function updateTickerPrices() {
    $$('#tickerTrack .tk').forEach(btn => {
      const p = pairBySym(btn.dataset.sym);
      btn.outerHTML = tickerItem(p);
    });
  }
  tickerTrack.innerHTML = tickerHtml() + tickerHtml();
  tickerTrack.addEventListener('click', e => {
    const b = e.target.closest('.tk'); if (b) selectPair(b.dataset.sym);
  });

  /* ===================== forms & mode switching (Spot / Futures / Staking) ===================== */
  const buyPrice = $('#buyPrice'), buyAmount = $('#buyAmount'), buyTotal = $('#buyTotal');
  const sellPrice = $('#sellPrice'), sellAmount = $('#sellAmount'), sellTotal = $('#sellTotal');
  const buyStop = $('#buyStop'), sellStop = $('#sellStop');
  const formPanel = $('#formPanel');
  let orderType = 'limit';
  let priceTouched = false;

  setTimeout(() => {
    buyPrice.closest('.fld').classList.add('pricefld');
    sellPrice.closest('.fld').classList.add('pricefld');
  }, 0);

  function setTradeMode(mode) {
    document.body.dataset.mode = mode;
    const isFut = mode === 'futures';
    $$('#modeTags span[data-mode]').forEach(s => s.classList.toggle('on', s.dataset.mode === mode));
    $('#levWrap').hidden = !isFut;
    $('#spotCoinBalWrap').hidden = isFut;
    $('#buyTotalLbl').textContent = isFut ? 'Маржа' : 'Всего';
    $('#sellTotalLbl').textContent = isFut ? 'Маржа' : 'Всего';
    $('#buyBtn').textContent = isFut ? `Лонг ${cur.sym} (${acct.leverage}x)` : `Купить ${cur.sym}`;
    $('#sellBtn').textContent = isFut ? `Шорт ${cur.sym} (${acct.leverage}x)` : `Продать ${cur.sym}`;
    $('#levBtn').textContent = acct.leverage + 'x';
    renderPair();
    sync(buyPrice, buyAmount, buyTotal);
    sync(sellPrice, sellAmount, sellTotal);
    if (isFut) openOrdersTab('positions');
  }

  $('#modeTags').addEventListener('click', e => {
    const m = e.target.closest('[data-mode]');
    if (m) {
      const tab = $$('#formTabs button').find(b => b.dataset.view === (m.dataset.mode === 'futures' ? 'futures' : 'trade'));
      if (tab) tab.click();
    }
  });

  $('#levBtn').addEventListener('click', () => {
    openModal('Кредитное плечо', `
      <div class="mrow"><span>Текущее плечо</span><b id="levModalVal">${acct.leverage}x</b></div>
      <input type="range" id="levRange" min="1" max="50" value="${acct.leverage}" style="width:100%;accent-color:var(--yellow)" />
      <div class="mpresets"><button data-lv="2">2x</button><button data-lv="5">5x</button><button data-lv="10">10x</button><button data-lv="20">20x</button><button data-lv="50">50x</button></div>
      <div class="mhint">Высокое плечо увеличивает риск быстрой ликвидации позиции</div>
      <button class="mbtn" id="levSave">Применить</button>
    `);
    const rng = $('#levRange'), val = $('#levModalVal');
    rng.addEventListener('input', () => { val.textContent = rng.value + 'x'; });
    $$('.mpresets button').forEach(b => b.addEventListener('click', () => { rng.value = b.dataset.lv; val.textContent = rng.value + 'x'; }));
    $('#levSave').addEventListener('click', () => {
      acct.leverage = Number(rng.value);
      save();
      setTradeMode('futures');
      closeModal();
      toast('Плечо установлено: ' + acct.leverage + 'x');
    });
  });

  function sync(priceEl, amountEl, totalEl) {
    const p = num(priceEl.value) || lastPrice(), a = num(amountEl.value);
    const isFut = document.body.dataset.mode === 'futures';
    const val = isFut ? (a * p / acct.leverage) : (a * p);
    totalEl.value = a ? fmt(val, 2) : '';
  }
  buyPrice.addEventListener('input', () => { priceTouched = true; sync(buyPrice, buyAmount, buyTotal); updSlider('buy'); });
  buyAmount.addEventListener('input', () => { sync(buyPrice, buyAmount, buyTotal); updSlider('buy'); });
  sellPrice.addEventListener('input', () => { priceTouched = true; sync(sellPrice, sellAmount, sellTotal); updSlider('sell'); });
  sellAmount.addEventListener('input', () => { sync(sellPrice, sellAmount, sellTotal); updSlider('sell'); });
  [buyPrice, sellPrice, buyStop, sellStop].forEach(i => i.addEventListener('focus', () => i.select()));

  function maxAmount(side) {
    const price = num(side === 'buy' ? buyPrice.value : sellPrice.value) || lastPrice();
    if (document.body.dataset.mode === 'futures') {
      return (acct.usdc * acct.leverage * 0.995) / price;
    }
    if (side === 'buy') return (acct.usdc * 0.999) / price;
    return assetOf(cur.sym);
  }
  function applyPct(side, pct) {
    const raw = maxAmount(side) * pct / 100;
    const ad = amtDigits(cur);
    const q = Math.pow(10, ad);
    const amount = Math.floor(raw * q) / q;
    if (side === 'buy') { buyAmount.value = amount ? amount.toFixed(ad) : ''; sync(buyPrice, buyAmount, buyTotal); }
    else { sellAmount.value = amount ? amount.toFixed(ad) : ''; sync(sellPrice, sellAmount, sellTotal); }
  }
  function updSlider(side) {
    const max = maxAmount(side);
    const amount = num(side === 'buy' ? buyAmount.value : sellAmount.value);
    const pct = max > 0 ? clamp(amount / max * 100, 0, 100) : 0;
    const sl = side === 'buy' ? $('#buySlider') : $('#sellSlider');
    sl.value = String(Math.round(pct));
  }
  $$('.chips').forEach(ch => ch.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const side = ch.dataset.for;
    const pct = Number(b.dataset.pct);
    applyPct(side, pct);
    (side === 'buy' ? $('#buySlider') : $('#sellSlider')).value = String(pct);
    beep(false);
  }));
  $('#buySlider').addEventListener('input', e => applyPct('buy', Number(e.target.value)));
  $('#sellSlider').addEventListener('input', e => applyPct('sell', Number(e.target.value)));

  $('#ftypes').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#ftypes button').forEach(x => x.classList.toggle('on', x === b));
    orderType = b.dataset.otype;
    formPanel.classList.toggle('stopmode', orderType === 'stop');
    formPanel.classList.toggle('marketmode', orderType === 'market');
    const p = fmt(lastPrice(), priceDigits(cur));
    if (orderType === 'market') {
      buyPrice.value = p; sellPrice.value = p;
      sync(buyPrice, buyAmount, buyTotal); sync(sellPrice, sellAmount, sellTotal);
    }
    setTimeout(sizeCanvas, 60);
  });

  setTimeout(() => {
    const st = document.createElement('style');
    st.textContent = '.marketmode .pricefld{display:none}';
    document.head.appendChild(st);
  }, 0);

  function resetForm() {
    priceTouched = false;
    const p = fmt(lastPrice(), priceDigits(cur)), ad = amtDigits(cur);
    buyPrice.value = p; sellPrice.value = p;
    buyAmount.value = ''; sellAmount.value = '';
    buyTotal.value = ''; sellTotal.value = '';
    buyStop.value = ''; sellStop.value = '';
    buyAmount.placeholder = '0.' + '0'.repeat(ad);
    sellAmount.placeholder = '0.' + '0'.repeat(ad);
    $('#buyAmtUnit').textContent = cur.sym;
    $('#sellAmtUnit').textContent = cur.sym;
    setTradeMode(document.body.dataset.mode || 'spot');
    $('#buySlider').value = '0'; $('#sellSlider').value = '0';
  }

  /* ===================== orders, fees & futures ===================== */
  const uid = () => 'o' + Date.now().toString(36) + Math.round(Math.random() * 1e4).toString(36);
  const typeLabel = t => t === 'limit' ? 'Лимит' : t === 'market' ? 'Маркет' : 'Стоп-лимит';

  function chargeFee(notionalUsdc) {
    const bnbPrice = pairBySym('BNB').price;
    const bnbBal = assetOf('BNB');
    const feeDiscounted = notionalUsdc * (FEE_RATE * 0.75);
    const bnbNeeded = feeDiscounted / bnbPrice;

    if (bnbBal >= bnbNeeded && bnbNeeded > 0) {
      setAsset('BNB', bnbBal - bnbNeeded, acct.entries['BNB']);
      return feeDiscounted;
    }
    const feeUsdc = notionalUsdc * FEE_RATE;
    acct.usdc = Math.max(0, acct.usdc - feeUsdc);
    return feeUsdc;
  }

  function openFuturesPosition(sym, side, price, amount, lev) {
    const margin = (price * amount) / lev;
    const fee = chargeFee(price * amount);
    const liq = side === 'long'
      ? price * (1 - 0.9 / lev)
      : price * (1 + 0.9 / lev);

    const existing = acct.positions.find(p => p.sym === sym && p.side === side);
    if (existing) {
      const newAmt = existing.amount + amount;
      existing.entry = (existing.entry * existing.amount + price * amount) / newAmt;
      existing.amount = newAmt;
      existing.margin += margin;
      existing.liq = side === 'long' ? existing.entry * (1 - 0.9 / existing.lev) : existing.entry * (1 + 0.9 / existing.lev);
    } else {
      acct.positions.unshift({
        id: 'pos' + Date.now(), sym, side, amount, entry: price, margin, lev, liq, ts: Date.now()
      });
    }

    const rec = { id: uid(), ts: Date.now(), sym, side: side === 'long' ? 'buy' : 'sell', type: `Фьюч ${lev}x`, price, amount, total: margin, fee, status: 'filled' };
    acct.fills.unshift(rec);
    acct.history.unshift(rec);
    save(); renderOrders(); renderBalances(); draw();
    notify(`Фьючерс ${side.toUpperCase()} ${lev}x: ${fmt(amount, amtDigits(pairBySym(sym)))} ${sym} @ ${fmt(price, priceDigits(pairBySym(sym)))}`);
    toast(`Открыт ${side.toUpperCase()} ${sym} (${lev}x)`);
    beep(true);
  }

  function closeFuturesPosition(id) {
    const idx = acct.positions.findIndex(p => p.id === id);
    if (idx < 0) return;
    const pos = acct.positions[idx];
    const mark = pairBySym(pos.sym).price;
    const pnl = posPnl(pos);
    const returned = Math.max(0, pos.margin + pnl);
    acct.usdc += returned;
    chargeFee(mark * pos.amount);
    acct.positions.splice(idx, 1);

    acct.history.unshift({
      id: uid(), ts: Date.now(), sym: pos.sym,
      side: pos.side === 'long' ? 'sell' : 'buy',
      type: `Закр. ${pos.lev}x`, price: mark, amount: pos.amount,
      total: pnl, status: 'filled'
    });
    save(); renderOrders(); renderBalances(); draw();
    toast(`Позиция закрыта · PnL: ${pnl >= 0 ? '+' : ''}${fmt(pnl, 2)} USDC`, pnl < 0);
    notify(`Фьючерс ${pos.sym} закрыт · PnL: ${pnl >= 0 ? '+' : ''}${fmt(pnl, 2)} USDC`);
    beep(pnl >= 0);
  }

  function checkLiquidations() {
    let changed = false;
    acct.positions.slice().forEach(pos => {
      const mark = pairBySym(pos.sym).price;
      const liquidated = pos.side === 'long' ? mark <= pos.liq : mark >= pos.liq;
      if (liquidated) {
        acct.positions = acct.positions.filter(p => p.id !== pos.id);
        acct.history.unshift({
          id: uid(), ts: Date.now(), sym: pos.sym, side: pos.side === 'long' ? 'sell' : 'buy',
          type: 'Ликвидация', price: mark, amount: pos.amount, total: -pos.margin, status: 'canceled'
        });
        changed = true;
        toast(`ЛИКВИДАЦИЯ ${pos.side.toUpperCase()} ${pos.sym} @ ${fmt(mark, priceDigits(pairBySym(pos.sym)))}`, true);
        notify(`Ликвидация позиции ${pos.sym} (-${fmt(pos.margin, 2)} USDC)`, 'fill');
        beep(false);
      }
    });
    if (changed) { save(); renderOrders(); renderBalances(); draw(); }
  }

  function placeOrder(side) {
    const isFut = document.body.dataset.mode === 'futures';
    const isMarket = orderType === 'market';
    const price = isMarket ? lastPrice() : num(side === 'buy' ? buyPrice.value : sellPrice.value);
    const stop = orderType === 'stop' ? num(side === 'buy' ? buyStop.value : sellStop.value) : 0;
    const amount = num(side === 'buy' ? buyAmount.value : sellAmount.value);
    if (!(amount > 0)) return toast('Введите сумму', true);
    if (!(price > 0)) return toast('Введите цену', true);
    if (orderType === 'stop' && !(stop > 0)) return toast('Введите стоп-цену', true);
    const ad = amtDigits(cur);

    if (orderType === 'stop') {
      if (side === 'buy' && stop <= price) return toast('Для покупки стоп должен быть выше лимита', true);
      if (side === 'sell' && stop >= price) return toast('Для продажи стоп должен быть ниже лимита', true);
    }

    if (isFut) {
      const margin = (price * amount) / acct.leverage;
      if (margin > acct.usdc + 1e-9) return toast('Недостаточно маржи USDC', true);
      acct.usdc -= margin;
      if (isMarket) {
        openFuturesPosition(cur.sym, side === 'buy' ? 'long' : 'short', lastPrice(), amount, acct.leverage);
        resetFormInputs();
        return;
      }
      const o = { id: uid(), sym: cur.sym, side, type: orderType, mode: 'futures', lev: acct.leverage, price, stop, amount, margin, ts: Date.now(), status: 'open' };
      acct.orders.unshift(o);
      save(); renderOrders(); renderBalances();
      toast(`Фьючерсный ордер выставлен: ${cur.sym}`);
      resetFormInputs();
      checkFills();
      return;
    }

    // Spot
    if (side === 'buy') {
      const lock = price * amount * (1 + FEE_RATE);
      if (lock > acct.usdc + 1e-9) return toast('Недостаточно USDC (с учетом комиссии)', true);
      acct.usdc -= price * amount;
    } else {
      if (amount > assetOf(cur.sym) + 1e-12) return toast('Недостаточно ' + cur.sym, true);
      setAsset(cur.sym, assetOf(cur.sym) - amount, acct.entries[cur.sym]);
    }

    if (isMarket) {
      const o = { id: uid(), sym: cur.sym, side, type: 'market', price, amount, filled: amount, ts: Date.now(), status: 'filled' };
      finishFill(o, lastPrice(), true);
      resetFormInputs(); return;
    }

    const o = { id: uid(), sym: cur.sym, side, type: orderType, price, stop, amount, filled: 0, ts: Date.now(), status: 'open' };
    acct.orders.unshift(o);
    save(); renderOrders(); renderBalances();
    notify('Ордер выставлен: ' + (side === 'buy' ? 'покупка' : 'продажа') + ' ' + fmt(amount, ad) + ' ' + cur.sym + ' @ ' + fmt(price, priceDigits(cur)));
    toast('Ордер выставлен: ' + (side === 'buy' ? 'покупка' : 'продажа') + ' ' + fmt(amount, ad) + ' ' + cur.sym);
    beep(true);
    resetFormInputs();
    checkFills();
  }

  function resetFormInputs() {
    buyAmount.value = ''; sellAmount.value = '';
    buyTotal.value = ''; sellTotal.value = '';
    $('#buySlider').value = '0'; $('#sellSlider').value = '0';
  }

  function finishFill(o, fillPrice, fromMarket) {
    if (o.mode === 'futures') {
      acct.orders = acct.orders.filter(x => x.id !== o.id);
      openFuturesPosition(o.sym, o.side === 'buy' ? 'long' : 'short', fillPrice, o.amount, o.lev || 10);
      return;
    }

    const pd = priceDigits(pairBySym(o.sym));
    const total = fillPrice * o.amount;
    const fee = chargeFee(total);

    if (o.side === 'buy') {
      const prevAmt = assetOf(o.sym);
      const prevEntry = acct.entries[o.sym] || fillPrice;
      const newAmt = prevAmt + o.amount;
      const newEntry = (prevAmt * prevEntry + o.amount * fillPrice) / newAmt;
      setAsset(o.sym, newAmt, newEntry);
      acct.usdc = Math.max(0, acct.usdc + (o.price * o.amount - total));
    } else {
      acct.usdc += total;
    }
    o.status = 'filled'; o.filled = o.amount; o.fillPrice = fillPrice;
    const rec = { id: o.id, ts: Date.now(), sym: o.sym, side: o.side, type: o.type, price: fillPrice, amount: o.amount, total, fee, status: 'filled' };
    acct.fills.unshift(rec);
    acct.history.unshift(rec);
    if (acct.fills.length > 60) acct.fills.length = 60;
    if (acct.history.length > 120) acct.history.length = 120;
    acct.orders = acct.orders.filter(x => x.id !== o.id);
    save();
    renderOrders(); renderBalances(); initChart(); draw();
    notify('Исполнено: ' + (o.side === 'buy' ? 'покупка' : 'продажа') + ' ' + fmt(o.amount, amtDigits(pairBySym(o.sym))) + ' ' + o.sym + ' @ ' + fmt(fillPrice, pd), 'fill');
    toast((o.side === 'buy' ? 'Куплено ' : 'Продано ') + fmt(o.amount, amtDigits(pairBySym(o.sym))) + ' ' + o.sym + ' (комиссия ' + fmt(fee, 2) + ' USDC)', false);
    beep(true);
    if (fromMarket) renderTrades();
  }

  function cancelOrder(id) {
    const o = acct.orders.find(x => x.id === id);
    if (!o) return;
    if (o.mode === 'futures') acct.usdc += o.margin;
    else if (o.side === 'buy') acct.usdc += o.price * o.amount;
    else setAsset(o.sym, assetOf(o.sym) + o.amount, acct.entries[o.sym]);

    acct.orders = acct.orders.filter(x => x.id !== id);
    acct.history.unshift({ id: o.id, ts: Date.now(), sym: o.sym, side: o.side, type: o.type, price: o.price, amount: o.amount, total: o.price * o.amount, status: 'canceled' });
    save(); renderOrders(); renderBalances(); initChart(); draw();
    notify('Ордер отменён: ' + o.sym);
    toast('Ордер отменён');
    beep(false);
  }

  function checkFills() {
    acct.orders.slice().forEach(o => {
      const p = o.sym === cur.sym ? lastPrice() : pairBySym(o.sym).price;
      if (o.type === 'stop') {
        const hit = o.side === 'buy' ? p >= o.stop : p <= o.stop;
        if (hit) {
          notify('Стоп-ордер сработал: ' + o.sym);
          finishFill(o, p);
        }
        return;
      }
      const hit = o.side === 'buy' ? p <= o.price : p >= o.price;
      if (hit) finishFill(o, o.price);
    });
  }

  $('#buyBtn').addEventListener('click', () => placeOrder('buy'));
  $('#sellBtn').addEventListener('click', () => placeOrder('sell'));

  /* ===================== orders, positions & assets panel ===================== */
  const ordersBody = $('#ordersBody');
  let orTab = 'open';
  const OR_COLS = {
    open: ['Время', 'Пара', 'Тип', 'Сторона', 'Цена', 'Сумма', 'Всего', ''],
    history: ['Время', 'Пара', 'Тип', 'Сторона', 'Цена', 'Сумма', 'Всего', 'Статус'],
    fills: ['Время', 'Пара', 'Тип', 'Сторона', 'Цена', 'Сумма', 'Комиссия', '']
  };
  function renderOrders() {
    $('#openCount').hidden = !acct.orders.length;
    $('#openCount').textContent = acct.orders.length;
    $('#posCount').hidden = !acct.positions.length;
    $('#posCount').textContent = acct.positions.length;

    if (orTab === 'positions') return renderPositionsTab();
    if (orTab === 'assets') return renderAssetsTab();

    const cols = OR_COLS[orTab];
    const rows = orTab === 'open' ? acct.orders : orTab === 'history' ? acct.history : acct.fills;
    if (!rows.length) {
      ordersBody.innerHTML = `<div class="orders-empty"><b>Нет ${orTab === 'open' ? 'открытых ордеров' : orTab === 'history' ? 'истории ордеров' : 'сделок'}</b><span>Здесь появятся ваши операции</span></div>`;
      return;
    }
    const pdFor = s => priceDigits(pairBySym(s));
    const head = `<div class="otable-head">${cols.map(c => `<span>${c}</span>`).join('')}</div>`;
    const body = rows.slice(0, 40).map(o => {
      const pd = pdFor(o.sym), ad = amtDigits(pairBySym(o.sym));
      const sideCls = o.side === 'buy' ? 'buy' : 'sell';
      const sideTxt = o.side === 'buy' ? 'Купить' : 'Продать';
      const total = orTab === 'fills' ? (o.fee || 0) : ((o.fillPrice || o.price) * o.amount);
      const lastCell = orTab === 'open'
        ? `<button class="cancel" data-cancel="${o.id}">Отмена</button>`
        : orTab === 'history'
          ? `<span class="status">${o.status === 'canceled' ? 'Отменён' : 'Исполнен'}</span>`
          : '';
      return `<div class="orow-o">
        <span>${timeStr(o.ts)}</span>
        <span class="pair">${o.sym}/USDC</span>
        <span class="otype">${o.mode === 'futures' ? 'Фьюч ' + o.lev + 'x' : typeLabel(o.type)}</span>
        <span class="oside ${sideCls}">${sideTxt}</span>
        <span class="num">${fmt(o.price, pd)}</span>
        <span class="num">${fmt(o.amount, ad)}</span>
        <span class="num t">${fmt(total, orTab === 'fills' ? 3 : 2)}</span>
        ${lastCell}
      </div>`;
    }).join('');
    ordersBody.innerHTML = head + body;
  }

  function renderPositionsTab() {
    if (!acct.positions.length) {
      ordersBody.innerHTML = `<div class="orders-empty"><b>Нет открытых фьючерсных позиций</b><span>Переключитесь во вкладку «Фьючерсы», чтобы торговать с плечом</span></div>`;
      return;
    }
    const head = `<div class="otable-head"><span>Контракт</span><span>Сторона</span><span>Размер</span><span>Вход</span><span>Марк. цена</span><span>Ликвидация</span><span>PnL (ROE%)</span><span></span></div>`;
    const body = acct.positions.map(pos => {
      const pr = pairBySym(pos.sym), pd = priceDigits(pr);
      const pnl = posPnl(pos);
      const roe = (pnl / pos.margin) * 100;
      const cls = pnl >= 0 ? 'up' : 'down';
      return `<div class="orow-o">
        <span class="pair">${pos.sym}USDT <b>${pos.lev}x</b></span>
        <span class="oside ${pos.side === 'long' ? 'buy' : 'sell'}">${pos.side.toUpperCase()}</span>
        <span class="num">${fmt(pos.amount, amtDigits(pr))}</span>
        <span class="num">${fmt(pos.entry, pd)}</span>
        <span class="num">${fmt(pr.price, pd)}</span>
        <span class="num down">${fmt(pos.liq, pd)}</span>
        <span class="num ${cls}">${pnl >= 0 ? '+' : ''}${fmt(pnl, 2)} (${roe >= 0 ? '+' : ''}${roe.toFixed(1)}%)</span>
        <button class="cancel" data-closepos="${pos.id}">Закрыть</button>
      </div>`;
    }).join('');
    ordersBody.innerHTML = head + body;
  }

  function renderAssetsTab() {
    const items = [{ sym: 'USDC', name: 'USD Coin', color: '#2775ca', amount: acct.usdc, price: 1, entry: 1 }];
    Object.keys(acct.assets).forEach(s => {
      const pr = pairBySym(s);
      items.push({ sym: s, name: pr.name, color: pr.color, amount: assetOf(s), price: pr.price, entry: acct.entries[s] || pr.price });
    });
    const staked = acct.stakes.reduce((a, s) => a + s.amount + earnedOf(s), 0);
    const cards = items.map(it => {
      const val = it.amount * it.price;
      let pnlHtml = '';
      if (it.sym !== 'USDC' && it.entry > 0) {
        const pnl = (it.price - it.entry) * it.amount;
        const pct = ((it.price - it.entry) / it.entry) * 100;
        const cls = pnl >= 0 ? 'up' : 'down';
        pnlHtml = `<span class="${cls}">PnL: ${pnl >= 0 ? '+' : ''}${fmt(pnl, 2)} (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%)</span>`;
      }
      return `<div class="asset-card">
        <div class="ac-h"><i style="background:${it.color}">${it.sym.slice(0, 1)}</i><b>${it.sym}</b><span style="margin-left:auto">${it.sym !== 'USDC' ? 'Вход: ' + fmt(it.entry, priceDigits(pairBySym(it.sym))) : it.name}</span></div>
        <div class="ac-v">${fmt(it.amount, it.sym === 'USDC' ? 2 : amtDigits(pairBySym(it.sym)))}</div>
        <div class="ac-u"><span>≈ ${fmt(val, 2)} USDC</span>${pnlHtml}</div>
      </div>`;
    }).join('');
    ordersBody.innerHTML = `<div class="assets-grid">${cards}
      <div class="asset-card"><div class="ac-h"><i style="background:var(--yellow)">S</i><b>В стейкинге</b></div><div class="ac-v">${fmt(staked, 2)}</div><div class="ac-u"><span>USDC · заблокировано</span></div></div>
      <div class="asset-card"><div class="ac-h"><i style="background:var(--blue)">F</i><b>Фьючерсы маржа</b></div><div class="ac-v">${fmt(totalFuturesMargin(), 2)}</div><div class="ac-u"><span>PnL: ${fmt(totalFuturesPnl(), 2)} USDC</span></div></div>
    </div>`;
  }
  ordersBody.addEventListener('click', e => {
    const b = e.target.closest('[data-cancel]');
    if (b) return cancelOrder(b.dataset.cancel);
    const cp = e.target.closest('[data-closepos]');
    if (cp) return closeFuturesPosition(cp.dataset.closepos);
  });
  $('#ordersTabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#ordersTabs button').forEach(x => x.classList.toggle('on', x === b));
    orTab = b.dataset.otab;
    renderOrders();
  });
  $('#ordersChev').addEventListener('click', () => {
    $('#ordersPanel').classList.toggle('collapsed');
    setTimeout(sizeCanvas, 60);
  });

  function openOrdersTab(tab) {
    orTab = tab;
    $$('#ordersTabs button').forEach(x => x.classList.toggle('on', x.dataset.otab === tab));
    $('#ordersPanel').classList.remove('collapsed');
    renderOrders();
    if (document.body.dataset.mview === 'orders') setTimeout(sizeCanvas, 50);
  }

  /* ===================== staking ===================== */
  const stakingPanel = $('#stakingPanel'), formBody = $('#formBody');
  const plansEl = $('#plans'), stakeRows = $('#stakeRows');
  let plan = { name: 'Flexible', apy: 4.5, days: 0 };
  const DAY_MS = 60000;
  const lockMs = s => (s.days || 0) * DAY_MS;
  function earnedOf(s) {
    const elapsed = Math.min(Date.now() - s.start, s.days ? lockMs(s) : Infinity);
    return s.amount * (s.apy / 100) * elapsed / YEAR;
  }
  function stakeStage(s) {
    if (!s.days) return 'гибкий';
    const left = Math.max(0, lockMs(s) - (Date.now() - s.start));
    if (left <= 0) return 'готово';
    const mm = Math.floor(left / 60000), ss = Math.floor(left % 60000 / 1000);
    return mm > 0 ? mm + 'м ' + p2(ss) + 'с' : ss + 'с';
  }
  function renderStakes() {
    const total = acct.stakes.reduce((a, s) => a + s.amount, 0);
    const earn = acct.stakes.reduce((a, s) => a + earnedOf(s), 0);
    const wapy = total ? acct.stakes.reduce((a, s) => a + s.amount * s.apy, 0) / total : 0;
    $('#stakeTotal').textContent = fmt(total, 2);
    $('#stakeEarn').textContent = fmt(earn, 4);
    $('#stakeApy').textContent = total ? wapy.toFixed(2) + '%' : '—';
    if (!acct.stakes.length) {
      stakeRows.innerHTML = '<div class="stake-empty">Нет активных стейков — выберите план и застейкайте демо-USDC.</div>';
      return;
    }
    stakeRows.innerHTML = acct.stakes.map(s =>
      `<div class="srow"><span class="sp-name"><i></i>${s.name}</span>` +
      `<span class="sp-amt">${fmt(s.amount, 2)}</span>` +
      `<span class="sp-earn">+${earnedOf(s).toFixed(4)}</span>` +
      `<span class="sp-stage">${stakeStage(s)}</span>` +
      `<span class="sp-act"><button data-unstake="${s.id}">Вывести</button></span></div>`
    ).join('');
  }
  plansEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#plans button').forEach(x => x.classList.toggle('on', x === b));
    plan = { name: b.dataset.name, apy: parseFloat(b.dataset.apy), days: parseInt(b.dataset.days, 10) || 0 };
  });
  $('#stakeMax').addEventListener('click', () => { $('#stakeAmount').value = acct.usdc.toFixed(2); });
  $('#stakeAuto').checked = !!acct.autoStake;
  $('#stakeAuto').addEventListener('change', e => { acct.autoStake = e.target.checked; save(); });
  $('#stakeBtn').addEventListener('click', () => {
    const amt = num($('#stakeAmount').value);
    if (!(amt > 0)) return toast('Введите сумму стейка', true);
    if (amt > acct.usdc) return toast('Недостаточно USDC', true);
    acct.usdc -= amt;
    acct.stakes.push({ id: 's' + Date.now() + Math.round(Math.random() * 1000), name: plan.name, apy: plan.apy, days: plan.days, amount: amt, start: Date.now() });
    $('#stakeAmount').value = '';
    save(); renderBalances(); renderStakes();
    notify('Застейкано ' + fmt(amt, 2) + ' USDC · ' + plan.name + ' · ' + plan.apy + '% APY');
    toast('Застейкано ' + fmt(amt, 2) + ' USDC · ' + plan.apy + '% APY');
    beep(true);
  });
  stakeRows.addEventListener('click', e => {
    const b = e.target.closest('[data-unstake]'); if (!b) return;
    const i = acct.stakes.findIndex(s => s.id === b.dataset.unstake);
    if (i < 0) return;
    const s = acct.stakes[i], gain = earnedOf(s);
    acct.usdc += s.amount + gain;
    acct.stakes.splice(i, 1);
    save(); renderBalances(); renderStakes();
    notify('Выведено ' + fmt(s.amount, 2) + ' USDC · доход +' + gain.toFixed(4));
    toast('Выведено ' + fmt(s.amount, 2) + ' USDC · +' + gain.toFixed(4) + ' дохода');
    beep(true);
  });
  setInterval(() => {
    if (stakingPanel.hidden) return;
    let changed = false;
    acct.stakes.forEach(s => {
      if (!s.days) return;
      if (Date.now() - s.start >= lockMs(s)) {
        if (acct.autoStake) { s.start = Date.now(); changed = true; notify('Стейк ' + s.name + ' продлён автоматически'); }
        else if (!s.done) { s.done = true; changed = true; notify('Стейк разблокирован: ' + fmt(s.amount, 2) + ' USDC'); }
      }
    });
    if (changed) save();
    renderStakes();
  }, 1000);

  $('#formTabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#formTabs button').forEach(x => x.classList.toggle('on', x === b));
    const v = b.dataset.view;
    const staking = v === 'staking';
    stakingPanel.hidden = !staking;
    formBody.hidden = staking;
    if (staking) { renderStakes(); renderBalances(); }
    else setTradeMode(v === 'futures' ? 'futures' : 'spot');
    setTimeout(sizeCanvas, 60);
  });

  /* ===================== popups & navigation ===================== */
  const pops = ['#appsMenu', '#notifMenu', '#profileMenu', '#pairMenu'];
  function closeAllPops(except) {
    pops.forEach(sel => {
      if (sel === except) return;
      const p = $(sel);
      if (p) p.hidden = true;
    });
    $('#appsBtn').setAttribute('aria-expanded', 'false');
    $('#userChip').setAttribute('aria-expanded', 'false');
  }
  function togglePop(sel, btn) {
    const p = $(sel), isHidden = p.hidden;
    closeAllPops(sel);
    p.hidden = !isHidden;
    if (btn) btn.setAttribute('aria-expanded', String(!p.hidden));
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('.pop-wrap') && !e.target.closest('.popup')) closeAllPops();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllPops(); });

  $('#mainNav').addEventListener('click', e => {
    const a = e.target.closest('a[data-nav]'); if (!a) return;
    e.preventDefault();
    const nav = a.dataset.nav;
    if (nav === 'buycrypto') return openDepositModal();
    if (nav === 'markets') return openMarketsModal();
    if (nav === 'square') return openEconCalendar();
    if (nav === 'institutional') return openInstitutionalModal();
    if (nav === 'ai') return openAiModal();
    $$('#mainNav a').forEach(x => x.classList.toggle('active', x === a));
    if (nav === 'convert') return openConvertModal();
    if (nav === 'assets') return openOrdersTab('assets');
    const tab = $$('#formTabs button').find(b => b.dataset.view === (nav === 'spot' ? 'trade' : nav));
    if (tab) tab.click();
  });

  /* apps / balance menu */
  const appsBtn = $('#appsBtn'), appsMenu = $('#appsMenu');
  appsBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (appsMenu.hidden) renderBalances();
    togglePop('#appsMenu', appsBtn);
  });
  appsMenu.addEventListener('click', e => e.stopPropagation());

  /* notifications menu */
  const notifBtn = $('#notifBtn');
  notifBtn.addEventListener('click', e => {
    e.stopPropagation();
    togglePop('#notifMenu');
    if (!notifMenu.hidden) {
      acct.notif.forEach(n => n.read = true);
      save(); notifDot.hidden = true; renderNotif();
    }
  });
  notifMenu.addEventListener('click', e => e.stopPropagation());
  $('#notifClear').addEventListener('click', () => { acct.notif = []; save(); renderNotif(); notifDot.hidden = true; });

  /* profile menu */
  const userChip = $('#userChip'), profileMenu = $('#profileMenu');
  function renderProfile() {
    renderBalances();
    const items = [{ sym: 'USDC', amount: acct.usdc, price: 1 }];
    Object.keys(acct.assets).forEach(s => items.push({ sym: s, amount: assetOf(s), price: pairBySym(s).price }));
    const staked = acct.stakes.reduce((a, s) => a + s.amount + earnedOf(s), 0);
    if (staked > 0) items.push({ sym: 'Стейк', amount: staked, price: 1 });
    items.sort((a, b) => b.amount * b.price - a.amount * a.price);
    $('#pfAssets').innerHTML = items.slice(0, 5).map(it =>
      `<div class="pf-as"><span>${it.sym}</span><b>${fmt(it.amount * it.price, 2)} USDC</b></div>`).join('');
    $('#themeBtn span').textContent = acct.theme === 'light' ? 'Светлая' : 'Тёмная';
    $('#soundBtn span').textContent = acct.sound ? 'Звук вкл' : 'Звук выкл';
    $('#soundBtn use').setAttribute('href', acct.sound ? '#i-sound' : '#i-mute');
  }
  userChip.addEventListener('click', e => {
    e.stopPropagation();
    if (profileMenu.hidden) renderProfile();
    togglePop('#profileMenu', userChip);
  });
  profileMenu.addEventListener('click', e => e.stopPropagation());
  profileMenu.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'assets') { openOrdersTab('assets'); closeAllPops(); }
    if (act === 'history') { openOrdersTab('history'); closeAllPops(); }
    if (act === 'theme') { applyTheme(acct.theme === 'light' ? 'dark' : 'light'); renderProfile(); }
    if (act === 'sound') { acct.sound = !acct.sound; save(); renderProfile(); beep(true); }
  });

  /* ===================== modals (Deposit, Reset, Convert, Assets) ===================== */
  const modal = $('#modal'), modalBody = $('#modalBody'), modalTitle = $('#modalTitle');
  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.hidden = false;
  }
  function closeModal() { modal.hidden = true; }
  modalBody.addEventListener('click', e => {
    const b = e.target.closest('[data-msym]'); if (!b) return;
    selectPair(b.dataset.msym);
    closeModal();
  });
  $('#modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  function openConvertModal() {
    const coins = ['USDC', ...PAIRS.map(p => p.sym)];
    const opts = coins.map(c => `<option value="${c}">${c}</option>`).join('');
    openModal('Мгновенная конвертация (0% комиссия)', `
      <div class="mrow"><span>Отдаете</span><b id="convAvbl">Доступно: ${fmt(acct.usdc, 2)} USDC</b></div>
      <div class="mfield">
        <select id="convFrom">${opts}</select>
        <input id="convFromAmt" inputmode="decimal" placeholder="0.00" />
        <button class="mini" id="convMax">MAX</button>
      </div>
      <div class="mrow"><span>Получаете (примерно)</span><b id="convRate">1 USDC ≈ 0.0000095 BTC</b></div>
      <div class="mfield">
        <select id="convTo">${opts}</select>
        <input id="convToAmt" readonly placeholder="0.00" />
      </div>
      <button class="mbtn" id="convGo">Конвертировать</button>
    `);

    const selFrom = $('#convFrom'), selTo = $('#convTo'), inpFrom = $('#convFromAmt'), inpTo = $('#convToAmt');
    selTo.value = cur.sym === 'USDC' ? 'BTC' : cur.sym;

    const priceOf = s => s === 'USDC' ? 1 : pairBySym(s).price;
    const balOf = s => s === 'USDC' ? acct.usdc : assetOf(s);

    function updConv() {
      const f = selFrom.value, t = selTo.value;
      const pf = priceOf(f), pt = priceOf(t);
      const rate = pf / pt;
      $('#convAvbl').textContent = `Доступно: ${fmt(balOf(f), f === 'USDC' ? 2 : 5)} ${f}`;
      $('#convRate').textContent = `1 ${f} ≈ ${fmt(rate, pt < 1 ? 4 : 6)} ${t}`;
      const amt = num(inpFrom.value);
      inpTo.value = amt > 0 ? fmt(amt * rate, t === 'USDC' ? 2 : 6) : '';
    }
    selFrom.addEventListener('change', updConv);
    selTo.addEventListener('change', updConv);
    inpFrom.addEventListener('input', updConv);
    $('#convMax').addEventListener('click', () => { inpFrom.value = balOf(selFrom.value); updConv(); });
    updConv();

    $('#convGo').addEventListener('click', () => {
      const f = selFrom.value, t = selTo.value;
      const amt = num(inpFrom.value);
      if (f === t) return toast('Выберите разные монеты', true);
      if (!(amt > 0)) return toast('Введите сумму', true);
      if (amt > balOf(f) + 1e-9) return toast('Недостаточно ' + f, true);

      const pf = priceOf(f), pt = priceOf(t);
      const outAmt = (amt * pf) / pt;

      if (f === 'USDC') acct.usdc -= amt;
      else setAsset(f, assetOf(f) - amt, acct.entries[f]);

      if (t === 'USDC') acct.usdc += outAmt;
      else {
        const prev = assetOf(t);
        const prevE = acct.entries[t] || pt;
        setAsset(t, prev + outAmt, (prev * prevE + outAmt * pt) / (prev + outAmt));
      }

      acct.history.unshift({ id: uid(), ts: Date.now(), sym: t === 'USDC' ? f : t, side: t === 'USDC' ? 'sell' : 'buy', type: 'Convert', price: pt, amount: outAmt, total: amt * pf, status: 'filled' });
      save(); renderBalances(); renderOrders(); draw(); closeModal();
      toast(`Конвертировано ${fmt(amt, 4)} ${f} → ${fmt(outAmt, 4)} ${t}`);
      notify(`Конвертация: ${fmt(amt, 4)} ${f} → ${fmt(outAmt, 4)} ${t}`);
      beep(true);
    });
  }

  $('#convertBtn').addEventListener('click', openConvertModal);
  $('#quickConvertTag').addEventListener('click', openConvertModal);

  function openDepositModal() {
    openModal('Депозит', `
      <label class="mfield"><span>Сумма</span><input id="depAmount" inputmode="decimal" value="10000" /><span>USDC</span></label>
      <div class="mpresets"><button data-dep="1000">1 000</button><button data-dep="10000">10 000</button><button data-dep="25000">25 000</button><button data-dep="100000">100 000</button></div>
      <div class="mrow"><span>Текущий баланс</span><b>${fmt(walletValue(), 2)} USDC</b></div>
      <button class="mbtn" id="depGo">Пополнить демо-счёт</button>
      <button class="mbtn ghost" id="depReset">Сбросить счёт</button>
      <div class="mhint">Демо-режим: реальные средства не используются</div>`);
    const inp = $('#depAmount');
    $$('.mpresets button').forEach(b => b.addEventListener('click', () => { inp.value = b.dataset.dep; }));
    $('#depGo').addEventListener('click', () => {
      const v = num(inp.value);
      if (!(v > 0)) return toast('Введите сумму', true);
      acct.usdc += v; save(); renderBalances(); renderProfile(); closeModal();
      notify('Депозит: +' + fmt(v, 2) + ' USDC');
      toast('Зачислено ' + fmt(v, 2) + ' USDC');
      beep(true);
    });
    $('#depReset').addEventListener('click', () => { closeModal(); openResetModal(); });
  }
  function openResetModal() {
    openModal('Сброс счёта', `
      <div class="mrow"><span>Баланс USDC</span><b>25 000.00</b></div>
      <div class="mrow"><span>Монеты и позиции</span><b>0</b></div>
      <div class="mrow"><span>Ордера и сделки</span><b>будут удалены</b></div>
      <button class="mbtn danger" id="resetGo">Сбросить всё</button>
      <button class="mbtn ghost" id="resetCancel">Отмена</button>`);
    $('#resetCancel').addEventListener('click', closeModal);
    $('#resetGo').addEventListener('click', () => {
      acct.usdc = 25000; acct.assets = {}; acct.entries = {}; acct.positions = [];
      acct.stakes = []; acct.orders = []; acct.history = []; acct.fills = []; acct.notif = []; acct.autoStake = false;
      $('#stakeAuto').checked = false;
      save(); renderBalances(); renderStakes(); renderOrders(); initChart(); closeModal();
      toast('Счёт сброшен: 25 000 USDC');
      notify('Счёт сброшен');
      notifDot.hidden = true;
    });
  }
  function openAssetsModal() {
    const items = [{ sym: 'USDC', amount: acct.usdc, price: 1 }];
    Object.keys(acct.assets).forEach(s => items.push({ sym: s, amount: assetOf(s), price: pairBySym(s).price }));
    const rows = items.map(it => `<div class="mrow"><span>${it.sym}</span><b>${fmt(it.amount * it.price, 2)} USDC</b></div>`).join('');
    openModal('Активы', rows + `<div class="mrow"><span>Всего</span><b>${fmt(walletValue(), 2)} USDC</b></div>
      <button class="mbtn ghost" id="assetsClose">Закрыть</button>`);
    $('#assetsClose').addEventListener('click', closeModal);
  }

  function openMarketsModal() {
    const rows = PAIRS.map(p => {
      const pd = priceDigits(p);
      return `<button class="market-row" data-msym="${p.sym}">
        <span class="coin-ic sm">${coinIcon(p.sym)}</span>
        <span class="mname">${p.sym}<em>/USDC</em><i>${p.name}</i></span>
        <span class="mprice">${fmt(p.price, pd)}</span>
        <span class="mchg ${p.chg >= 0 ? 'up' : 'down'}">${p.chg >= 0 ? '+' : ''}${p.chg.toFixed(2)}%</span>
      </button>`;
    }).join('');
    openModal('Рынки', `<div class="market-list">${rows}</div>
      <div class="mhint">Выберите пару, чтобы открыть её на графике</div>`);
  }

  function openInstitutionalModal() {
    openModal('Institutional', `
      <div class="mrow"><span>OTC-сделки</span><b>от 100 000 USDC</b></div>
      <div class="mrow"><span>Комиссия</span><b>от 0.02%</b></div>
      <div class="mrow"><span>Поддержка</span><b>24/7, персональный менеджер</b></div>
      <div class="mhint">Крупные объёмы, кастодиальное хранение и индивидуальные лимиты.</div>
      <button class="mbtn" id="instGo">Связаться с менеджером</button>
      <button class="mbtn ghost" id="instClose">Закрыть</button>`);
    $('#instClose').addEventListener('click', closeModal);
    $('#instGo').addEventListener('click', () => {
      closeModal();
      notify('Заявка Institutional отправлена');
      toast('Менеджер свяжется с вами');
      beep(true);
    });
  }

  function aiBrief() {
    const closes = candles.map(k => k.c);
    const last = closes[closes.length - 1] || lastPrice();
    const e25 = closes.length ? ema(closes, 25)[closes.length - 1] : last;
    const e99 = closes.length ? ema(closes, Math.min(99, closes.length))[closes.length - 1] : last;
    const hi = Math.max(...candles.slice(-30).map(k => k.h), last);
    const lo = Math.min(...candles.slice(-30).map(k => k.l), last);
    const vol = cur.volQ ? fmt(cur.volQ, 0) : '—';
    const trend = last > e25 && e25 > e99 ? 'восходящий' : last < e25 && e25 < e99 ? 'нисходящий' : 'боковой';
    const risk = Math.abs(cur.chg) > 4 ? 'высокая' : Math.abs(cur.chg) > 1.5 ? 'умеренная' : 'низкая';
    return `<div class="ai-line"><b>${cur.sym}/USDC</b> торгуется по <b>${fmt(last, priceDigits(cur))}</b>, изменение за 24ч <b class="${cur.chg >= 0 ? 'up' : 'down'}">${cur.chg >= 0 ? '+' : ''}${cur.chg.toFixed(2)}%</b>.</div>
      <div class="ai-line">Тренд по EMA(25/99): <b>${trend}</b>. Диапазон последних 30 свечей: ${fmt(lo, priceDigits(cur))} – ${fmt(hi, priceDigits(cur))}.</div>
      <div class="ai-line">Волатильность: <b>${risk}</b>. Объём за 24ч: <b>${vol} USDC</b>.</div>
      <div class="ai-line">Идея: ${trend === 'восходящий' ? 'искать откаты к EMA(25) для входа по тренду' : trend === 'нисходящий' ? 'продавать откаты к EMA(25), не ловить падающий нож' : 'работать от границ диапазона, цели — ближе к середине'}.</div>`;
  }

  function openAiModal() {
    openModal('ИИ и не только', `
      <div class="ai-badge">Демо-анализ на основе live-данных</div>
      <div class="ai-out" id="aiOut">${aiBrief()}</div>
      <div class="mpresets"><button id="aiRefresh">Обновить анализ</button><button id="aiCalc">Риск-калькулятор</button></div>
      <div class="mhint">Не является инвестиционной рекомендацией</div>
      <button class="mbtn ghost" id="aiClose">Закрыть</button>`);
    $('#aiRefresh').addEventListener('click', () => { $('#aiOut').innerHTML = aiBrief(); toast('Анализ обновлён'); });
    $('#aiCalc').addEventListener('click', () => {
      const risk = acct.usdc * 0.02;
      $('#aiOut').innerHTML = `<div class="ai-line">Рекомендуемый риск на сделку (2% депозита): <b>${fmt(risk, 2)} USDC</b>.</div>
        <div class="ai-line">При плече ${acct.leverage}x максимальный размер позиции: <b>${fmt(risk * acct.leverage, 2)} USDC</b>.</div>
        <div class="ai-line">Стоп-лосс ставьте до входа, не усредняйте убыточную позицию.</div>`;
    });
    $('#aiClose').addEventListener('click', closeModal);
  }
  $('#depositBtn').addEventListener('click', openDepositModal);

  /* ===================== hotkeys ===================== */
  document.addEventListener('keydown', e => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (e.key === 'Escape') {
      if (!modal.hidden) return closeModal();
      if ($('#chartPanel').classList.contains('fs')) {
        $('#chartPanel').classList.remove('fs');
        $('#fsBtn use').setAttribute('href', '#i-expand');
        setTimeout(sizeCanvas, 60);
        return;
      }
    }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z' || e.key === 'я')) {
      const list = getDrawings();
      if (list.length) { e.preventDefault(); list.pop(); save(); draw(); toast('Рисунок отменён'); }
      return;
    }
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'v' || e.key === 'V' || e.key === 'м') { setDrawTool('cursor'); return; }
    if (e.key === 't' || e.key === 'T' || e.key === 'е') { setDrawTool('trend'); return; }
    if (e.key === 'h' || e.key === 'H' || e.key === 'р') { setDrawTool('hline'); return; }
    if (e.key === 'r' || e.key === 'R' || e.key === 'к') { setDrawTool('rect'); return; }
    if (e.key === 'f' || e.key === 'F' || e.key === 'а') { setDrawTool('fib'); return; }
    if (e.key === 'y' || e.key === 'Y' || e.key === 'н') { setDrawTool('ray'); return; }
    if (e.key === 'c' || e.key === 'C' || e.key === 'с') { setDrawTool('channel'); return; }
    if (e.key === 'i' || e.key === 'I' || e.key === 'ш') { setDrawTool('vline'); return; }
    if (e.key === 'w' || e.key === 'W' || e.key === 'ц') { setDrawTool('arrow'); return; }
    if (e.key === 'o' || e.key === 'O' || e.key === 'щ') { setDrawTool('circle'); return; }
    if (e.key === 'e' || e.key === 'E' || e.key === 'у') { setDrawTool('eraser'); return; }
    if (e.key === 'b' || e.key === 'B' || e.key === 'и') { e.preventDefault(); buyAmount.focus(); }
    if (e.key === 's' || e.key === 'S' || e.key === 'ы') { e.preventDefault(); sellAmount.focus(); }
  });

  /* ===================== mobile ===================== */
  const mobileNav = $('#mobileNav');
  mobileNav.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#mobileNav button').forEach(x => x.classList.toggle('on', x === b));
    const v = b.dataset.mview;
    document.body.dataset.mview = v;
    if (v === 'assets') { openAssetsModal(); return; }
    if (v === 'staking') {
      const st = $$('#formTabs button').find(t => t.dataset.view === 'staking');
      if (st) st.click();
    } else {
      const tr = $$('#formTabs button')[0];
      if (tr) tr.click();
    }
    setTimeout(sizeCanvas, 80);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ===================== real-time stream (always on) ===================== */
  function updateRtUi() {
    if (liveTag) liveTag.classList.remove('paused');
  }

  // High-frequency real-time tick loop (250ms) for smooth candle, orderbook, trades & PnL updates
  let rtTick = 0;
  setInterval(() => {
    rtTick++;
    const stepMs = TF[tf] || 14400000;
    const now = Date.now();

    if (!wsConnected && !liveOk && candles.length) {
      const k = candles[candles.length - 1];
      // Roll over to a new candle automatically when time interval elapses
      if (now - k.t >= stepMs) {
        const newCandle = { t: now, o: k.c, h: k.c, l: k.c, c: k.c, v: 0.05 };
        candles.push(newCandle);
        if (candles.length > 320) candles.shift();
      } else {
        const volScale = 0.00018 * Math.sqrt(acct.rtSpeed);
        const drift = (Math.random() - 0.495) * cur.price * volScale;
        k.c = Math.max(0.0001, k.c + drift);
        k.h = Math.max(k.h, k.c);
        k.l = Math.min(k.l, k.c);
        k.v += Math.random() * 0.08 * acct.rtSpeed;
        cur.price = k.c;
      }

      // Update orderbook and live tape smoothly
      if (rtTick % Math.max(1, Math.round(4 / acct.rtSpeed)) === 0) {
        makeBook(); renderBook();
      }
      if (rtTick % Math.max(1, Math.round(6 / acct.rtSpeed)) === 0) {
        const arr = tradeCache.get(cur.sym) || [];
        arr.unshift({ p: cur.price, amt: Number((Math.random() * 0.65 + 0.01).toFixed(4)), t: now });
        if (arr.length > 22) arr.length = 22;
        tradeCache.set(cur.sym, arr);
        if (rightTradeTab === 'market') renderTrades();
      }
    }

    // Update minor background fluctuations for watchlist & ticker strip
    if (!liveOk && rtTick % 4 === 0) {
      PAIRS.forEach(p => {
        if (p === cur) return;
        const delta = (Math.random() - 0.5) * p.price * 0.00025 * acct.rtSpeed;
        p.price = Math.max(0.0001, p.price + delta);
      });
      renderWatch();
      updateTickerPrices();
    }

    updateHeader(rtTick % 3 === 0);
    if (chartView === 'candles' || chartView === 'depth') draw();
    if (hover) updateTip();
    checkFills();
    checkLiquidations();
    renderBalances();
    if (orTab === 'positions' || orTab === 'assets') renderOrders();
    if (!stakingPanel.hidden) renderStakes();
  }, 250);

  setInterval(refreshTickers, 8000);
  setInterval(() => { if (!wsConnected) loadChart(false); }, 25000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    refreshTickers();
    loadChart(true);
    if (!wsConnected) connectWS();
  });


  /* ===================== smooth proportional panel resizing ===================== */
  const bookCol = $('#bookCol'), chartCol = $('#chartCol'), watchCol = $('#watchCol');
  const chartPanelEl = $('#chartPanel'), formPanelEl = $('#formPanel'), ordersPanelEl = $('#ordersPanel');
  const watchPanelEl = $('#watchPanel'), tradesPanelEl = $('#tradesPanel');

  function applyLayout() {
    const L = acct.layout;
    if (bookCol && L.bookW) bookCol.style.width = L.bookW + 'px';
    if (watchCol && L.watchW) watchCol.style.width = L.watchW + 'px';
    if (formPanelEl && L.formH) formPanelEl.style.height = L.formH + 'px';
    if (ordersPanelEl && L.ordersH && !ordersPanelEl.classList.contains('collapsed')) {
      ordersPanelEl.style.height = L.ordersH + 'px';
    }
    if (watchPanelEl && L.watchH) watchPanelEl.style.height = L.watchH + 'px';
    requestAnimationFrame(sizeCanvas);
  }

  function bindSplitter(splitterEl, axis, onDelta) {
    if (!splitterEl) return;
    splitterEl.addEventListener('pointerdown', e => {
      if (window.innerWidth <= 820) return;
      e.preventDefault();
      splitterEl.setPointerCapture(e.pointerId);
      splitterEl.classList.add('dragging');
      document.body.classList.add('resizing');
      document.body.style.cursor = axis === 'x' ? 'col-resize' : 'row-resize';

      let lastPos = axis === 'x' ? e.clientX : e.clientY;
      const move = ev => {
        const curPos = axis === 'x' ? ev.clientX : ev.clientY;
        const delta = curPos - lastPos;
        if (delta !== 0) {
          onDelta(delta);
          lastPos = curPos;
          sizeCanvas();
        }
      };
      const up = () => {
        splitterEl.classList.remove('dragging');
        document.body.classList.remove('resizing');
        document.body.style.cursor = '';
        splitterEl.removeEventListener('pointermove', move);
        splitterEl.removeEventListener('pointerup', up);
        splitterEl.removeEventListener('pointercancel', up);
        save();
        sizeCanvas();
      };
      splitterEl.addEventListener('pointermove', move);
      splitterEl.addEventListener('pointerup', up);
      splitterEl.addEventListener('pointercancel', up);
    });
  }

  // 1. Orderbook <-> Chart column (increasing book shrinks chart proportionally)
  bindSplitter($('#resBookChart'), 'x', dx => {
    const totalW = $('.main').clientWidth;
    const watchW = watchCol ? watchCol.offsetWidth : 0;
    const maxBook = Math.max(200, totalW - watchW - 310);
    const nextW = clamp(bookCol.offsetWidth + dx, 190, maxBook);
    acct.layout.bookW = nextW;
    bookCol.style.width = nextW + 'px';
  });

  // 2. Chart column <-> Watchlist column (increasing watchlist shrinks chart proportionally)
  bindSplitter($('#resChartWatch'), 'x', dx => {
    const totalW = $('.main').clientWidth;
    const bookW = bookCol && getComputedStyle(bookCol).display !== 'none' ? bookCol.offsetWidth : 0;
    const maxWatch = Math.max(220, totalW - bookW - 310);
    const nextW = clamp(watchCol.offsetWidth - dx, 210, maxWatch);
    acct.layout.watchW = nextW;
    watchCol.style.width = nextW + 'px';
  });

  // 3. Chart <-> Order Form (dragging down enlarges chart & shrinks form; dragging up enlarges form & shrinks chart)
  bindSplitter($('#resChartForm'), 'y', dy => {
    const colH = chartCol.clientHeight;
    const ordersH = ordersPanelEl.offsetHeight;
    const maxForm = Math.max(135, colH - ordersH - 165);
    const nextH = clamp(formPanelEl.offsetHeight - dy, 130, maxForm);
    acct.layout.formH = nextH;
    formPanelEl.style.height = nextH + 'px';
  });

  // 4. Order Form <-> Orders/Positions Table (dragging up enlarges orders table & shrinks form/chart proportionally)
  bindSplitter($('#resFormOrders'), 'y', dy => {
    if (ordersPanelEl.classList.contains('collapsed')) {
      ordersPanelEl.classList.remove('collapsed');
    }
    const colH = chartCol.clientHeight;
    const chartH = chartPanelEl.offsetHeight;
    const formH = formPanelEl.offsetHeight;
    const maxOrders = Math.max(120, colH - 290);
    const nextOrders = clamp(ordersPanelEl.offsetHeight - dy, 86, maxOrders);
    const diff = nextOrders - ordersPanelEl.offsetHeight;
    acct.layout.ordersH = nextOrders;
    ordersPanelEl.style.height = nextOrders + 'px';
    // If chart is already at min height, smoothly compress formPanel too
    if (chartH <= 165 && diff > 0) {
      const nextForm = clamp(formH - diff, 130, 500);
      acct.layout.formH = nextForm;
      formPanelEl.style.height = nextForm + 'px';
    }
  });

  // 5. Watchlist <-> Recent Trades (increasing watchlist shrinks trades panel & vice versa)
  bindSplitter($('#resWatchTrades'), 'y', dy => {
    const colH = watchCol.clientHeight;
    const maxWatch = Math.max(150, colH - 125);
    const nextH = clamp(watchPanelEl.offsetHeight + dy, 120, maxWatch);
    acct.layout.watchH = nextH;
    watchPanelEl.style.height = nextH + 'px';
  });

  const resetLayoutBtn = $('#resetLayoutBtn');
  if (resetLayoutBtn) {
    resetLayoutBtn.addEventListener('click', () => {
      acct.layout = { bookW: 296, watchW: 326, formH: 226, ordersH: 156, watchH: 310 };
      ordersPanelEl.classList.remove('collapsed');
      applyLayout();
      save();
      toast('Размеры всех панелей сброшены');
    });
  }

  /* ===================== boot ===================== */
  applyTheme(acct.theme === 'light' ? 'light' : 'dark');
  applyLayout();
  renderPair();
  initChart();
  updateHeader(false);
  renderDepthLabels();
  applyBookSettings();
  seedTrades(); renderTrades();
  renderWatch();
  renderBalances();
  renderStakes();
  renderOrders();
  resetForm();
  renderProfile();
  refreshTickers();
  loadChart(true);
  updateRtUi();
  connectWS();
  setTimeout(hideBoot, 9000);
  window.addEventListener('resize', () => { sizeCanvas(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { try { sizeCanvas(); draw(); } catch (e) {} });

  window.__demo = { acct, selectPair, placeOrder, cancelOrder, renderOrders, checkFills, lastPrice, isLive: () => liveOk, econEvents: ECON_EVENTS, eventHits: () => eventHits, openEconCalendar, bookCfg, applyBookSettings };
})();