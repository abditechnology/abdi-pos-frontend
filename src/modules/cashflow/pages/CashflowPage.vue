<template>
  <div class="cashflow-page space-y-4 animate-fade-in">
    <!-- 1. Sleek Compact Header Bar -->
    <div class="cashflow-top-header">
      <div class="header-title-area">
        <div class="title-with-badge">
          <h1 class="page-title">Arus Kas & Biaya Operasional</h1>
          <span class="header-tag-pill">
            <AppIcon name="dollar" :size="12" />
            <span>Buku Kas Toko</span>
          </span>
        </div>
        <p class="page-subtitle">
          Buku kas harian terintegrasi pesanan POS, biaya operasional toko, dan laporan laba rugi.
        </p>
      </div>

      <!-- Action Buttons in Top Right -->
      <div class="header-quick-actions">
        <BaseButton
          variant="secondary"
          size="sm"
          @click="activeTab = 'categories'"
          title="Kelola Master Kategori Kas"
        >
          <template #icon><AppIcon name="settings" :size="14" /></template>
          Kategori
        </BaseButton>

        <BaseButton
          variant="secondary"
          size="sm"
          @click="openRecordModal('in')"
        >
          <template #icon><AppIcon name="arrow-down-left" :size="14" class="text-emerald-600" /></template>
          Catat Uang Masuk
        </BaseButton>

        <BaseButton
          variant="danger"
          size="sm"
          @click="openRecordModal('out')"
        >
          <template #icon><AppIcon name="arrow-up-right" :size="14" /></template>
          Catat Pengeluaran
        </BaseButton>
      </div>
    </div>

    <!-- 2. Compact Control Strip: Outlet & Period Scope -->
    <div class="scope-control-strip base-card card-bordered">
      <div class="scope-left">
        <div class="outlet-select-box">
          <AppIcon name="store" :size="14" class="outlet-icon" />
          <select
            v-model="selectedOutlet"
            class="compact-outlet-select"
            @change="handleFilterChange"
          >
            <option :value="null">Semua Cabang Toko</option>
            <option v-for="o in outletStore.outlets" :key="o.id" :value="o.id">
              {{ o.name }} ({{ o.code }})
            </option>
          </select>
        </div>

        <div class="date-preset-pills">
          <button
            v-for="p in periodPresets"
            :key="p.id"
            type="button"
            class="pill-btn"
            :class="{ active: selectedPeriod === p.id }"
            @click="setPeriod(p.id)"
          >
            {{ p.label }}
          </button>
        </div>
      </div>

      <div class="scope-right">
        <!-- Custom date inputs if custom selected -->
        <div v-if="selectedPeriod === 'custom'" class="custom-date-inputs">
          <input
            v-model="customFrom"
            type="date"
            class="date-input"
            @change="handleFilterChange"
          />
          <span class="date-sep">s/d</span>
          <input
            v-model="customTo"
            type="date"
            class="date-input"
            @change="handleFilterChange"
          />
        </div>

        <button
          type="button"
          class="refresh-btn"
          title="Segarkan Data Kas"
          @click="refreshData"
        >
          <AppIcon name="refresh" :size="14" :spin="cashflowStore.isLoading" />
        </button>
      </div>
    </div>

    <!-- 3. Sleek Compact 5-KPI Status Bar -->
    <div class="compact-kpi-bar base-card card-bordered">
      <!-- 1. Saldo Fisik Laci -->
      <div class="kpi-mini-item">
        <div class="kpi-mini-halo halo-amber">
          <AppIcon name="wallet" :size="16" />
        </div>
        <div class="kpi-mini-body">
          <span class="kpi-mini-label">Saldo Laci Kasir</span>
          <span class="kpi-mini-value font-mono text-amber-700">
            {{ formatRp(cashflowStore.currentCashDrawerBalance) }}
          </span>
          <span class="kpi-mini-sub">Kas fisik di toko</span>
        </div>
      </div>

      <div class="kpi-divider"></div>

      <!-- 2. Uang Masuk -->
      <div class="kpi-mini-item">
        <div class="kpi-mini-halo halo-emerald">
          <AppIcon name="arrow-down-left" :size="16" />
        </div>
        <div class="kpi-mini-body">
          <span class="kpi-mini-label">Total Uang Masuk</span>
          <span class="kpi-mini-value font-mono text-emerald-600">
            +{{ formatRp(cashflowStore.totalInflow) }}
          </span>
          <span class="kpi-mini-sub text-emerald-600">POS + Modal Toko</span>
        </div>
      </div>

      <div class="kpi-divider"></div>

      <!-- 3. Pengeluaran -->
      <div class="kpi-mini-item">
        <div class="kpi-mini-halo halo-rose">
          <AppIcon name="arrow-up-right" :size="16" />
        </div>
        <div class="kpi-mini-body">
          <span class="kpi-mini-label">Total Pengeluaran</span>
          <span class="kpi-mini-value font-mono text-rose-600">
            -{{ formatRp(cashflowStore.totalOutflow) }}
          </span>
          <span class="kpi-mini-sub text-rose-600">Bahan baku & operasional</span>
        </div>
      </div>

      <div class="kpi-divider"></div>

      <!-- 4. Arus Kas Bersih -->
      <div class="kpi-mini-item">
        <div class="kpi-mini-halo halo-blue">
          <AppIcon name="trending-up" :size="16" />
        </div>
        <div class="kpi-mini-body">
          <span class="kpi-mini-label">Net Cashflow</span>
          <span
            class="kpi-mini-value font-mono"
            :class="cashflowStore.netCashflow >= 0 ? 'text-blue-700' : 'text-rose-600'"
          >
            {{ formatRp(cashflowStore.netCashflow) }}
          </span>
          <span class="kpi-mini-sub font-semibold" :class="cashflowStore.netCashflow >= 0 ? 'text-blue-600' : 'text-rose-600'">
            {{ cashflowStore.netCashflow >= 0 ? '● Surplus Kas' : '▲ Defisit Kas' }}
          </span>
        </div>
      </div>

      <div class="kpi-divider"></div>

      <!-- 5. Laba Bersih -->
      <div class="kpi-mini-item">
        <div class="kpi-mini-halo halo-purple">
          <AppIcon name="dollar" :size="16" />
        </div>
        <div class="kpi-mini-body">
          <span class="kpi-mini-label">Laba Bersih Usaha</span>
          <span
            class="kpi-mini-value font-mono font-bold"
            :class="cashflowStore.netProfit >= 0 ? 'text-purple-700' : 'text-rose-600'"
          >
            {{ formatRp(cashflowStore.netProfit) }}
          </span>
          <span class="kpi-mini-sub text-purple-600">
            Margin: {{ cashflowStore.profitLoss?.net_profit?.net_margin_percentage || 0 }}%
          </span>
        </div>
      </div>
    </div>

    <!-- 4. Main Navigation Tabs Bar -->
    <div class="tabs-nav-bar">
      <button
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'ledger' }"
        @click="activeTab = 'ledger'"
      >
        <AppIcon name="receipt" :size="15" />
        <span>Buku Kas & Mutasi Harian</span>
        <span class="tab-badge">{{ cashflowStore.transactions.length }}</span>
      </button>

      <button
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'profit-loss' }"
        @click="activeTab = 'profit-loss'"
      >
        <AppIcon name="chart" :size="15" />
        <span>Laporan Laba Rugi Komprehensif (P&L)</span>
      </button>

      <button
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === 'categories' }"
        @click="activeTab = 'categories'"
      >
        <AppIcon name="tag" :size="15" />
        <span>Kategori Kas & Biaya</span>
        <span class="tab-badge">{{ cashflowStore.categories.length }}</span>
      </button>
    </div>

    <!-- TAB 1: BUKU KAS & MUTASI TRANSAKSI (LEDGER) -->
    <div v-if="activeTab === 'ledger'" class="tab-content-area">
      <!-- Unified Ledger Table Card with Integrated Header Toolbar -->
      <div class="table-card base-card card-bordered">
        <!-- Integrated Header Toolbar -->
        <div class="table-toolbar">
          <div class="search-box">
            <AppIcon name="search" :size="15" class="search-icon" />
            <input
              v-model="searchQuery"
              type="text"
              class="search-input"
              placeholder="Cari catatan biaya atau mutasi kas (misal: sampo, listrik, galon)..."
              @input="handleSearchInput"
            />
          </div>

          <div class="filter-dropdowns">
            <select v-model="filterType" class="sub-filter-select" @change="handleSubFilterChange">
              <option value="all">Semua Jenis Kas</option>
              <option value="in">Hanya Uang Masuk (+)</option>
              <option value="out">Hanya Uang Keluar (-)</option>
            </select>

            <select v-model="filterCategory" class="sub-filter-select" @change="handleSubFilterChange">
              <option value="all">Semua Kategori</option>
              <option v-for="c in cashflowStore.categories" :key="c.id" :value="c.id">
                {{ c.name }}
              </option>
            </select>

            <select v-model="filterMethod" class="sub-filter-select" @change="handleSubFilterChange">
              <option value="all">Semua Metode</option>
              <option value="cash">Kas Laci (Tunai)</option>
              <option value="transfer">Transfer Bank</option>
              <option value="qris">QRIS</option>
              <option value="card">Kartu Debit / EDC</option>
            </select>

            <select v-model="filterSource" class="sub-filter-select" @change="handleSubFilterChange">
              <option value="all">Semua Sumber</option>
              <option value="manual">Input Manual</option>
              <option value="pos_sale">Penjualan POS</option>
              <option value="pos_refund">Refund POS</option>
            </select>
          </div>
        </div>

        <!-- Ledger Data Table -->
        <div class="overflow-x-auto">
          <table class="data-table">
            <thead>
              <tr>
                <th class="text-center w-12">No.</th>
                <th>Waktu Transaksi</th>
                <th>Jenis</th>
                <th>Kategori Kas</th>
                <th class="text-right">Nominal (Rp)</th>
                <th>Sumber Dana / Metode</th>
                <th>Keterangan / Catatan</th>
                <th>Cabang & Kasir</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <!-- Empty State -->
              <tr v-if="cashflowStore.transactions.length === 0">
                <td colspan="9" class="empty-state-cell">
                  <div class="empty-ledger-box">
                    <div class="empty-halo">
                      <AppIcon name="receipt" :size="32" />
                    </div>
                    <h4 class="empty-title">Belum Ada Catatan Mutasi Kas</h4>
                    <p class="empty-desc">
                      Transaksi penjualan dari POS akan otomatis tercatat di sini. Anda juga bisa mencatat pengeluaran operasional toko atau suntikan modal secara manual.
                    </p>
                    <div class="empty-actions">
                      <BaseButton variant="danger" size="sm" @click="openRecordModal('out')">
                        <template #icon><AppIcon name="arrow-up-right" :size="14" /></template>
                        Catat Pengeluaran Pertama
                      </BaseButton>
                      <BaseButton variant="secondary" size="sm" @click="openRecordModal('in')">
                        <template #icon><AppIcon name="arrow-down-left" :size="14" /></template>
                        Catat Uang Masuk
                      </BaseButton>
                    </div>
                  </div>
                </td>
              </tr>

              <!-- Transaction Rows -->
              <tr
                v-for="(tx, index) in cashflowStore.transactions"
                :key="tx.id"
                class="hover:bg-slate-50/80 transition-colors cursor-pointer"
                @click="openDetailModal(tx)"
              >
                <!-- 1. No. (Standarisasi Penomoran) -->
                <td class="text-center font-medium text-slate-500">
                  {{ index + 1 }}
                </td>

                <!-- 2. Waktu -->
                <td class="whitespace-nowrap text-xs font-mono text-slate-600">
                  {{ formatDateTime(tx.transaction_date) }}
                </td>

                <!-- 3. Jenis (In/Out Badge) -->
                <td>
                  <span
                    class="type-tag"
                    :class="tx.type === 'in' ? 'tag-in' : 'tag-out'"
                  >
                    <AppIcon :name="tx.type === 'in' ? 'arrow-down-left' : 'arrow-up-right'" :size="12" />
                    {{ tx.type === 'in' ? 'Masuk' : 'Keluar' }}
                  </span>
                </td>

                <!-- 4. Kategori Kas -->
                <td>
                  <span class="font-semibold text-slate-800 text-xs block">
                    {{ tx.category?.name || 'Kategori Umum' }}
                  </span>
                  <span v-if="tx.source === 'pos_sale'" class="text-[11px] text-blue-600 font-mono">
                    #POS-Sale
                  </span>
                </td>

                <!-- 5. Nominal (Rp) -->
                <td class="text-right whitespace-nowrap">
                  <strong
                    class="font-mono text-sm"
                    :class="tx.type === 'in' ? 'text-emerald-600' : 'text-rose-600'"
                  >
                    {{ tx.type === 'in' ? '+' : '-' }} Rp {{ formatNumber(tx.amount) }}
                  </strong>
                </td>

                <!-- 6. Metode & Sumber -->
                <td>
                  <div class="flex flex-col gap-0.5">
                    <span class="text-xs font-semibold uppercase text-slate-700">
                      {{ formatPaymentMethod(tx.payment_method) }}
                    </span>
                    <span class="text-[11px] text-slate-400">
                      {{ getSourceText(tx.source) }}
                    </span>
                  </div>
                </td>

                <!-- 7. Keterangan / Catatan -->
                <td class="max-w-xs">
                  <span class="text-xs text-slate-700 line-clamp-2">
                    {{ tx.notes || (tx.source === 'pos_sale' ? 'Pendapatan otomatis pesanan POS' : '-') }}
                  </span>
                </td>

                <!-- 8. Cabang & Kasir -->
                <td>
                  <div class="flex flex-col text-xs">
                    <span class="font-medium text-slate-800">{{ tx.outlet?.name || '-' }}</span>
                    <span class="text-[11px] text-slate-400">{{ tx.user?.name || 'Sistem POS' }}</span>
                  </div>
                </td>

                <!-- 9. Aksi -->
                <td class="text-center whitespace-nowrap" @click.stop>
                  <div class="flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      class="row-action-btn view-btn"
                      title="Lihat Detail Mutasi"
                      @click="openDetailModal(tx)"
                    >
                      <AppIcon name="eye" :size="14" />
                    </button>
                    <button
                      v-if="tx.source === 'manual'"
                      type="button"
                      class="row-action-btn del-btn"
                      title="Hapus Transaksi Manual"
                      @click="promptDelete(tx)"
                    >
                      <AppIcon name="trash" :size="14" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 2: LAPORAN LABA RUGI KOMPREHENSIF (PROFIT & LOSS) -->
    <div v-else-if="activeTab === 'profit-loss'" class="space-y-6">
      <div class="pl-layout-grid">
        <!-- Kolom Kiri: Lembar Laporan Keuangan P&L Resmi -->
        <div class="pl-main-column space-y-4">
          <div class="pl-statement-card base-card card-bordered">
            <div class="pl-header">
              <div>
                <span class="pl-eyebrow">LAPORAN LABA RUGI (PROFIT & LOSS STATEMENT)</span>
                <h3 class="pl-title">Performa Finansial & Margin Usaha</h3>
                <p class="pl-period">
                  Periode: {{ formatPeriodRange }} •
                  Cabang: {{ selectedOutletName }}
                </p>
              </div>
            </div>

            <!-- I. PENDAPATAN (REVENUE) -->
            <div class="pl-section">
              <div class="pl-section-title">
                <span>I. PENDAPATAN PENJUALAN (REVENUE)</span>
              </div>
              <div class="pl-row">
                <span class="pl-item-name">Penjualan Kotor POS (Gross Sales)</span>
                <span class="pl-item-val font-mono">Rp {{ formatNumber(plData.revenue?.gross_sales) }}</span>
              </div>
              <div class="pl-row text-rose-600">
                <span class="pl-item-name">Potongan Diskon & Promo Penjualan (-)</span>
                <span class="pl-item-val font-mono">- Rp {{ formatNumber(plData.revenue?.discount_amount) }}</span>
              </div>
              <div class="pl-subtotal-row">
                <strong class="pl-subtotal-name">PENJUALAN BERSIH (NET SALES)</strong>
                <strong class="pl-subtotal-val font-mono text-slate-900">
                  Rp {{ formatNumber(plData.revenue?.net_sales) }}
                </strong>
              </div>
            </div>

            <!-- II. HPP / BEBAN POKOK PENJUALAN (COGS) -->
            <div class="pl-section">
              <div class="pl-section-title">
                <span>II. HARGA POKOK PENJUALAN (HPP / COGS)</span>
              </div>
              <div class="pl-row text-rose-600">
                <span class="pl-item-name">Total Modal HPP Produk Terjual (-)</span>
                <span class="pl-item-val font-mono">- Rp {{ formatNumber(plData.cogs?.total_cogs) }}</span>
              </div>
              <div class="pl-subtotal-row bg-emerald-50/60 border-emerald-200">
                <div class="flex items-center gap-2">
                  <strong class="pl-subtotal-name text-emerald-800">LABA KOTOR (GROSS PROFIT)</strong>
                  <span class="pl-margin-badge bg-emerald-200 text-emerald-800">
                    Margin: {{ plData.gross_profit?.gross_margin_percentage || 0 }}%
                  </span>
                </div>
                <strong class="pl-subtotal-val font-mono text-emerald-700">
                  Rp {{ formatNumber(plData.gross_profit?.amount) }}
                </strong>
              </div>
            </div>

            <!-- III. BEBAN OPERASIONAL (OPEX) -->
            <div class="pl-section">
              <div class="pl-section-title">
                <span>III. BEBAN & PENGELUARAN OPERASIONAL (OPEX)</span>
              </div>

              <div v-if="plExpenses.length === 0" class="pl-row text-slate-400 italic">
                <span>Belum ada catatan pengeluaran operasional pada periode ini</span>
                <span>Rp 0</span>
              </div>

              <div
                v-for="exp in plExpenses"
                :key="exp.category_id"
                class="pl-row"
              >
                <div class="flex items-center gap-2">
                  <span class="pl-item-name">{{ exp.category_name }}</span>
                  <span class="text-[11px] text-slate-400 font-mono">({{ exp.percentage }}%)</span>
                </div>
                <span class="pl-item-val font-mono text-rose-600">- Rp {{ formatNumber(exp.amount) }}</span>
              </div>

              <div class="pl-subtotal-row">
                <strong class="pl-subtotal-name">TOTAL BIAYA OPERASIONAL (OPEX)</strong>
                <strong class="pl-subtotal-val font-mono text-rose-600">
                  - Rp {{ formatNumber(plData.operating_expenses?.total_expenses) }}
                </strong>
              </div>
            </div>

            <!-- IV. PENDAPATAN LAINNYA (OTHER INCOME) -->
            <div class="pl-section" v-if="plData.other_income?.total_other_income > 0">
              <div class="pl-section-title">
                <span>IV. PENDAPATAN DI LUAR OPERASIONAL</span>
              </div>
              <div
                v-for="inc in plData.other_income?.breakdown || []"
                :key="inc.category_id"
                class="pl-row"
              >
                <span class="pl-item-name">{{ inc.category_name }}</span>
                <span class="pl-item-val font-mono text-emerald-600">+ Rp {{ formatNumber(inc.amount) }}</span>
              </div>
              <div class="pl-subtotal-row">
                <strong class="pl-subtotal-name">TOTAL PENDAPATAN LAINNYA</strong>
                <strong class="pl-subtotal-val font-mono text-emerald-600">
                  + Rp {{ formatNumber(plData.other_income?.total_other_income) }}
                </strong>
              </div>
            </div>

            <!-- CARD 1: V. LABA BERSIH OPERASIONAL (NET OPERATING PROFIT) -->
            <div
              class="pl-grand-total"
              :class="(plData.net_profit?.amount ?? 0) >= 0 ? 'pl-total-positive' : 'pl-total-negative'"
            >
              <div class="pl-total-left">
                <div
                  class="pl-total-icon-halo"
                  :class="(plData.net_profit?.amount ?? 0) >= 0 ? 'halo-purple' : 'halo-rose'"
                >
                  <AppIcon :name="(plData.net_profit?.amount ?? 0) >= 0 ? 'trending-up' : 'alert-triangle'" :size="24" />
                </div>
                <div class="pl-total-text">
                  <span class="pl-total-eyebrow">
                    LABA BERSIH USAHA (NET OPERATING PROFIT)
                  </span>
                  <span class="pl-total-formula">
                    Laba Kotor - Beban Operasional + Pendapatan Lain
                  </span>
                </div>
              </div>

              <div class="pl-total-right">
                <div class="pl-total-amount">
                  Rp {{ formatNumber(plData.net_profit?.amount) }}
                </div>
                <span
                  class="pl-margin-pill"
                  :class="(plData.net_profit?.amount ?? 0) >= 0 ? 'margin-positive' : 'margin-negative'"
                >
                  Net Margin: {{ plData.net_profit?.net_margin_percentage || 0 }}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Kolom Kanan: Visualisasi Distribusi Biaya & Analisis -->
        <div class="pl-side-column space-y-4">
          <!-- CARD 2: Alokasi Biaya Terbesar -->
          <div class="side-analytics-card base-card card-bordered card-hover-lift">
            <div class="widget-header">
              <div class="header-titles">
                <div class="header-icon-box halo-rose">
                  <AppIcon name="chart" :size="20" />
                </div>
                <div>
                  <h3 class="widget-title">Distribusi Biaya Terbesar</h3>
                  <p class="widget-subtitle">Komposisi pos pengeluaran toko dari total biaya operasional</p>
                </div>
              </div>
            </div>

            <div class="widget-body">
              <div v-if="plExpenses.length === 0" class="empty-analytics text-center py-6">
                <AppIcon name="receipt" :size="32" class="empty-icon mx-auto mb-2" />
                <p class="empty-title">Belum Ada Biaya Operasional</p>
                <p class="empty-subtitle">Catatan pengeluaran operasional toko akan dianalisis di sini.</p>
              </div>

              <div v-else class="expense-items-list">
                <div
                  v-for="(item, idx) in plExpenses"
                  :key="item.category_id"
                  class="expense-item"
                >
                  <div class="expense-rank-badge">
                    {{ idx + 1 }}
                  </div>

                  <div class="expense-details">
                    <div class="expense-top-row">
                      <span class="expense-name">{{ item.category_name }}</span>
                      <div class="expense-amount-group">
                        <span class="expense-amount">Rp {{ formatNumber(item.amount) }}</span>
                        <span class="expense-percentage-badge">{{ item.percentage }}%</span>
                      </div>
                    </div>

                    <div class="progress-track">
                      <div
                        class="progress-fill progress-fill-rose"
                        :style="{ width: `${Math.min(100, item.percentage)}%` }"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- CARD 3: Breakdown Metode Pembayaran Arus Kas -->
          <div class="side-analytics-card base-card card-bordered card-hover-lift">
            <div class="widget-header">
              <div class="header-titles">
                <div class="header-icon-box halo-blue">
                  <AppIcon name="credit-card" :size="20" />
                </div>
                <div>
                  <h3 class="widget-title">Arus Kas per Jalur Pembayaran</h3>
                  <p class="widget-subtitle">Pemisahan uang tunai laci vs transfer/QRIS toko</p>
                </div>
              </div>
            </div>

            <div class="widget-body">
              <div v-if="!cashflowStore.summary?.inflow_by_method?.length" class="empty-analytics text-center py-6">
                <AppIcon name="credit-card" :size="32" class="empty-icon mx-auto mb-2" />
                <p class="empty-title">Belum Ada Riwayat Pembayaran</p>
                <p class="empty-subtitle">Penerimaan kasir POS dan uang masuk akan otomatis dikelompokkan di sini.</p>
              </div>

              <div v-else class="payment-channels-list">
                <div
                  v-for="method in cashflowStore.summary?.inflow_by_method || []"
                  :key="method.method"
                  class="payment-channel-row"
                >
                  <div class="channel-left">
                    <div class="channel-icon-box" :class="getChannelHaloClass(method.method)">
                      <AppIcon :name="getChannelIcon(method.method)" :size="16" />
                    </div>
                    <div class="channel-info">
                      <span class="channel-name">{{ formatPaymentMethod(method.method) }}</span>
                      <span class="channel-badge">{{ method.count }} transaksi kasir</span>
                    </div>
                  </div>

                  <div class="channel-right">
                    <span class="channel-amount">+ Rp {{ formatNumber(method.amount) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 3: KELOLA KATEGORI KAS & BIAYA -->
    <div v-else-if="activeTab === 'categories'" class="space-y-4">
      <div class="categories-header-row">
        <div>
          <h3 class="categories-title">Master Kategori Arus Kas</h3>
          <p class="categories-subtitle">
            Kategori bawaan sistem otomatis mengelompokkan penjualan POS dan refund. Anda bebas menambahkan kategori kustom operasional salon/resto.
          </p>
        </div>

        <BaseButton variant="primary" size="md" @click="openCategoryModal('out')">
          <template #icon><AppIcon name="plus" :size="16" /></template>
          Tambah Kategori Baru
        </BaseButton>
      </div>

      <div class="categories-layout-grid">
        <!-- Kolom Kategori Pengeluaran (Outflow) -->
        <div class="category-group-card base-card card-bordered">
          <div class="category-group-header">
            <div class="flex items-center gap-2">
              <div class="cat-halo halo-rose">
                <AppIcon name="arrow-up-right" :size="14" />
              </div>
              <h4 class="cat-group-title">Kategori Pengeluaran (Uang Keluar)</h4>
            </div>
            <span class="cat-count-badge badge-rose">
              {{ cashflowStore.outCategories.length }} Kategori
            </span>
          </div>

          <div class="category-items-list">
            <div
              v-for="cat in cashflowStore.outCategories"
              :key="cat.id"
              class="category-item-row"
            >
              <div class="cat-item-left">
                <div class="flex items-center gap-2">
                  <strong class="cat-item-name">{{ cat.name }}</strong>
                  <span v-if="cat.is_system" class="system-badge">
                    Sistem
                  </span>
                </div>
                <p class="cat-item-desc">{{ cat.description || 'Kategori pengeluaran' }}</p>
              </div>

              <div class="cat-item-actions">
                <button
                  type="button"
                  class="cat-action-btn edit-btn"
                  title="Ubah Kategori"
                  @click="editCategory(cat)"
                >
                  <AppIcon name="settings" :size="14" />
                </button>
                <button
                  v-if="!cat.is_system"
                  type="button"
                  class="cat-action-btn del-btn"
                  title="Hapus Kategori"
                  @click="deleteCategory(cat)"
                >
                  <AppIcon name="trash" :size="14" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Kolom Kategori Pemasukan (Inflow) -->
        <div class="category-group-card base-card card-bordered">
          <div class="category-group-header">
            <div class="flex items-center gap-2">
              <div class="cat-halo halo-emerald">
                <AppIcon name="arrow-down-left" :size="14" />
              </div>
              <h4 class="cat-group-title">Kategori Pemasukan (Uang Masuk)</h4>
            </div>
            <span class="cat-count-badge badge-emerald">
              {{ cashflowStore.inCategories.length }} Kategori
            </span>
          </div>

          <div class="category-items-list">
            <div
              v-for="cat in cashflowStore.inCategories"
              :key="cat.id"
              class="category-item-row"
            >
              <div class="cat-item-left">
                <div class="flex items-center gap-2">
                  <strong class="cat-item-name">{{ cat.name }}</strong>
                  <span v-if="cat.is_system" class="system-badge system-pos">
                    Sistem POS
                  </span>
                </div>
                <p class="cat-item-desc">{{ cat.description || 'Kategori pemasukan' }}</p>
              </div>

              <div class="cat-item-actions">
                <button
                  type="button"
                  class="cat-action-btn edit-btn"
                  title="Ubah Kategori"
                  @click="editCategory(cat)"
                >
                  <AppIcon name="settings" :size="14" />
                </button>
                <button
                  v-if="!cat.is_system"
                  type="button"
                  class="cat-action-btn del-btn"
                  title="Hapus Kategori"
                  @click="deleteCategory(cat)"
                >
                  <AppIcon name="trash" :size="14" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <!-- 1. Catat Transaksi Modal (In / Out) -->
    <RecordTransactionModal
      v-model="isRecordModalOpen"
      :initial-type="recordModalInitialType"
      @success="handleRecordSuccess"
      @open-category-modal="openCategoryModal"
    />

    <!-- 2. Kategori Modal -->
    <CashflowCategoryModal
      v-model="isCategoryModalOpen"
      :category-data="selectedCategory"
      :default-type="categoryModalDefaultType"
      @success="handleCategorySuccess"
    />

    <!-- 3. Detail Transaksi Modal -->
    <TransactionDetailModal
      v-model="isDetailModalOpen"
      :transaction="selectedTransaction"
      @delete="confirmDeleteTransaction"
    />

    <!-- 4. Konfirmasi Hapus Modal -->
    <ConfirmModal
      v-model="isDeleteModalOpen"
      title="Hapus Catatan Transaksi Kas?"
      message="Apakah Anda yakin ingin menghapus catatan kas ini? Transaksi yang dihapus akan memengaruhi perhitungan saldo dan laporan laba rugi."
      variant="danger"
      confirm-text="Ya, Hapus Catatan"
      cancel-text="Batal"
      @confirm="executeDeleteTransaction"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useCashflowStore } from '../stores/cashflowStore'
import { useOutletStore } from '../../../shared/stores/outletStore'
import BaseCard from '../../../shared/components/ui/BaseCard.vue'
import BaseButton from '../../../shared/components/ui/BaseButton.vue'
import BaseBadge from '../../../shared/components/ui/BaseBadge.vue'
import ConfirmModal from '../../../shared/components/ui/ConfirmModal.vue'
import AppIcon from '../../../shared/components/icons/AppIcon.vue'
import RecordTransactionModal from '../components/RecordTransactionModal.vue'
import CashflowCategoryModal from '../components/CashflowCategoryModal.vue'
import TransactionDetailModal from '../components/TransactionDetailModal.vue'

const cashflowStore = useCashflowStore()
const outletStore = useOutletStore()

// Active Tab
const activeTab = ref('ledger') // 'ledger', 'profit-loss', 'categories'

// Filter Scope
const selectedOutlet = ref(null)
const selectedPeriod = ref('this-month') // 'today', '7-days', 'this-month', 'last-month', 'custom'
const customFrom = ref('')
const customTo = ref('')

// Sub filters for ledger
const searchQuery = ref('')
const filterType = ref('all')
const filterCategory = ref('all')
const filterMethod = ref('all')
const filterSource = ref('all')

// Modals State
const isRecordModalOpen = ref(false)
const recordModalInitialType = ref('out')

const isCategoryModalOpen = ref(false)
const selectedCategory = ref(null)
const categoryModalDefaultType = ref('out')

const isDetailModalOpen = ref(false)
const selectedTransaction = ref(null)

const isDeleteModalOpen = ref(false)
const transactionToDeleteId = ref(null)

const periodPresets = [
  { id: 'today', label: 'Hari Ini' },
  { id: '7-days', label: '7 Hari Terakhir' },
  { id: 'this-month', label: 'Bulan Ini' },
  { id: 'last-month', label: 'Bulan Lalu' },
  { id: 'custom', label: 'Pilih Tanggal' },
]

onMounted(async () => {
  await outletStore.fetchOutlets()
  setPeriod('this-month')
})

function formatRp(num) {
  return `Rp ${new Intl.NumberFormat('id-ID').format(Number(num) || 0)}`
}

function formatNumber(num) {
  return new Intl.NumberFormat('id-ID').format(Number(num) || 0)
}

function formatDateTime(dt) {
  if (!dt) return '-'
  const d = new Date(dt)
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatPaymentMethod(m) {
  const map = {
    cash: 'Kas Laci (Tunai)',
    transfer: 'Transfer Bank',
    qris: 'QRIS',
    card: 'EDC / Debit',
    ewallet: 'E-Wallet',
  }
  return map[m] || m || 'Kas'
}

function getChannelIcon(method) {
  const m = (method || '').toLowerCase()
  if (m === 'cash') return 'wallet'
  if (m === 'qris') return 'qr'
  if (m === 'card' || m === 'edc') return 'credit-card'
  if (m === 'transfer') return 'dollar'
  return 'credit-card'
}

function getChannelHaloClass(method) {
  const m = (method || '').toLowerCase()
  if (m === 'cash') return 'halo-amber'
  if (m === 'qris') return 'halo-purple'
  if (m === 'transfer') return 'halo-blue'
  if (m === 'card' || m === 'edc') return 'halo-emerald'
  return 'halo-blue'
}

function getSourceText(s) {
  const map = {
    manual: 'Input Manual',
    pos_sale: 'Otomatis POS',
    pos_refund: 'Refund POS',
    capital: 'Modal / Setoran',
  }
  return map[s] || s || 'Manual'
}

const selectedOutletName = computed(() => {
  if (!selectedOutlet.value) return 'Semua Cabang'
  const found = outletStore.outlets.find(o => o.id === selectedOutlet.value)
  return found ? found.name : 'Semua Cabang'
})

const formatPeriodRange = computed(() => {
  if (!cashflowStore.filters.from && !cashflowStore.filters.to) return 'Bulan Ini'
  return `${cashflowStore.filters.from} s/d ${cashflowStore.filters.to}`
})

const plData = computed(() => {
  return cashflowStore.profitLoss || {}
})

const plExpenses = computed(() => {
  return cashflowStore.profitLoss?.operating_expenses?.breakdown || []
})

function setPeriod(periodId) {
  selectedPeriod.value = periodId
  const now = new Date()
  let from = ''
  let to = ''

  if (periodId === 'today') {
    from = now.toISOString().slice(0, 10)
    to = now.toISOString().slice(0, 10)
  } else if (periodId === '7-days') {
    const past = new Date(now.getTime() - 6 * 86400000)
    from = past.toISOString().slice(0, 10)
    to = now.toISOString().slice(0, 10)
  } else if (periodId === 'this-month') {
    const y = now.getFullYear()
    const m = now.getMonth()
    from = new Date(y, m, 1).toISOString().slice(0, 10)
    to = new Date(y, m + 1, 0).toISOString().slice(0, 10)
  } else if (periodId === 'last-month') {
    const y = now.getFullYear()
    const m = now.getMonth() - 1
    from = new Date(y, m, 1).toISOString().slice(0, 10)
    to = new Date(y, m + 1, 0).toISOString().slice(0, 10)
  } else if (periodId === 'custom') {
    if (!customFrom.value) customFrom.value = now.toISOString().slice(0, 10)
    if (!customTo.value) customTo.value = now.toISOString().slice(0, 10)
    from = customFrom.value
    to = customTo.value
  }

  cashflowStore.filters.from = from
  cashflowStore.filters.to = to
  cashflowStore.filters.outlet_id = selectedOutlet.value

  cashflowStore.fetchAllData()
}

function handleFilterChange() {
  if (selectedPeriod.value === 'custom') {
    cashflowStore.filters.from = customFrom.value
    cashflowStore.filters.to = customTo.value
  }
  cashflowStore.filters.outlet_id = selectedOutlet.value
  cashflowStore.fetchAllData()
}

function handleSubFilterChange() {
  cashflowStore.filters.type = filterType.value
  cashflowStore.filters.category_id = filterCategory.value
  cashflowStore.filters.payment_method = filterMethod.value
  cashflowStore.filters.source = filterSource.value
  cashflowStore.fetchTransactions()
}

let searchTimer = null
function handleSearchInput() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    cashflowStore.filters.search = searchQuery.value.trim()
    cashflowStore.fetchTransactions()
  }, 350)
}

function refreshData() {
  cashflowStore.fetchAllData()
}

// Modal Handlers
function openRecordModal(type = 'out') {
  recordModalInitialType.value = type
  isRecordModalOpen.value = true
}

function handleRecordSuccess() {
  isRecordModalOpen.value = false
}

function openCategoryModal(type = 'out') {
  selectedCategory.value = null
  categoryModalDefaultType.value = type
  isCategoryModalOpen.value = true
}

function editCategory(cat) {
  selectedCategory.value = { ...cat }
  isCategoryModalOpen.value = true
}

function handleCategorySuccess() {
  isCategoryModalOpen.value = false
}

async function deleteCategory(cat) {
  if (confirm(`Hapus kategori "${cat.name}"?`)) {
    await cashflowStore.deleteCategory(cat.id)
  }
}

function openDetailModal(tx) {
  selectedTransaction.value = tx
  isDetailModalOpen.value = true
}

function promptDelete(tx) {
  transactionToDeleteId.value = tx.id
  isDeleteModalOpen.value = true
}

function confirmDeleteTransaction(id) {
  isDetailModalOpen.value = false
  transactionToDeleteId.value = id
  isDeleteModalOpen.value = true
}

async function executeDeleteTransaction() {
  if (transactionToDeleteId.value) {
    await cashflowStore.deleteTransaction(transactionToDeleteId.value)
    isDeleteModalOpen.value = false
    transactionToDeleteId.value = null
  }
}
</script>

<style scoped>
.cashflow-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 1. Sleek Compact Header Bar */
.cashflow-top-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.header-title-area {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.title-with-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.page-title {
  font-size: 20px;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.02em;
  margin: 0;
}

.header-tag-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  background-color: #ecfdf5;
  color: #047857;
  border-radius: var(--radius-full);
  font-size: 11px;
  font-weight: 700;
  border: 1px solid #a7f3d0;
}

.page-subtitle {
  font-size: 12px;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.4;
}

.header-quick-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

/* 2. Compact Control Strip */
.scope-control-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  background-color: #ffffff;
  border-radius: var(--radius-lg);
  gap: 12px;
  flex-wrap: wrap;
}

.scope-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.scope-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.outlet-select-box {
  display: flex;
  align-items: center;
  gap: 6px;
}

.outlet-icon {
  color: var(--text-muted);
}

.compact-outlet-select {
  height: 32px;
  padding: 0 10px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  background-color: var(--slate-50);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-main);
  outline: none;
  cursor: pointer;
}

.date-preset-pills {
  display: flex;
  gap: 3px;
  background-color: var(--slate-100);
  padding: 2px;
  border-radius: var(--radius-md);
}

.pill-btn {
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-secondary);
  border: none;
  background: transparent;
  cursor: pointer;
  transition: all var(--duration-fast) ease;
}

.pill-btn:hover {
  color: var(--text-main);
}

.pill-btn.active {
  background-color: #ffffff;
  color: var(--primary-700);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}

.custom-date-inputs {
  display: flex;
  align-items: center;
  gap: 5px;
}

.date-sep {
  font-size: 11px;
  color: var(--text-muted);
}

.date-input {
  height: 30px;
  padding: 0 6px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  font-size: 11.5px;
  color: var(--text-main);
}

.refresh-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  background-color: #ffffff;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--duration-fast) ease;
}

.refresh-btn:hover {
  background-color: var(--slate-50);
  color: var(--primary-600);
}

/* 3. Sleek Compact 5-KPI Status Bar */
.compact-kpi-bar {
  display: flex;
  align-items: center;
  padding: 8px 14px;
  background-color: #ffffff;
  border-radius: var(--radius-lg);
  overflow-x: auto;
}

.kpi-mini-item {
  flex: 1;
  min-width: 175px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 12px;
}

.kpi-divider {
  width: 1px;
  height: 32px;
  background-color: var(--border-app);
  flex-shrink: 0;
}

.kpi-mini-halo {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.halo-amber {
  background-color: #fef3c7;
  color: #d97706;
}

.halo-emerald {
  background-color: #d1fae5;
  color: #059669;
}

.halo-rose {
  background-color: #ffe4e6;
  color: #e11d48;
}

.halo-blue {
  background-color: #e0f2fe;
  color: #0284c7;
}

.halo-purple {
  background-color: #ede9fe;
  color: #7c3aed;
}

.kpi-mini-body {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.kpi-mini-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  white-space: nowrap;
}

.kpi-mini-value {
  font-size: 15px;
  font-weight: 800;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.kpi-mini-sub {
  font-size: 10.5px;
  color: var(--text-muted);
  white-space: nowrap;
}

/* 4. Tabs Nav Bar */
.tabs-nav-bar {
  display: flex;
  gap: 8px;
  border-bottom: 2px solid var(--border-app);
  padding-bottom: 2px;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  border: none;
  background: transparent;
  cursor: pointer;
  position: relative;
  transition: all var(--duration-fast) ease;
}

.tab-btn:hover {
  color: var(--text-main);
}

.tab-btn.active {
  color: var(--primary-600);
}

.tab-btn.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background-color: var(--primary-600);
  border-radius: var(--radius-full);
}

.tab-badge {
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: var(--radius-full);
  background-color: var(--slate-100);
  color: var(--text-muted);
}

.tab-btn.active .tab-badge {
  background-color: var(--primary-100);
  color: var(--primary-700);
}

.tab-content-area {
  min-width: 0;
}

/* 5. Integrated Table Toolbar (Inside Table Card) */
.table-card {
  border-radius: var(--radius-xl);
  background-color: #ffffff;
  overflow: hidden;
}

.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid var(--border-app);
  gap: 12px;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 220px;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.search-input {
  width: 100%;
  height: 34px;
  padding: 0 10px 0 32px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  font-size: 12.5px;
  color: var(--text-main);
  outline: none;
  background-color: var(--slate-50);
}

.search-input:focus {
  background-color: #ffffff;
  border-color: var(--primary-500);
}

.filter-dropdowns {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.sub-filter-select {
  height: 34px;
  padding: 0 8px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-app);
  background-color: #ffffff;
  font-size: 12px;
  color: var(--text-main);
  outline: none;
  cursor: pointer;
}

/* 6. Empty State in Table (Centered & Clean) */
.empty-state-cell {
  padding: 48px 24px !important;
  text-align: center !important;
  background-color: #ffffff;
}

.empty-ledger-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  max-width: 480px;
  margin: 0 auto;
  text-align: center;
}

.empty-halo {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-full);
  background-color: var(--slate-100);
  color: var(--slate-400);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.empty-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--slate-800);
  margin-bottom: 6px;
}

.empty-desc {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: 18px;
}

.empty-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

/* Data Table */
.table-card {
  border-radius: var(--radius-xl);
  background-color: #ffffff;
  overflow: hidden;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.data-table th {
  padding: 13px 16px;
  background-color: var(--slate-50);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-app);
}

.data-table td {
  padding: 13px 16px;
  border-bottom: 1px solid var(--border-app);
  font-size: 13px;
  color: var(--text-main);
  vertical-align: middle;
}

.type-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: var(--radius-md);
  font-size: 11.5px;
  font-weight: 700;
}

.tag-in {
  background-color: #d1fae5;
  color: #047857;
}

.tag-out {
  background-color: #fee2e2;
  color: #b91c1c;
}

.row-action-btn {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-md);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-app);
  background-color: #ffffff;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--duration-fast) ease;
}

.row-action-btn:hover {
  background-color: var(--slate-50);
}

.del-btn:hover {
  background-color: #fee2e2;
  color: #b91c1c;
  border-color: #fecaca;
}

/* Profit & Loss Sheet */
.pl-statement-card {
  padding: 24px;
  background-color: #ffffff;
  border-radius: var(--radius-xl);
}

.pl-header {
  padding-bottom: 16px;
  border-bottom: 2px solid var(--border-app);
  margin-bottom: 20px;
}

.pl-eyebrow {
  font-size: 11px;
  font-weight: 800;
  color: var(--primary-700);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.pl-title {
  font-size: 20px;
  font-weight: 800;
  color: var(--text-main);
  margin-top: 2px;
}

.pl-period {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.pl-section {
  margin-bottom: 20px;
}

.pl-section-title {
  font-size: 12px;
  font-weight: 800;
  color: var(--text-muted);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--slate-100);
  margin-bottom: 8px;
}

.pl-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 7px 8px;
  font-size: 13px;
  color: var(--text-main);
  border-radius: var(--radius-md);
}

.pl-row:hover {
  background-color: var(--slate-50);
}

.pl-subtotal-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-radius: var(--radius-lg);
  background-color: var(--slate-100);
  margin-top: 8px;
  font-size: 13.5px;
}

.pl-margin-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: var(--radius-md);
}

/* Profit & Loss 2-Column Responsive Layout */
.pl-layout-grid {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  gap: 24px;
  align-items: start;
}

@media (max-width: 1024px) {
  .pl-layout-grid {
    grid-template-columns: 1fr;
  }
}

.pl-main-column,
.pl-side-column {
  min-width: 0;
}

/* CARD 1: Laba Bersih Usaha (Net Operating Profit) Grand Total Banner */
.pl-grand-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 22px 24px;
  border-radius: var(--radius-xl);
  margin-top: 24px;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
  transition: all var(--duration-fast) var(--ease-spring);
  flex-wrap: wrap;
  gap: 16px;
}

.pl-grand-total.pl-total-positive {
  background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
  border: 2px solid #c4b5fd;
}

.pl-grand-total.pl-total-negative {
  background: linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%);
  border: 2px solid #fecdd3;
}

.pl-total-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.pl-total-icon-halo {
  width: 50px;
  height: 50px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pl-total-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.pl-total-eyebrow {
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.pl-total-positive .pl-total-eyebrow {
  color: #5b21b6;
}

.pl-total-negative .pl-total-eyebrow {
  color: #9f1239;
}

.pl-total-formula {
  font-size: 12px;
  color: var(--text-secondary);
}

.pl-total-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.pl-total-amount {
  font-family: monospace;
  font-size: 26px;
  font-weight: 800;
  line-height: 1.2;
}

.pl-total-positive .pl-total-amount {
  color: #6b21a8;
}

.pl-total-negative .pl-total-amount {
  color: #be123c;
}

.pl-margin-pill {
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  display: inline-flex;
  align-items: center;
}

.margin-positive {
  background-color: #ddd6fe;
  color: #5b21b6;
}

.margin-negative {
  background-color: #fecdd3;
  color: #9f1239;
}

/* CARDS 2 & 3: Side Analytics Card (Consistent Widget Layout) */
.side-analytics-card {
  background-color: var(--bg-surface);
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.widget-header {
  padding: 18px 20px;
  border-bottom: 1px solid var(--slate-100);
}

.header-titles {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-icon-box {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.widget-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-main);
  line-height: 1.3;
}

.widget-subtitle {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

.widget-body {
  padding: 16px 20px;
}

.empty-analytics {
  padding: 24px 16px;
  text-align: center;
}

.empty-icon {
  color: var(--slate-300);
}

.empty-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--slate-700);
}

.empty-subtitle {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 2px;
}

/* CARD 2: Distribusi Biaya Terbesar Styles */
.expense-items-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.expense-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
}

.expense-rank-badge {
  width: 26px;
  height: 26px;
  border-radius: var(--radius-full);
  background-color: #fee2e2;
  color: #b91c1c;
  font-size: 11.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.expense-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.expense-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.expense-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-main);
}

.expense-amount-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.expense-amount {
  font-family: monospace;
  font-size: 13px;
  font-weight: 700;
  color: #b91c1c;
}

.expense-percentage-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: var(--radius-full);
  background-color: #ffe4e6;
  color: #be123c;
}

.progress-track {
  width: 100%;
  height: 6px;
  background-color: var(--slate-100);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.8s var(--ease-spring);
}

.progress-fill-rose {
  background: linear-gradient(90deg, #f43f5e 0%, #e11d48 100%);
}

/* CARD 3: Arus Kas per Jalur Pembayaran Styles */
.payment-channels-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.payment-channel-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background-color: var(--slate-50);
  border: 1px solid var(--border-app);
  border-radius: var(--radius-lg);
  transition: all var(--duration-fast) var(--ease-spring);
}

.payment-channel-row:hover {
  background-color: #ffffff;
  border-color: var(--primary-300);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.channel-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.channel-icon-box {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.channel-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.channel-name {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text-main);
  text-transform: uppercase;
}

.channel-badge {
  font-size: 11px;
  color: var(--text-muted);
}

.channel-right {
  display: flex;
  align-items: center;
}

.channel-amount {
  font-family: monospace;
  font-size: 13.5px;
  font-weight: 800;
  color: #047857;
}

/* TAB 3: Master Kategori Arus Kas Styles */
.categories-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.categories-title {
  font-size: 16px;
  font-weight: 800;
  color: var(--text-main);
}

.categories-subtitle {
  font-size: 12.5px;
  color: var(--text-secondary);
  margin-top: 2px;
  max-width: 640px;
}

.categories-layout-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

@media (max-width: 850px) {
  .categories-layout-grid {
    grid-template-columns: 1fr;
  }
}

.category-group-card {
  padding: 18px 20px;
  background-color: #ffffff;
  border-radius: var(--radius-xl);
}

.category-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--slate-100);
  margin-bottom: 12px;
}

.cat-halo {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cat-group-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-main);
}

.cat-count-badge {
  font-size: 11.5px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: var(--radius-full);
}

.badge-rose {
  background-color: #ffe4e6;
  color: #be123c;
}

.badge-emerald {
  background-color: #d1fae5;
  color: #047857;
}

.category-items-list {
  display: flex;
  flex-direction: column;
}

.category-item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--slate-100);
}

.category-item-row:last-child {
  border-bottom: none;
}

.cat-item-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cat-item-name {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-main);
}

.system-badge {
  font-size: 10px;
  font-weight: 700;
  background-color: var(--slate-100);
  color: var(--slate-500);
  padding: 1px 6px;
  border-radius: var(--radius-sm);
}

.system-pos {
  background-color: #d1fae5;
  color: #047857;
}

.cat-item-desc {
  font-size: 11.5px;
  color: var(--text-muted);
}

.cat-item-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.cat-action-btn {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-md);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-app);
  background-color: #ffffff;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--duration-fast) ease;
}

.cat-action-btn:hover {
  background-color: var(--slate-50);
  color: var(--text-main);
}

.cat-action-btn.del-btn:hover {
  background-color: #fee2e2;
  color: #b91c1c;
  border-color: #fecaca;
}
</style>
