import { useEffect, useState } from 'react'
import { bookingApi } from '../services/booking.api.js'

function formatPrice(amount) {
  if (!amount && amount !== 0) return '0đ'
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
}

function formatDateTime(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export default function MyTicketsPage({ onNavigate }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Navigation tabs: 'ACTIVE' (Paid), 'PENDING' (Unpaid pending), 'HISTORY' (Expired/Cancelled)
  const [activeTab, setActiveTab] = useState('ACTIVE')
  
  // Selected booking for QR codes modal
  const [selectedBooking, setSelectedBooking] = useState(null)
  
  const [actionLoading, setActionLoading] = useState(false)

  const fetchBookings = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await bookingApi.getMyBookings()
      if (Array.isArray(res)) {
        setBookings(res)
      } else {
        setBookings([])
      }
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra khi tải lịch sử đặt vé.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  // Live checker to determine if booking hold is expired (10 minutes elapsed)
  const getEffectiveStatus = (booking) => {
    if (booking.status !== 'PENDING') return booking.status
    const createdTime = new Date(booking.createdAt).getTime()
    const elapsedSeconds = Math.floor((Date.now() - createdTime) / 1000)
    return elapsedSeconds >= 600 ? 'EXPIRED' : 'PENDING'
  }

  // Get remaining time text for pending booking hold
  const getRemainingHoldText = (booking) => {
    const createdTime = new Date(booking.createdAt).getTime()
    const elapsedSeconds = Math.floor((Date.now() - createdTime) / 1000)
    const remaining = 600 - elapsedSeconds
    if (remaining <= 0) return 'Đã hết hạn'
    const minutes = Math.floor(remaining / 60)
    const seconds = remaining % 60
    return `Còn lại ${minutes}:${String(seconds).padStart(2, '0')}`
  }

  // Cancel action for pending bookings directly from dashboard
  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy đơn đặt vé này không?')) return
    
    try {
      setActionLoading(true)
      const res = await bookingApi.cancelBooking(bookingId)
      if (res) {
        alert('Hủy đơn đặt vé thành công!')
        fetchBookings()
      } else {
        alert('Lỗi xử lý hủy vé.')
      }
    } catch (err) {
      alert(err.message || 'Có lỗi xảy ra khi hủy vé.')
    } finally {
      setActionLoading(false)
    }
  }

  // Filter bookings based on active navigation tab
  const filteredBookings = bookings.filter((booking) => {
    const status = getEffectiveStatus(booking)
    if (activeTab === 'ACTIVE') return status === 'PAID'
    if (activeTab === 'PENDING') return status === 'PENDING'
    return status === 'CANCELLED' || status === 'EXPIRED'
  })

  return (
    <section className="container py-5 px-3 px-lg-4 text-light" style={{ minHeight: 'calc(100vh - 88px)', backgroundColor: '#030712' }}>
      
      {/* Page Header */}
      <div className="text-center mb-5 mt-3">
        <h2 className="fw-black text-light text-uppercase tracking-tight d-flex align-items-center justify-content-center gap-2">
          🎟️ VÉ CỦA TÔI
        </h2>
        <p className="text-white-50 small">Quản lý lịch sử đặt vé xem phim, bắp nước và mã quét QR vào phòng chiếu của bạn</p>
      </div>

      {/* Tab Navigation */}
      <div className="row justify-content-center mb-4">
        <div className="col-12 col-md-10 col-lg-8">
          <div className="nav nav-pills nav-fill p-1 rounded-4 shadow-lg border border-secondary border-opacity-30" style={{ backgroundColor: '#0f172a' }}>
            <button 
              type="button" 
              className={`nav-link rounded-3 fw-bold py-2.5 ${activeTab === 'ACTIVE' ? 'active bg-danger text-white' : 'text-white-50 bg-transparent'}`}
              onClick={() => setActiveTab('ACTIVE')}
            >
              🎟️ Vé Đang Hoạt Động
            </button>
            <button 
              type="button" 
              className={`nav-link rounded-3 fw-bold py-2.5 ${activeTab === 'PENDING' ? 'active bg-warning text-dark' : 'text-white-50 bg-transparent'}`}
              onClick={() => setActiveTab('PENDING')}
            >
              ⏳ Vé Chờ Thanh Toán
            </button>
            <button 
              type="button" 
              className={`nav-link rounded-3 fw-bold py-2.5 ${activeTab === 'HISTORY' ? 'active bg-secondary text-white' : 'text-white-50 bg-transparent'}`}
              onClick={() => setActiveTab('HISTORY')}
            >
              📂 Lịch Sử Đặt Vé
            </button>
          </div>
        </div>
      </div>

      {/* Loading Indicator */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-danger" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-white-50 mt-3">Đang tải danh sách vé của bạn...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger shadow-sm border-0 rounded-4 text-center p-4">
          <h5 className="fw-bold mb-2">Đã xảy ra lỗi</h5>
          <p className="mb-0">{error}</p>
          <button className="btn btn-outline-danger mt-3 px-4 rounded-3" onClick={fetchBookings}>
            Tải lại
          </button>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="card border-0 text-center p-5 rounded-4 shadow-lg mx-auto text-light bg-dark" style={{ maxWidth: '600px', backgroundColor: '#0f172a' }}>
          <span className="fs-1 d-block mb-3">🎬</span>
          <h5 className="fw-bold mb-2">Danh sách trống</h5>
          <p className="text-white-50 mb-4 small">
            {activeTab === 'ACTIVE' 
              ? 'Bạn không có vé xem phim nào đang hoạt động. Hãy đặt vé ngay để thưởng thức bộ phim hay nhé!'
              : activeTab === 'PENDING'
                ? 'Không có đơn đặt vé nào đang chờ thanh toán.'
                : 'Lịch sử giao dịch của bạn hiện đang trống.'}
          </p>
          <button className="btn btn-danger px-4 rounded-3 py-2 fw-bold shadow-sm" onClick={() => onNavigate('/movies')}>
            Đặt vé xem phim ngay
          </button>
        </div>
      ) : (
        /* Bookings Grid list */
        <div className="row g-4 justify-content-center">
          {filteredBookings.map((booking) => {
            const showtime = booking.showtime || {}
            const movie = showtime.movie || {}
            const status = getEffectiveStatus(booking)
            
            return (
              <div key={booking._id} className="col-12 col-md-10 col-lg-8">
                <div className="card border-0 text-light p-4 rounded-4 shadow-lg position-relative overflow-hidden h-100 bg-dark" style={{ backgroundColor: '#0f172a', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  
                  {/* Side colored border stripe based on status */}
                  <div 
                    className="position-absolute start-0 top-0 bottom-0" 
                    style={{ 
                      width: '6px', 
                      backgroundColor: status === 'PAID' ? '#198754' : status === 'PENDING' ? '#ffc107' : '#6c757d'
                    }} 
                  />

                  <div className="row g-3 align-items-center">
                    {/* Poster section */}
                    {movie.posterUrl && (
                      <div className="col-12 col-sm-3 text-center">
                        <img 
                          src={movie.posterUrl} 
                          alt={movie.title} 
                          className="rounded object-fit-cover shadow-sm w-100" 
                          style={{ maxWidth: '110px', height: '150px' }} 
                        />
                      </div>
                    )}
                    
                    {/* Booking metadata */}
                    <div className="col-12 col-sm-9">
                      <div className="d-flex flex-wrap justify-content-between align-items-start mb-2 gap-2">
                        <div>
                          <h5 className="fw-bold text-light mb-1 text-uppercase">{movie.title || 'Phim'}</h5>
                          <span className="badge bg-black text-white-50 border border-secondary border-opacity-30 me-2">🔞 {movie.ageRating || 'N/A'}</span>
                          <span className="badge bg-danger bg-opacity-10 text-danger fw-bold">🎬 {showtime.auditorium?.name || 'Phòng chiếu'}</span>
                        </div>
                        
                        {/* Dynamic Status Badges */}
                        <div>
                          {status === 'PAID' && <span className="badge bg-success px-3 py-2 rounded-pill fw-bold text-white">🎟️ ĐÃ MUA</span>}
                          {status === 'PENDING' && <span className="badge bg-warning text-dark px-3 py-2 rounded-pill fw-bold">⏳ GIỮ GHẾ</span>}
                          {status === 'CANCELLED' && <span className="badge bg-danger bg-opacity-10 text-danger px-3 py-2 rounded-pill fw-bold">❌ ĐÃ HỦY</span>}
                          {status === 'EXPIRED' && <span className="badge bg-secondary px-3 py-2 rounded-pill fw-bold text-white">⏰ HẾT HẠN</span>}
                        </div>
                      </div>

                      <div className="row g-2 text-white-50 small border-top border-secondary border-opacity-30 pt-2 mt-2">
                        <div className="col-12 col-sm-6">
                          <p className="mb-1">⏰ Suất chiếu: <strong className="text-danger">{formatDateTime(showtime.startTime)}</strong></p>
                          <p className="mb-1">💺 Ghế đã chọn: <strong className="text-light">{booking.tickets?.map((t) => t.seat?.name).join(', ')}</strong></p>
                        </div>
                        <div className="col-12 col-sm-6">
                          {booking.bookingExtras?.length > 0 && (
                            <p className="mb-1">🍿 Dịch vụ: <strong className="text-light">{booking.bookingExtras.map((e) => `${e.service?.name} (x${e.quantity})`).join(', ')}</strong></p>
                          )}
                          <p className="mb-1">💵 Tổng thanh toán: <strong className="text-light">{formatPrice(booking.totalAmount)}</strong></p>
                        </div>
                      </div>

                      {/* CTA operations bar */}
                      <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top border-secondary border-opacity-30">
                        <span className="small text-white-50 font-monospace">Đơn đặt: #{booking._id.toString().slice(-8).toUpperCase()}</span>
                        
                        <div className="d-flex gap-2">
                          {status === 'PAID' && (
                            <button 
                              type="button" 
                              className="btn btn-danger btn-sm rounded-3 px-3 py-1.5 fw-bold"
                              onClick={() => setSelectedBooking(booking)}
                            >
                              🔍 Xem mã Vé QR
                            </button>
                          )}
                          {status === 'PENDING' && (
                            <>
                              <button 
                                type="button" 
                                className="btn btn-outline-danger btn-sm rounded-3 px-3 py-1.5"
                                onClick={() => handleCancelBooking(booking._id)}
                                disabled={actionLoading}
                              >
                                Hủy đặt
                              </button>
                              <button 
                                type="button" 
                                className="btn btn-success btn-sm rounded-3 px-3 py-1.5 fw-bold text-white d-flex align-items-center gap-2"
                                onClick={() => onNavigate(`/booking/payment/${booking._id}`)}
                              >
                                💳 Thanh toán ({getRemainingHoldText(booking)})
                              </button>
                            </>
                          )}
                          {(status === 'CANCELLED' || status === 'EXPIRED') && (
                            <button 
                              type="button" 
                              className="btn btn-outline-secondary btn-sm rounded-3 px-3 py-1.5"
                              onClick={() => onNavigate('/movies')}
                            >
                              Đặt lại suất khác
                            </button>
                          )}
                        </div>
                      </div>

                    </div>
                  </div>

                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* TICKET DETAILS INDIVIDUAL QR CODES MODAL DRAWER */}
      {selectedBooking && (
        <div 
          className="position-fixed top-0 start-0 end-0 bottom-0 d-flex align-items-center justify-content-center p-3"
          style={{ 
            backgroundColor: 'rgba(0, 0, 0, 0.8)', 
            backdropFilter: 'blur(5px)',
            zIndex: 1050 
          }}
        >
          <div 
            className="card border-0 text-light p-4 rounded-4 shadow-2xl w-100 bg-dark"
            style={{ 
              maxWidth: '640px',
              maxHeight: '85vh',
              overflowY: 'auto',
              backgroundColor: '#1e293b',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}
          >
            {/* Modal Header */}
            <div className="d-flex justify-content-between align-items-center border-bottom border-secondary border-opacity-30 pb-3 mb-3">
              <div>
                <h5 className="fw-bold text-light mb-0">🎟️ VÉ XEM PHIM CHI TIẾT</h5>
                <small className="text-white-50 small">Đơn hàng: #{selectedBooking._id}</small>
              </div>
              <button 
                type="button" 
                className="btn-close btn-close-white"
                onClick={() => setSelectedBooking(null)}
              />
            </div>
            
            {/* Modal body */}
            <div className="py-2">
              <div className="bg-black border border-secondary border-opacity-30 p-3 rounded-3 mb-4 text-light">
                <h6 className="fw-bold text-danger text-uppercase mb-1">{selectedBooking.showtime?.movie?.title}</h6>
                <div className="row g-2 small text-white-50 mt-2">
                  <div className="col-6">
                    <p className="mb-0">🎬 Rạp: <strong>CinemaHCMUTE</strong></p>
                    <p className="mb-0">🍿 Phòng chiếu: <strong>{selectedBooking.showtime?.auditorium?.name}</strong></p>
                  </div>
                  <div className="col-6">
                    <p className="mb-0">📅 Suất chiếu: <strong className="text-danger">{formatTimeOnly(selectedBooking.showtime?.startTime)}</strong></p>
                    <p className="mb-0">📅 Ngày: <strong>{formatDateOnly(selectedBooking.showtime?.startTime)}</strong></p>
                  </div>
                </div>
              </div>
              
              <h6 className="fw-bold text-light text-center mb-3">DANH SÁCH MÃ QUÉT QR VÀO PHÒNG CHIẾU</h6>
              
              {/* Tickets grid inside modal */}
              <div className="vstack gap-3">
                 {selectedBooking.tickets?.map((ticket, index) => {
                  const qrUrl = ticket.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${ticket._id}`;
                  return (
                    <div key={ticket._id} className="card bg-black border border-secondary border-opacity-50 shadow-md rounded-3 p-3 text-light text-start" style={{ backgroundColor: '#0f172a' }}>
                      <div className="row g-2 align-items-center">
                        <div className="col-8">
                          <span className="badge bg-danger bg-opacity-25 text-danger border border-danger border-opacity-25 fw-bold mb-2">VÉ #${index + 1}</span>
                          <h6 className="fw-bold text-light mb-1">Ghế ngồi: {ticket.seat?.name}</h6>
                          <p className="text-white-50 small mb-1">Hạng vé: <strong>{ticket.seat?.seatType?.name || 'STANDARD'}</strong></p>
                          <small className="text-white-50 font-monospace" style={{ fontSize: '0.7rem' }}>Mã vé: {ticket._id}</small>
                        </div>
                        
                        <div className="col-4 text-center">
                          <div className="bg-white p-1 border border-secondary rounded shadow-sm d-inline-block">
                            <img src={qrUrl} alt="QR Code" style={{ width: '100px', height: '100px', display: 'block' }} />
                          </div>
                          <span className="d-block text-white-50 small fw-bold mt-1" style={{ fontSize: '0.62rem' }}>QUÉT TẠI CỬA</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="d-flex justify-content-end mt-4 pt-3 border-top border-secondary border-opacity-30">
              <button 
                type="button" 
                className="btn btn-secondary px-4 rounded-3 fw-bold"
                onClick={() => setSelectedBooking(null)}
              >
                Đóng lại
              </button>
            </div>
            
          </div>
        </div>
      )}
      
    </section>
  )
}
