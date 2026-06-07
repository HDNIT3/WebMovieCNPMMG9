import { useState, useEffect, useCallback } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  BarElement, LineElement, PointElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import {
  getOverview,
  getRevenue,
  getTickets,
  getUsers,
  getTopMoviesFavorite,
  getTopMoviesTickets,
} from '../../services/statistics.api.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler)

function fmt(n) {
  if (n == null) return '—'
  return Number(n).toLocaleString('vi-VN')
}
function fmtMoney(n) {
  if (n == null) return '—'
  return Number(n).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })
}
function fmtMoneyShort(n) {
  if (!n) return '0'
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return String(n)
}

function defaultRange(period) {
  const today = new Date()
  const to = today.toISOString().slice(0, 10)
  if (period === 'year') return { from: new Date(today.getFullYear() - 4, 0, 1).toISOString().slice(0, 10), to }
  if (period === 'month') return { from: new Date(today.getFullYear(), today.getMonth() - 11, 1).toISOString().slice(0, 10), to }
  return { from: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29).toISOString().slice(0, 10), to }
}

const TOOLTIP_BASE = { backgroundColor: 'rgba(15,23,42,0.95)', cornerRadius: 10, padding: 10 }
const SCALE_X = { grid: { display: false }, ticks: { color: '#64748b', font: { size: 10 } } }
const SCALE_Y = { grid: { color: 'rgba(100,116,139,0.08)' }, ticks: { color: '#64748b', font: { size: 10 } }, beginAtZero: true }

function miniOpts(yCallback) {
  return {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { ...TOOLTIP_BASE, callbacks: yCallback ? { label: yCallback } : undefined } },
    scales: { x: SCALE_X, y: { ...SCALE_Y, ticks: { ...SCALE_Y.ticks, callback: yCallback ? (v) => fmtMoneyShort(v) : undefined } } },
  }
}

function miniOptsLegend() {
  return {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: true, position: 'top', labels: { color: '#64748b', font: { size: 11 } } }, tooltip: TOOLTIP_BASE },
    scales: { x: SCALE_X, y: SCALE_Y },
  }
}

function miniOptsHoriz() {
  return {
    responsive: true, maintainAspectRatio: false, indexAxis: 'y',
    plugins: { legend: { display: false }, tooltip: TOOLTIP_BASE },
    scales: {
      x: { grid: { color: 'rgba(100,116,139,0.08)' }, ticks: { color: '#64748b', font: { size: 10 } }, beginAtZero: true },
      y: { grid: { display: false }, ticks: { color: '#64748b', font: { size: 10 } } },
    },
  }
}

function KpiCard({ icon, label, value, sub, color }) {
  return (
    <div className="st-kpi-card" style={{ '--c': color }}>
      <div className="st-kpi-icon">{icon}</div>
      <div className="st-kpi-body">
        <p className="st-kpi-label">{label}</p>
        <p className="st-kpi-value">{value}</p>
        {sub && <p className="st-kpi-sub">{sub}</p>}
      </div>
    </div>
  )
}

function PeriodFilter({ period, from, to, onPeriod, onFrom, onTo }) {
  return (
    <div className="st-filter-bar">
      <div className="st-pills">
        {[['day', 'Ngày'], ['month', 'Tháng'], ['year', 'Năm']].map(([p, label]) => (
          <button key={p} type="button" className={`st-pill ${period === p ? 'active' : ''}`} onClick={() => onPeriod(p)}>{label}</button>
        ))}
      </div>
      <div className="st-dates">
        <label>Từ</label>
        <input type="date" value={from} onChange={(e) => onFrom(e.target.value)} className="st-date-input" />
        <label>Đến</label>
        <input type="date" value={to} onChange={(e) => onTo(e.target.value)} className="st-date-input" />
      </div>
    </div>
  )
}

function LimitPills({ value, onChange }) {
  return (
    <div className="st-pills">
      {[5, 10, 20].map((n) => (
        <button key={n} type="button" className={`st-pill ${value === n ? 'active' : ''}`} onClick={() => onChange(n)}>Top {n}</button>
      ))}
    </div>
  )
}

function Card({ title, icon, action, children }) {
  return (
    <div className="st-card">
      <div className="st-card-header">
        <span>{icon}</span><h3>{title}</h3>
        {action && <div className="st-card-action">{action}</div>}
      </div>
      <div className="st-card-body">{children}</div>
    </div>
  )
}

function Spinner() {
  return <div className="st-loading"><div className="st-spinner" /><p>Đang tải...</p></div>
}

function Empty({ msg = 'Không có dữ liệu.' }) {
  return <div className="st-empty"><span>📭</span><p>{msg}</p></div>
}

function MovieTable({ items, valueKey, valueLabel, valueFmt }) {
  return (
    <div className="st-table-wrap">
      <table className="st-table">
        <thead>
          <tr><th>#</th><th>Phim</th><th>Trạng thái</th><th>{valueLabel}</th><th>Đánh giá TB</th></tr>
        </thead>
        <tbody>
          {items.map((m, i) => (
            <tr key={i} className={i < 3 ? 'top-row' : ''}>
              <td className="rank-cell">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</td>
              <td>
                <div className="movie-cell">
                  {m.posterUrl && <img src={m.posterUrl} alt={m.title} className="movie-thumb" />}
                  <span className="movie-title">{m.title}</span>
                </div>
              </td>
              <td><span className={`st-badge ${m.status === 'NOW_SHOWING' ? 'badge-green' : 'badge-amber'}`}>{m.status}</span></td>
              <td><strong className={valueKey === 'favoriteCount' ? 'val-rose' : 'val-amber'}>{valueFmt(m[valueKey])}</strong></td>
              <td>
                <div className="rating-cell">
                  <span className="stars">{'★'.repeat(Math.round(m.avgRating || 0))}{'☆'.repeat(5 - Math.round(m.avgRating || 0))}</span>
                  <span className="rating-num">{(m.avgRating || 0).toFixed(1)}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const TABS = [
  { id: 'overview', label: 'Tổng quan', icon: '🏠' },
  { id: 'users', label: 'Người dùng', icon: '👥' },
  { id: 'favorite', label: 'Top Yêu thích', icon: '❤️' },
  { id: 'top-tickets', label: 'Top Bán vé', icon: '🏆' },
]

export default function AdminStatistics() {
  const [tab, setTab] = useState('overview')

  // --- Overview state ---
  const [overview, setOverview] = useState(null)
  const [ovLoading, setOvLoading] = useState(true)
  // Mini charts on overview tab
  const [ovRevenue, setOvRevenue] = useState(null)
  const [ovTickets, setOvTickets] = useState(null)
  const [ovUsers, setOvUsers] = useState(null)
  const [ovFav, setOvFav] = useState(null)
  const [ovTopTik, setOvTopTik] = useState(null)
  const [ovChartsLoading, setOvChartsLoading] = useState(true)

  // --- Users tab state ---
  const [usrPeriod, setUsrPeriod] = useState('month')
  const [usrFrom, setUsrFrom] = useState(() => defaultRange('month').from)
  const [usrTo, setUsrTo] = useState(() => defaultRange('month').to)
  const [usrData, setUsrData] = useState(null)
  const [usrLoading, setUsrLoading] = useState(false)

  // --- Top Favorite state ---
  const [favLimit, setFavLimit] = useState(10)
  const [favData, setFavData] = useState(null)
  const [favLoading, setFavLoading] = useState(false)

  // --- Top Tickets state ---
  const [tikLimit, setTikLimit] = useState(10)
  const [tikData, setTikData] = useState(null)
  const [tikLoading, setTikLoading] = useState(false)

  // Load overview + all mini-chart data in parallel
  useEffect(() => {
    setOvLoading(true)
    setOvChartsLoading(true)
    const range6m = defaultRange('month')

    const settled = (r) => (r.status === 'fulfilled' ? r.value : null)

    Promise.allSettled([
      getOverview(),
      getRevenue({ period: 'month', ...range6m }),
      getTickets({ period: 'month', ...range6m }),
      getUsers({ period: 'month', ...range6m }),
      getTopMoviesFavorite({ limit: 5 }),
      getTopMoviesTickets({ limit: 5 }),
    ]).then(([ov, rev, tik, usr, fav, topTik]) => {
      setOverview(settled(ov))
      setOvRevenue(settled(rev))
      setOvTickets(settled(tik))
      setOvUsers(settled(usr))
      setOvFav(settled(fav))
      setOvTopTik(settled(topTik))
    }).finally(() => {
      setOvLoading(false)
      setOvChartsLoading(false)
    })
  }, [])

  const fetchUsers = useCallback(() => {
    setUsrLoading(true)
    getUsers({ period: usrPeriod, from: usrFrom, to: usrTo })
      .then(setUsrData).catch(() => setUsrData(null)).finally(() => setUsrLoading(false))
  }, [usrPeriod, usrFrom, usrTo])

  useEffect(() => { if (tab === 'users') fetchUsers() }, [tab, fetchUsers])

  const handleUsrPeriod = (p) => { const r = defaultRange(p); setUsrPeriod(p); setUsrFrom(r.from); setUsrTo(r.to) }

  useEffect(() => {
    if (tab !== 'favorite') return
    setFavLoading(true)
    getTopMoviesFavorite({ limit: favLimit }).then(setFavData).catch(() => setFavData(null)).finally(() => setFavLoading(false))
  }, [tab, favLimit])

  useEffect(() => {
    if (tab !== 'top-tickets') return
    setTikLoading(true)
    getTopMoviesTickets({ limit: tikLimit }).then(setTikData).catch(() => setTikData(null)).finally(() => setTikLoading(false))
  }, [tab, tikLimit])

  // ── Render: Overview Tab ─────────────────────────────────────────────────
  const renderOverview = () => {
    const revItems = ovRevenue?.items || []
    const tikItems = ovTickets?.items || []

    const regItems = ovUsers?.registerItems || []
    const logItems = ovUsers?.loginItems || []
    const allUsrLabels = Array.from(new Set([...regItems.map((r) => r.label), ...logItems.map((r) => r.label)])).sort()
    const regMap = Object.fromEntries(regItems.map((r) => [r.label, r.newUsers]))
    const logMap = Object.fromEntries(logItems.map((r) => [r.label, r.loginCount]))

    const favItems = Array.isArray(ovFav) ? ovFav : []
    const topTikItems = Array.isArray(ovTopTik) ? ovTopTik : []

    const getRankColor = (i, alpha) => {
      const palettes = [['rgba(245,158,11,0.2)', 'rgba(245,158,11,1)'], ['rgba(100,116,139,0.2)', 'rgba(100,116,139,1)'], ['rgba(180,83,9,0.15)', 'rgba(180,83,9,1)']]
      if (i < 3) return alpha ? palettes[i][0] : palettes[i][1]
      return alpha ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,1)'
    }

    return (
      <>
        {/* KPI Cards */}
        {ovLoading ? <Spinner /> : (
          <div className="st-kpi-grid">
            <KpiCard icon="💰" label="Tổng doanh thu" value={fmtMoney(overview?.totalRevenue)} sub={`${fmt(overview?.totalBookings)} đơn PAID`} color="#6366f1" />
            <KpiCard icon="🎟️" label="Vé đã bán" value={fmt(overview?.totalTicketsSold)} sub="PAID & CHECKED_IN" color="#10b981" />
            <KpiCard icon="👥" label="Người dùng hoạt động" value={fmt(overview?.totalActiveUsers)} sub="Tài khoản ACTIVE" color="#f59e0b" />
            <KpiCard icon="🛒" label="Đơn đặt vé" value={fmt(overview?.totalBookings)} sub="Tổng đơn PAID" color="#f43f5e" />
          </div>
        )}

        {ovChartsLoading ? <Spinner /> : (
          <>
            {/* Row 1: Revenue + Tickets */}
            <div className="st-chart-row">
              <Card title="Doanh thu 12 tháng gần nhất" icon="💰">
                {revItems.length === 0 ? <Empty /> : (
                  <div style={{ height: 220 }}>
                    <Line
                      data={{
                        labels: revItems.map((r) => r.label),
                        datasets: [{
                          label: 'Doanh thu',
                          data: revItems.map((r) => r.totalRevenue),
                          backgroundColor: 'rgba(99,102,241,0.12)',
                          borderColor: 'rgba(99,102,241,1)',
                          borderWidth: 2, fill: true, tension: 0.4,
                          pointBackgroundColor: 'rgba(99,102,241,1)', pointRadius: 3,
                        }],
                      }}
                      options={miniOpts((ctx) => `  ${fmtMoney(ctx.raw)}`)}
                    />
                  </div>
                )}
              </Card>

              <Card title="Vé đã bán 12 tháng gần nhất" icon="🎟️">
                {tikItems.length === 0 ? <Empty /> : (
                  <div style={{ height: 220 }}>
                    <Bar
                      data={{
                        labels: tikItems.map((r) => r.label),
                        datasets: [{
                          label: 'Số vé',
                          data: tikItems.map((r) => r.ticketCount),
                          backgroundColor: 'rgba(16,185,129,0.18)',
                          borderColor: 'rgba(16,185,129,1)',
                          borderWidth: 2, borderRadius: 5,
                        }],
                      }}
                      options={miniOpts()}
                    />
                  </div>
                )}
              </Card>
            </div>

            {/* Row 2: Users */}
            <Card title="Người dùng đăng ký & đăng nhập 12 tháng" icon="👥">
              {allUsrLabels.length === 0 ? <Empty /> : (
                <div style={{ height: 220 }}>
                  <Line
                    data={{
                      labels: allUsrLabels,
                      datasets: [
                        {
                          label: 'Đăng ký mới',
                          data: allUsrLabels.map((l) => regMap[l] || 0),
                          backgroundColor: 'rgba(14,165,233,0.12)',
                          borderColor: 'rgba(14,165,233,1)',
                          borderWidth: 2, fill: true, tension: 0.4,
                          pointBackgroundColor: 'rgba(14,165,233,1)', pointRadius: 3,
                        },
                        {
                          label: 'Đăng nhập',
                          data: allUsrLabels.map((l) => logMap[l] || 0),
                          backgroundColor: 'rgba(139,92,246,0.12)',
                          borderColor: 'rgba(139,92,246,1)',
                          borderWidth: 2, fill: true, tension: 0.4,
                          pointBackgroundColor: 'rgba(139,92,246,1)', pointRadius: 3,
                        },
                      ],
                    }}
                    options={miniOptsLegend()}
                  />
                </div>
              )}
            </Card>

            {/* Row 3: Top Favorite + Top Tickets */}
            <div className="st-chart-row">
              <Card title="Top 5 phim yêu thích" icon="❤️">
                {favItems.length === 0 ? <Empty msg="Chưa có dữ liệu." /> : (
                  <div style={{ height: 220 }}>
                    <Bar
                      data={{
                        labels: favItems.map((m) => m.title?.length > 18 ? m.title.slice(0, 18) + '…' : m.title),
                        datasets: [{
                          label: 'Lượt yêu thích',
                          data: favItems.map((m) => m.favoriteCount),
                          backgroundColor: favItems.map((_, i) => getRankColor(i, true)),
                          borderColor: favItems.map((_, i) => getRankColor(i, false)),
                          borderWidth: 2, borderRadius: 5,
                        }],
                      }}
                      options={miniOpts()}
                    />
                  </div>
                )}
              </Card>

              <Card title="Top 5 phim bán vé cao nhất" icon="🏆">
                {topTikItems.length === 0 ? <Empty msg="Chưa có dữ liệu." /> : (
                  <div style={{ height: 220 }}>
                    <Bar
                      data={{
                        labels: topTikItems.map((m) => m.title?.length > 18 ? m.title.slice(0, 18) + '…' : m.title),
                        datasets: [{
                          label: 'Số vé bán',
                          data: topTikItems.map((m) => m.ticketCount),
                          backgroundColor: topTikItems.map((_, i) => getRankColor(i, true)),
                          borderColor: topTikItems.map((_, i) => getRankColor(i, false)),
                          borderWidth: 2, borderRadius: 5,
                        }],
                      }}
                      options={miniOptsHoriz()}
                    />
                  </div>
                )}
              </Card>
            </div>
          </>
        )}
      </>
    )
  }

  // ── Render: Users Tab ────────────────────────────────────────────────────
  const renderUsers = () => {
    const regItems = usrData?.registerItems || []
    const logItems = usrData?.loginItems || []
    const allLabels = Array.from(new Set([...regItems.map((r) => r.label), ...logItems.map((r) => r.label)])).sort()
    const regMap = Object.fromEntries(regItems.map((r) => [r.label, r.newUsers]))
    const logMap = Object.fromEntries(logItems.map((r) => [r.label, r.loginCount]))
    const merged = allLabels.map((label) => ({ label, newUsers: regMap[label] || 0, loginCount: logMap[label] || 0 }))

    const chartData = {
      labels: allLabels,
      datasets: [
        {
          label: 'Đăng ký mới',
          data: allLabels.map((l) => regMap[l] || 0),
          backgroundColor: 'rgba(14,165,233,0.15)',
          borderColor: 'rgba(14,165,233,1)',
          borderWidth: 2, fill: true, tension: 0.4,
          pointBackgroundColor: 'rgba(14,165,233,1)', pointRadius: 4,
        },
        {
          label: 'Đăng nhập',
          data: allLabels.map((l) => logMap[l] || 0),
          backgroundColor: 'rgba(139,92,246,0.15)',
          borderColor: 'rgba(139,92,246,1)',
          borderWidth: 2, fill: true, tension: 0.4,
          pointBackgroundColor: 'rgba(139,92,246,1)', pointRadius: 4,
        },
      ],
    }

    return (
      <>
        <div className="st-kpi-grid">
          <KpiCard icon="🆕" label="Đăng ký mới" value={fmt(usrData?.totalNewUsers)} color="#0ea5e9" />
          <KpiCard icon="🔐" label="Lượt đăng nhập" value={fmt(usrData?.totalLogins)} color="#8b5cf6" />
        </div>
        <PeriodFilter period={usrPeriod} from={usrFrom} to={usrTo} onPeriod={handleUsrPeriod} onFrom={setUsrFrom} onTo={setUsrTo} />
        <Card title="Biểu đồ người dùng" icon="📈">
          {usrLoading ? <Spinner /> : allLabels.length === 0 ? <Empty /> : (
            <div style={{ height: 300 }}>
              <Line data={chartData} options={{
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: true, position: 'top', labels: { color: '#64748b', font: { size: 12 } } }, tooltip: TOOLTIP_BASE },
                scales: { x: SCALE_X, y: SCALE_Y },
              }} />
            </div>
          )}
        </Card>
        <Card title="Bảng chi tiết" icon="📋">
          {usrLoading ? <Spinner /> : merged.length === 0 ? <Empty /> : (
            <div className="st-table-wrap">
              <table className="st-table">
                <thead><tr><th>#</th><th>Kỳ</th><th>Đăng ký mới</th><th>Đăng nhập</th></tr></thead>
                <tbody>
                  {merged.map((r, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td><span className="st-badge badge-sky">{r.label}</span></td>
                      <td>{fmt(r.newUsers)}</td>
                      <td>{fmt(r.loginCount)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}><strong>Tổng</strong></td>
                    <td><strong>{fmt(usrData?.totalNewUsers)}</strong></td>
                    <td><strong>{fmt(usrData?.totalLogins)}</strong></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </Card>
      </>
    )
  }

  // ── Render: Top Favorite Tab ─────────────────────────────────────────────
  const renderFavorite = () => {
    const items = Array.isArray(favData) ? favData : []
    const getRankColor = (i, alpha) => {
      const p = [['rgba(245,158,11,0.2)', 'rgba(245,158,11,1)'], ['rgba(100,116,139,0.2)', 'rgba(100,116,139,1)'], ['rgba(180,83,9,0.15)', 'rgba(180,83,9,1)']]
      return (i < 3 ? p[i] : ['rgba(99,102,241,0.15)', 'rgba(99,102,241,1)'])[alpha ? 0 : 1]
    }
    return (
      <>
        <Card title={`Top ${favLimit} phim được yêu thích nhất`} icon="❤️" action={<LimitPills value={favLimit} onChange={setFavLimit} />}>
          {favLoading ? <Spinner /> : items.length === 0 ? <Empty msg="Chưa có dữ liệu." /> : (
            <div style={{ height: 320 }}>
              <Bar
                data={{
                  labels: items.map((m) => m.title?.length > 22 ? m.title.slice(0, 22) + '…' : m.title),
                  datasets: [{ label: 'Yêu thích', data: items.map((m) => m.favoriteCount), backgroundColor: items.map((_, i) => getRankColor(i, true)), borderColor: items.map((_, i) => getRankColor(i, false)), borderWidth: 2, borderRadius: 6 }],
                }}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: TOOLTIP_BASE }, scales: { x: SCALE_X, y: SCALE_Y } }}
              />
            </div>
          )}
        </Card>
        <Card title="Bảng xếp hạng" icon="📋">
          {favLoading ? <Spinner /> : items.length === 0 ? <Empty msg="Chưa có dữ liệu." /> : (
            <MovieTable items={items} valueKey="favoriteCount" valueLabel="Yêu thích" valueFmt={(v) => `♥ ${fmt(v)}`} />
          )}
        </Card>
      </>
    )
  }

  // ── Render: Top Tickets Tab ──────────────────────────────────────────────
  const renderTopTickets = () => {
    const items = Array.isArray(tikData) ? tikData : []
    const getRankColor = (i, alpha) => {
      const p = [['rgba(245,158,11,0.2)', 'rgba(245,158,11,1)'], ['rgba(100,116,139,0.2)', 'rgba(100,116,139,1)'], ['rgba(180,83,9,0.15)', 'rgba(180,83,9,1)']]
      return (i < 3 ? p[i] : ['rgba(99,102,241,0.15)', 'rgba(99,102,241,1)'])[alpha ? 0 : 1]
    }
    return (
      <>
        <Card title={`Top ${tikLimit} phim bán vé nhiều nhất`} icon="🏆" action={<LimitPills value={tikLimit} onChange={setTikLimit} />}>
          {tikLoading ? <Spinner /> : items.length === 0 ? <Empty msg="Chưa có dữ liệu." /> : (
            <div style={{ height: 320 }}>
              <Bar
                data={{
                  labels: items.map((m) => m.title?.length > 22 ? m.title.slice(0, 22) + '…' : m.title),
                  datasets: [{ label: 'Số vé', data: items.map((m) => m.ticketCount), backgroundColor: items.map((_, i) => getRankColor(i, true)), borderColor: items.map((_, i) => getRankColor(i, false)), borderWidth: 2, borderRadius: 6 }],
                }}
                options={miniOptsHoriz()}
              />
            </div>
          )}
        </Card>
        <Card title="Bảng xếp hạng" icon="📋">
          {tikLoading ? <Spinner /> : items.length === 0 ? <Empty msg="Chưa có dữ liệu." /> : (
            <div className="st-table-wrap">
              <table className="st-table">
                <thead><tr><th>#</th><th>Phim</th><th>Trạng thái</th><th>Vé bán</th><th>Doanh thu</th><th>Đánh giá TB</th></tr></thead>
                <tbody>
                  {items.map((m, i) => (
                    <tr key={i} className={i < 3 ? 'top-row' : ''}>
                      <td className="rank-cell">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</td>
                      <td><div className="movie-cell">{m.posterUrl && <img src={m.posterUrl} alt={m.title} className="movie-thumb" />}<span className="movie-title">{m.title}</span></div></td>
                      <td><span className={`st-badge ${m.status === 'NOW_SHOWING' ? 'badge-green' : 'badge-amber'}`}>{m.status}</span></td>
                      <td><strong className="val-amber">🎟️ {fmt(m.ticketCount)}</strong></td>
                      <td className="val-money">{fmtMoney(m.totalRevenue)}</td>
                      <td><div className="rating-cell"><span className="stars">{'★'.repeat(Math.round(m.avgRating || 0))}{'☆'.repeat(5 - Math.round(m.avgRating || 0))}</span><span className="rating-num">{(m.avgRating || 0).toFixed(1)}</span></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </>
    )
  }

  return (
    <div className="admin-stat-page">
      <style>{`
        .admin-stat-page { font-family: 'Inter','Segoe UI',sans-serif; }
        .st-page-header { margin-bottom: 22px; }
        .st-page-header h2 { margin: 0; font-size: 22px; font-weight: 800; color: #0f172a; }
        .st-page-header p { margin: 4px 0 0; color: #64748b; font-size: 13px; }

        .st-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 20px; background: #fff; padding: 8px; border-radius: 14px; box-shadow: 0 1px 8px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; }
        .st-tab { display: flex; align-items: center; gap: 7px; padding: 9px 16px; border: none; border-radius: 10px; background: transparent; color: #64748b; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
        .st-tab:hover { background: #f1f5f9; color: #374151; }
        .st-tab.active { background: linear-gradient(135deg,#6366f1,#8b5cf6); color: #fff; box-shadow: 0 4px 12px rgba(99,102,241,0.3); }

        .st-kpi-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(200px,1fr)); gap: 14px; margin-bottom: 20px; }
        .st-kpi-card { background: #fff; border-radius: 14px; padding: 18px; display: flex; align-items: center; gap: 14px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; border-left: 4px solid var(--c,#6366f1); transition: transform 0.2s,box-shadow 0.2s; }
        .st-kpi-card:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(0,0,0,0.1); }
        .st-kpi-icon { font-size: 24px; width: 46px; height: 46px; border-radius: 11px; background: color-mix(in srgb,var(--c,#6366f1) 12%,transparent); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .st-kpi-body { flex: 1; min-width: 0; }
        .st-kpi-label { font-size: 10px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 3px; }
        .st-kpi-value { font-size: 17px; font-weight: 800; color: #0f172a; margin: 0 0 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .st-kpi-sub { font-size: 11px; color: #94a3b8; margin: 0; }

        .st-chart-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 0; }
        @media (max-width: 900px) { .st-chart-row { grid-template-columns: 1fr; } }

        .st-card { background: #fff; border-radius: 14px; box-shadow: 0 2px 10px rgba(0,0,0,0.06); border: 1px solid #e2e8f0; margin-bottom: 16px; overflow: hidden; }
        .st-card-header { display: flex; align-items: center; gap: 9px; padding: 13px 18px; border-bottom: 1px solid #f1f5f9; }
        .st-card-header span { font-size: 16px; }
        .st-card-header h3 { margin: 0; font-size: 14px; font-weight: 700; color: #1e293b; flex: 1; }
        .st-card-action { margin-left: auto; }
        .st-card-body { padding: 18px; }

        .st-filter-bar { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; background: #fff; padding: 11px 15px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 1px 5px rgba(0,0,0,0.04); }
        .st-pills { display: flex; gap: 5px; }
        .st-pill { padding: 5px 12px; border: 1.5px solid #e2e8f0; border-radius: 7px; background: #f8fafc; color: #64748b; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.18s; }
        .st-pill:hover { border-color: #6366f1; color: #6366f1; }
        .st-pill.active { background: #6366f1; border-color: #6366f1; color: #fff; box-shadow: 0 2px 7px rgba(99,102,241,0.3); }
        .st-dates { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
        .st-dates label { font-size: 12px; font-weight: 600; color: #64748b; }
        .st-date-input { padding: 5px 9px; border: 1.5px solid #e2e8f0; border-radius: 7px; font-size: 12px; color: #374151; background: #f8fafc; outline: none; }
        .st-date-input:focus { border-color: #6366f1; }

        .st-table-wrap { overflow-x: auto; border-radius: 9px; border: 1px solid #f1f5f9; }
        .st-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .st-table th { background: #f8fafc; padding: 9px 13px; text-align: left; font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
        .st-table td { padding: 9px 13px; border-bottom: 1px solid #f8fafc; color: #374151; vertical-align: middle; }
        .st-table tbody tr:hover { background: #f8fafc; }
        .st-table tfoot td { background: #f1f5f9; border-top: 2px solid #e2e8f0; font-weight: 700; }
        .top-row td { background: linear-gradient(90deg,rgba(245,158,11,0.05),transparent); }
        .rank-cell { font-size: 15px; text-align: center; width: 38px; }

        .st-badge { display: inline-flex; padding: 2px 9px; border-radius: 20px; font-size: 11px; font-weight: 700; }
        .badge-green { background: rgba(16,185,129,0.1); color: #059669; }
        .badge-amber { background: rgba(245,158,11,0.1); color: #d97706; }
        .badge-sky { background: rgba(14,165,233,0.1); color: #0284c7; }

        .val-money { font-weight: 700; color: #059669; white-space: nowrap; }
        .val-rose { color: #e11d48; }
        .val-amber { color: #d97706; }
        .movie-cell { display: flex; align-items: center; gap: 9px; }
        .movie-thumb { width: 32px; height: 44px; object-fit: cover; border-radius: 5px; flex-shrink: 0; box-shadow: 0 2px 5px rgba(0,0,0,0.12); }
        .movie-title { font-weight: 600; color: #1e293b; font-size: 13px; }
        .rating-cell { display: flex; align-items: center; gap: 4px; }
        .stars { color: #f59e0b; font-size: 12px; }
        .rating-num { color: #64748b; font-size: 11px; font-weight: 600; }

        .st-loading { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 40px 20px; color: #64748b; }
        .st-spinner { width: 32px; height: 32px; border: 3px solid #e2e8f0; border-top-color: #6366f1; border-radius: 50%; animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .st-empty { display: flex; flex-direction: column; align-items: center; gap: 9px; padding: 36px 20px; color: #94a3b8; }
        .st-empty span { font-size: 28px; }
        .st-empty p { margin: 0; font-size: 13px; }
      `}</style>

      <div className="st-page-header">
        <h2>📊 Tổng quan & Thống kê</h2>
        <p>Người dùng, phim yêu thích và top bán vé — xem <strong>Doanh thu</strong> ở mục riêng</p>
      </div>

      <div className="st-tabs">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={`st-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && renderOverview()}
      {tab === 'users' && renderUsers()}
      {tab === 'favorite' && renderFavorite()}
      {tab === 'top-tickets' && renderTopTickets()}
    </div>
  )
}
