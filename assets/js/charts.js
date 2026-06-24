// ==========================================
// CHARTS MODULE - Business Dashboard
// ==========================================

// Chart.js defaults for dark theme
Chart.defaults.color = '#94a3b8';
Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.06)';
Chart.defaults.font.family = "'Inter', sans-serif";

const chartInstances = {};

function destroyChart(id) {
  if (chartInstances[id]) {
    chartInstances[id].destroy();
    delete chartInstances[id];
  }
}

function destroyAllCharts() {
  Object.keys(chartInstances).forEach(destroyChart);
}

const tooltipConfig = {
  backgroundColor: 'rgba(17, 24, 39, 0.95)',
  borderColor: 'rgba(99, 102, 241, 0.3)',
  borderWidth: 1,
  titleFont: { weight: '600' },
  bodyFont: { family: "'JetBrains Mono', monospace" },
  padding: 12,
  cornerRadius: 8,
};

// --- Ad Spend Trend Chart ---
function renderAdSpendTrend(canvasId, data) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map(d => d.dateLabel),
      datasets: [
        {
          label: 'Facebook Ads',
          data: data.map(d => d.facebook.spend),
          borderColor: '#1877f2',
          backgroundColor: 'rgba(24, 119, 242, 0.1)',
          borderWidth: 2, fill: true, tension: 0.4,
          pointRadius: 0, pointHoverRadius: 5, pointHoverBackgroundColor: '#1877f2',
        },
        {
          label: 'TikTok Ads',
          data: data.map(d => d.tiktok.spend),
          borderColor: '#00f2ea',
          backgroundColor: 'rgba(0, 242, 234, 0.08)',
          borderWidth: 2, fill: true, tension: 0.4,
          pointRadius: 0, pointHoverRadius: 5, pointHoverBackgroundColor: '#00f2ea',
        },
        {
          label: 'Google Ads',
          data: data.map(d => d.google.spend),
          borderColor: '#ea4335',
          backgroundColor: 'rgba(234, 67, 53, 0.08)',
          borderWidth: 2, fill: true, tension: 0.4,
          pointRadius: 0, pointHoverRadius: 5, pointHoverBackgroundColor: '#ea4335',
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: { ...tooltipConfig, callbacks: { label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}` } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 11 }, maxTicksLimit: 10 } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { font: { size: 11 }, callback: (val) => formatShortCurrency(val) } }
      }
    }
  });
}

// --- Leads Funnel Chart ---
function renderLeadsFunnel(canvasId, leads) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const statusCounts = {
    'Baru': leads.filter(l => l.status === 'Baru').length,
    'Follow Up': leads.filter(l => l.status === 'Follow Up').length,
    'Closing': leads.filter(l => l.status === 'Closing').length,
    'Lost': leads.filter(l => l.status === 'Lost').length,
  };

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(statusCounts),
      datasets: [{
        data: Object.values(statusCounts),
        backgroundColor: ['rgba(99, 102, 241, 0.7)', 'rgba(245, 158, 11, 0.7)', 'rgba(16, 185, 129, 0.7)', 'rgba(239, 68, 68, 0.5)'],
        borderColor: ['#6366f1', '#f59e0b', '#10b981', '#ef4444'],
        borderWidth: 1, borderRadius: 8, barPercentage: 0.6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: { legend: { display: false }, tooltip: { ...tooltipConfig, callbacks: { label: (ctx) => `${ctx.parsed.x} leads` } } },
      scales: {
        x: { grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { font: { size: 11 } } },
        y: { grid: { display: false }, ticks: { font: { size: 12, weight: '500' } } }
      }
    }
  });
}

// --- Platform Spend Distribution (Donut) ---
function renderSpendDistribution(canvasId, summary) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Facebook Ads', 'TikTok Ads', 'Google Ads'],
      datasets: [{
        data: [summary.platforms.facebook.spend, summary.platforms.tiktok.spend, summary.platforms.google.spend],
        backgroundColor: ['rgba(24, 119, 242, 0.8)', 'rgba(0, 242, 234, 0.7)', 'rgba(234, 67, 53, 0.7)'],
        borderColor: ['#1877f2', '#00f2ea', '#ea4335'],
        borderWidth: 2, hoverOffset: 8,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '70%',
      plugins: {
        legend: { position: 'bottom', labels: { padding: 16, usePointStyle: true, pointStyle: 'circle', font: { size: 12 } } },
        tooltip: { ...tooltipConfig, callbacks: {
          label: (ctx) => {
            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
            const pct = ((ctx.parsed / total) * 100).toFixed(1);
            return `${ctx.label}: ${formatCurrency(ctx.parsed)} (${pct}%)`;
          }
        }}
      }
    }
  });
}

// --- Brand Distribution (Donut) ---
function renderBrandDistribution(canvasId, orders) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const brandCounts = {};
  const brandValues = {};
  orders.forEach(o => {
    brandCounts[o.brand] = (brandCounts[o.brand] || 0) + 1;
    brandValues[o.brand] = (brandValues[o.brand] || 0) + o.nilaiCOD;
  });

  const brandColors = {};
  BRANDS.forEach(b => brandColors[b.short] = b.color);

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(brandCounts),
      datasets: [{
        data: Object.values(brandCounts),
        backgroundColor: Object.keys(brandCounts).map(b => (brandColors[b] || '#6366f1') + 'cc'),
        borderColor: Object.keys(brandCounts).map(b => brandColors[b] || '#6366f1'),
        borderWidth: 2, hoverOffset: 6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '65%',
      plugins: {
        legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, pointStyle: 'circle', font: { size: 11 } } },
        tooltip: { ...tooltipConfig, callbacks: {
          label: (ctx) => {
            const brand = ctx.label;
            return `${brand}: ${ctx.parsed} order (${formatCurrency(brandValues[brand] || 0)})`;
          }
        }}
      }
    }
  });
}

// --- Brand Revenue Bar Chart ---
function renderBrandRevenue(canvasId, orders) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const brandValues = {};
  orders.forEach(o => {
    brandValues[o.brand] = (brandValues[o.brand] || 0) + o.nilaiCOD;
  });

  const sorted = Object.entries(brandValues).sort((a, b) => b[1] - a[1]);
  const brandColors = {};
  BRANDS.forEach(b => brandColors[b.short] = b.color);

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sorted.map(s => s[0]),
      datasets: [{
        data: sorted.map(s => s[1]),
        backgroundColor: sorted.map(s => (brandColors[s[0]] || '#6366f1') + 'aa'),
        borderColor: sorted.map(s => brandColors[s[0]] || '#6366f1'),
        borderWidth: 1, borderRadius: 8, barPercentage: 0.6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: { legend: { display: false }, tooltip: { ...tooltipConfig, callbacks: { label: (ctx) => formatCurrency(ctx.parsed.x) } } },
      scales: {
        x: { grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { font: { size: 11 }, callback: (v) => formatShortCurrency(v) } },
        y: { grid: { display: false }, ticks: { font: { size: 12, weight: '500' } } }
      }
    }
  });
}

// --- Leads by Source Chart ---
function renderLeadsBySource(canvasId, leads) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const sources = {};
  leads.forEach(l => { sources[l.source] = (sources[l.source] || 0) + 1; });
  const colors = { 'Facebook Ads': '#1877f2', 'TikTok Ads': '#00f2ea', 'Google Ads': '#ea4335', 'Organic': '#10b981', 'Referral': '#a855f7' };

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(sources),
      datasets: [{
        data: Object.values(sources),
        backgroundColor: Object.keys(sources).map(s => (colors[s] || '#6366f1') + 'cc'),
        borderColor: Object.keys(sources).map(s => colors[s] || '#6366f1'),
        borderWidth: 2, hoverOffset: 6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '65%',
      plugins: {
        legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, pointStyle: 'circle', font: { size: 11 } } },
        tooltip: tooltipConfig,
      }
    }
  });
}

// --- Daily Leads Trend ---
function renderDailyLeadsTrend(canvasId, data) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map(d => d.dateLabel),
      datasets: [
        { label: 'Facebook', data: data.map(d => d.facebook.leads), backgroundColor: 'rgba(24, 119, 242, 0.7)', borderRadius: 4, barPercentage: 0.8 },
        { label: 'TikTok', data: data.map(d => d.tiktok.leads), backgroundColor: 'rgba(0, 242, 234, 0.6)', borderRadius: 4, barPercentage: 0.8 },
        { label: 'Google', data: data.map(d => d.google.leads), backgroundColor: 'rgba(234, 67, 53, 0.6)', borderRadius: 4, barPercentage: 0.8 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', align: 'end', labels: { padding: 16, usePointStyle: true, pointStyle: 'circle', font: { size: 11 } } },
        tooltip: tooltipConfig,
      },
      scales: {
        x: { stacked: true, grid: { display: false }, ticks: { font: { size: 10 }, maxTicksLimit: 10 } },
        y: { stacked: true, grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { font: { size: 11 }, stepSize: 10 } }
      }
    }
  });
}

// --- COGS Breakdown Chart ---
function renderCOGSBreakdown(canvasId, cogsData) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(cogsData).map(k => k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())),
      datasets: [{
        data: Object.values(cogsData),
        backgroundColor: [
          'rgba(99, 102, 241, 0.7)', 'rgba(168, 85, 247, 0.7)', 'rgba(236, 72, 153, 0.7)',
          'rgba(245, 158, 11, 0.7)', 'rgba(6, 182, 212, 0.7)', 'rgba(16, 185, 129, 0.7)',
          'rgba(239, 68, 68, 0.6)', 'rgba(100, 116, 139, 0.6)',
        ],
        borderWidth: 0, hoverOffset: 6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '60%',
      plugins: {
        legend: { position: 'right', labels: { padding: 10, usePointStyle: true, pointStyle: 'circle', font: { size: 11 } } },
        tooltip: { ...tooltipConfig, callbacks: { label: (ctx) => `${ctx.label}: ${formatCurrency(ctx.parsed)}` } }
      }
    }
  });
}

// --- Revenue vs COGS Bar Chart ---
function renderRevenueCOGS(canvasId) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];
  const revenueData =  [28000000, 32000000, 26000000, 38000000, 35000000, 42000000];
  const cogsData =     [9800000, 11200000, 9100000, 13300000, 12250000, 14700000];
  const adSpendData =  [12000000, 14000000, 10000000, 16000000, 15000000, 18000000];

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [
        { label: 'Revenue (COD)', data: revenueData, backgroundColor: 'rgba(16, 185, 129, 0.7)', borderRadius: 6, barPercentage: 0.7 },
        { label: 'COGS (Modal)', data: cogsData, backgroundColor: 'rgba(245, 158, 11, 0.6)', borderRadius: 6, barPercentage: 0.7 },
        { label: 'Ad Spend', data: adSpendData, backgroundColor: 'rgba(99, 102, 241, 0.6)', borderRadius: 6, barPercentage: 0.7 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', align: 'end', labels: { padding: 16, usePointStyle: true, pointStyle: 'circle', font: { size: 11 } } },
        tooltip: { ...tooltipConfig, callbacks: { label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}` } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 12 } } },
        y: { grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { font: { size: 11 }, callback: (val) => formatShortCurrency(val) } }
      }
    }
  });
}

// --- Closing Rate Gauge ---
function renderClosingRateGauge(canvasId, rate) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Closing Rate', 'Remaining'],
      datasets: [{
        data: [rate, 100 - rate],
        backgroundColor: [
          rate >= 30 ? 'rgba(16, 185, 129, 0.8)' : rate >= 15 ? 'rgba(245, 158, 11, 0.8)' : 'rgba(239, 68, 68, 0.8)',
          'rgba(255, 255, 255, 0.05)'
        ],
        borderWidth: 0, circumference: 270, rotation: 225,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '80%',
      plugins: { legend: { display: false }, tooltip: { enabled: false } }
    },
    plugins: [{
      id: 'gaugeText',
      afterDraw(chart) {
        const { ctx, chartArea: { width, height, top } } = chart;
        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f1f5f9';
        ctx.font = "bold 32px 'JetBrains Mono', monospace";
        ctx.fillText(`${rate}%`, width / 2, top + height / 2 + 10);
        ctx.font = "500 13px 'Inter', sans-serif";
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('Closing Rate', width / 2, top + height / 2 + 35);
        ctx.restore();
      }
    }]
  });
}

// --- Order Status Pie ---
function renderOrderStatus(canvasId, orders) {
  destroyChart(canvasId);
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const statusCounts = {};
  orders.forEach(o => { statusCounts[o.status] = (statusCounts[o.status] || 0) + 1; });

  const statusColors = {
    'Dikemas': '#f59e0b',
    'Dikirim': '#6366f1',
    'Delivered': '#10b981',
    'Retur': '#ef4444',
  };

  chartInstances[canvasId] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(statusCounts),
      datasets: [{
        data: Object.values(statusCounts),
        backgroundColor: Object.keys(statusCounts).map(s => (statusColors[s] || '#6366f1') + 'cc'),
        borderColor: Object.keys(statusCounts).map(s => statusColors[s] || '#6366f1'),
        borderWidth: 2, hoverOffset: 6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '65%',
      plugins: {
        legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, pointStyle: 'circle', font: { size: 11 } } },
        tooltip: { ...tooltipConfig, callbacks: { label: (ctx) => `${ctx.label}: ${ctx.parsed} paket` } }
      }
    }
  });
}
