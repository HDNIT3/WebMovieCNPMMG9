import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../components/context/auth.context.jsx'
import { bookingApi } from '../services/booking.api.js'

function formatPrice(amount) {
  if (!amount && amount !== 0) return '0đ'
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
}

function formatTimeOnly(value) {
  if (!value) return '--:--'
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function formatDateOnly(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

export default function BookingPaymentSim({ bookingId, onNavigate }) {
  const { user, isAdmin, isStaff } = useAuth()
  
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Timer state (seconds remaining out of 10 minutes)
  const [secondsLeft, setSecondsLeft] = useState(600)
  const timerRef = useRef(null)
  
  const [actionLoading, setActionLoading] = useState(false)
  const [checkoutStatus, setCheckoutStatus] = useState('PENDING') // PENDING, PAID, CANCELLED, EXPIRED

  // 1. Fetch Booking Details
  const fetchBooking = async () => {
    try {
      setLoading(true)
      setError('')
      const res = await bookingApi.getBookingDetails(bookingId)
      if (res) {
        setBooking(res)
        setCheckoutStatus(res.status)
        
        // Calculate remaining seconds if still PENDING
        if (res.status === 'PENDING') {
          const createdTime = new Date(res.createdAt).getTime()
          const elapsedSeconds = Math.floor((Date.now() - createdTime) / 1000)
          const remaining = 600 - elapsedSeconds
          
          if (remaining <= 0) {
            setSecondsLeft(0)
            setCheckoutStatus('EXPIRED')
          } else {
            setSecondsLeft(remaining)
          }
        }
      } else {
        setError('Không thể lấy thông tin đơn hàng.')
      }
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra khi tải dữ liệu đơn hàng.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBooking()
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [bookingId])

  // 2. Countdown Timer Effect
  useEffect(() => {
    if (checkoutStatus === 'PENDING' && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current)
            setCheckoutStatus('EXPIRED')
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [checkoutStatus, secondsLeft])

  // Format MM:SS for countdown timer
  const formattedCountdown = () => {
    const minutes = Math.floor(secondsLeft / 60)
    const seconds = secondsLeft % 60
    const pad = (n) => String(n).padStart(2, '0')
    return `${pad(minutes)}:${pad(seconds)}`
  }

  // 3. Action Toggles
  const handlePaymentSuccess = async () => {
    try {
      setActionLoading(true)
      setError('')
      
      const method = booking?.tickets?.[0]?.booking?.paymentMethod || 'VNPAY'
      const res = await bookingApi.payBooking(bookingId, {
        paymentMethod: method
      })
      
      if (res) {
        setCheckoutStatus('PAID')
        setBooking(res)
      } else {
        setError('Lỗi xử lý xác nhận thanh toán.')
      }
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra khi gọi API thanh toán.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCancelBooking = async () => {
    try {
      setActionLoading(true)
      setError('')
      const res = await bookingApi.cancelBooking(bookingId)
      
      if (res) {
        setCheckoutStatus('CANCELLED')
        // Automatically redirect after a short notice
        setTimeout(() => {
          onNavigate('/movies')
        }, 1500)
      } else {
        setError('Lỗi xử lý hủy đơn hàng.')
      }
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra khi hủy đơn.')
    } finally {
      setActionLoading(false)
    }
  }

  const handlePrintTicket = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="container py-5 text-center mt-5">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-secondary mt-3">Đang mở cổng thanh toán...</p>
      </div>
    )
  }

  if (error && !booking) {
    return (
      <div className="container py-5 mt-5">
        <div className="alert alert-danger text-center shadow-lg border-0 rounded-4">
          <h4 className="fw-bold mb-2">Đã xảy ra lỗi</h4>
          <p>{error}</p>
          <button className="btn btn-danger mt-3 px-4 rounded-3" onClick={() => onNavigate('/movies')}>
            Quay lại trang chủ
          </button>
        </div>
      </div>
    )
  }

  const showtime = booking?.showtime
  const movie = showtime?.movie
  const isCash = booking?.tickets?.[0]?.booking?.paymentMethod === 'CASH' || booking?.payment?.paymentMethod === 'CASH'

  return (
    <section className="container py-5 px-3 px-lg-5 text-light" style={{ backgroundColor: '#030712', minHeight: 'calc(100vh - 88px)' }}>
      
      {error && (
        <div className="alert alert-danger alert-modern mb-4" role="alert">
          ⚠️ {error}
        </div>
      )}

      <div className="row justify-content-center mt-3">
        <div className="col-12 col-lg-8">
          
          {/* STATE A: PAID SUCCESS (THÀNH CÔNG) */}
          {checkoutStatus === 'PAID' && (
            <div className="card border-0 text-center p-5 rounded-4 shadow-lg mb-4 text-light bg-dark" style={{ backgroundColor: '#0f172a' }}>
              <div className="mb-3 text-success">
                <span className="fs-1 d-block mb-1">🎉</span>
                <h3 className="fw-bold tracking-tight text-success">ĐẶT VÉ THÀNH CÔNG</h3>
                <p className="text-white-50">Cảm ơn bạn đã lựa chọn dịch vụ của Movie Group 9!</p>
              </div>

              {/* 12. LUXURY TICKET PRINT CARD - Dark Theme */}
              <div className="bg-black border border-secondary border-opacity-30 rounded-4 p-4 text-start mx-auto my-4 w-100 max-w-md print-area" style={{ maxWidth: '460px', boxShadow: '0 4px 25px rgba(0,0,0,0.4)' }}>
                <div className="text-center border-bottom border-secondary border-opacity-30 pb-3 mb-3">
                  <h5 className="fw-bold text-light mb-1">🎟 HÓA ĐƠN ĐƠN HÀNG</h5>
                  <small className="text-white-50 small font-monospace">Mã đơn: {booking._id}</small>
                </div>
                
                {movie && (
                  <h6 className="fw-bold text-danger fs-5 mb-3 text-uppercase text-center">{movie.title}</h6>
                )}

                <div className="vstack gap-2" style={{ fontSize: '0.88rem' }}>
                  <div className="d-flex justify-content-between">
                    <span className="text-white-50">Phòng chiếu:</span>
                    <strong className="text-light">{showtime?.auditorium?.name}</strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-white-50">Suất chiếu:</span>
                    <strong className="text-danger fw-bold">{formatTimeOnly(showtime?.startTime)}</strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-white-50">Ngày chiếu:</span>
                    <strong className="text-light">{formatDateOnly(showtime?.startTime)}</strong>
                  </div>
                  {booking.bookingSource === 'COUNTER' && (
                    <>
                      <div className="d-flex justify-content-between border-top border-secondary border-opacity-10 pt-1 mt-1">
                        <span className="text-white-50">Khách hàng:</span>
                        <strong className="text-success">{booking.customerName}</strong>
                      </div>
                      {booking.customerPhone && (
                        <div className="d-flex justify-content-between">
                          <span className="text-white-50">Số điện thoại:</span>
                          <strong className="text-light">{booking.customerPhone}</strong>
                        </div>
                      )}
                      {booking.customerEmail && (
                        <div className="d-flex justify-content-between" style={{ wordBreak: 'break-all' }}>
                          <span className="text-white-50">Email:</span>
                          <strong className="text-light text-end" style={{ maxWidth: '240px' }}>{booking.customerEmail}</strong>
                        </div>
                      )}
                    </>
                  )}
                  <div className="d-flex justify-content-between border-top border-secondary border-opacity-30 pt-2 mt-1">
                    <span className="text-white-50">Ghế ngồi:</span>
                    <strong className="text-light">
                      {booking.tickets?.map((t) => t.seat?.name).join(', ')}
                    </strong>
                  </div>
                  
                  {booking.bookingExtras?.length > 0 && (
                    <div className="d-flex justify-content-between">
                      <span className="text-white-50">Dịch vụ đi kèm:</span>
                      <span className="text-light text-end fw-bold" style={{ maxWidth: '240px' }}>
                        {booking.bookingExtras.map((e) => `${e.service?.name} (x${e.quantity})`).join(', ')}
                      </span>
                    </div>
                  )}

                  <div className="d-flex justify-content-between border-top border-secondary border-opacity-30 pt-2 mt-2">
                    <span className="text-white-50">Hình thức:</span>
                    <span className="text-info fw-bold">{booking.payment?.paymentMethod || 'VNPAY'}</span>
                  </div>
                  
                  <div className="d-flex justify-content-between mt-1 border-top border-secondary border-opacity-30 pt-2">
                    <span className="text-light fw-bold">Tổng thanh toán:</span>
                    <strong className="text-danger fs-5 fw-bold">{formatPrice(booking.totalAmount)}</strong>
                  </div>
                </div>
              </div>

              {/* INDIVIDUAL TICKETS LIST WITH REAL QR CODES! */}
              <div className="mt-4 pt-4 border-top border-secondary border-opacity-30 border-dashed">
                <h5 className="fw-bold text-light text-center mb-2">🎟️ VÉ XEM PHIM CỦA BẠN</h5>
                <div className="row g-3 row-cols-1 row-cols-sm-2 justify-content-center">
                  {booking.tickets?.map((ticket, index) => {
                    const qrUrl = ticket.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${ticket._id}`;
                    return (
                      <div key={ticket._id} className="col" style={{ maxWidth: '380px' }}>
                        <div className="card bg-black border border-secondary border-opacity-50 shadow-lg h-100 rounded-3 p-3 text-light text-start" style={{ backgroundColor: '#0f172a' }}>
                          <div className="d-flex justify-content-between align-items-center border-bottom border-secondary border-opacity-30 pb-2 mb-2">
                            <span className="badge bg-danger bg-opacity-25 text-danger border border-danger border-opacity-25 fw-bold">VÉ #${index + 1}</span>
                            <span className="badge bg-info bg-opacity-25 text-info border border-info border-opacity-25 fw-bold">{ticket.seat?.seatType?.name || 'STANDARD'}</span>
                          </div>
                          
                          <div className="d-flex align-items-center gap-3">
                            <div className="flex-grow-1 min-w-0" style={{ wordBreak: 'break-word' }}>
                              <h6 className="fw-bold text-light mb-1 text-wrap" style={{ fontSize: '0.88rem', lineHeight: '1.4' }}>{movie?.title}</h6>
                              <p className="mb-0 text-white-50 small">Phòng: <strong className="text-light">{showtime?.auditorium?.name}</strong></p>
                              <p className="mb-0 text-white-50 small">Suất: <strong className="text-danger">{formatTimeOnly(showtime?.startTime)}</strong></p>
                              <p className="mb-0 text-success fw-bold fs-5 mt-1">Ghế: {ticket.seat?.name}</p>
                            </div>
                            <div className="text-center bg-white p-1.5 border border-secondary rounded shadow-sm flex-shrink-0" style={{ width: '96px' }}>
                              <img src={qrUrl} alt="Ticket QR" style={{ width: '84px', height: '84px', display: 'block', margin: '0 auto' }} />
                              <small className="text-dark d-block mt-1 fw-bold" style={{ fontSize: '0.52rem' }}>MÃ VÀO CỔNG</small>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Operations */}
              <div className="d-flex gap-2 justify-content-center mt-3 no-print">
                {(isAdmin || isStaff) && (
                  <button 
                    type="button" 
                    className="btn btn-outline-success px-4 py-2.5 rounded-3 fw-bold d-flex align-items-center gap-2"
                    onClick={handlePrintTicket}
                  >
                    🖨 In Vé Cứng
                  </button>
                )}
                <button 
                  type="button" 
                  className="btn btn-danger px-5 py-2.5 rounded-3 fw-bold"
                  onClick={() => onNavigate((isAdmin || isStaff) ? '/staff/check-ticket' : '/movies')}
                >
                  {(isAdmin || isStaff) ? 'Quay lại Bảng điều khiển Staff' : 'Quay lại trang chủ'}
                </button>
              </div>
            </div>
          )}

          {/* STATE B: CANCELLED (ĐÃ HỦY) */}
          {checkoutStatus === 'CANCELLED' && (
            <div className="card border-0 text-center p-5 rounded-4 shadow-lg mb-4 text-light bg-dark" style={{ backgroundColor: '#0f172a' }}>
              <div className="mb-3 text-danger">
                <span className="fs-1 d-block mb-1">❌</span>
                <h3 className="fw-bold tracking-tight text-danger">ĐÃ HỦY ĐƠN HÀNG</h3>
                <p className="text-white-50">Đơn đặt vé này đã bị hủy thành công và toàn bộ ghế đã được giải phóng.</p>
              </div>
              <p className="text-white-50 small">Đang tự động chuyển bạn về danh sách phim...</p>
              <button 
                type="button" 
                className="btn btn-secondary mt-3 px-4 py-2 mx-auto rounded-3"
                onClick={() => onNavigate((isAdmin || isStaff) ? '/staff/check-ticket' : '/movies')}
              >
                {(isAdmin || isStaff) ? 'Trở về Bảng điều khiển Staff' : 'Trở về phim ngay'}
              </button>
            </div>
          )}

          {/* STATE C: EXPIRED (HẾT HẠN GIỮ GHẾ 10 PHÚT) */}
          {checkoutStatus === 'EXPIRED' && (
            <div className="card border-0 text-center p-5 rounded-4 shadow-lg mb-4 text-light bg-dark" style={{ backgroundColor: '#0f172a' }}>
              <div className="mb-3 text-warning">
                <span className="fs-1 d-block mb-1">⏰</span>
                <h3 className="fw-bold tracking-tight text-warning">HẾT HẠN GIỮ GHẾ</h3>
                <p className="text-white-50">Thời gian giữ ghế 10 phút của bạn đã kết thúc. Để đảm bảo cơ hội cho các khách hàng khác, hệ thống đã giải phóng toàn bộ ghế ngồi trong đơn đặt vé này.</p>
              </div>
              
              <div className="d-flex gap-2 justify-content-center mt-4">
                <button 
                  type="button" 
                  className="btn btn-danger px-5 py-2.5 rounded-3 fw-bold"
                  onClick={() => onNavigate((isAdmin || isStaff) ? '/staff/check-ticket' : '/movies')}
                >
                  {(isAdmin || isStaff) ? 'Quay lại Bảng điều khiển Staff' : 'Quay lại chọn phim & ghế khác'}
                </button>
              </div>
            </div>
          )}

          {/* STATE D: PENDING (ĐANG CHỜ THANH TOÁN + ĐẾM NGƯỢC 10 PHÚT) */}
          {checkoutStatus === 'PENDING' && (
            <div className="card border-0 p-4 rounded-4 shadow-lg mb-4 text-light bg-dark" style={{ backgroundColor: '#0f172a' }}>
              <h4 className="fw-bold mb-3 text-center text-light border-bottom border-secondary border-opacity-30 pb-3">🏦 CỔNG THANH TOÁN GIẢ LẬP</h4>
              
              <div className="row g-4 mt-1 align-items-center">
                {/* Visual mock QR frame */}
                <div className="col-12 col-md-5 text-center">
                  <div className="bg-black border border-secondary border-opacity-30 p-4 rounded-4 shadow-lg d-inline-block w-100 text-light" style={{ backgroundColor: '#1e293b' }}>
                    {isCash ? (
                      <div className="py-4">
                        <span className="fs-1 d-block mb-2">💵</span>
                        <h6 className="fw-bold text-success">TIỀN MẶT TẠI QUẦY</h6>
                        <small className="text-white-50 small">Khách hàng thanh toán trực tiếp cho nhân viên thu ngân</small>
                      </div>
                    ) : (
                      <>
                        <h6 className="fw-bold text-light mb-3">Quét mã để thanh toán</h6>
                        <div className="bg-white p-2 d-inline-block rounded-3 mb-2 shadow-sm border border-secondary">
                          {/* Simulated vector QR Code using pure css */}
                          <div className="bg-dark d-flex align-items-center justify-content-center text-white rounded" style={{ width: '150px', height: '150px', fontSize: '3rem' }}>
                            📲
                          </div>
                        </div>
                        <span className="badge bg-danger px-3 py-2 rounded-pill font-monospace tracking-wide mt-2">
                          Mã QR Giả Lập
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Billing Summary & Timer countdown */}
                <div className="col-12 col-md-7">
                  <div className="p-2">
                    {/* Live locks countdown timer bar */}
                    <div className="border border-warning border-opacity-30 rounded-3 p-3 bg-warning bg-opacity-10 d-flex align-items-center justify-content-between mb-4 text-warning">
                      <div>
                        <strong className="text-warning d-block">⏳ Thời gian giữ ghế còn lại:</strong>
                        <small className="text-white-50 small">Đơn hàng tự động hủy nếu hết giờ</small>
                      </div>
                      <span className="fs-3 fw-bold text-warning font-monospace bg-black border border-warning px-3 py-1 rounded-3">
                        {formattedCountdown()}
                      </span>
                    </div>

                    <h6 className="fw-bold text-light mb-3">Tóm tắt đơn đặt vé:</h6>
                    <div className="vstack gap-2 small text-white-50 border-bottom border-secondary border-opacity-30 pb-3 mb-3">
                      {movie && (
                        <div className="d-flex justify-content-between text-light">
                          <span>Phim:</span>
                          <span className="fw-bold text-danger text-end" style={{ maxWidth: '200px' }}>{movie.title}</span>
                        </div>
                      )}
                      <div className="d-flex justify-content-between">
                        <span>Phòng chiếu:</span>
                        <span className="text-light fw-bold">{showtime?.auditorium?.name}</span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>Suất chiếu:</span>
                        <span className="text-light fw-bold">{formatTimeOnly(showtime?.startTime)} ngày {formatDateOnly(showtime?.startTime)}</span>
                      </div>
                      {booking.bookingSource === 'COUNTER' && (
                        <>
                          <div className="d-flex justify-content-between text-success">
                            <span>Khách hàng tại quầy:</span>
                            <span className="fw-bold">{booking.customerName}</span>
                          </div>
                          {booking.customerPhone && (
                            <div className="d-flex justify-content-between">
                              <span>Số điện thoại:</span>
                              <span className="text-light fw-bold">{booking.customerPhone}</span>
                            </div>
                          )}
                          {booking.customerEmail && (
                            <div className="d-flex justify-content-between" style={{ wordBreak: 'break-all' }}>
                              <span>Email nhận vé:</span>
                              <span className="text-light fw-bold text-end" style={{ maxWidth: '200px' }}>{booking.customerEmail}</span>
                            </div>
                          )}
                        </>
                      )}
                      <div className="d-flex justify-content-between">
                        <span>Danh sách ghế:</span>
                        <strong className="text-light">
                          {booking.tickets?.map((t) => t.seat?.name).join(', ')}
                        </strong>
                      </div>
                      {booking.bookingExtras?.length > 0 && (
                        <div className="d-flex justify-content-between">
                          <span>Dịch vụ đi kèm:</span>
                          <span className="text-light text-end fw-bold" style={{ maxWidth: '180px' }}>
                            {booking.bookingExtras.map((e) => `${e.service?.name} (x${e.quantity})`).join(', ')}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <span className="fs-5 fw-bold text-light">Số tiền cần thanh toán:</span>
                      <strong className="fs-4 text-warning fw-bold">{formatPrice(booking.totalAmount)}</strong>
                    </div>

                    {/* Operational Toggles */}
                    <div className="vstack gap-2 mt-4">
                      <button 
                        type="button" 
                        className="btn btn-success btn-lg w-100 py-3 rounded-3 fw-bold d-flex align-items-center justify-content-center gap-2 text-white"
                        onClick={handlePaymentSuccess}
                        disabled={actionLoading}
                      >
                        {actionLoading ? (
                          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                        ) : (
                          <>💵 {isCash ? 'XÁC NHẬN THANH TOÁN ( TIỀN MẶT )' : 'MÔ PHỎNG THANH TOÁN THÀNH CÔNG'}</>
                        )}
                      </button>
                      
                      <button 
                        type="button" 
                        className="btn btn-outline-danger w-100 py-2.5 rounded-3 fw-bold"
                        onClick={handleCancelBooking}
                        disabled={actionLoading}
                      >
                        {actionLoading ? (
                          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                        ) : (
                          <>❌ Hủy Đơn Hàng (Giải Phóng Ghế)</>
                        )}
                      </button>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </section>
  )
}
