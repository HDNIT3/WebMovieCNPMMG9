import { useEffect, useState, useMemo } from 'react'
import { useAuth } from '../components/context/auth.context.jsx'
import { showtimeApi } from '../services/showtime.api.js'
import { seatApi } from '../services/seat.api.js'
import { getServices } from '../services/service.api.js'
import { bookingApi } from '../services/booking.api.js'

function formatPrice(amount) {
  if (!amount && amount !== 0) return '0đ'
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
}

function formatTime(value) {
  if (!value) return '--:--'
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function formatDate(value) {
  if (!value) return ''
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

export default function BookingPage({ showtimeId, onNavigate }) {
  const { user, isAdmin, isStaff } = useAuth()
  
  // Steps: 1 = Seat Selection, 2 = Service Concessions, 3 = Promo & Payment
  const [step, setStep] = useState(1)
  const [showtime, setShowtime] = useState(null)
  const [seats, setSeats] = useState([])
  const [concessions, setConcessions] = useState([])
  
  const [selectedSeats, setSelectedSeats] = useState([])
  const [selectedServices, setSelectedServices] = useState({}) // { [serviceId]: quantity }
  
  const [promoCode, setPromoCode] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [promoError, setPromoError] = useState('')
  const [promoSuccess, setPromoSuccess] = useState('')
  
  // Staff/Admin mặc định luôn dùng CASH tại quầy, user online mặc định VNPAY
  const [paymentMethod, setPaymentMethod] = useState(() => (isAdmin || isStaff) ? 'CASH' : 'VNPAY')
  
  // Counter guest sales details
  const [counterCustomerName, setCounterCustomerName] = useState('')
  const [counterCustomerPhone, setCounterCustomerPhone] = useState('')
  const [counterCustomerEmail, setCounterCustomerEmail] = useState('')
  
  const [loading, setLoading] = useState(true)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [error, setError] = useState('')
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  // 1. Load Showtime, Seat Map, and Concessions
  useEffect(() => {
    let active = true
    const fetchData = async () => {
      try {
        setLoading(true)
        setError('')
        
        // Fetch showtime details
        const stRes = await showtimeApi.getById(showtimeId)
        if (!active) return
        if (stRes) {
          setShowtime(stRes)
        } else {
          setError('Không thể tải thông tin suất chiếu.')
          setLoading(false)
          return
        }

        // Fetch seat layouts
        const seatsRes = await seatApi.getSeatsByShowtime(showtimeId)
        if (!active) return
        if (seatsRes) {
          setSeats(seatsRes)
        } else {
          setError('Không thể tải sơ đồ ghế.')
        }

        // Fetch popcorn concessions
        const servicesRes = await getServices({ isActive: true, limit: 100 })
        if (!active) return
        if (servicesRes) {
          setConcessions(Array.isArray(servicesRes) ? servicesRes : (servicesRes.items || []))
        }
        
      } catch (err) {
        if (active) {
          setError(err.message || 'Có lỗi xảy ra khi tải dữ liệu.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchData()
    return () => {
      active = false
    }
  }, [showtimeId])

  // 2. Group seats by Row Index for rendering
  const seatRows = useMemo(() => {
    const rows = {}
    seats.forEach((seat) => {
      const r = seat.rowIndex
      if (!rows[r]) rows[r] = []
      rows[r].push(seat)
    })
    
    // Sort seats in each row by columnIndex
    Object.keys(rows).forEach((r) => {
      rows[r].sort((a, b) => a.columnIndex - b.columnIndex)
    })
    
    return rows
  }, [seats])

  // Alphabet for Row letters (A, B, C...)
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

  // 3. Selection handlers
  const handleSelectSeat = (seat) => {
    if (seat.status !== 'AVAILABLE') return

    const isAlreadySelected = selectedSeats.some((s) => s._id === seat._id)
    if (isAlreadySelected) {
      setSelectedSeats(selectedSeats.filter((s) => s._id !== seat._id))
    } else {
      setSelectedSeats([...selectedSeats, seat])
    }
    
    // Reset Promo code if seats change since minimum conditions might change
    setAppliedPromo(null)
    setPromoSuccess('')
    setPromoError('')
  }

  const handleUpdateServiceQuantity = (serviceId, increment) => {
    const currentQty = selectedServices[serviceId] || 0
    const newQty = increment ? currentQty + 1 : Math.max(currentQty - 1, 0)
    
    setSelectedServices({
      ...selectedServices,
      [serviceId]: newQty,
    })

    // Reset Promo code when services change
    setAppliedPromo(null)
    setPromoSuccess('')
    setPromoError('')
  }

  // 4. Calculations
  const ticketsPrice = useMemo(() => {
    if (!showtime) return 0
    return selectedSeats.reduce((sum, seat) => {
      const surcharge = seat.seatType?.surchargeAmount || 0
      return sum + showtime.baseTicketPrice + surcharge
    }, 0)
  }, [selectedSeats, showtime])

  const concessionsPrice = useMemo(() => {
    return Object.entries(selectedServices).reduce((sum, [serviceId, qty]) => {
      const item = concessions.find((c) => c._id === serviceId)
      if (!item) return sum
      return sum + item.unitPrice * qty
    }, 0)
  }, [selectedServices, concessions])

  const subtotal = ticketsPrice + concessionsPrice

  const discountAmount = useMemo(() => {
    if (!appliedPromo) return 0
    return appliedPromo.discountAmount
  }, [appliedPromo])

  const grandTotal = Math.max(subtotal - discountAmount, 0)

  // 5. Promo code verification
  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setPromoError('Vui lòng nhập mã khuyến mãi.')
      return
    }
    
    try {
      setPromoError('')
      setPromoSuccess('')
      
      const res = await bookingApi.validatePromoCode({
        code: promoCode,
        totalAmount: subtotal,
        ticketCount: selectedSeats.length
      })

      if (res) {
        setAppliedPromo(res)
        setPromoSuccess(`Áp dụng mã thành công! Bạn được giảm ${formatPrice(res.discountAmount)}`)
      } else {
        setPromoError('Mã khuyến mãi không hợp lệ.')
        setAppliedPromo(null)
      }
    } catch (err) {
      setPromoError(err.message || 'Có lỗi xảy ra khi xác thực mã.')
      setAppliedPromo(null)
    }
  }

  // 6. Complete Booking Action
  const handlePlaceBooking = async () => {
    try {
      setBookingLoading(true)
      setError('')
      setShowConfirmModal(false)

      // Staff/Admin luôn bán tại quầy bằng tiền mặt (CASH + COUNTER)
      const isCounter = isAdmin || isStaff

      if (isCounter && !counterCustomerName.trim()) {
        setError('Vui lòng nhập Họ tên khách hàng vãng lai.');
        setBookingLoading(false);
        return;
      }

      const serviceList = Object.entries(selectedServices)
        .filter(([_, qty]) => qty > 0)
        .map(([serviceId, qty]) => ({
          serviceId,
          quantity: qty
        }))

      const res = await bookingApi.createBooking({
        showtimeId,
        seatIds: selectedSeats.map((s) => s._id),
        services: serviceList,
        promoCode: appliedPromo ? appliedPromo.code : undefined,
        paymentMethod: isCounter ? 'CASH' : paymentMethod,
        bookingSource: isCounter ? 'COUNTER' : 'ONLINE',
        customerName: isCounter ? counterCustomerName : undefined,
        customerPhone: isCounter ? counterCustomerPhone : undefined,
        customerEmail: isCounter ? counterCustomerEmail : undefined
      })

      if (res && res._id) {
        if (isCounter) {
          // Staff: booking đã PAID ngay, chuyển về trang quét vé
          onNavigate('/staff/check-ticket')
        } else {
          // User online: chuyển sang trang mô phỏng thanh toán
          onNavigate(`/booking/payment/${res._id}`)
        }
      } else {
        setError('Có lỗi xảy ra khi tạo đơn đặt vé.')
      }
    } catch (err) {
      setError(err.message || 'Đã xảy ra lỗi kết nối với máy chủ.')
    } finally {
      setBookingLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-5 text-center mt-5">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-secondary mt-3">Đang tải sơ đồ rạp và thông tin đặt vé...</p>
      </div>
    )
  }

  if (error && !showtime) {
    return (
      <div className="container py-5 mt-5">
        <div className="alert alert-danger text-center shadow-lg border-0 rounded-4">
          <h4 className="fw-bold mb-2">Đã xảy ra lỗi</h4>
          <p>{error}</p>
          <button className="btn btn-danger mt-3 px-4 rounded-3" onClick={() => onNavigate('/movies')}>
            Về danh sách phim
          </button>
        </div>
      </div>
    )
  }

  const movie = showtime?.movie

  return (
    <section className="container-fluid py-4 px-3 px-lg-5" style={{ backgroundColor: '#030712', minHeight: 'calc(100vh - 88px)' }}>
      {/* 7. Error warning bar */}
      {error && (
        <div className="alert alert-danger alert-modern mb-4 shadow-sm" role="alert">
          ⚠️ {error}
        </div>
      )}

      {/* 8. Top flow steps indicator */}
      <div className="row justify-content-center mb-4">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="d-flex align-items-center justify-content-between position-relative px-2">
            {/* Step lines connecting circles */}
            <div className="position-absolute start-0 end-0 top-50 translate-y-middle bg-secondary" style={{ height: '2px', zIndex: 0 }} />
            <div className="position-absolute start-0 bg-danger top-50 translate-y-middle" style={{ height: '2px', width: `${((step - 1) / 2) * 100}%`, zIndex: 0, transition: 'width 0.3s ease' }} />
            
            {[1, 2, 3].map((s) => (
              <button
                key={s}
                type="button"
                className={`btn rounded-circle fw-bold d-flex align-items-center justify-content-center border-2`}
                style={{
                  width: '45px',
                  height: '45px',
                  zIndex: 1,
                  backgroundColor: s === step ? '#dc3545' : (s < step ? '#198754' : '#1f2937'),
                  color: '#fff',
                  borderColor: s === step ? '#dc3545' : (s < step ? '#198754' : '#4b5563'),
                  transition: 'all 0.3s ease'
                }}
                disabled={s > step && selectedSeats.length === 0}
                onClick={() => setStep(s)}
              >
                {s < step ? '✓' : s}
              </button>
            ))}
          </div>
          <div className="d-flex justify-content-between mt-2 text-center text-white-50 px-0" style={{ fontSize: '0.82rem' }}>
            <span className={step === 1 ? 'text-danger fw-bold' : ''}>Chọn ghế</span>
            <span className={step === 2 ? 'text-danger fw-bold' : ''}>Dịch vụ đi kèm</span>
            <span className={step === 3 ? 'text-danger fw-bold' : ''}>Khuyến mãi & Thanh toán</span>
          </div>
        </div>
      </div>

      <div className="row g-4 mt-1">
        {/* LEFT COLUMN: ACTIVE STEP PANEL */}
        <div className="col-12 col-lg-8">
          <div className="card border-0 bg-dark text-light p-4 rounded-4 shadow-lg mb-4" style={{ backgroundColor: '#0f172a' }}>
            
            {/* STEP 1: SEAT SELECTION */}
            {step === 1 && (
              <div>
                <h4 className="fw-bold mb-4 text-center border-bottom border-secondary pb-3">🎬 CHỌN SƠ ĐỒ GHẾ NGỒI</h4>
                
                {/* Cinema Screen component */}
                <div className="w-100 text-center mb-5 position-relative">
                  <div 
                    className="mx-auto" 
                    style={{
                      height: '10px',
                      width: '80%',
                      background: 'linear-gradient(to right, transparent, rgba(56, 189, 248, 0.6) 20%, rgba(56, 189, 248, 0.6) 80%, transparent)',
                      borderRadius: '50% 50% 0 0',
                      boxShadow: '0 8px 30px rgba(56, 189, 248, 0.45)',
                    }}
                  />
                  <small className="text-secondary fw-semibold text-uppercase tracking-wider mt-2 d-block">MÀN HÌNH CHIẾU</small>
                </div>

                {/* Interactive Seat map */}
                <div className="table-responsive py-2 text-center overflow-auto" style={{ maxHeight: '420px' }}>
                  <div className="d-inline-block text-nowrap px-4 py-2">
                    {Object.entries(seatRows).map(([rowIndex, rowSeats]) => {
                      const letter = alphabet[parseInt(rowIndex) - 1] || `R${rowIndex}`
                      return (
                        <div key={rowIndex} className="d-flex align-items-center justify-content-center mb-2 gap-2">
                          {/* Row Indicator Left */}
                          <span className="fw-bold text-danger me-3 text-center" style={{ width: '24px', fontSize: '1.05rem' }}>{letter}</span>
                          
                          {rowSeats.map((seat) => {
                            // Determine styles based on seat status and type
                            let seatBgColor = '#374151' // Default STANDARD
                            let borderStyle = '1px solid rgba(255, 255, 255, 0.15)'
                            let cursor = 'pointer'
                            let title = `${seat.name} (${seat.seatType?.name})`
                            let isCouple = seat.seatType?.name === 'COUPLE'
                            
                            // Check if selected locally
                            const isSelected = selectedSeats.some((s) => s._id === seat._id)
                            
                            if (isSelected) {
                              seatBgColor = '#10b981' // emerald green selecting
                              borderStyle = '1px solid #10b981'
                            } else if (seat.status === 'BOOKED') {
                              seatBgColor = 'rgba(239, 68, 68, 0.2)' // dimmed red for booked
                              borderStyle = '1px solid rgba(239, 68, 68, 0.3)'
                              cursor = 'not-allowed'
                            } else if (seat.status === 'LOCKED') {
                              // Bright orange for locked seats (10‑minute hold)
                              seatBgColor = '#f59e0b'; // vivid orange
                              borderStyle = '1px solid #f59e0b';
                              cursor = 'not-allowed';
                            } else {
                              // Standard colors based on types
                              if (seat.seatType?.name === 'VIP') {
                                seatBgColor = '#6366f1' // Indigo
                                borderStyle = '1px solid #4f46e5'
                              } else if (isCouple) {
                                seatBgColor = '#ec4899' // pink rose couple
                                borderStyle = '1px solid #db2777'
                              }
                            }

                            return (
                              <button
                                key={seat._id}
                                type="button"
                                className="position-relative d-flex align-items-center justify-content-center p-0"
                                style={{
                                  width: isCouple ? '72px' : '34px',
                                  height: '32px',
                                  backgroundColor: seatBgColor,
                                  border: borderStyle,
                                  borderRadius: isCouple ? '10px' : '6px',
                                  cursor: cursor,
                                  color: '#fff',
                                  fontSize: '0.78rem',
                                  fontWeight: 'bold',
                                  transition: 'all 0.18s ease-in-out',
                                  boxShadow: isSelected ? '0 0 10px rgba(16, 185, 129, 0.5)' : 'none',
                                }}
                                disabled={seat.status !== 'AVAILABLE'}
                                onClick={() => handleSelectSeat(seat)}
                                title={title}
                              >
                                {seat.status === 'BOOKED' ? (
                                  <i className="bi bi-x-circle text-danger-emphasis" style={{ fontSize: '0.85rem' }}></i>
                                ) : seat.status === 'LOCKED' ? (
                                  <i className="bi bi-lock-fill text-warning-emphasis" style={{ fontSize: '0.85rem' }}></i>
                                ) : (
                                  seat.name
                                )}
                              </button>
                            )
                          })}
                          
                          {/* Row Indicator Right */}
                          <span className="fw-bold text-danger ms-3 text-center" style={{ width: '24px', fontSize: '1.05rem' }}>{letter}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* 9. COLOR LEGENDS (Màu chú thích rạp) */}
                <div className="mt-5 border-top border-secondary pt-4">
                  <h6 className="fw-semibold text-secondary text-uppercase mb-3 text-center">Màu sắc đánh dấu trạng thái ghế</h6>
                  
                  {/* Status Legends Grid */}
                  <div className="row g-2 text-center row-cols-2 row-cols-sm-3 row-cols-md-5 justify-content-center mb-4">
                    <div className="d-flex align-items-center gap-2 justify-content-center">
                      <div style={{ width: '20px', height: '20px', backgroundColor: '#374151', borderRadius: '4px' }} />
                      <small className="text-light">Ghế Thường</small>
                    </div>
                    <div className="d-flex align-items-center gap-2 justify-content-center">
                      <div style={{ width: '20px', height: '20px', backgroundColor: '#6366f1', borderRadius: '4px' }} />
                      <small className="text-light">Ghế VIP</small>
                    </div>
                    <div className="d-flex align-items-center gap-2 justify-content-center">
                      <div style={{ width: '20px', height: '20px', backgroundColor: '#ec4899', borderRadius: '4px' }} />
                      <small className="text-light">Ghế Couple</small>
                    </div>
                    <div className="d-flex align-items-center gap-2 justify-content-center">
                      <div style={{ width: '20px', height: '20px', backgroundColor: '#10b981', borderRadius: '4px' }} />
                      <small className="text-light">Đang chọn</small>
                    </div>
                    <div className="d-flex align-items-center gap-2 justify-content-center">
                      <div className="d-flex align-items-center justify-content-center bg-danger bg-opacity-25" style={{ width: '20px', height: '20px', border: '1px solid rgba(239,68,68,0.4)', borderRadius: '4px' }}>
                        <i className="bi bi-x-circle text-danger" style={{ fontSize: '0.65rem' }} />
                      </div>
                      <small className="text-light">Đã mua</small>
                    </div>
                    <div className="d-flex align-items-center gap-2 justify-content-center">
                      <div className="d-flex align-items-center justify-content-center bg-warning bg-opacity-25" style={{ width: '20px', height: '20px', border: '1px solid rgba(245,158,11,0.4)', borderRadius: '4px' }}>
                        <i className="bi bi-lock-fill text-warning" style={{ fontSize: '0.65rem' }} />
                      </div>
                      <small className="text-light">Đã khóa</small>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: CONCESSIONS SERVICE */}
            {step === 2 && (
              <div>
                <h4 className="fw-bold mb-4 text-center border-bottom border-secondary pb-3 text-light">🍿 CHỌN DỊCH VỤ ĐI KÈM</h4>
                
                {concessions.length === 0 ? (
                  <p className="text-secondary text-center py-4">Hiện không có dịch vụ nào đang hoạt động.</p>
                ) : (
                  <div className="row g-3 row-cols-1 row-cols-md-2" style={{ maxHeight: '420px', overflowY: 'auto' }}>
                    {concessions.map((item) => {
                      const qty = selectedServices[item._id] || 0
                      return (
                        <div key={item._id} className="col">
                          <div className="card bg-black border-secondary h-100 rounded-3 p-3 text-light">
                            <div className="d-flex align-items-center gap-3">
                              {item.imageUrl ? (
                                <img 
                                  src={item.imageUrl} 
                                  alt={item.name} 
                                  className="rounded object-fit-cover" 
                                  style={{ width: '74px', height: '74px' }} 
                                />
                              ) : (
                                <div className="bg-dark rounded text-center d-flex align-items-center justify-content-center text-secondary" style={{ width: '74px', height: '74px' }}>
                                  🥤
                                </div>
                              )}
                              <div className="flex-grow-1 min-w-0">
                                <h6 className="text-light mb-1 text-truncate">{item.name}</h6>
                                <p className="text-white-50 small mb-2 text-truncate" style={{ fontSize: '0.78rem' }}>{item.description || 'Hương vị tuyệt hảo rạp phim.'}</p>
                                <div className="d-flex align-items-center justify-content-between">
                                  <span className="text-warning fw-bold">{formatPrice(item.unitPrice)}</span>
                                  
                                  {/* Plus Minus Quantity Selector */}
                                  <div className="d-flex align-items-center gap-2 border border-secondary rounded-pill p-1 px-2" style={{ backgroundColor: '#111827' }}>
                                    <button 
                                      type="button" 
                                      className="btn btn-sm btn-link p-0 text-white-50 fs-5 line-height-1 text-decoration-none" 
                                      onClick={() => handleUpdateServiceQuantity(item._id, false)}
                                      disabled={qty === 0}
                                    >
                                      -
                                    </button>
                                    <span className="fw-bold text-light px-2" style={{ minWidth: '20px', textAlign: 'center' }}>{qty}</span>
                                    <button 
                                      type="button" 
                                      className="btn btn-sm btn-link p-0 text-white-50 fs-5 line-height-1 text-decoration-none" 
                                      onClick={() => handleUpdateServiceQuantity(item._id, true)}
                                    >
                                      +
                                    </button>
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
              </div>
            )}

            {/* STEP 3: PROMO & PAYMENT */}
            {step === 3 && (
              <div>
                <h4 className="fw-bold mb-4 text-center border-bottom border-secondary pb-3 text-light">
                  {(isAdmin || isStaff) ? '🏢 THÔNG TIN KHÁCH & XÁC NHẬN' : '💳 KHUYẾN MÃI & THANH TOÁN'}
                </h4>
                
                {/* Promo Code Section - cho cả user lẫn staff */}
                <div className="mb-4">
                  <h6 className="fw-bold text-light mb-2">🎁 Mã Khuyến Mãi (Tùy chọn)</h6>
                  <div className="d-flex gap-2">
                    <input 
                      type="text" 
                      className="form-control rounded-3 border-secondary bg-black text-light"
                      placeholder="MÃ GIẢM GIÁ (VD: NHOM09)"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      disabled={bookingLoading}
                    />
                    <button 
                      type="button" 
                      className="btn btn-danger px-4 rounded-3 fw-bold"
                      onClick={handleApplyPromo}
                      disabled={bookingLoading}
                    >
                      Áp dụng
                    </button>
                  </div>
                  {promoError && <div className="text-danger small mt-2">❌ {promoError}</div>}
                  {promoSuccess && <div className="text-success small mt-2">✅ {promoSuccess}</div>}
                </div>

                {/* STAFF/ADMIN: Hiển thị form thông tin khách + banner tiền mặt cố định */}
                {(isAdmin || isStaff) ? (
                  <>
                    {/* Banner thanh toán tiền mặt tại quầy (cố định, không cần chọn) */}
                    <div
                      className="d-flex align-items-center gap-3 p-3 rounded-3 mb-4"
                      style={{ background: 'linear-gradient(135deg, #052e16 0%, #14532d 100%)', border: '1px solid #16a34a' }}
                    >
                      <span className="fs-2">💵</span>
                      <div>
                        <strong className="d-block text-success fw-bold fs-6">THANH TOÁN TIỀN MẶT TẠI QUẦY (CASH)</strong>
                        <span className="small text-white-50">Nhân viên nhận tiền mặt và xuất vé ngay — vé sẽ được kích hoạt PAID tự động.</span>
                      </div>
                      <span className="ms-auto badge bg-success text-white px-3 py-2 rounded-pill fw-bold">AUTO PAID</span>
                    </div>

                    {/* Form thông tin khách vãng lai */}
                    <div className="card bg-black border-success p-3 rounded-3 mb-4 text-light" style={{ border: '1px dashed #16a34a' }}>
                      <h6 className="fw-bold text-success mb-3">👤 THÔNG TIN KHÁCH HÀNG (BẮT BUỘC)</h6>
                      <div className="row g-3">
                        <div className="col-12 col-md-6">
                          <label className="form-label small text-white-50 mb-1">Họ và tên khách hàng <span className="text-danger">*</span></label>
                          <input
                            type="text"
                            className="form-control bg-dark border-secondary text-light"
                            placeholder="Nguyễn Văn A"
                            value={counterCustomerName}
                            onChange={(e) => setCounterCustomerName(e.target.value)}
                          />
                        </div>
                        <div className="col-12 col-md-6">
                          <label className="form-label small text-white-50 mb-1">Số điện thoại</label>
                          <input
                            type="text"
                            className="form-control bg-dark border-secondary text-light"
                            placeholder="09xxxxxxxx"
                            value={counterCustomerPhone}
                            onChange={(e) => setCounterCustomerPhone(e.target.value)}
                          />
                        </div>
                        <div className="col-12">
                          <label className="form-label small text-white-50 mb-1">Email khách hàng (Gửi vé & QR code)</label>
                          <input
                            type="email"
                            className="form-control bg-dark border-secondary text-light"
                            placeholder="khachhang@example.com"
                            value={counterCustomerEmail}
                            onChange={(e) => setCounterCustomerEmail(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  /* USER ONLINE: Hiển thị chọn phương thức thanh toán bình thường */
                  <div className="mt-4">
                    <h6 className="fw-bold text-light mb-3">🏦 Phương Thức Thanh Toán</h6>
                    <div className="vstack gap-2">
                      <label 
                        className="d-flex align-items-center justify-content-between p-3 border rounded-3 bg-black border-secondary text-light"
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="d-flex align-items-center gap-3">
                          <input 
                            type="radio" 
                            name="payment_chan"
                            value="VNPAY"
                            checked={paymentMethod === 'VNPAY'}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                          />
                          <div className="text-light">
                            <strong className="d-block">Cổng thanh toán VNPAY</strong>
                            <span className="small text-white-50">Thanh toán qua ví điện tử, ngân hàng nội địa</span>
                          </div>
                        </div>
                        <span className="fs-3">🇻🇳</span>
                      </label>

                      <label 
                        className="d-flex align-items-center justify-content-between p-3 border rounded-3 bg-black border-secondary text-light"
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="d-flex align-items-center gap-3">
                          <input 
                            type="radio" 
                            name="payment_chan"
                            value="MOMO"
                            checked={paymentMethod === 'MOMO'}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                          />
                          <div className="text-light">
                            <strong className="d-block">Ví điện tử MOMO</strong>
                            <span className="small text-white-50">Thanh toán tức thời bằng App ví Momo</span>
                          </div>
                        </div>
                        <span className="fs-3">💖</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* RIGHT COLUMN: STICKY BILLING SIDEBAR PANEL */}
        <div className="col-12 col-lg-4">
          <div className="card border-0 bg-dark text-light p-4 rounded-4 shadow-lg sticky-lg-top" style={{ backgroundColor: '#0f172a', top: '100px' }}>
            
            {/* Header info */}
            {movie ? (
              <div className="d-flex gap-3 mb-4 pb-3 border-bottom border-secondary">
                {movie.posterUrl ? (
                  <img 
                    src={movie.posterUrl} 
                    alt={movie.title} 
                    className="rounded object-fit-cover" 
                    style={{ width: '60px', height: '86px' }} 
                  />
                ) : null}
                <div>
                  <h6 className="fw-bold text-light mb-1">{movie.title}</h6>
                  <span className="d-block small text-warning mb-1">🎭 {movie.genres?.map((g) => g?.name).filter(Boolean).join(' · ')}</span>
                  <span className="small text-white-50">🔞 {movie.ageRating || 'Đang cập nhật'}</span>
                </div>
              </div>
            ) : null}

            {/* Showtime info */}
            {showtime ? (
              <div className="vstack gap-2 mb-4 pb-3 border-bottom border-secondary" style={{ fontSize: '0.85rem' }}>
                <div className="d-flex justify-content-between">
                  <span className="text-white-50">Rạp phim:</span>
                  <span className="fw-bold text-light">Movie Group 9 Cinema</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-white-50">Phòng chiếu:</span>
                  <span className="fw-bold text-light">{showtime.auditorium?.name || 'Phòng chiếu'}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-white-50">Suất chiếu:</span>
                  <span className="fw-bold text-danger">{formatTime(showtime.startTime)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-white-50">Ngày chiếu:</span>
                  <span className="fw-bold text-light">{formatDate(showtime.startTime)}</span>
                </div>
              </div>
            ) : null}

            {/* LIVE BILLING BREAKDOWN (Liên tục cập nhật giá vé và dịch vụ) */}
            <div className="vstack gap-2 mb-4 border-bottom border-secondary pb-3" style={{ fontSize: '0.85rem' }}>
              
              {/* Selected seats list - Compact */}
              <div>
                <span className="text-white-50 d-block mb-1" style={{ fontSize: '0.8rem' }}>Ghế đã chọn:</span>
                {selectedSeats.length === 0 ? (
                  <span className="fw-bold text-white-50 italic small">Chưa chọn ghế</span>
                ) : (
                  <div className="fw-bold text-light fs-6">
                    {selectedSeats.map((seat) => seat.name).join(', ')} 
                    <span className="text-white-50 small fw-normal ms-2">({selectedSeats.length} vé)</span>
                  </div>
                )}
              </div>

              {/* Selected services list - Compact */}
              <div className="mt-2">
                <span className="text-white-50 d-block mb-1" style={{ fontSize: '0.8rem' }}>Dịch vụ đi kèm:</span>
                {Object.entries(selectedServices).filter(([_, q]) => q > 0).length === 0 ? (
                  <span className="fw-bold text-white-50 italic small">Chưa chọn dịch vụ</span>
                ) : (
                  <div className="fw-bold text-light small" style={{ lineHeight: '1.4' }}>
                    {Object.entries(selectedServices)
                      .filter(([_, q]) => q > 0)
                      .map(([serviceId, qty]) => {
                        const item = concessions.find((c) => c._id === serviceId)
                        return item ? `${item.name} (x${qty})` : ''
                      })
                      .filter(Boolean)
                      .join(', ')}
                  </div>
                )}
              </div>
            </div>

            {/* Live running amounts & Promo reductions */}
            <div className="vstack gap-2 mb-4" style={{ fontSize: '0.9rem' }}>
              <div className="d-flex justify-content-between">
                <span className="text-white-50">Tạm tính vé:</span>
                <span className="text-light fw-bold">{formatPrice(ticketsPrice)}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-white-50">Tạm tính dịch vụ đi kèm:</span>
                <span className="text-light fw-bold">{formatPrice(concessionsPrice)}</span>
              </div>
              {appliedPromo && (
                <div className="d-flex justify-content-between text-success fw-bold">
                  <span>Giảm giá khuyến mãi:</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}
              
              <div className="d-flex justify-content-between border-top border-secondary pt-3 mt-2">
                <span className="fs-5 fw-bold text-light">Tổng cộng:</span>
                <span className="fs-5 fw-bold text-warning">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            {/* Next / Previous flow controllers */}
            <div className="vstack gap-2 mt-4">
              {step === 1 && (
                <button
                  type="button"
                  className="btn btn-danger btn-lg w-100 py-3 rounded-3 fw-bold"
                  disabled={selectedSeats.length === 0}
                  onClick={() => setStep(2)}
                >
                  Chọn dịch vụ đi kèm →
                </button>
              )}
              
              {step === 2 && (
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary flex-grow-1 py-3 rounded-3 fw-bold text-light"
                    onClick={() => setStep(1)}
                  >
                    ← Trở lại
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger flex-grow-1 py-3 rounded-3 fw-bold"
                    onClick={() => setStep(3)}
                  >
                    Thanh toán →
                  </button>
                </div>
              )}

              {step === 3 && (
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary py-3 rounded-3 fw-bold text-light"
                    onClick={() => setStep(2)}
                    disabled={bookingLoading}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="btn btn-success flex-grow-1 py-3 rounded-3 fw-bold fs-6 d-flex align-items-center justify-content-center gap-2 text-white"
                    onClick={() => setShowConfirmModal(true)}
                    disabled={bookingLoading}
                  >
                    {bookingLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        Đang tạo đơn...
                      </>
                    ) : (isAdmin || isStaff) ? (
                      <>💵 XUẤT HÓA ĐƠN & KÍCH HOẠT VÉ</>
                    ) : (
                      <>🎟 ĐẶT VÉ NGAY</>
                    )}
                  </button>
                </div>
              )}

              <button
                type="button"
                className="btn btn-link text-white-50 small mt-2 text-decoration-none"
                onClick={() => onNavigate(`/movie/${movie?._id || movie?.id}`)}
                disabled={bookingLoading}
              >
                Hủy giao dịch & Quay lại
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* 12. WARNING CONFIRMATION MODAL OVERLAY (Cảnh báo chi tiết trước khi đặt vé) */}
      {showConfirmModal && (
        <div 
          className="position-fixed top-0 start-0 end-0 bottom-0 d-flex align-items-center justify-content-center p-3"
          style={{ 
            backgroundColor: 'rgba(0, 0, 0, 0.85)', 
            backdropFilter: 'blur(10px)',
            zIndex: 1050 
          }}
        >
          <div 
            className="card border-0 bg-dark text-light p-4 rounded-4 shadow-2xl max-w-md w-100"
            style={{ 
              maxWidth: '480px',
              backgroundColor: '#1e293b',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}
          >
            <div className="text-center mb-3">
              <span className="fs-1 d-block mb-2">⚠️</span>
              <h5 className="fw-bold text-warning text-uppercase">Xác Nhận Đơn Đặt Vé</h5>
            </div>
            
            <div className="text-white-50 mb-4" style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
              <p className="mb-2">Bạn đang thực hiện tạo một đơn đặt vé với các chi tiết sau:</p>
              <ul className="ps-3 mb-3 text-light">
                <li>Ghế: <strong>{selectedSeats.map((s) => s.name).join(', ')}</strong></li>
                <li>Dịch vụ: <strong>{Object.entries(selectedServices).filter(([_, q]) => q > 0).map(([id, q]) => `${concessions.find((c) => c._id === id)?.name} (x${q})`).join(', ') || 'Không chọn'}</strong></li>
                <li>Tổng tiền thanh toán: <strong className="text-warning">{formatPrice(grandTotal)}</strong></li>
              </ul>
              <p className="mb-0">
                Nếu đồng ý, hệ thống sẽ tiến hành **tạo Booking ngay lập tức** và khóa các ghế ngồi này cho bạn trong vòng **10 phút** để tiến hành thanh toán.
              </p>
            </div>

            <div className="d-flex gap-2">
              <button 
                type="button" 
                className="btn btn-outline-secondary flex-grow-1 py-2.5 rounded-3 fw-bold text-light"
                onClick={() => setShowConfirmModal(false)}
                disabled={bookingLoading}
              >
                Hủy bỏ
              </button>
              <button 
                type="button" 
                className="btn btn-success flex-grow-1 py-2.5 rounded-3 fw-bold text-white"
                onClick={handlePlaceBooking}
                disabled={bookingLoading}
              >
                Đồng ý, Đặt vé
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
