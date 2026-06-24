// ==========================================
// BIZDASH V3 — Powerfully Simple Ad Dashboard
// ROAS, CPA, Auto-Insights, Animated Counters
// ==========================================

let currentUser = null;
let currentView = 'overview';
let currentPeriod = '30days';
let currentSummary = null;
let uploadedCOGSData = null;
let tableSearchTimers = {};

// =============================================================================
// UTILITIES
// =============================================================================
function formatCurrency(val) {
  if (val === undefined || val === null || isNaN(val)) return 'Rp 0';
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(val));
}
function formatShortCurrency(val) {
  if (val >= 1e9) return 'Rp ' + (val / 1e9).toFixed(1) + 'M';
  if (val >= 1e6) return 'Rp ' + (val / 1e6).toFixed(1) + 'Jt';
  if (val >= 1e3) return 'Rp ' + (val / 1e3).toFixed(0) + 'Rb';
  return 'Rp ' + val;
}
function formatNumber(val) { return new Intl.NumberFormat('id-ID').format(val); }
function formatPct(val) { return parseFloat(val).toFixed(1) + '%'; }

function showToast(message, type = 'info') {
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  t.innerHTML = `<span>${icons[type]||''}</span> ${message}`;
  c.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(40px)'; setTimeout(() => t.remove(), 300); }, 3500);
}

// Animated counter
function animateValue(el, start, end, duration = 800, formatter = formatNumber) {
  if (!el) return;
  const startTime = performance.now();
  const diff = end - start;
  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
    el.textContent = formatter(Math.round(start + diff * eased));
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// =============================================================================
// AUTH
// =============================================================================
function handleLogin(e) {
  e.preventDefault();
  const name = document.getElementById('login-name').value.trim();
  let role = null;
  document.querySelectorAll('input[name="role"]').forEach(i => { if (i.checked) role = i.value; });
  if (!name) { showToast('Masukkan nama kamu', 'error'); return; }
  if (!role) { showToast('Pilih role kamu', 'error'); return; }
  currentUser = { name, role };
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('dashboard').classList.add('active');
  initDashboard();
}

function handleLogout() {
  currentUser = null; destroyAllCharts();
  document.getElementById('login-page').style.display = '';
  document.getElementById('dashboard').classList.remove('active');
  document.getElementById('login-name').value = '';
  document.querySelectorAll('input[name="role"]').forEach(i => i.checked = false);
}

// =============================================================================
// DASHBOARD INIT
// =============================================================================
function initDashboard() {
  const el = id => document.getElementById(id);
  if (el('sidebar-user-name')) el('sidebar-user-name').textContent = currentUser.name;
  if (el('sidebar-user-role')) el('sidebar-user-role').textContent = currentUser.role.toUpperCase();
  if (el('sidebar-user-avatar')) el('sidebar-user-avatar').textContent = currentUser.name.charAt(0).toUpperCase();
  const h = new Date().getHours();
  if (el('greeting-text')) el('greeting-text').textContent = `${h < 12 ? 'Selamat Pagi' : h < 17 ? 'Selamat Siang' : 'Selamat Malam'}, ${currentUser.name}`;
  buildNavigation();
  updatePeriod(currentPeriod);
}

function buildNavigation() {
  const nav = document.getElementById('sidebar-nav');
  const r = currentUser.role;
  let items = [{ id:'overview', icon:'📊', label:'Overview', sec:'DASHBOARD' }];
  if (r === 'owner') {
    items.push({ id:'ads', icon:'💰', label:'Ad Spend' }, { id:'leads', icon:'👥', label:'Leads & Closing' },
      { id:'orders', icon:'📦', label:'Pengiriman' }, { id:'cogs', icon:'💳', label:'COGS & Profit', sec:'KEUANGAN' },
      { id:'upload', icon:'📁', label:'Upload Data' });
  } else if (r === 'cs') {
    items.push({ id:'ads', icon:'💰', label:'Ad Performa' }, { id:'leads', icon:'👥', label:'Leads & Closing', sec:'DATA CS' });
  } else if (r === 'admin') {
    items.push({ id:'orders', icon:'📦', label:'Pengiriman', sec:'DATA ADMIN' }, { id:'upload', icon:'📁', label:'Upload Data' });
  }
  let html = '', curSec = 'DASHBOARD';
  html += `<div class="nav-section-title">${curSec}</div>`;
  items.forEach(it => {
    if (it.sec && it.sec !== curSec) { curSec = it.sec; html += `<div class="nav-section-title">${curSec}</div>`; }
    html += `<div class="nav-item ${it.id==='overview'?'active':''}" data-view="${it.id}" onclick="showView('${it.id}')"><span class="nav-icon">${it.icon}</span><span>${it.label}</span></div>`;
  });
  nav.innerHTML = html;
}

// =============================================================================
// VIEW MANAGEMENT
// =============================================================================
function showView(id) {
  currentView = id;
  document.querySelectorAll('.nav-item').forEach(i => i.classList.toggle('active', i.dataset.view === id));
  document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
  const t = document.getElementById(`view-${id}`);
  if (t) t.classList.add('active');
  renderView(id);
  document.querySelector('.sidebar')?.classList.remove('open');
}

function renderView(id) {
  currentSummary = MOCK_DATA.getSummary(adSpendDaily, currentPeriod);
  switch (id) {
    case 'overview': renderOverview(currentSummary); break;
    case 'ads': renderAdsView(currentSummary); break;
    case 'leads': renderLeadsView(currentSummary); break;
    case 'orders': renderOrdersView(); break;
    case 'cogs': renderCOGSView(currentSummary); break;
    case 'upload': renderUploadView(); break;
  }
}

function updatePeriod(p) {
  currentPeriod = p;
  document.querySelectorAll('.date-btn').forEach(b => b.classList.toggle('active', b.dataset.period === p));
  const ci = document.getElementById('custom-date-inputs');
  if (ci) ci.classList.toggle('active', p === 'custom');
  renderView(currentView);
}

function applyCustomDateRange() {
  if (!document.getElementById('date-start').value || !document.getElementById('date-end').value) { showToast('Pilih tanggal', 'error'); return; }
  currentPeriod = 'custom'; renderView(currentView);
}

// =============================================================================
// AUTO INSIGHTS ENGINE
// =============================================================================
function generateInsights(summary) {
  const insights = [];
  const fb = summary.platforms.facebook, tt = summary.platforms.tiktok, g = summary.platforms.google;

  // Best CPL platform
  const cpls = [
    { name: 'Facebook', cpl: fb.leads > 0 ? fb.spend / fb.leads : Infinity },
    { name: 'TikTok', cpl: tt.leads > 0 ? tt.spend / tt.leads : Infinity },
    { name: 'Google', cpl: g.leads > 0 ? g.spend / g.leads : Infinity },
  ].sort((a, b) => a.cpl - b.cpl);
  if (cpls[0].cpl < Infinity) {
    insights.push({ icon: '🏆', text: `CPL Termurah: <strong>${cpls[0].name}</strong>`, value: formatCurrency(cpls[0].cpl), cls: 'positive', valueCls: 'up' });
  }

  // Most leads platform
  const leadCounts = [
    { name: 'Facebook', leads: fb.leads }, { name: 'TikTok', leads: tt.leads }, { name: 'Google', leads: g.leads }
  ].sort((a, b) => b.leads - a.leads);
  insights.push({ icon: '👥', text: `Leads Terbanyak: <strong>${leadCounts[0].name}</strong>`, value: `${leadCounts[0].leads} leads`, cls: 'neutral', valueCls: '' });

  // ROAS estimate
  const totalCOD = ordersData.reduce((s, o) => s + o.nilaiCOD, 0);
  const roas = summary.totalSpend > 0 ? (totalCOD / summary.totalSpend).toFixed(2) : 0;
  insights.push({
    icon: roas >= 2 ? '📈' : '⚠️',
    text: `ROAS Keseluruhan`,
    value: `${roas}x`,
    cls: roas >= 2 ? 'positive' : roas >= 1 ? 'warning' : 'negative',
    valueCls: roas >= 2 ? 'up' : 'down'
  });

  // CPA
  const closingCount = leadsData.filter(l => l.status === 'Closing').length;
  if (closingCount > 0) {
    const cpa = Math.round(summary.totalSpend / closingCount);
    insights.push({ icon: '🎯', text: `CPA (Cost per Akuisisi)`, value: formatCurrency(cpa), cls: 'neutral', valueCls: '' });
  }

  return insights;
}

function renderInsightsBar(summary) {
  const insights = generateInsights(summary);
  return `<div class="insights-bar">${insights.map(i =>
    `<div class="insight-chip ${i.cls}">
      <span class="insight-icon">${i.icon}</span>
      <span>${i.text}</span>
      <span class="insight-value ${i.valueCls}">${i.value}</span>
    </div>`
  ).join('')}</div>`;
}

// =============================================================================
// KPI Card Builder
// =============================================================================
function kpi(color, label, icon, value, change, changeDir, period = '') {
  return `<div class="kpi-card ${color}">
    <div class="kpi-header"><span class="kpi-label">${label}</span><div class="kpi-icon">${icon}</div></div>
    <div class="kpi-value">${value}</div>
    <div class="kpi-footer">
      ${change ? `<span class="kpi-change ${changeDir}">${changeDir === 'up' ? '↑' : '↓'} ${change}</span>` : ''}
      ${period ? `<span class="kpi-period">${period}</span>` : ''}
    </div>
  </div>`;
}

// =============================================================================
// RENDER: Overview
// =============================================================================
function renderOverview(s) {
  const c = document.getElementById('view-overview');
  const role = currentUser.role;
  const cl = leadsData.filter(l => l.status === 'Closing').length;
  const cr = leadsData.length > 0 ? ((cl / leadsData.length) * 100).toFixed(1) : 0;
  const codAll = ordersData.reduce((sum, o) => sum + o.nilaiCOD, 0);
  const codDlv = ordersData.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + o.nilaiCOD, 0);
  const dlvCount = ordersData.filter(o => o.status === 'Delivered').length;
  const roas = s.totalSpend > 0 ? (codAll / s.totalSpend).toFixed(2) : '0.00';

  let kpis = '';
  if (role === 'owner' || role === 'cs') {
    kpis += kpi('blue', 'Total Ad Spend', '💰', formatCurrency(s.totalSpend), '12.5%', 'up', 'vs periode lalu');
    kpis += kpi('purple', 'Total Leads', '👥', formatNumber(s.totalLeads), '8.3%', 'up');
    kpis += kpi('green', 'Closing Rate', '🎯', cr + '%', cr >= 20 ? '2.1%' : '1.5%', cr >= 20 ? 'up' : 'down');
    kpis += kpi('cyan', 'ROAS', '📈', roas + 'x', roas >= 2 ? 'Baik' : 'Perlu Optimasi', roas >= 2 ? 'up' : 'down');
  }
  if (role === 'owner' || role === 'admin') {
    kpis += kpi('orange', 'GMV (COD)', '💵', formatCurrency(codAll), '15.7%', 'up');
    kpis += kpi('pink', 'Delivered', '📦', `${dlvCount}/${ordersData.length}`, `${((dlvCount/ordersData.length)*100).toFixed(0)}% sukses`, 'up');
  }

  if (role === 'owner') {
    const totalOps = Object.values(MOCK_DATA.operationalCosts).reduce((a, b) => a + b, 0);
    const hpp = codDlv * 0.33;
    const net = codDlv - hpp - s.totalSpend - totalOps;
    const margin = codDlv > 0 ? ((net / codDlv) * 100).toFixed(1) : 0;

    c.innerHTML = `
      ${renderInsightsBar(s)}
      <div class="kpi-grid">${kpis}</div>
      <div class="profit-indicator ${net>=0?'profit':'loss'}">
        <div class="indicator-icon">${net>=0?'📈':'📉'}</div>
        <div class="indicator-text">
          <h3>Estimasi Net Profit</h3>
          <div class="indicator-value">${net>=0?'+':'-'} ${formatCurrency(Math.abs(net))}</div>
        </div>
        <div class="indicator-margin">
          <div class="margin-label">Profit Margin</div>
          <div class="margin-value" style="color:${net>=0?'var(--accent-green)':'var(--accent-red)'}">${margin}%</div>
        </div>
      </div>
      ${renderScorecard(s)}
      <div class="charts-grid">
        <div class="chart-card full-width">
          <div class="chart-card-header">
            <h3>Tren Ad Spend Harian</h3>
            <div class="chart-legend">
              <div class="legend-item"><span class="legend-dot" style="background:#1877f2"></span>Facebook</div>
              <div class="legend-item"><span class="legend-dot" style="background:#00f2ea"></span>TikTok</div>
              <div class="legend-item"><span class="legend-dot" style="background:#ea4335"></span>Google</div>
            </div>
          </div>
          <div class="chart-container"><canvas id="chart-spend-trend"></canvas></div>
        </div>
        <div class="chart-card">
          <div class="chart-card-header"><h3>Distribusi per Brand</h3></div>
          <div class="chart-container"><canvas id="chart-brand-dist"></canvas></div>
        </div>
        <div class="chart-card">
          <div class="chart-card-header"><h3>Revenue vs COGS (6 Bulan)</h3></div>
          <div class="chart-container"><canvas id="chart-rev-cogs"></canvas></div>
        </div>
      </div>`;
    setTimeout(() => {
      renderAdSpendTrend('chart-spend-trend', s.filteredData);
      renderBrandDistribution('chart-brand-dist', ordersData);
      renderRevenueCOGS('chart-rev-cogs');
    }, 80);

  } else if (role === 'cs') {
    c.innerHTML = `
      ${renderInsightsBar(s)}
      <div class="kpi-grid">${kpis}</div>
      <div class="charts-grid">
        <div class="chart-card full-width">
          <div class="chart-card-header"><h3>Tren Ad Spend Harian</h3>
            <div class="chart-legend">
              <div class="legend-item"><span class="legend-dot" style="background:#1877f2"></span>Facebook</div>
              <div class="legend-item"><span class="legend-dot" style="background:#00f2ea"></span>TikTok</div>
              <div class="legend-item"><span class="legend-dot" style="background:#ea4335"></span>Google</div>
            </div>
          </div>
          <div class="chart-container"><canvas id="chart-spend-trend"></canvas></div>
        </div>
        <div class="chart-card"><div class="chart-card-header"><h3>Leads by Source</h3></div><div class="chart-container"><canvas id="chart-leads-src"></canvas></div></div>
        <div class="chart-card"><div class="chart-card-header"><h3>Closing Rate</h3></div><div class="chart-container"><canvas id="chart-cr"></canvas></div></div>
      </div>`;
    setTimeout(() => {
      renderAdSpendTrend('chart-spend-trend', s.filteredData);
      renderLeadsBySource('chart-leads-src', leadsData);
      renderClosingRateGauge('chart-cr', parseFloat(cr));
    }, 80);

  } else if (role === 'admin') {
    c.innerHTML = `
      <div class="kpi-grid">${kpis}</div>
      <div class="charts-grid">
        <div class="chart-card"><div class="chart-card-header"><h3>Status Pengiriman</h3></div><div class="chart-container"><canvas id="chart-os"></canvas></div></div>
        <div class="chart-card"><div class="chart-card-header"><h3>Revenue per Brand</h3></div><div class="chart-container"><canvas id="chart-br"></canvas></div></div>
      </div>
      ${renderOrdersTableHTML()}`;
    setTimeout(() => { renderOrderStatus('chart-os', ordersData); renderBrandRevenue('chart-br', ordersData); }, 80);
  }
}

// =============================================================================
// PLATFORM COMPARISON SCORECARD
// =============================================================================
function renderScorecard(s) {
  const fb = s.platforms.facebook, tt = s.platforms.tiktok, g = s.platforms.google;
  const metrics = [
    { name: 'Spend', fb: fb.spend, tt: tt.spend, g: g.spend, fmt: formatCurrency, best: 'low' },
    { name: 'Leads', fb: fb.leads, tt: tt.leads, g: g.leads, fmt: formatNumber, best: 'high' },
    { name: 'CPL', fb: fb.leads>0?fb.spend/fb.leads:0, tt: tt.leads>0?tt.spend/tt.leads:0, g: g.leads>0?g.spend/g.leads:0, fmt: formatCurrency, best: 'low' },
    { name: 'Clicks', fb: fb.clicks, tt: tt.clicks, g: g.clicks, fmt: formatNumber, best: 'high' },
    { name: 'CPC', fb: fb.clicks>0?fb.spend/fb.clicks:0, tt: tt.clicks>0?tt.spend/tt.clicks:0, g: g.clicks>0?g.spend/g.clicks:0, fmt: formatCurrency, best: 'low' },
    { name: 'CTR', fb: fb.impressions>0?(fb.clicks/fb.impressions*100):0, tt: tt.impressions>0?(tt.clicks/tt.impressions*100):0, g: g.impressions>0?(g.clicks/g.impressions*100):0, fmt: v => v.toFixed(2)+'%', best: 'high' },
  ];

  function bestIdx(vals, dir) {
    const filtered = vals.map((v, i) => v > 0 ? { v, i } : null).filter(Boolean);
    if (!filtered.length) return -1;
    return dir === 'high' ? filtered.reduce((a, b) => a.v > b.v ? a : b).i : filtered.reduce((a, b) => a.v < b.v ? a : b).i;
  }

  let rows = '';
  metrics.forEach(m => {
    const vals = [m.fb, m.tt, m.g];
    const bi = bestIdx(vals, m.best);
    rows += `<div class="scorecard-row">
      <div class="scorecard-cell metric-name">${m.name}</div>
      ${[0,1,2].map(i => `<div class="scorecard-cell ${i===bi?'best-value':''}"><span class="value">${m.fmt(vals[i])}</span>${i===bi?'<span class="winner-badge"></span>':''}</div>`).join('')}
      <div class="scorecard-cell" style="color:var(--text-muted);font-size:11px">${bi===0?'Facebook':bi===1?'TikTok':bi===2?'Google':'-'}</div>
    </div>`;
  });

  return `<div class="scorecard">
    <div class="scorecard-header"><h3>Perbandingan Platform</h3></div>
    <div class="scorecard-grid">
      <div class="scorecard-row">
        <div class="scorecard-cell header">Metrik</div>
        <div class="scorecard-cell header" style="color:var(--fb-color)">Facebook</div>
        <div class="scorecard-cell header" style="color:var(--tiktok-color)">TikTok</div>
        <div class="scorecard-cell header" style="color:var(--google-color)">Google</div>
        <div class="scorecard-cell header">Terbaik</div>
      </div>
      ${rows}
    </div>
  </div>`;
}

// =============================================================================
// RENDER: Ads View
// =============================================================================
function renderAdsView(s) {
  const c = document.getElementById('view-ads');
  if (!c) return;
  const fb = s.platforms.facebook, tt = s.platforms.tiktok, g = s.platforms.google;

  // Calculate efficiency
  const cpls = [
    { n:'facebook', v: fb.leads>0?fb.spend/fb.leads:Infinity },
    { n:'tiktok', v: tt.leads>0?tt.spend/tt.leads:Infinity },
    { n:'google', v: g.leads>0?g.spend/g.leads:Infinity }
  ].sort((a,b)=>a.v-b.v);
  const bestPlatform = cpls[0].n;

  const platformCard = (icon, cls, name, p) => {
    const eff = cls === bestPlatform ? 'best' : p.leads > 0 && (p.spend/p.leads) < s.costPerLead * 1.2 ? 'good' : 'poor';
    const effLabel = eff === 'best' ? '★ CPL Terbaik' : eff === 'good' ? 'Performa Baik' : 'Perlu Optimasi';
    return `<div class="ad-platform-card">
      <div class="platform-header">
        <div class="platform-icon ${cls}">${icon}</div>
        <div><div class="platform-name">${name}</div><div class="platform-status">Connected</div></div>
      </div>
      <div class="platform-metrics">
        <div class="platform-metric"><div class="metric-label">Spend</div><div class="metric-value">${formatCurrency(p.spend)}</div></div>
        <div class="platform-metric"><div class="metric-label">Leads</div><div class="metric-value">${formatNumber(p.leads)}</div></div>
        <div class="platform-metric"><div class="metric-label">Clicks</div><div class="metric-value">${formatNumber(p.clicks)}</div></div>
        <div class="platform-metric"><div class="metric-label">CPL</div><div class="metric-value">${p.leads>0?formatCurrency(Math.round(p.spend/p.leads)):'-'}</div></div>
      </div>
      <div class="efficiency-badge ${eff}">${eff==='best'?'★':'●'} ${effLabel}</div>
    </div>`;
  };

  c.innerHTML = `
    ${renderInsightsBar(s)}
    <div class="ad-platform-cards">
      ${platformCard('f','facebook','Facebook Ads',fb)}
      ${platformCard('♫','tiktok','TikTok Ads',tt)}
      ${platformCard('G','google','Google Ads',g)}
    </div>
    ${renderScorecard(s)}
    <div class="charts-grid">
      <div class="chart-card full-width">
        <div class="chart-card-header"><h3>Tren Ad Spend Harian</h3>
          <div class="chart-legend">
            <div class="legend-item"><span class="legend-dot" style="background:#1877f2"></span>Facebook</div>
            <div class="legend-item"><span class="legend-dot" style="background:#00f2ea"></span>TikTok</div>
            <div class="legend-item"><span class="legend-dot" style="background:#ea4335"></span>Google</div>
          </div>
        </div>
        <div class="chart-container"><canvas id="chart-ads-trend"></canvas></div>
      </div>
      <div class="chart-card"><div class="chart-card-header"><h3>Distribusi Spend</h3></div><div class="chart-container"><canvas id="chart-ads-dist"></canvas></div></div>
      <div class="chart-card"><div class="chart-card-header"><h3>Leads Harian per Platform</h3></div><div class="chart-container"><canvas id="chart-daily-leads"></canvas></div></div>
    </div>`;

  setTimeout(() => {
    renderAdSpendTrend('chart-ads-trend', s.filteredData);
    renderSpendDistribution('chart-ads-dist', s);
    renderDailyLeadsTrend('chart-daily-leads', s.filteredData);
  }, 80);
}

// =============================================================================
// RENDER: Leads View — with search & filter
// =============================================================================
function renderLeadsView(s) {
  const c = document.getElementById('view-leads');
  if (!c) return;
  const cl = leadsData.filter(l => l.status === 'Closing').length;
  const fu = leadsData.filter(l => l.status === 'Follow Up').length;
  const cr = leadsData.length > 0 ? ((cl / leadsData.length) * 100).toFixed(1) : 0;
  const closingVal = leadsData.filter(l => l.status === 'Closing').reduce((s, l) => s + l.value, 0);

  c.innerHTML = `
    <div class="kpi-grid">
      ${kpi('blue','Total Leads','👥',leadsData.length,'')}
      ${kpi('green','Closing','✅',cl,'','')}
      ${kpi('orange','Follow Up','📞',fu,'','')}
      ${kpi('purple','Closing Rate','🎯',cr+'%', cr>=20?'Target tercapai':'Di bawah target', cr>=20?'up':'down')}
      ${kpi('cyan','Nilai Closing','💵',formatCurrency(closingVal),'','')}
    </div>
    <div class="charts-grid">
      <div class="chart-card"><div class="chart-card-header"><h3>Funnel Leads</h3></div><div class="chart-container"><canvas id="chart-lf"></canvas></div></div>
      <div class="chart-card"><div class="chart-card-header"><h3>Closing Rate</h3></div><div class="chart-container"><canvas id="chart-cg"></canvas></div></div>
    </div>
    <div class="table-card">
      <div class="table-card-header">
        <h3>Data Leads</h3>
        <div class="table-actions">
          <input type="text" class="table-search" placeholder="Cari nama, brand..." oninput="filterLeadsTable(this.value)" id="leads-search" />
          <div class="filter-chips" id="leads-filters">
            <span class="filter-chip active" onclick="filterLeadsByStatus(this, 'all')">Semua</span>
            <span class="filter-chip" onclick="filterLeadsByStatus(this, 'Baru')">Baru</span>
            <span class="filter-chip" onclick="filterLeadsByStatus(this, 'Follow Up')">Follow Up</span>
            <span class="filter-chip" onclick="filterLeadsByStatus(this, 'Closing')">Closing</span>
            <span class="filter-chip" onclick="filterLeadsByStatus(this, 'Lost')">Lost</span>
          </div>
          <button class="btn-outline" onclick="exportLeadsCSV()">📄 Export</button>
        </div>
      </div>
      <div class="table-wrapper" id="leads-table-wrapper">${buildLeadsTable(leadsData)}</div>
    </div>`;

  setTimeout(() => {
    renderLeadsFunnel('chart-lf', leadsData);
    renderClosingRateGauge('chart-cg', parseFloat(cr));
  }, 80);
}

let currentLeadStatusFilter = 'all';
function filterLeadsByStatus(chip, status) {
  currentLeadStatusFilter = status;
  document.querySelectorAll('#leads-filters .filter-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  applyLeadsFilter();
}
function filterLeadsTable(query) {
  clearTimeout(tableSearchTimers.leads);
  tableSearchTimers.leads = setTimeout(() => applyLeadsFilter(query), 200);
}
function applyLeadsFilter(query) {
  query = query || document.getElementById('leads-search')?.value || '';
  let filtered = leadsData;
  if (currentLeadStatusFilter !== 'all') filtered = filtered.filter(l => l.status === currentLeadStatusFilter);
  if (query) {
    const q = query.toLowerCase();
    filtered = filtered.filter(l => l.name.toLowerCase().includes(q) || l.brand.toLowerCase().includes(q) || l.source.toLowerCase().includes(q) || l.product.toLowerCase().includes(q) || l.csName.toLowerCase().includes(q));
  }
  document.getElementById('leads-table-wrapper').innerHTML = buildLeadsTable(filtered);
}

function buildLeadsTable(data) {
  return `<table class="data-table"><thead><tr><th>ID</th><th>Nama</th><th>Source</th><th>Brand</th><th>Produk</th><th>Nilai</th><th>CS</th><th>Status</th><th>Tanggal</th></tr></thead><tbody>
    ${data.length === 0 ? '<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:40px">Tidak ada data ditemukan</td></tr>' :
    data.map(l => `<tr>
      <td style="font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--text-muted)">${l.id}</td>
      <td style="font-weight:600">${l.name}</td><td>${l.source}</td>
      <td><span style="color:${(BRANDS.find(b=>b.short===l.brand)||{}).color||'#6366f1'};font-weight:700">${l.brand}</span></td>
      <td style="font-size:12px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${l.product}">${l.product}</td>
      <td style="font-family:'JetBrains Mono',monospace">${formatCurrency(l.value)}</td>
      <td>${l.csName}</td>
      <td><span class="status-badge ${l.status==='Closing'?'success':l.status==='Follow Up'?'pending':l.status==='Lost'?'failed':'processing'}">${l.status}</span></td>
      <td style="color:var(--text-muted);font-size:12px">${l.date}</td>
    </tr>`).join('')}
  </tbody></table>`;
}

// =============================================================================
// RENDER: Orders View — with search & filter
// =============================================================================
function renderOrdersTableHTML() {
  const dlv = ordersData.filter(o => o.status === 'Delivered').length;
  const codAll = ordersData.reduce((s, o) => s + o.nilaiCOD, 0);
  const ret = ordersData.filter(o => o.status === 'Retur').length;
  const avgOrder = ordersData.length > 0 ? Math.round(codAll / ordersData.length) : 0;

  return `
    <div class="kpi-grid">
      ${kpi('cyan','Total Order','📦',ordersData.length,'')}
      ${kpi('green','Delivered','✅',dlv, `${((dlv/ordersData.length)*100).toFixed(0)}%`,'up')}
      ${kpi('blue','Total Nilai COD','💵',formatCurrency(codAll),'','')}
      ${kpi('orange','Rata-rata Order','💳',formatCurrency(avgOrder),'','')}
      ${kpi('red','Retur','🔄',ret, ret>0?`${((ret/ordersData.length)*100).toFixed(1)}%`:'','down')}
    </div>`;
}

function renderOrdersView() {
  const c = document.getElementById('view-orders');
  if (!c) return;
  c.innerHTML = `
    <div class="charts-grid">
      <div class="chart-card"><div class="chart-card-header"><h3>Status Pengiriman</h3></div><div class="chart-container"><canvas id="chart-os2"></canvas></div></div>
      <div class="chart-card"><div class="chart-card-header"><h3>Revenue per Brand</h3></div><div class="chart-container"><canvas id="chart-br2"></canvas></div></div>
    </div>
    ${renderOrdersTableHTML()}
    <div class="table-card">
      <div class="table-card-header">
        <h3>Data Pengiriman</h3>
        <div class="table-actions">
          <input type="text" class="table-search" placeholder="Cari customer, brand..." oninput="filterOrdersTable(this.value)" id="orders-search" />
          <div class="filter-chips" id="orders-filters">
            <span class="filter-chip active" onclick="filterOrdersByStatus(this,'all')">Semua</span>
            <span class="filter-chip" onclick="filterOrdersByStatus(this,'Dikemas')">Dikemas</span>
            <span class="filter-chip" onclick="filterOrdersByStatus(this,'Dikirim')">Dikirim</span>
            <span class="filter-chip" onclick="filterOrdersByStatus(this,'Delivered')">Delivered</span>
            <span class="filter-chip" onclick="filterOrdersByStatus(this,'Retur')">Retur</span>
          </div>
          <button class="btn-outline" onclick="exportOrdersCSV()">📄 Export</button>
        </div>
      </div>
      <div class="table-wrapper" id="orders-table-wrapper">${buildOrdersTable(ordersData)}</div>
    </div>`;
  setTimeout(() => { renderOrderStatus('chart-os2', ordersData); renderBrandRevenue('chart-br2', ordersData); }, 80);
}

let currentOrderStatusFilter = 'all';
function filterOrdersByStatus(chip, status) {
  currentOrderStatusFilter = status;
  document.querySelectorAll('#orders-filters .filter-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  applyOrdersFilter();
}
function filterOrdersTable(query) {
  clearTimeout(tableSearchTimers.orders);
  tableSearchTimers.orders = setTimeout(() => applyOrdersFilter(query), 200);
}
function applyOrdersFilter(query) {
  query = query || document.getElementById('orders-search')?.value || '';
  let filtered = ordersData;
  if (currentOrderStatusFilter !== 'all') filtered = filtered.filter(o => o.status === currentOrderStatusFilter);
  if (query) {
    const q = query.toLowerCase();
    filtered = filtered.filter(o => o.customerName.toLowerCase().includes(q) || o.brand.toLowerCase().includes(q) || o.product.toLowerCase().includes(q) || o.kecamatan.toLowerCase().includes(q) || o.resi.toLowerCase().includes(q));
  }
  document.getElementById('orders-table-wrapper').innerHTML = buildOrdersTable(filtered);
}

function buildOrdersTable(data) {
  return `<table class="data-table"><thead><tr><th>ID</th><th>Customer</th><th>Brand</th><th>Produk</th><th>Nilai COD</th><th>Kecamatan</th><th>Kurir</th><th>Resi</th><th>Status</th></tr></thead><tbody>
    ${data.length===0?'<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:40px">Tidak ada data ditemukan</td></tr>':
    data.map(o=>`<tr>
      <td style="font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--text-muted)">${o.id}</td>
      <td style="font-weight:600">${o.customerName}</td>
      <td><span style="color:${(BRANDS.find(b=>b.short===o.brand)||{}).color||'#6366f1'};font-weight:700">${o.brand}</span></td>
      <td style="font-size:12px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${o.product}">${o.product}</td>
      <td style="font-family:'JetBrains Mono',monospace">${formatCurrency(o.nilaiCOD)}</td>
      <td style="font-size:12px">${o.kecamatan}</td>
      <td>${o.courier}</td>
      <td style="font-family:'JetBrains Mono',monospace;font-size:11px">${o.resi}</td>
      <td><span class="status-badge ${o.status==='Delivered'?'success':o.status==='Dikirim'?'processing':o.status==='Retur'?'failed':'pending'}">${o.status}</span></td>
    </tr>`).join('')}
  </tbody></table>`;
}

// =============================================================================
// RENDER: COGS View
// =============================================================================
function renderCOGSView(s) {
  const c = document.getElementById('view-cogs');
  if (!c) return;
  const codDlv = ordersData.filter(o=>o.status==='Delivered').reduce((s,o)=>s+o.nilaiCOD,0);
  const hpp = codDlv * 0.33;
  const totalOps = Object.values(MOCK_DATA.operationalCosts).reduce((a,b)=>a+b,0);
  const gross = codDlv - hpp;
  const net = gross - s.totalSpend - totalOps;
  const gm = codDlv>0?((gross/codDlv)*100).toFixed(1):0;
  const nm = codDlv>0?((net/codDlv)*100).toFixed(1):0;

  c.innerHTML = `
    <div class="profit-indicator ${net>=0?'profit':'loss'}">
      <div class="indicator-icon">${net>=0?'📈':'📉'}</div>
      <div class="indicator-text"><h3>Estimasi Net Profit Periode Ini</h3><div class="indicator-value">${net>=0?'+':'-'} ${formatCurrency(Math.abs(net))}</div></div>
      <div class="indicator-margin"><div class="margin-label">Net Margin</div><div class="margin-value" style="color:${net>=0?'var(--accent-green)':'var(--accent-red)'}">${nm}%</div></div>
    </div>
    <div class="kpi-grid">
      ${kpi('cyan','Revenue (COD Delivered)','💵',formatCurrency(codDlv),'','')}
      ${kpi('orange','HPP (~33%)','📦',formatCurrency(hpp),'','')}
      ${kpi('green','Gross Profit','💰',formatCurrency(gross),'Margin '+gm+'%','up')}
      ${kpi('blue','Total Ad Spend','📊',formatCurrency(s.totalSpend),'','')}
      ${kpi('purple','Biaya Operasional','🏢',formatCurrency(totalOps),'','')}
      ${kpi(net>=0?'green':'red','Net Profit',net>=0?'📈':'📉',formatCurrency(net),'Margin '+nm+'%',net>=0?'up':'down')}
    </div>
    <div class="charts-grid">
      <div class="chart-card"><div class="chart-card-header"><h3>Revenue vs COGS (6 Bulan)</h3></div><div class="chart-container"><canvas id="chart-cr2"></canvas></div></div>
      <div class="chart-card"><div class="chart-card-header"><h3>Breakdown Biaya Operasional</h3></div><div class="chart-container"><canvas id="chart-ob"></canvas></div></div>
    </div>
    <div class="upload-section">
      <div class="table-card-header" style="margin-bottom:16px"><h3>Biaya Operasional Bulanan</h3><button class="btn-outline" onclick="saveOperationalCosts()">💾 Simpan</button></div>
      <div class="ops-costs-grid">
        ${Object.entries(MOCK_DATA.operationalCosts).map(([k,v])=>`<div class="ops-cost-input"><label>${k.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</label><input type="text" id="ops-${k}" value="${formatNumber(v)}" oninput="formatOpsInput(this)"/></div>`).join('')}
      </div>
    </div>`;
  setTimeout(()=>{renderRevenueCOGS('chart-cr2');renderCOGSBreakdown('chart-ob',MOCK_DATA.operationalCosts);},80);
}

// =============================================================================
// RENDER: Upload View
// =============================================================================
function renderUploadView() {
  const c = document.getElementById('view-upload');
  if (!c) return;
  c.innerHTML = `
    <div class="upload-section">
      <div class="table-card-header" style="margin-bottom:20px"><h3>Upload Data Order Harian (CSV/Excel)</h3><button class="btn-outline" onclick="downloadTemplate()">📅 Download Template</button></div>
      <p style="color:var(--text-secondary);font-size:13px;margin-bottom:20px;line-height:1.6">Upload file CSV atau Excel dengan format: <strong>Nama Penerima, Alamat, Nomor Telepon, Kode Pos, Berat, Harga NON-COD, Nilai COD, Isi Paketan, Kelurahan, Kecamatan, Qty, Instruksi Pengiriman (Brand)</strong></p>
      <div class="upload-zone" id="upload-zone">
        <div class="upload-icon">📁</div><h4>Drag & Drop file di sini</h4><p>atau klik untuk memilih file (.csv, .xlsx, .xls)</p>
        <input type="file" id="file-input" accept=".csv,.xlsx,.xls" onchange="handleFileUpload(event)"/>
      </div>
      <div id="upload-result" style="display:none;margin-top:24px">
        <div class="table-card-header"><h3 id="upload-filename">Hasil Upload</h3><button class="btn-outline" onclick="processUploadedData()">📊 Proses & Hitung</button></div>
        <div id="upload-preview" class="table-wrapper" style="margin-top:16px;max-height:300px"></div>
        <div id="cogs-result" style="display:none;margin-top:24px">
          <h3 style="margin-bottom:16px">Hasil Kalkulasi</h3>
          <div class="cogs-summary" id="cogs-summary-cards"></div>
          <div style="margin-top:20px"><h3 style="margin-bottom:12px">Breakdown per Brand</h3><div id="brand-breakdown"></div></div>
        </div>
      </div>
    </div>`;
  setTimeout(()=>{
    const z=document.getElementById('upload-zone');
    if(z){
      z.addEventListener('dragover',e=>{e.preventDefault();z.classList.add('dragover');});
      z.addEventListener('dragleave',()=>z.classList.remove('dragover'));
      z.addEventListener('drop',e=>{e.preventDefault();z.classList.remove('dragover');if(e.dataTransfer.files.length)handleFileUpload({target:{files:e.dataTransfer.files}});});
    }
  },100);
}

// =============================================================================
// FILE UPLOAD & PROCESSING
// =============================================================================
function handleFileUpload(event) {
  const file = event.target.files[0]; if (!file) return;
  const name = file.name.toLowerCase();
  const reader = new FileReader();
  if (name.endsWith('.csv')) {
    reader.onload = e => { displayUploadedData(e.target.result.split('\n').map(r=>r.split(',').map(c=>c.trim().replace(/^"|"$/g,''))), file.name); };
    reader.readAsText(file);
  } else {
    reader.onload = e => {
      try {
        const data = new Uint8Array(e.target.result);
        const txt = new TextDecoder().decode(data.slice(0,200));
        if (txt.includes('<html') || txt.includes('<table') || txt.includes('<!DOCTYPE')) {
          displayUploadedData(parseHTMLTable(new TextDecoder().decode(data)), file.name);
        } else {
          const wb = XLSX.read(data,{type:'array'});
          displayUploadedData(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1}), file.name);
        }
      } catch(err) { showToast('Gagal membaca file: '+err.message,'error'); }
    };
    reader.readAsArrayBuffer(file);
  }
}

function parseHTMLTable(html) {
  const doc = new DOMParser().parseFromString(html,'text/html');
  const table = doc.querySelector('table'); if (!table) return [];
  const rows = [];
  table.querySelectorAll('tr').forEach(tr => {
    const cells = [];
    tr.querySelectorAll('td,th').forEach(cell => {
      cells.push(cell.textContent.trim().replace(/ /g,' '));
      for(let i=1;i<parseInt(cell.getAttribute('colspan')||'1');i++) cells.push('');
    });
    if(cells.length>0) rows.push(cells);
  });
  return rows;
}

function displayUploadedData(rows, filename) {
  const dataRows = rows.filter(r=>r.some(c=>c&&String(c).trim()));
  uploadedCOGSData = dataRows;
  document.getElementById('upload-filename').textContent = `File: ${filename} (${dataRows.length-1} baris)`;
  let html = '<table class="data-table"><thead><tr>';
  if(dataRows[0]) dataRows[0].forEach(h=>{html+=`<th style="font-size:10px">${h}</th>`;});
  html += '</tr></thead><tbody>';
  dataRows.slice(1,11).forEach(r=>{
    html+='<tr>';
    r.forEach(cell=>{const s=String(cell);const n=parseFloat(s.replace(/[^0-9.-]/g,''));
      html+=(!isNaN(n)&&n>1000)?`<td style="font-family:'JetBrains Mono',monospace;font-size:12px">${formatNumber(n)}</td>`:`<td style="font-size:12px">${s.substring(0,35)}${s.length>35?'...':''}</td>`;
    }); html+='</tr>';
  });
  if(dataRows.length>11) html+=`<tr><td colspan="${dataRows[0].length}" style="text-align:center;color:var(--text-muted)">... dan ${dataRows.length-11} baris lainnya</td></tr>`;
  html+='</tbody></table>';
  document.getElementById('upload-preview').innerHTML=html;
  document.getElementById('upload-result').style.display='block';
  showToast(`${dataRows.length-1} baris data berhasil diupload`,'success');
}

function processUploadedData() {
  if(!uploadedCOGSData||uploadedCOGSData.length<2){showToast('Tidak ada data','error');return;}
  const headers=uploadedCOGSData[0].map(h=>String(h).toLowerCase().trim());
  const rows=uploadedCOGSData.slice(1).filter(r=>r.some(c=>c&&String(c).trim()));
  const findCol=kw=>headers.findIndex(h=>kw.some(k=>h.includes(k)));
  const codIdx=findCol(['nilai cod','cod']), nonCodIdx=findCol(['harga barang','non-cod']),
        brandIdx=findCol(['instruksi pengiriman','instruksi','brand']);

  let totalCOD=0, totalNonCOD=0, orderCount=0;
  const brandSummary={};
  rows.forEach(row=>{
    const cod=codIdx>=0?parseFloat(String(row[codIdx]).replace(/[^0-9.-]/g,''))||0:0;
    const nonCod=nonCodIdx>=0?parseFloat(String(row[nonCodIdx]).replace(/[^0-9.-]/g,''))||0:0;
    const brand=brandIdx>=0&&row[brandIdx]?String(row[brandIdx]).trim():'Unknown';
    const rev=cod||nonCod;
    if(rev>0){totalCOD+=cod;totalNonCOD+=nonCod;orderCount++;
      if(!brandSummary[brand])brandSummary[brand]={count:0,revenue:0};
      brandSummary[brand].count++;brandSummary[brand].revenue+=rev;
    }
  });

  const totalRev=totalCOD+totalNonCOD, hpp=totalRev*0.33, gross=totalRev-hpp, avg=orderCount>0?Math.round(totalRev/orderCount):0;
  const sorted=Object.entries(brandSummary).sort((a,b)=>b[1].revenue-a[1].revenue);

  document.getElementById('cogs-summary-cards').innerHTML = `
    ${[['Total Order','var(--accent-cyan)',orderCount+' transaksi'],['Total Nilai COD','var(--accent-cyan)',formatCurrency(totalCOD)],
      ['Total Revenue','var(--text-primary)',formatCurrency(totalRev)],['Rata-rata Order','var(--text-primary)',formatCurrency(avg)],
      ['Estimasi HPP (~33%)','var(--accent-orange)',formatCurrency(hpp)],
      ['Estimasi Gross Profit',gross>=0?'var(--accent-green)':'var(--accent-red)',formatCurrency(gross)],
    ].map(([l,c,v])=>`<div class="cogs-item"><div class="cogs-label">${l}</div><div class="cogs-value" style="color:${c}">${v}</div></div>`).join('')}`;

  document.getElementById('brand-breakdown').innerHTML=`<div class="table-wrapper"><table class="data-table"><thead><tr><th>Brand</th><th>Order</th><th>Revenue</th><th>Avg/Order</th><th>% Total</th></tr></thead><tbody>
    ${sorted.map(([b,d])=>`<tr><td style="font-weight:700">${b}</td><td>${d.count}</td><td style="font-family:'JetBrains Mono',monospace">${formatCurrency(d.revenue)}</td><td style="font-family:'JetBrains Mono',monospace">${formatCurrency(Math.round(d.revenue/d.count))}</td><td>${((d.revenue/totalRev)*100).toFixed(1)}%</td></tr>`).join('')}
    <tr style="font-weight:800;border-top:2px solid var(--glass-border)"><td>TOTAL</td><td>${orderCount}</td><td style="font-family:'JetBrains Mono',monospace">${formatCurrency(totalRev)}</td><td style="font-family:'JetBrains Mono',monospace">${formatCurrency(avg)}</td><td>100%</td></tr>
  </tbody></table></div>`;
  document.getElementById('cogs-result').style.display='block';
  showToast(`${orderCount} order dari ${Object.keys(brandSummary).length} brand diproses!`,'success');
}

// =============================================================================
// EXPORTS & HELPERS
// =============================================================================
function exportLeadsCSV() {
  let csv='ID,Nama,Phone,Source,Brand,Produk,Nilai,CS,Status,Tanggal\n';
  leadsData.forEach(l=>{csv+=`${l.id},"${l.name}",${l.phone},${l.source},${l.brand},"${l.product}",${l.value},${l.csName},${l.status},${l.date}\n`;});
  downloadFile(csv,'leads_data.csv');
}
function exportOrdersCSV() {
  let csv='ID,Customer,Brand,Produk,Nilai COD,Kecamatan,Kurir,Resi,Status,Tanggal\n';
  ordersData.forEach(o=>{csv+=`${o.id},"${o.customerName}",${o.brand},"${o.product}",${o.nilaiCOD},${o.kecamatan},${o.courier},${o.resi},${o.status},${o.date}\n`;});
  downloadFile(csv,'orders_data.csv');
}
function downloadTemplate() {
  let csv=MOCK_DATA.cogsTemplate.columns.join(',')+'\n';
  MOCK_DATA.cogsTemplate.sampleRows.forEach(r=>{csv+=r.map(c=>typeof c==='string'&&c.includes(',')?`"${c}"`:c).join(',')+'\n';});
  downloadFile(csv,'template_order.csv');
}
function downloadFile(content, filename) {
  const b=new Blob(['﻿'+content],{type:'text/csv;charset=utf-8;'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;a.click();URL.revokeObjectURL(a.href);
  showToast('File berhasil didownload','success');
}
function formatOpsInput(input) { let v=input.value.replace(/[^0-9]/g,''); if(v) input.value=formatNumber(parseInt(v)); }
function saveOperationalCosts() {
  Object.keys(MOCK_DATA.operationalCosts).forEach(k=>{const i=document.getElementById(`ops-${k}`);if(i)MOCK_DATA.operationalCosts[k]=parseInt(i.value.replace(/[^0-9]/g,''))||0;});
  showToast('Biaya operasional disimpan!','success');
  if(currentView==='cogs')renderCOGSView(currentSummary);
}
function toggleMobileMenu() { document.querySelector('.sidebar')?.classList.toggle('open'); }

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('login-form').addEventListener('submit', handleLogin);
  document.querySelectorAll('.date-btn[data-period]').forEach(b=>b.addEventListener('click',()=>updatePeriod(b.dataset.period)));
});
