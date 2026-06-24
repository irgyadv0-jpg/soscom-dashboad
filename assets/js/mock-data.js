// ==========================================
// MOCK DATA - Business Dashboard
// Disesuaikan dengan format data real:
// Multi-brand beauty/personal care, COD-based
// Brands: Jevarine, Torrential, Hayhaar, Bali Kultura, Luckymen, Narsis
// ==========================================

const BRANDS = [
  { name: 'JEVARINE OFFICIAL', short: 'Jevarine', color: '#a855f7' },
  { name: 'TORRENTIAL OFFICIAL', short: 'Torrential', color: '#06b6d4' },
  { name: 'HAYHAAR OFFICIAL', short: 'Hayhaar', color: '#ec4899' },
  { name: 'BALI KULTURA OFFICIAL', short: 'Bali Kultura', color: '#f59e0b' },
  { name: 'LUCKYMEN OFFICIAL', short: 'Luckymen', color: '#10b981' },
  { name: 'NARSIS OFFICIAL', short: 'Narsis', color: '#6366f1' },
];

const PRODUCTS = {
  'JEVARINE OFFICIAL': [
    'Jevarine body cream 1 pcs',
    'Jevarine body cream 2 Pcs',
    'Jevarine calming body salve 2 Pcs + v lotion 1 pcs',
    'Jevarine calming body salve 4 Pcs',
    'Jevarine castile body soap 2 Pcs',
    'Jevarine hair mask 1 Pcs',
    'Jevarine hair mask 1 Pcs + Hair Cream 1 Pcs',
    'Jevarine hair mask 1 Pcs + mild shampoo 1 Pcs',
    'Jevarine hair serum 1 Pcs',
    'Jevarine hair serum 2 Pcs',
    'Jevarine hydrating lotion 1 Pcs',
    'Jevarine hydrating lotion 3 Pcs + cream 1 Pcs',
    'Jevarine mild shampoo 1 Pcs',
    'Jevarine shampoo all in one 1 Pcs + mask 1 Pcs',
  ],
  'TORRENTIAL OFFICIAL': [
    'Torrential condimask 1 Pcs',
    'Torrential condimask 1 Pcs + Hair Mist 1 pcs',
    'Torrential condimask 1 Pcs + shampoo hairloss 1 Pcs',
    'Torrential condimask 2 Pcs',
    'Torrential hair serum 1 Pcs',
    'Torrential hair serum 1 Pcs + Hairmist 1 pcs',
    'Torrential Hair Serum 1 pcs + Shampoo hairloss 1 Pcs',
    'Torrential shampoo hairloss 1 Pcs',
  ],
  'HAYHAAR OFFICIAL': [
    'Hayhaar shampoo 1 Pcs',
  ],
  'BALI KULTURA OFFICIAL': [
    'Bali kultura sabun mandi 1 Pcs',
  ],
  'LUCKYMEN OFFICIAL': [
    'Luckymen Hair Powder 2 Pcs',
    'Luckymen Serum 1 pcs + cica moist 1 pcs',
  ],
  'NARSIS OFFICIAL': [
    'Narsis Selene 2 Pcs',
  ],
};

// Kecamatan/cities from real data
const KECAMATAN_LIST = [
  'Tenga', 'Nusaniwe', 'Denpasar Barat', 'Likupang Timur', 'Batang Natal',
  'Bungku Tengah', 'Tamalate', 'Baguala', 'Puuwatu', 'Arso',
  'Tondano Utara', 'Kabaruan', 'Tanimbar Selatan', 'Maulafa', 'Nabire',
  'Heram', 'Pujut', 'Tallo', 'Sungai Kunjang', 'Teluk Ambon',
  'Mantikulore', 'Tumbang Titi', 'Moyo Hulu', 'Tomohon Tengah', 'Walenrang',
  'Alor Tengah Utara', 'Abepura', 'Tomohon Utara', 'Rambatan', 'Bandar Negeri Semuong',
  'Tuminiting', 'Huta Raja Tinggi', 'Barong Tongkok', 'Kema', 'Kotamobagu Barat',
  'Labuhan Badas', 'Alak', 'Latambaga', 'Parigi', 'Atambua Kota',
  'Tanah Tumbuh', 'Biring Kanaya', 'Kesambi', 'Oebobo', 'Panongan',
  'Galela Barat', 'Marisa', 'Siantar Barat', 'Mandobo', 'Malaka Tengah',
  'Seberang Ulu I', 'Bontonompo', 'Nunukan Selatan', 'Lebakgedong', 'Ngamprah',
  'Kabila', 'Kedung Waringin'
];

const NAMA_CUSTOMER = [
  'Rieke Rembet', 'Sien Letelay', 'Muslihin', 'Jian', 'Jamilah Lubis',
  'Nurmin', 'Nurul', 'Susi Lopulalan', 'Haristan', 'Regina Warimelena',
  'Chetsia Tetelepta', 'Herman Djibu', 'Anjas', 'Christin', 'Luther Pigome',
  'Matheusbinur', 'Madlul Hijas', 'Renatry Adelia', 'Yuliana', 'Adriana Pesireron',
  'Muzrah Nurdinkadir', 'Juminem', 'Pasya Hendra', 'Shinta', 'Masnia',
  'Roman', 'Nur Hayati', 'Treis Mamuaja', 'Laurita Ruindungan', 'Hafiz',
  'Rivael Kangihade', 'Nisma Herawati', 'Frederikus Tata', 'Joula Tooy', 'Els Won',
  'Jihan', 'Vani Yulita', 'Musdalifa', 'Ecyy', 'Fidelia Esperansa',
  'Youke Amung', 'Mustafa', 'Kris Jeujanan', 'Mama Iik', 'Delpiana Lubis',
  'Ata Batlolone', 'Mei Dwi Anisa', 'Heri Sumarno', 'Masdanar', 'Iwan Wawan',
  'Sri Dwihastuti', 'Alinda Kha', 'Crista Elwinda', 'Cindra Dewi', 'Dene Sumah',
  'Elminaria Silalahi', 'Hamiyanti Hamid', 'Eventry Mei', 'Gustin', 'Nur Awal Akbar',
  'Ahmad Mappoji', 'Lia', 'Erofita Bonai', 'Doni Prasetyo', 'Winda Sari',
  'Eko Purnomo', 'Fitri Handayani', 'Galih Permana', 'Tuti Wulandari', 'Irfan Maulana'
];

const MOCK_DATA = {
  // --- Ad Spend Data (Daily for last 30 days) ---
  generateAdSpendDaily() {
    const data = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayOfWeek = date.getDay();
      const weekendFactor = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.7 : 1;

      data.push({
        date: date.toISOString().split('T')[0],
        dateLabel: date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
        facebook: {
          spend: Math.round((800000 + Math.random() * 600000) * weekendFactor),
          impressions: Math.round((50000 + Math.random() * 30000) * weekendFactor),
          clicks: Math.round((1200 + Math.random() * 800) * weekendFactor),
          ctr: parseFloat((2.0 + Math.random() * 2.5).toFixed(2)),
          cpc: Math.round(500 + Math.random() * 400),
          leads: Math.round((15 + Math.random() * 20) * weekendFactor),
        },
        tiktok: {
          spend: Math.round((600000 + Math.random() * 500000) * weekendFactor),
          impressions: Math.round((80000 + Math.random() * 50000) * weekendFactor),
          clicks: Math.round((2000 + Math.random() * 1500) * weekendFactor),
          ctr: parseFloat((2.5 + Math.random() * 3.0).toFixed(2)),
          cpc: Math.round(300 + Math.random() * 300),
          leads: Math.round((20 + Math.random() * 25) * weekendFactor),
        },
        google: {
          spend: Math.round((500000 + Math.random() * 400000) * weekendFactor),
          impressions: Math.round((30000 + Math.random() * 20000) * weekendFactor),
          clicks: Math.round((800 + Math.random() * 600) * weekendFactor),
          ctr: parseFloat((2.0 + Math.random() * 2.0).toFixed(2)),
          cpc: Math.round(600 + Math.random() * 500),
          leads: Math.round((10 + Math.random() * 15) * weekendFactor),
        }
      });
    }
    return data;
  },

  // --- Leads Data ---
  generateLeads() {
    const sources = ['Facebook Ads', 'TikTok Ads', 'Google Ads', 'Organic', 'Referral'];
    const statuses = ['Baru', 'Follow Up', 'Closing', 'Lost'];

    return NAMA_CUSTOMER.map((name, idx) => {
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const source = sources[Math.floor(Math.random() * sources.length)];
      const brand = BRANDS[Math.floor(Math.random() * BRANDS.length)];
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));

      return {
        id: `LEAD-${String(idx + 1).padStart(4, '0')}`,
        name,
        phone: `628${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        source,
        brand: brand.short,
        product: PRODUCTS[brand.name][Math.floor(Math.random() * PRODUCTS[brand.name].length)],
        value: Math.round(130000 + Math.random() * 270000),
        status,
        date: date.toISOString().split('T')[0],
        csName: ['CS Rina', 'CS Dewi', 'CS Andi'][Math.floor(Math.random() * 3)],
        notes: status === 'Follow Up' ? 'Menunggu konfirmasi' :
               status === 'Closing' ? 'Deal confirmed' :
               status === 'Lost' ? 'Budget tidak cukup' : 'Lead baru masuk',
        kecamatan: KECAMATAN_LIST[Math.floor(Math.random() * KECAMATAN_LIST.length)]
      };
    });
  },

  // --- Orders/Shipping Data (matching real format) ---
  generateOrders() {
    const statuses = ['Dikemas', 'Dikirim', 'Delivered', 'Retur'];
    const couriers = ['JNE', 'J&T', 'SiCepat', 'AnterAja', 'Ninja Express'];
    const priceCodes = ['(71)', '(73)', '(75)', '(76)'];
    const data = [];

    for (let i = 0; i < 64; i++) {
      const brand = BRANDS[Math.floor(Math.random() * BRANDS.length)];
      const productList = PRODUCTS[brand.name];
      const product = productList[Math.floor(Math.random() * productList.length)];
      const priceCode = priceCodes[Math.floor(Math.random() * priceCodes.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      const codValue = Math.round(130000 + Math.random() * 270000);

      data.push({
        id: `ORD-${String(i + 1).padStart(5, '0')}`,
        customerName: NAMA_CUSTOMER[i % NAMA_CUSTOMER.length],
        phone: `628${Math.floor(1000000000 + Math.random() * 9000000000)}`,
        kodePos: String(10000 + Math.floor(Math.random() * 89999)),
        berat: 1,
        nilaiCOD: codValue,
        product: `${priceCode} ${product}`,
        brand: brand.short,
        brandFull: brand.name,
        kecamatan: KECAMATAN_LIST[Math.floor(Math.random() * KECAMATAN_LIST.length)],
        qty: 1,
        courier: couriers[Math.floor(Math.random() * couriers.length)],
        resi: status !== 'Dikemas' ? `TRK${Math.floor(100000000 + Math.random() * 900000000)}` : '-',
        status,
        date: date.toISOString().split('T')[0],
      });
    }
    return data;
  },

  // --- COGS Template matching real data format ---
  cogsTemplate: {
    columns: [
      'Nama Penerima', 'Alamat Penerima', 'Nomor Telepon', 'Kode Pos',
      'Berat', 'Harga Barang (Jika NON-COD)', 'Nilai COD (Jika COD)',
      'Isi Paketan (Nama Produk)', '*Kelurahan', '*Kecamatan',
      '**Quantity', '*Instruksi Pengiriman'
    ],
    sampleRows: [
      ['Rieke Rembet', 'Paku weru jln Nangka...', '6281356109439', '95355', 1, '', 223500, '(73) Bali kultura sabun mandi 1 Pcs', '', 'Tenga', 1, 'BALI KULTURA OFFICIAL'],
      ['Haristan', 'Jln profesor muhamat...', '6281322444492', '93115', 1, '', 193000, '(73) Hayhaar shampoo 1 Pcs', '', 'Puuwatu', 1, 'HAYHAAR OFFICIAL'],
      ['Renatry Adelia', 'Jln muh jufri 7...', '6282194572432', '90212', 1, '', 159900, '(75) Jevarine body cream 1 pcs', '', 'Tallo', 1, 'JEVARINE OFFICIAL'],
    ]
  },

  // --- Operational Costs ---
  operationalCosts: {
    gaji_cs: 4500000,
    gaji_admin: 4000000,
    gaji_packer: 3500000,
    sewa_gudang: 3000000,
    listrik_internet: 800000,
    packing_supplies: 500000,
    tools_software: 350000,
    lain_lain: 250000
  },

  // --- HPP (Harga Pokok Produk) per brand ---
  // Estimasi HPP rata-rata per brand
  hppPerBrand: {
    'JEVARINE OFFICIAL': 0.35,      // 35% dari harga jual
    'TORRENTIAL OFFICIAL': 0.32,
    'HAYHAAR OFFICIAL': 0.30,
    'BALI KULTURA OFFICIAL': 0.28,
    'LUCKYMEN OFFICIAL': 0.33,
    'NARSIS OFFICIAL': 0.30,
  },

  // --- Summary by Period ---
  getSummary(adSpendData, period = 'all') {
    let filteredData = adSpendData;

    if (period !== 'all') {
      const today = new Date();
      let startDate;

      switch (period) {
        case 'today':
          startDate = new Date(today);
          break;
        case 'yesterday':
          startDate = new Date(today);
          startDate.setDate(startDate.getDate() - 1);
          filteredData = filteredData.filter(d => d.date === startDate.toISOString().split('T')[0]);
          break;
        case '7days':
          startDate = new Date(today);
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30days':
          startDate = new Date(today);
          startDate.setDate(startDate.getDate() - 30);
          break;
        case 'thisMonth':
          startDate = new Date(today.getFullYear(), today.getMonth(), 1);
          break;
      }

      if (period !== 'yesterday') {
        filteredData = filteredData.filter(d => new Date(d.date) >= startDate);
      }
    }

    const totalFB = filteredData.reduce((sum, d) => sum + d.facebook.spend, 0);
    const totalTT = filteredData.reduce((sum, d) => sum + d.tiktok.spend, 0);
    const totalG = filteredData.reduce((sum, d) => sum + d.google.spend, 0);
    const totalSpend = totalFB + totalTT + totalG;

    const totalLeadsFB = filteredData.reduce((sum, d) => sum + d.facebook.leads, 0);
    const totalLeadsTT = filteredData.reduce((sum, d) => sum + d.tiktok.leads, 0);
    const totalLeadsG = filteredData.reduce((sum, d) => sum + d.google.leads, 0);
    const totalLeads = totalLeadsFB + totalLeadsTT + totalLeadsG;

    const totalClicksFB = filteredData.reduce((sum, d) => sum + d.facebook.clicks, 0);
    const totalClicksTT = filteredData.reduce((sum, d) => sum + d.tiktok.clicks, 0);
    const totalClicksG = filteredData.reduce((sum, d) => sum + d.google.clicks, 0);
    const totalClicks = totalClicksFB + totalClicksTT + totalClicksG;

    const totalImpressionsFB = filteredData.reduce((sum, d) => sum + d.facebook.impressions, 0);
    const totalImpressionsTT = filteredData.reduce((sum, d) => sum + d.tiktok.impressions, 0);
    const totalImpressionsG = filteredData.reduce((sum, d) => sum + d.google.impressions, 0);
    const totalImpressions = totalImpressionsFB + totalImpressionsTT + totalImpressionsG;

    return {
      totalSpend,
      totalLeads,
      totalClicks,
      totalImpressions,
      avgCTR: totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : 0,
      avgCPC: totalClicks > 0 ? Math.round(totalSpend / totalClicks) : 0,
      costPerLead: totalLeads > 0 ? Math.round(totalSpend / totalLeads) : 0,
      platforms: {
        facebook: { spend: totalFB, leads: totalLeadsFB, clicks: totalClicksFB, impressions: totalImpressionsFB },
        tiktok: { spend: totalTT, leads: totalLeadsTT, clicks: totalClicksTT, impressions: totalImpressionsTT },
        google: { spend: totalG, leads: totalLeadsG, clicks: totalClicksG, impressions: totalImpressionsG }
      },
      filteredData,
      days: filteredData.length
    };
  }
};

// Initialize data
const adSpendDaily = MOCK_DATA.generateAdSpendDaily();
const leadsData = MOCK_DATA.generateLeads();
const ordersData = MOCK_DATA.generateOrders();
