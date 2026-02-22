/* ============================================================
   MISIONES CON NALA — app.js
   Full game logic, no dependencies
   ============================================================ */

'use strict';

// ============================================================
// DATA DEFINITIONS
// ============================================================

const TASK_DEFS = [
  // HOGAR — Orden y limpieza
  { id:'t01', name:'Tender la cama', points:5, category:'hogar', icon:'🛏️', maxPerDay:1 },
  { id:'t02', name:'Ordenar cuarto', points:10, category:'hogar', icon:'📦', maxPerDay:1 },
  { id:'t03', name:'Guardar ropa limpia', points:5, category:'hogar', icon:'👕', maxPerDay:1 },
  { id:'t04', name:'Sacudir muebles', points:8, category:'hogar', icon:'🪣', maxPerDay:1 },
  { id:'t05', name:'Barrer un área', points:10, category:'hogar', icon:'🧹', maxPerDay:2 },
  // HOGAR — Cocina
  { id:'t06', name:'Poner la mesa', points:5, category:'hogar', icon:'🍽️', maxPerDay:2 },
  { id:'t07', name:'Recoger la mesa', points:5, category:'hogar', icon:'🧆', maxPerDay:2 },
  { id:'t08', name:'Lavar platos', points:10, category:'hogar', icon:'🧼', maxPerDay:2 },
  { id:'t09', name:'Ayudar a guardar compras', points:8, category:'hogar', icon:'🛒', maxPerDay:2 },
  // HOGAR — Responsabilidad
  { id:'t10', name:'Preparar mochila del día siguiente', points:5, category:'hogar', icon:'🎒', maxPerDay:1 },
  { id:'t11', name:'Mantener área de estudio ordenada', points:5, category:'hogar', icon:'📚', maxPerDay:1 },
  // COLEGIO
  { id:'t12', name:'Estudiar (mín. 30 min)', points:10, category:'colegio', icon:'📖', maxPerDay:1 },
  { id:'t13', name:'Hacer deberes del colegio', points:15, category:'colegio', icon:'✏️', maxPerDay:1 },
  // CONDUCTA
  { id:'t14', name:'No alegar (día completo)', points:10, category:'conducta', icon:'😇', maxPerDay:1, perPerson:true },
  { id:'t15', name:'Dormir en su cama (noche completa)', points:10, category:'conducta', icon:'🌙', maxPerDay:1, onlyFor:'Sofi' },
  // NALA — Cuidado diario
  { id:'t16', name:'Dar agua fresca', points:3, category:'nala', icon:'💧', maxPerDay:1 },
  { id:'t17', name:'Servir comida', points:5, category:'nala', icon:'🦴', maxPerDay:2 },
  { id:'t18', name:'Limpiar plato', points:3, category:'nala', icon:'🪣', maxPerDay:2 },
  // NALA — Actividad
  { id:'t19', name:'Pasear a Nala', points:10, category:'nala', icon:'🐕', maxPerDay:2 },
  { id:'t20', name:'Jugar con Nala (15 min)', points:8, category:'nala', icon:'🎾', maxPerDay:2 },
  { id:'t21', name:'Cepillar', points:8, category:'nala', icon:'🪮', maxPerDay:1 },
  // NALA — Limpieza
  { id:'t22', name:'Limpiar cama/área', points:10, category:'nala', icon:'🧹', maxPerDay:1 },
  { id:'t23', name:'Recoger desechos en paseo', points:8, category:'nala', icon:'♻️', maxPerDay:2 },
  { id:'t24', name:'Revisar patio limpio', points:5, category:'nala', icon:'🏡', maxPerDay:1 },
  // BONUS (Pili only)
  { id:'b01', name:'Trabajo en equipo', points:5, category:'bonus', icon:'🤝', maxPerDay:2, piliOnly:true },
  { id:'b02', name:'Iniciativa sin pedir', points:5, category:'bonus', icon:'⚡', maxPerDay:2, piliOnly:true },
  { id:'b03', name:'Semana sin quejas', points:10, category:'bonus', icon:'🏅', maxPerDay:1, piliOnly:true },
];

const REWARD_DEFS = [
  { id:'r01', name:'+30 min pantalla', icon:'📱', cost:40 },
  { id:'r02', name:'+60 min pantalla', icon:'🎮', cost:70 },
  { id:'r03', name:'Elegir película', icon:'🎬', cost:60 },
  { id:'r04', name:'Elegir postre', icon:'🍰', cost:40 },
  { id:'r05', name:'Elegir cena', icon:'🍕', cost:80 },
  { id:'r06', name:'Paseo especial con Nala', icon:'🐕', cost:60 },
];

const LEVELS = [
  { min:0, max:40, name:'Explorador', icon:'🐾' },
  { min:41, max:80, name:'Ayudante estrella', icon:'⭐' },
  { min:81, max:120, name:'Guardián del hogar', icon:'🛡️' },
  { min:121, max:Infinity, name:'Maestro del equipo', icon:'🏆' },
];

const CAT_CONFIG = {
  hogar:    { label:'Hogar', icon:'🏠', color:'#f97316' },
  colegio:  { label:'Colegio', icon:'📚', color:'#3b82f6' },
  conducta: { label:'Conducta', icon:'💛', color:'#ec4899' },
  nala:     { label:'Misiones Nala', icon:'🐾', color:'#10b981' },
  bonus:    { label:'Bonos', icon:'⭐', color:'#f59e0b' },
};

const PEOPLE = ['Fabri', 'Sofi'];
const AVATARS = { Fabri:'🧑', Sofi:'👧' };

// ============================================================
// STORAGE
// ============================================================

const LS = {
  get(k, def) {
    try { const v = localStorage.getItem(k); return v !== null ? JSON.parse(v) : def; }
    catch { return def; }
  },
  set(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  }
};

function initStorage() {
  if (!LS.get('events')) LS.set('events', []);
  if (!LS.get('settings')) LS.set('settings', {
    weeklyGoal: 80,
    parentPin: '1234',
    reviewMode: true,
    closedDays: []
  });
  if (!LS.get('rewardsLog')) LS.set('rewardsLog', []);
  if (!LS.get('tasks')) LS.set('tasks', TASK_DEFS);
  if (!LS.get('rewards')) LS.set('rewards', REWARD_DEFS);
}

function getSettings() { return LS.get('settings', { weeklyGoal:80, parentPin:'1234', reviewMode:true, closedDays:[] }); }
function saveSettings(s) { LS.set('settings', s); }
function getEvents() { return LS.get('events', []); }
function saveEvents(e) { LS.set('events', e); }
function getTasks() { return LS.get('tasks', TASK_DEFS); }
function saveTasks(t) { LS.set('tasks', t); }
function getRewards() { return LS.get('rewards', REWARD_DEFS); }
function saveRewards(r) { LS.set('rewards', r); }
function getRewardsLog() { return LS.get('rewardsLog', []); }
function saveRewardsLog(r) { LS.set('rewardsLog', r); }

// ============================================================
// KEYS & DATES
// ============================================================

function todayKey() { return new Date().toISOString().slice(0,10); }
function weekKey() {
  const d = new Date();
  const day = d.getDay() || 7;
  d.setDate(d.getDate() - day + 1);
  return d.toISOString().slice(0,10);
}
function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString('es', { hour:'2-digit', minute:'2-digit' });
}
function fmtDate(ts) {
  return new Date(ts).toLocaleDateString('es', { weekday:'short', day:'numeric', month:'short' });
}

// ============================================================
// POINTS CALC
// ============================================================

function getApprovedPoints(person, wk) {
  const events = getEvents();
  const key = wk || weekKey();
  return events
    .filter(e => e.person === person && e.weekKey === key && e.status === 'approved')
    .reduce((sum, e) => {
      const t = getTasks().find(t => t.id === e.taskId);
      return sum + (t ? t.points : 0);
    }, 0);
}

function getLevel(pts) {
  return LEVELS.find(l => pts >= l.min && pts <= l.max) || LEVELS[0];
}

function getNextLevel(pts) {
  const idx = LEVELS.findIndex(l => pts >= l.min && pts <= l.max);
  return idx < LEVELS.length - 1 ? LEVELS[idx + 1] : null;
}

function getLevelProgress(pts) {
  const cur = LEVELS.find(l => pts >= l.min && pts <= l.max) || LEVELS[0];
  if (cur.max === Infinity) return 100;
  const range = cur.max - cur.min;
  const done = pts - cur.min;
  return Math.min(100, Math.round((done / range) * 100));
}

// ============================================================
// ANTI-CHEAT — daily limit check
// ============================================================

function todayCount(person, taskId) {
  const dk = todayKey();
  return getEvents().filter(e =>
    e.person === person && e.taskId === taskId && e.dayKey === dk &&
    e.status !== 'rejected'
  ).length;
}

function isDayClosed(dayKey) {
  const s = getSettings();
  return (s.closedDays || []).includes(dayKey);
}

// ============================================================
// STATE
// ============================================================

let state = {
  screen: 'home',        // current main screen
  player: null,          // 'Fabri' | 'Sofi'
  playerTab: 'missions', // missions | week | rewards | howto
  piliTab: 'review',
  piliAuthenticated: false,
  lastLevel: {},         // { Fabri: levelName, Sofi: levelName }
  pendingAction: null,   // for PIN confirmation actions
};

// ============================================================
// NAVIGATION
// ============================================================

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById('screen-' + name);
  if (el) el.classList.add('active');
  state.screen = name;
}

function goHome() {
  state.player = null;
  state.piliAuthenticated = false;
  showScreen('home');
  renderHome();
}

function goPlayer(name) {
  state.player = name;
  state.playerTab = 'missions';
  showScreen('player');
  renderPlayer();
}

function goPili() {
  showScreen('pin');
  renderPin('pili');
}

// ============================================================
// TOAST
// ============================================================

function showToast(msg) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3100);
}

// ============================================================
// CONFETTI
// ============================================================

function launchConfetti() {
  const colors = ['#7c3aed','#a855f7','#06b6d4','#10b981','#f59e0b','#ec4899','#ef4444'];
  for (let i = 0; i < 60; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `
      left: ${Math.random()*100}vw;
      background: ${colors[Math.floor(Math.random()*colors.length)]};
      --dur: ${1.5 + Math.random()*1.5}s;
      --delay: ${Math.random()*0.5}s;
      --drift: ${(Math.random()-0.5)*200}px;
      transform: rotate(${Math.random()*360}deg);
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
}

// ============================================================
// HOME SCREEN
// ============================================================

function renderHome() {
  const wk = weekKey();
  const dk = todayKey();
  const dayClosed = isDayClosed(dk);
  const events = getEvents();
  const pendingToday = events.filter(e => e.dayKey === dk && e.status === 'pending').length;
  const now = new Date();
  const isEvening = now.getHours() >= 19;

  // Night banner
  const nightBanner = document.getElementById('night-banner');
  const dayClosedBanner = document.getElementById('day-closed-banner');

  if (dayClosed) {
    nightBanner.classList.add('hidden');
    dayClosedBanner.classList.remove('hidden');
  } else if (isEvening && pendingToday > 0) {
    nightBanner.classList.remove('hidden');
    dayClosedBanner.classList.add('hidden');
    document.getElementById('night-banner-count').textContent = pendingToday;
  } else {
    nightBanner.classList.add('hidden');
    dayClosedBanner.classList.add('hidden');
  }

  // Player cards
  const grid = document.getElementById('player-grid');
  grid.innerHTML = PEOPLE.map(p => {
    const pts = getApprovedPoints(p, wk);
    const level = getLevel(pts);
    const pendingPts = events
      .filter(e => e.person === p && e.weekKey === wk && e.status === 'pending')
      .reduce((s, e) => {
        const t = getTasks().find(t => t.id === e.taskId);
        return s + (t ? t.points : 0);
      }, 0);

    return `
      <div class="player-card" onclick="goPlayer('${p}')">
        <span class="player-avatar">${AVATARS[p]}</span>
        <div class="player-name">${p}</div>
        <div class="player-pts">⭐ <span>${pts}</span> pts</div>
        ${pendingPts > 0 ? `<div style="font-size:0.75rem;color:var(--text2);margin-top:2px">+ ${pendingPts} pendientes</div>` : ''}
        <div class="player-level">${level.icon} ${level.name}</div>
      </div>
    `;
  }).join('');
}

// ============================================================
// PLAYER SCREEN
// ============================================================

function renderPlayer() {
  const p = state.player;
  const wk = weekKey();
  const pts = getApprovedPoints(p, wk);
  const level = getLevel(pts);
  const nextLevel = getNextLevel(pts);
  const progress = getLevelProgress(pts);

  // Check level up
  if (state.lastLevel[p] && state.lastLevel[p] !== level.name) {
    launchConfetti();
    showToast(`¡Subiste de nivel! ${level.icon} ${level.name} 🎉`);
  }
  state.lastLevel[p] = level.name;

  document.getElementById('player-name-header').textContent = `${AVATARS[p]} ${p}`;
  document.getElementById('player-level-badge').textContent = `${level.icon} ${level.name}`;
  document.getElementById('player-pts-badge').textContent = `${pts} pts aprobados`;

  const events = getEvents();
  const pending = events.filter(e => e.person === p && e.weekKey === wk && e.status === 'pending')
    .reduce((s, e) => { const t = getTasks().find(t=>t.id===e.taskId); return s+(t?t.points:0); }, 0);

  document.getElementById('player-pending-badge').textContent = pending > 0 ? `${pending} pend.` : '';
  document.getElementById('player-progress-fill').style.width = progress + '%';
  document.getElementById('player-progress-label').textContent = nextLevel
    ? `${pts} / ${nextLevel.min} para ${nextLevel.icon} ${nextLevel.name}`
    : `¡Nivel máximo! ${level.icon}`;

  // Render active tab
  const tabs = ['missions','week','rewards','howto'];
  tabs.forEach(t => {
    document.getElementById(`tab-${t}`)?.classList.toggle('active', state.playerTab === t);
    document.getElementById(`panel-${t}`)?.style && (document.getElementById(`panel-${t}`).style.display = state.playerTab === t ? '' : 'none');
  });

  if (state.playerTab === 'missions') renderMissions();
  if (state.playerTab === 'week') renderWeek();
  if (state.playerTab === 'rewards') renderRewardsPanel(false);
}

function switchPlayerTab(tab) {
  state.playerTab = tab;
  renderPlayer();
}

// ============================================================
// MISSIONS
// ============================================================

function renderMissions() {
  const p = state.player;
  const dk = todayKey();
  const dayClosed = isDayClosed(dk);
  const tasks = getTasks().filter(t => !t.piliOnly && (!t.onlyFor || t.onlyFor === p));

  const cats = ['hogar','colegio','conducta','nala'];
  const container = document.getElementById('missions-container');

  if (dayClosed) {
    container.innerHTML = `
      <div class="empty-state" style="padding-top:40px">
        <div class="empty-icon">✅</div>
        <div class="empty-text"><strong>Hoy ya quedó cerrado por Pili.</strong><br>Mañana seguimos 🙂</div>
      </div>
    `;
    return;
  }

  container.innerHTML = cats.map(cat => {
    const catTasks = tasks.filter(t => t.category === cat);
    if (!catTasks.length) return '';
    const cfg = CAT_CONFIG[cat];
    const catId = 'cat-' + cat;

    return `
      <div class="category-section">
        <div class="category-header" onclick="toggleCategory('${catId}')">
          <span class="cat-icon">${cfg.icon}</span>
          <span>${cfg.label}</span>
          <span class="category-chevron">▾</span>
        </div>
        <div class="task-list" id="${catId}">
          ${catTasks.map(t => renderTaskItem(t, p, dk)).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function renderTaskItem(t, person, dk) {
  const count = todayCount(person, t.id);
  const maxed = count >= t.maxPerDay;
  const started = count > 0;

  let cls = 'task-item';
  if (maxed) cls += ' limit-reached';
  else if (started) cls += ' done-today';

  const onclick = maxed ? '' : `onclick="registerTask('${t.id}')"`;

  return `
    <div class="${cls}" ${onclick} style="border-left: 4px solid ${CAT_CONFIG[t.category].color}">
      <span class="task-icon">${t.icon}</span>
      <div class="task-info">
        <div class="task-name">${t.name}</div>
        <div class="task-sub">${t.maxPerDay > 1 ? `Máx ${t.maxPerDay}x/día · ` : ''}Hoy: ${count}x</div>
      </div>
      <div class="task-pts">+${t.points}</div>
    </div>
  `;
}

function toggleCategory(id) {
  const list = document.getElementById(id);
  const header = list?.previousElementSibling;
  if (!list || !header) return;
  list.classList.toggle('collapsed');
  header.classList.toggle('collapsed');
}

function registerTask(taskId) {
  const p = state.player;
  const dk = todayKey();
  const t = getTasks().find(t => t.id === taskId);
  if (!t) return;

  if (isDayClosed(dk)) {
    showToast('Hoy ya está cerrado por Pili 🔒');
    return;
  }

  if (todayCount(p, taskId) >= t.maxPerDay) {
    showToast('Ya la registraste hoy 🙂');
    return;
  }

  const events = getEvents();
  const event = {
    id: 'e' + Date.now() + Math.random().toString(36).slice(2,6),
    person: p,
    taskId: taskId,
    timestamp: Date.now(),
    dayKey: dk,
    weekKey: weekKey(),
    status: 'pending',
    reviewedBy: null,
    reviewedAt: null,
    notes: ''
  };
  events.push(event);
  saveEvents(events);

  showToast(`Registrado 📝 ¡Espera que Pili lo apruebe!`);
  renderPlayer();
}

// ============================================================
// WEEK VIEW
// ============================================================

function renderWeek() {
  const p = state.player;
  const wk = weekKey();
  const events = getEvents().filter(e => e.person === p && e.weekKey === wk);
  const tasks = getTasks();

  const approved = events.filter(e => e.status === 'approved');
  const pending = events.filter(e => e.status === 'pending');
  const rejected = events.filter(e => e.status === 'rejected');

  const approvedPts = approved.reduce((s,e) => { const t=tasks.find(t=>t.id===e.taskId); return s+(t?t.points:0); }, 0);
  const pendingPts = pending.reduce((s,e) => { const t=tasks.find(t=>t.id===e.taskId); return s+(t?t.points:0); }, 0);

  const level = getLevel(approvedPts);
  const settings = getSettings();
  const goalPct = Math.min(100, Math.round((approvedPts / settings.weeklyGoal) * 100));

  // Category breakdown
  const cats = ['hogar','colegio','conducta','nala'];
  const catPts = {};
  cats.forEach(c => {
    catPts[c] = approved.filter(e => {
      const t = tasks.find(t=>t.id===e.taskId);
      return t && t.category === c;
    }).reduce((s,e) => { const t=tasks.find(t=>t.id===e.taskId); return s+(t?t.points:0); }, 0);
  });
  const maxCat = Math.max(...Object.values(catPts), 1);

  // Badges
  const nalaCount = approved.filter(e=>{ const t=tasks.find(t=>t.id===e.taskId); return t&&t.category==='nala'; }).length;
  const studyCount = approved.filter(e=>['t12','t13'].includes(e.taskId)).length;
  const hogarCount = approved.filter(e=>{ const t=tasks.find(t=>t.id===e.taskId); return t&&t.category==='hogar'; }).length;

  // Semana calmada: count distinct days with approved "no alegar"
  const noAlegarDays = [...new Set(
    approved.filter(e=>e.taskId==='t14').map(e=>e.dayKey)
  )].length;

  const container = document.getElementById('week-container');
  container.innerHTML = `
    <div class="week-stat-grid">
      <div class="week-stat-card">
        <div class="week-stat-value">${approvedPts}</div>
        <div class="week-stat-label">✅ Puntos aprobados</div>
      </div>
      <div class="week-stat-card">
        <div class="week-stat-value" style="color:var(--yellow)">${pendingPts}</div>
        <div class="week-stat-label">⏳ Pendientes</div>
      </div>
      <div class="week-stat-card">
        <div class="week-stat-value">${level.icon}</div>
        <div class="week-stat-label">${level.name}</div>
      </div>
      <div class="week-stat-card">
        <div class="week-stat-value">${goalPct}%</div>
        <div class="week-stat-label">Meta semanal</div>
      </div>
    </div>

    <div class="card" style="margin-bottom:12px">
      <div style="font-weight:800;margin-bottom:12px">📊 Por categoría</div>
      ${cats.map(c => `
        <div class="cat-bar-wrap">
          <div class="cat-bar-header">
            <span>${CAT_CONFIG[c].icon} ${CAT_CONFIG[c].label}</span>
            <span>${catPts[c]} pts</span>
          </div>
          <div class="cat-bar-bg">
            <div class="cat-bar-fill" style="width:${Math.round((catPts[c]/maxCat)*100)}%;background:${CAT_CONFIG[c].color}"></div>
          </div>
        </div>
      `).join('')}
    </div>

    <div class="section-title">🏅 Badges</div>
    <div class="badge-grid">
      <div class="badge ${nalaCount >= 3 ? 'earned' : ''}">🐾 Pro de Nala</div>
      <div class="badge ${studyCount >= 3 ? 'earned' : ''}">📚 Estudiante</div>
      <div class="badge ${hogarCount >= 5 ? 'earned' : ''}">🏠 Orden total</div>
      <div class="badge ${noAlegarDays >= 5 ? 'earned' : ''}">😇 Semana calmada</div>
    </div>

    <div class="section-title">📝 Historial</div>
    <div style="padding:0 16px">
      ${events.length === 0 ? '<div class="empty-state"><div class="empty-icon">📭</div><div class="empty-text">Sin registros esta semana</div></div>' :
        events.slice().reverse().map(e => {
          const t = tasks.find(t=>t.id===e.taskId);
          return `
            <div class="event-item">
              <span style="font-size:1.4rem">${t?t.icon:'?'}</span>
              <div class="event-info">
                <div class="event-name">${t?t.name:'Tarea eliminada'}</div>
                <div class="event-meta">${fmtDate(e.timestamp)} · ${fmtTime(e.timestamp)}</div>
                ${e.notes ? `<div class="event-meta" style="color:var(--red)">💬 ${e.notes}</div>` : ''}
              </div>
              <div>
                <span class="pill pill-${e.status}">${e.status==='approved'?'✅ Aprobado':e.status==='rejected'?'❌ Rechazado':'⏳ Pendiente'}</span>
                <div class="event-pts ${e.status==='approved'?'approved':''}">${e.status==='approved'?'+':''}${t?t.points:0}</div>
              </div>
            </div>
          `;
        }).join('')}
    </div>
  `;
}

// ============================================================
// REWARDS PANEL (player view)
// ============================================================

function renderRewardsPanel(isPili) {
  const container = document.getElementById(isPili ? 'pili-rewards-container' : 'rewards-container');
  if (!container) return;
  const rewards = getRewards();

  container.innerHTML = `
    <div class="reward-grid">
      ${rewards.map(r => `
        <div class="reward-card">
          <div class="reward-icon">${r.icon}</div>
          <div class="reward-name">${r.name}</div>
          <div class="reward-cost">🪙 ${r.cost} pts</div>
          ${isPili ? `<button class="btn btn-primary btn-sm reward-btn" onclick="grantReward('${r.id}')">Otorgar 🎁</button>` : ''}
        </div>
      `).join('')}
    </div>
  `;
}

// ============================================================
// HOW TO
// ============================================================
// (rendered in HTML directly, no dynamic render needed)

// ============================================================
// LEADERBOARD
// ============================================================

function renderLeaderboard() {
  const wk = weekKey();
  const people = PEOPLE.map(p => ({
    name: p,
    pts: getApprovedPoints(p, wk),
    level: getLevel(getApprovedPoints(p, wk))
  })).sort((a,b) => b.pts - a.pts);

  const medals = ['🥇','🥈','🥉'];

  document.getElementById('leaderboard-container').innerHTML = `
    <div class="leaderboard-card">
      ${people.map((p, i) => `
        <div class="leaderboard-row">
          <div class="leaderboard-rank">${medals[i] || (i+1)+'.'}</div>
          <div class="leaderboard-avatar">${AVATARS[p.name]}</div>
          <div class="leaderboard-info">
            <div class="leaderboard-name">${p.name}</div>
            <div class="leaderboard-level">${p.level.icon} ${p.level.name}</div>
          </div>
          <div class="leaderboard-pts">${p.pts}</div>
        </div>
      `).join('')}
    </div>
  `;
}

// ============================================================
// PIN SCREEN
// ============================================================

let pinState = { digits:[], target:null, mode:'verify', onSuccess:null };

function renderPin(target, mode = 'verify', onSuccess = null) {
  pinState = { digits:[], target, mode, onSuccess };
  updatePinDots();
  document.getElementById('pin-error').textContent = '';

  if (mode === 'set') {
    document.getElementById('pin-title').textContent = 'Nuevo PIN';
    document.getElementById('pin-subtitle').textContent = 'Ingresa tu nuevo PIN de 4 dígitos';
  } else {
    document.getElementById('pin-title').textContent = target === 'pili' ? '👩‍👧‍👦 Modo Mamá' : '🔑 PIN requerido';
    document.getElementById('pin-subtitle').textContent = 'Ingresa el PIN para continuar';
  }
}

function pinKey(digit) {
  if (pinState.digits.length >= 4) return;
  pinState.digits.push(digit);
  updatePinDots();
  if (pinState.digits.length === 4) setTimeout(submitPin, 150);
}

function pinDel() {
  pinState.digits.pop();
  updatePinDots();
}

function updatePinDots() {
  for (let i = 0; i < 4; i++) {
    const dot = document.getElementById('pin-dot-' + i);
    dot?.classList.toggle('filled', i < pinState.digits.length);
  }
}

function submitPin() {
  const entered = pinState.digits.join('');
  const settings = getSettings();

  if (pinState.mode === 'set') {
    settings.parentPin = entered;
    saveSettings(settings);
    showToast('PIN actualizado ✅');
    showPiliPanel();
    return;
  }

  if (entered === settings.parentPin) {
    if (pinState.onSuccess) {
      pinState.onSuccess();
    } else if (pinState.target === 'pili') {
      state.piliAuthenticated = true;
      showPiliPanel();
    }
  } else {
    document.getElementById('pin-error').textContent = 'PIN incorrecto. Inténtalo de nuevo.';
    pinState.digits = [];
    updatePinDots();
    // Shake animation
    const dots = document.getElementById('pin-dots');
    dots.style.animation = 'shake 0.4s ease';
    setTimeout(() => { dots.style.animation = ''; }, 400);
  }
}

// ============================================================
// PILI PANEL
// ============================================================

function showPiliPanel() {
  showScreen('pili');
  state.piliTab = 'review';
  renderPiliPanel();
}

function renderPiliPanel() {
  ['review','night','summary','bonuses','rewards','settings'].forEach(t => {
    document.getElementById('pili-tab-' + t)?.classList.toggle('active', state.piliTab === t);
    const panel = document.getElementById('pili-panel-' + t);
    if (panel) panel.style.display = state.piliTab === t ? '' : 'none';
  });

  if (state.piliTab === 'review') renderPiliReview();
  if (state.piliTab === 'night') renderNightReview();
  if (state.piliTab === 'summary') renderPiliSummary();
  if (state.piliTab === 'bonuses') renderBonuses();
  if (state.piliTab === 'rewards') renderRewardsPanel(true);
  if (state.piliTab === 'settings') renderPiliSettings();
}

function switchPiliTab(tab) {
  state.piliTab = tab;
  renderPiliPanel();
}

// ============================================================
// PILI REVIEW
// ============================================================

let reviewFilter = 'today';

function renderPiliReview() {
  const container = document.getElementById('review-events-container');
  const events = getEvents();
  const tasks = getTasks();

  let filtered = events.filter(e => e.status === 'pending');

  if (reviewFilter === 'today') {
    filtered = filtered.filter(e => e.dayKey === todayKey());
  } else if (reviewFilter === 'yesterday') {
    const yd = new Date(); yd.setDate(yd.getDate()-1);
    filtered = filtered.filter(e => e.dayKey === yd.toISOString().slice(0,10));
  } else {
    filtered = filtered.filter(e => e.weekKey === weekKey());
  }

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">✅</div><div class="empty-text">No hay registros pendientes</div></div>`;
    return;
  }

  container.innerHTML = filtered.slice().reverse().map(ev => {
    const t = tasks.find(t => t.id === ev.taskId);
    return `
      <div class="event-item" id="ev-${ev.id}">
        <span style="font-size:1.3rem">${t?t.icon:'?'}</span>
        <div class="event-info">
          <div class="event-name">${ev.person} · ${t?t.name:'?'}</div>
          <div class="event-meta">${fmtDate(ev.timestamp)} ${fmtTime(ev.timestamp)} · ${t?CAT_CONFIG[t.category]?.label:'?'}</div>
        </div>
        <div style="text-align:right;flex-shrink:0">
          <div style="font-family:var(--font-display);color:var(--accent)">${t?t.points:0} pts</div>
          <div class="event-actions" style="margin-top:6px">
            <button class="btn-approve" onclick="approveEvent('${ev.id}')">✅</button>
            <button class="btn-reject" onclick="rejectEventPrompt('${ev.id}')">❌</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function setReviewFilter(f) {
  reviewFilter = f;
  document.querySelectorAll('.review-filter').forEach(b => b.classList.toggle('active', b.dataset.filter === f));
  renderPiliReview();
}

function approveEvent(id) {
  const events = getEvents();
  const ev = events.find(e => e.id === id);
  if (!ev) return;
  ev.status = 'approved';
  ev.reviewedBy = 'Pili';
  ev.reviewedAt = Date.now();
  saveEvents(events);
  document.getElementById('ev-' + id)?.remove();
  showToast('✅ Aprobado');
  checkLevelUp();
  updateBadgeCounts();
}

function rejectEventPrompt(id) {
  state.pendingAction = { type:'reject', eventId: id };
  document.getElementById('reject-notes').value = '';
  showModal('modal-reject');
}

function confirmReject() {
  const notes = document.getElementById('reject-notes').value;
  const events = getEvents();
  const id = state.pendingAction?.eventId;
  const ev = events.find(e => e.id === id);
  if (!ev) return;
  ev.status = 'rejected';
  ev.reviewedBy = 'Pili';
  ev.reviewedAt = Date.now();
  ev.notes = notes;
  saveEvents(events);
  hideModal('modal-reject');
  document.getElementById('ev-' + id)?.remove();
  showToast('❌ Rechazado');
}

function approveAllDay() {
  showModal('modal-approve-all');
}

function confirmApproveAll() {
  const dk = todayKey();
  const events = getEvents();
  let count = 0;
  events.forEach(e => {
    if (e.status === 'pending' && e.dayKey === dk) {
      e.status = 'approved';
      e.reviewedBy = 'Pili';
      e.reviewedAt = Date.now();
      count++;
    }
  });
  saveEvents(events);
  hideModal('modal-approve-all');
  showToast(`✅ ${count} tareas aprobadas`);
  renderPiliReview();
  checkLevelUp();
}

function checkLevelUp() {
  PEOPLE.forEach(p => {
    const pts = getApprovedPoints(p, weekKey());
    const level = getLevel(pts);
    if (state.lastLevel[p] && state.lastLevel[p] !== level.name) {
      launchConfetti();
      showToast(`¡${p} subió de nivel! ${level.icon} ${level.name} 🎉`);
    }
    state.lastLevel[p] = level.name;
  });
}

function updateBadgeCounts() {
  // Update home if visible
  if (state.screen === 'home') renderHome();
}

// ============================================================
// NIGHT REVIEW
// ============================================================

function renderNightReview() {
  const container = document.getElementById('night-review-container');
  const dk = todayKey();
  const dayClosed = isDayClosed(dk);
  const events = getEvents();
  const tasks = getTasks();
  const pending = events.filter(e => e.status === 'pending' && e.dayKey === dk);

  if (dayClosed) {
    container.innerHTML = `
      <div class="day-closed-banner" style="margin:16px">✅ Día cerrado — Revisión completada</div>
      <div class="p16"><button class="btn btn-secondary" onclick="reopenDay()">🔓 Reabrir día (emergencia)</button></div>
    `;
    return;
  }

  if (pending.length === 0 && !dayClosed) {
    container.innerHTML = `
      <div class="empty-state"><div class="empty-icon">✅</div><div class="empty-text">No hay registros pendientes hoy</div></div>
      <div class="p16 mt12"><button class="btn btn-warning" onclick="closeDay()">🌙 Cerrar el día</button></div>
    `;
    return;
  }

  const byPerson = {};
  PEOPLE.forEach(p => { byPerson[p] = pending.filter(e => e.person === p); });

  container.innerHTML = PEOPLE.map(p => {
    const pEvents = byPerson[p];
    if (!pEvents.length) return '';
    return `
      <div class="night-group">
        <div class="night-group-header">
          <span>${AVATARS[p]} ${p} (${pEvents.length} pendientes)</span>
          <button class="btn btn-primary btn-sm" onclick="approveAllPerson('${p}')">✅ Aprobar todo</button>
        </div>
        <div class="night-group-body">
          ${pEvents.map(ev => {
            const t = tasks.find(t=>t.id===ev.taskId);
            return `
              <div class="event-item" id="nev-${ev.id}" style="margin-bottom:6px">
                <span>${t?t.icon:'?'}</span>
                <div class="event-info">
                  <div class="event-name">${t?t.name:'?'}</div>
                  <div class="event-meta">${fmtTime(ev.timestamp)} · ${t?t.points:0} pts</div>
                </div>
                <div class="event-actions">
                  <button class="btn-approve" onclick="nightApprove('${ev.id}')">✅</button>
                  <button class="btn-reject" onclick="nightReject('${ev.id}')">❌</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('') + `
    <div class="p16" style="display:flex;flex-direction:column;gap:10px;margin-top:8px">
      <button class="btn btn-success" onclick="confirmApproveAllDay()">✅ Aprobar todo el día</button>
      <button class="btn btn-warning" onclick="closeDay()">🌙 Cerrar el día</button>
    </div>
  `;
}

function nightApprove(id) {
  approveEventById(id);
  document.getElementById('nev-' + id)?.remove();
  showToast('✅ Aprobado');
}

function nightReject(id) {
  state.pendingAction = { type:'reject-night', eventId: id };
  document.getElementById('reject-notes').value = '';
  showModal('modal-reject');
}

function approveEventById(id) {
  const events = getEvents();
  const ev = events.find(e => e.id === id);
  if (!ev) return;
  ev.status = 'approved';
  ev.reviewedBy = 'Pili';
  ev.reviewedAt = Date.now();
  saveEvents(events);
}

function approveAllPerson(person) {
  const dk = todayKey();
  const events = getEvents();
  let count = 0;
  events.forEach(e => {
    if (e.person === person && e.status === 'pending' && e.dayKey === dk) {
      e.status = 'approved';
      e.reviewedBy = 'Pili';
      e.reviewedAt = Date.now();
      count++;
    }
  });
  saveEvents(events);
  showToast(`✅ ${count} tareas de ${person} aprobadas`);
  renderNightReview();
  checkLevelUp();
}

function confirmApproveAllDay() {
  showModal('modal-approve-all-night');
}

function doApproveAllDay() {
  confirmApproveAll();
  hideModal('modal-approve-all-night');
  renderNightReview();
}

function closeDay() {
  showModal('modal-close-day');
}

function confirmCloseDay() {
  const dk = todayKey();
  const events = getEvents();
  // Reject remaining pending
  events.forEach(e => {
    if (e.status === 'pending' && e.dayKey === dk) {
      e.status = 'rejected';
      e.reviewedBy = 'Pili';
      e.reviewedAt = Date.now();
      e.notes = 'No revisado en cierre del día';
    }
  });
  saveEvents(events);

  const settings = getSettings();
  const closedDays = settings.closedDays || [];
  if (!closedDays.includes(dk)) closedDays.push(dk);
  settings.closedDays = closedDays;
  saveSettings(settings);

  hideModal('modal-close-day');
  showToast('🌙 Día cerrado');
  renderNightReview();
  renderDaySummary();
  switchPiliTab('night');
}

function reopenDay() {
  const dk = todayKey();
  const settings = getSettings();
  settings.closedDays = (settings.closedDays || []).filter(d => d !== dk);
  saveSettings(settings);
  showToast('🔓 Día reabierto');
  renderNightReview();
}

function renderDaySummary() {
  const dk = todayKey();
  const events = getEvents().filter(e => e.dayKey === dk && e.status === 'approved');
  const tasks = getTasks();

  // Group by task
  const taskCounts = {};
  events.forEach(e => {
    taskCounts[e.taskId] = (taskCounts[e.taskId] || 0) + 1;
  });
  const top3 = Object.entries(taskCounts)
    .sort((a,b) => b[1]-a[1])
    .slice(0,3)
    .map(([tid]) => tasks.find(t=>t.id===tid))
    .filter(Boolean);

  const personPts = {};
  PEOPLE.forEach(p => {
    personPts[p] = events.filter(e=>e.person===p).reduce((s,e)=>{
      const t = tasks.find(t=>t.id===e.taskId);
      return s+(t?t.points:0);
    }, 0);
  });

  showModal('modal-day-summary');
  document.getElementById('day-summary-content').innerHTML = `
    <div class="day-summary-grid">
      ${PEOPLE.map(p => `
        <div class="day-summary-card">
          <div style="font-size:2rem">${AVATARS[p]}</div>
          <div style="font-weight:800">${p}</div>
          <div style="font-family:var(--font-display);color:var(--accent);font-size:1.5rem">${personPts[p]}</div>
          <div style="font-size:0.75rem;color:var(--text2)">pts aprobados</div>
        </div>
      `).join('')}
    </div>
    ${top3.length ? `
      <div style="font-weight:800;margin-bottom:8px">🏅 Top tareas del día</div>
      ${top3.map(t => `<div class="card-sm">${t.icon} ${t.name}</div>`).join('')}
    ` : ''}
  `;
}

// ============================================================
// PILI SUMMARY
// ============================================================

function renderPiliSummary() {
  const container = document.getElementById('summary-container');
  const wk = weekKey();
  const events = getEvents().filter(e => e.weekKey === wk);
  const tasks = getTasks();

  const approved = events.filter(e => e.status === 'approved');
  const pending = events.filter(e => e.status === 'pending');

  // Pattern detection: same task >3 times in one day for same person
  const patterns = [];
  const dayCounts = {};
  approved.forEach(e => {
    const key = `${e.person}-${e.taskId}-${e.dayKey}`;
    dayCounts[key] = (dayCounts[key]||0) + 1;
  });
  Object.entries(dayCounts).forEach(([key, count]) => {
    if (count >= 3) {
      const [person, taskId] = key.split('-');
      const t = tasks.find(t=>t.id===taskId);
      patterns.push(`${person}: "${t?t.name:taskId}" x${count} en un día`);
    }
  });

  const cats = ['hogar','colegio','conducta','nala'];

  container.innerHTML = `
    <div class="week-stat-grid">
      ${PEOPLE.map(p => {
        const pts = getApprovedPoints(p, wk);
        const level = getLevel(pts);
        return `
          <div class="week-stat-card">
            <div style="font-size:2rem">${AVATARS[p]}</div>
            <div style="font-weight:800">${p}</div>
            <div class="week-stat-value">${pts}</div>
            <div class="week-stat-label">${level.icon} ${level.name}</div>
          </div>
        `;
      }).join('')}
    </div>

    ${patterns.length ? `
      <div style="padding:0 16px;margin-bottom:12px">
        <div style="font-weight:800;margin-bottom:8px">⚠️ Patrones inusuales</div>
        ${patterns.map(p => `<div class="pattern-warning">🔍 ${p}</div>`).join('')}
      </div>
    ` : ''}

    <div class="card" style="margin-bottom:12px">
      <div style="font-weight:800;margin-bottom:12px">📊 Resumen por categoría (esta semana)</div>
      ${cats.map(c => {
        const catPts = {};
        PEOPLE.forEach(p => {
          catPts[p] = approved.filter(e => {
            const t=tasks.find(t=>t.id===e.taskId);
            return e.person===p && t && t.category===c;
          }).reduce((s,e) => { const t=tasks.find(t=>t.id===e.taskId); return s+(t?t.points:0); }, 0);
        });
        return `
          <div class="cat-bar-wrap">
            <div class="cat-bar-header">
              <span>${CAT_CONFIG[c].icon} ${CAT_CONFIG[c].label}</span>
              <span>${PEOPLE.map(p=>`${p}: ${catPts[p]}`).join(' / ')}</span>
            </div>
          </div>
        `;
      }).join('')}
      <div class="summary-row"><span>Total pendientes</span><span>${pending.length}</span></div>
      <div class="summary-row"><span>Total aprobados</span><span>${approved.length}</span></div>
    </div>

    <div style="padding:0 16px;margin-bottom:12px;display:flex;flex-direction:column;gap:8px">
      <button class="btn btn-secondary" onclick="exportJSON()">📤 Exportar datos (JSON)</button>
      <button class="btn btn-secondary" onclick="exportCSV()">📊 Exportar (CSV)</button>
      <label class="btn btn-secondary" style="cursor:pointer">
        📥 Importar JSON
        <input type="file" accept=".json" style="display:none" onchange="importJSON(event)">
      </label>
    </div>
  `;
}

// ============================================================
// BONUSES
// ============================================================

function renderBonuses() {
  const container = document.getElementById('bonuses-container');
  const bonusTasks = getTasks().filter(t => t.piliOnly);

  container.innerHTML = `
    <div style="padding:0 16px">
      <div class="section-sub">Solo Pili puede otorgar bonos</div>
      ${PEOPLE.map(p => `
        <div style="margin-bottom:16px">
          <div style="font-weight:800;margin-bottom:8px">${AVATARS[p]} ${p}</div>
          ${bonusTasks.map(t => `
            <div class="card-sm" style="display:flex;align-items:center;gap:12px;margin-bottom:8px">
              <span style="font-size:1.3rem">${t.icon}</span>
              <div style="flex:1"><div style="font-weight:700">${t.name}</div><div style="font-size:0.75rem;color:var(--text2)">+${t.points} pts</div></div>
              <button class="btn btn-primary btn-sm" onclick="grantBonus('${t.id}','${p}')">Otorgar</button>
            </div>
          `).join('')}
        </div>
      `).join('')}
    </div>
  `;
}

function grantBonus(taskId, person) {
  const events = getEvents();
  const t = getTasks().find(t=>t.id===taskId);
  const event = {
    id: 'b' + Date.now(),
    person,
    taskId,
    timestamp: Date.now(),
    dayKey: todayKey(),
    weekKey: weekKey(),
    status: 'approved',
    reviewedBy: 'Pili',
    reviewedAt: Date.now(),
    notes: 'Bono otorgado por Pili'
  };
  events.push(event);
  saveEvents(events);
  showToast(`⭐ Bono "${t?.name}" otorgado a ${person}!`);
  checkLevelUp();
}

// ============================================================
// GRANT REWARD
// ============================================================

function grantReward(rewardId) {
  const rewards = getRewards();
  const r = rewards.find(r => r.id === rewardId);
  if (!r) return;

  showModal('modal-grant-reward');
  document.getElementById('grant-reward-content').innerHTML = `
    <div style="text-align:center;margin-bottom:16px">
      <div style="font-size:3rem">${r.icon}</div>
      <div style="font-weight:800;font-size:1.1rem">${r.name}</div>
      <div style="color:var(--text2)">Costo: ${r.cost} pts</div>
    </div>
    <div class="form-group">
      <label class="form-label">¿Para quién?</label>
      <select class="form-input" id="reward-person-select">
        ${PEOPLE.map(p => `<option>${p}</option>`).join('')}
      </select>
    </div>
  `;
  state.pendingAction = { type:'reward', rewardId };
}

function confirmGrantReward() {
  const rewardId = state.pendingAction?.rewardId;
  const person = document.getElementById('reward-person-select')?.value;
  if (!rewardId || !person) return;

  const rewardsLog = getRewardsLog();
  rewardsLog.push({
    id: 'rl' + Date.now(),
    person,
    rewardId,
    timestamp: Date.now(),
    grantedBy: 'Pili'
  });
  saveRewardsLog(rewardsLog);
  hideModal('modal-grant-reward');
  showToast(`🎁 Recompensa otorgada a ${person}!`);
}

// ============================================================
// SETTINGS
// ============================================================

function renderPiliSettings() {
  const settings = getSettings();
  const container = document.getElementById('settings-container');
  container.innerHTML = `
    <div class="settings-section">
      <div class="settings-item">
        <div>
          <div class="settings-label">Requiere aprobación</div>
          <div class="settings-sub">Tareas van a "pendiente" antes de sumar</div>
        </div>
        <label class="toggle">
          <input type="checkbox" ${settings.reviewMode ? 'checked' : ''} onchange="toggleReviewMode(this.checked)">
          <div class="toggle-track"></div>
          <div class="toggle-thumb"></div>
        </label>
      </div>
      <div class="settings-item">
        <div>
          <div class="settings-label">Meta semanal de puntos</div>
          <div class="settings-sub">Actual: ${settings.weeklyGoal} pts</div>
        </div>
        <input type="number" class="form-input" style="width:80px;text-align:center" value="${settings.weeklyGoal}" onchange="updateGoal(this.value)">
      </div>
    </div>
    <div style="padding:0 16px;margin-top:8px">
      <button class="btn btn-secondary" onclick="changePin()">🔑 Cambiar PIN</button>
    </div>
    <div style="padding:0 16px;margin-top:8px">
      <div class="section-title">🏆 Recompensas</div>
      <div class="section-sub">Editar costos</div>
      ${getRewards().map(r => `
        <div class="settings-item">
          <div>${r.icon} ${r.name}</div>
          <input type="number" class="form-input" style="width:70px;text-align:center" value="${r.cost}" onchange="updateRewardCost('${r.id}',this.value)">
        </div>
      `).join('')}
    </div>
  `;
}

function toggleReviewMode(checked) {
  const s = getSettings();
  s.reviewMode = checked;
  saveSettings(s);
}

function updateGoal(val) {
  const s = getSettings();
  s.weeklyGoal = parseInt(val) || 80;
  saveSettings(s);
  showToast('Meta actualizada');
}

function changePin() {
  showScreen('pin');
  renderPin('pili', 'set');
}

function updateRewardCost(id, val) {
  const rewards = getRewards();
  const r = rewards.find(r => r.id === id);
  if (r) { r.cost = parseInt(val) || 0; saveRewards(rewards); }
}

// ============================================================
// EXPORT / IMPORT
// ============================================================

function exportJSON() {
  const data = {
    events: getEvents(),
    settings: getSettings(),
    tasks: getTasks(),
    rewards: getRewards(),
    rewardsLog: getRewardsLog(),
    exportedAt: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `misiones-nala-${todayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportCSV() {
  const events = getEvents();
  const tasks = getTasks();
  const rows = [['ID','Persona','Tarea','Categoría','Puntos','Estado','Fecha','Semana','Revisado por','Notas']];
  events.forEach(e => {
    const t = tasks.find(t=>t.id===e.taskId);
    rows.push([
      e.id, e.person, t?t.name:'?', t?t.category:'?', t?t.points:0,
      e.status, e.dayKey, e.weekKey, e.reviewedBy||'', e.notes||''
    ]);
  });
  const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type:'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `misiones-nala-${todayKey()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function importJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (data.events) saveEvents(data.events);
      if (data.tasks) saveTasks(data.tasks);
      if (data.rewards) saveRewards(data.rewards);
      if (data.rewardsLog) saveRewardsLog(data.rewardsLog);
      if (data.settings) saveSettings(data.settings);
      showToast('📥 Datos importados correctamente');
      renderPiliPanel();
    } catch {
      showToast('Error al importar el archivo');
    }
  };
  reader.readAsText(file);
}

// ============================================================
// MODAL HELPERS
// ============================================================

function showModal(id) {
  document.getElementById(id)?.classList.remove('hidden');
}
function hideModal(id) {
  document.getElementById(id)?.classList.add('hidden');
}

// ============================================================
// SERVICE WORKER
// ============================================================

function registerSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

// ============================================================
// INIT
// ============================================================

function init() {
  initStorage();
  registerSW();

  // Init last levels
  PEOPLE.forEach(p => {
    const pts = getApprovedPoints(p, weekKey());
    state.lastLevel[p] = getLevel(pts).name;
  });

  renderHome();
  renderLeaderboard();
  showScreen('home');
}

document.addEventListener('DOMContentLoaded', init);

// ============================================================
// KEYBOARD / SHAKE ANIMATION
// ============================================================

const style = document.createElement('style');
style.textContent = `
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-8px); }
  50% { transform: translateX(8px); }
  75% { transform: translateX(-8px); }
}
`;
document.head.appendChild(style);
