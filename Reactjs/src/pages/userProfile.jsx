import { useEffect, useState } from 'react'
import { useAuth } from '../components/context/auth.context.jsx'
import { getProfile, updateProfile } from '../services/user.api.js'

const emptyForm = { firstName: '', lastName: '', address: '', phoneNumber: '' }

export default function UserProfilePage({ onFlash, onBackHome }) {
  const { user, syncUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })

  // --- Giữ nguyên Logic ---
  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const data = await getProfile()
        if (!alive) return
        setProfile(data)
        setForm({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          address: data.address || '',
          phoneNumber: data.phoneNumber || '',
        })
        syncUser({ ...(user || {}), ...data })
        setStatus({ type: '', message: '' })
      } catch (err) {
        if (!alive) return
        const message = err.message || 'Không thể tải hồ sơ.'
        setStatus({ type: 'error', message })
        if (typeof onFlash === 'function') onFlash(message, 'danger')
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => { alive = false }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setStatus({ type: '', message: '' })

    const payload = {}
    if (form.firstName !== (profile?.firstName || '')) payload.firstName = form.firstName
    if (form.lastName !== (profile?.lastName || '')) payload.lastName = form.lastName
    if (form.address !== (profile?.address || '')) payload.address = form.address
    if (form.phoneNumber !== (profile?.phoneNumber || '')) payload.phoneNumber = form.phoneNumber

    if (!Object.keys(payload).length) {
      const message = 'Chưa có thay đổi nào để lưu.'
      setStatus({ type: 'info', message })
      if (typeof onFlash === 'function') onFlash(message, 'info')
      setSaving(false)
      return
    }

    try {
      const updated = await updateProfile(payload)
      setProfile(updated)
      setForm({
        firstName: updated.firstName || '',
        lastName: updated.lastName || '',
        address: updated.address || '',
        phoneNumber: updated.phoneNumber || '',
      })
      syncUser({ ...(user || {}), ...updated })
      const message = 'Cập nhật hồ sơ thành công!'
      setStatus({ type: 'success', message })
      if (typeof onFlash === 'function') onFlash(message, 'success')
    } catch (err) {
      const message = err.message || 'Cập nhật thất bại.'
      setStatus({ type: 'error', message })
      if (typeof onFlash === 'function') onFlash(message, 'danger')
    } finally {
      setSaving(false)
    }
  }

  // --- Giao diện nâng cấp ---
  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Đang tải...</span>
        </div>
        <p className="mt-3 text-muted">Đang tải thông tin cá nhân...</p>
      </div>
    )
  }

  const alertVariant =
    status.type === 'success' ? 'success' : status.type === 'info' ? 'info' : status.type === 'error' ? 'danger' : ''

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          <div className="card border-0 shadow-sm overflow-hidden">
            <div className="row g-0">
              {/* Cột bên trái: Thông tin tổng quan */}
              <div className="col-md-4 bg-primary text-white p-4 p-lg-5 d-flex flex-column justify-content-center align-items-center text-center">
                <div className="mb-4">
                  <div className="avatar-placeholder rounded-circle bg-white text-primary d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '100px', height: '100px', fontSize: '2.5rem', fontWeight: 'bold' }}>
                    {(profile?.firstName || 'U').charAt(0).toUpperCase()}
                  </div>
                  <h3 className="h4 mb-1">{profile?.firstName} {profile?.lastName}</h3>
                  <span className="badge bg-light text-primary mb-3">
                    {profile?.role === 'ADMIN' ? 'Quản trị viên' : 'Thành viên'}
                  </span>
                </div>
                <div className="w-100 pt-3 border-top border-white border-opacity-25">
                  <p className="small mb-1 opacity-75">Email liên hệ</p>
                  <p className="fw-medium">{profile?.email}</p>
                </div>
              </div>

              {/* Cột bên phải: Form chỉnh sửa */}
              <div className="col-md-8 p-4 p-lg-5 bg-white">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 mb-0 fw-bold">Thiết lập hồ sơ</h2>
                  <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onBackHome}>
                    <i className="bi bi-arrow-left me-1"></i> Quay lại
                  </button>
                </div>

                {status.message && (
                  <div className={`alert alert-${alertVariant} d-flex align-items-center mb-4`} role="alert">
                    <div>{status.message}</div>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-uppercase text-muted">Họ</label>
                      <input
                        type="text"
                        className="form-control form-control-lg bg-light border-0"
                        value={form.lastName}
                        onChange={(e) => setForm((s) => ({ ...s, lastName: e.target.value }))}
                        placeholder="Nguyễn"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-uppercase text-muted">Tên</label>
                      <input
                        type="text"
                        className="form-control form-control-lg bg-light border-0"
                        value={form.firstName}
                        onChange={(e) => setForm((s) => ({ ...s, firstName: e.target.value }))}
                        placeholder="An"
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold text-uppercase text-muted">Số điện thoại</label>
                      <input
                        type="tel"
                        className="form-control form-control-lg bg-light border-0"
                        value={form.phoneNumber}
                        onChange={(e) => setForm((s) => ({ ...s, phoneNumber: e.target.value }))}
                        placeholder="09xxx"
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold text-uppercase text-muted">Địa chỉ</label>
                      <textarea
                        className="form-control form-control-lg bg-light border-0"
                        rows="2"
                        value={form.address}
                        onChange={(e) => setForm((s) => ({ ...s, address: e.target.value }))}
                        placeholder="Nhập địa chỉ của bạn"
                      />
                    </div>

                    <div className="col-12 mt-4">
                      <button 
                        type="submit" 
                        className="btn btn-primary btn-lg w-100 shadow-sm" 
                        disabled={saving}
                      >
                        {saving ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Đang lưu...
                          </>
                        ) : 'Cập nhật thay đổi'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}