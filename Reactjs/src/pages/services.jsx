export default function ServicesPage() {
  return (
    <section className="simple-page container-fluid px-3 px-lg-4">
      <div className="simple-page__hero">
        <div>
          <p className="eyebrow">Services</p>
          <h1>Dịch vụ rạp chiếu</h1>
          <p>Giữ một trang ngắn cho dịch vụ ăn uống, phòng chiếu riêng, IMAX và khu chờ VIP.</p>
        </div>
      </div>

      <div className="simple-page__grid simple-page__grid--services">
        <article className="simple-page__card">
          <strong>Food & Beverage</strong>
          <p>Đặt trước bắp nước và đồ ăn nhanh.</p>
        </article>
        <article className="simple-page__card">
          <strong>IMAX Experience</strong>
          <p>Trải nghiệm màn hình lớn và âm thanh sống động.</p>
        </article>
        <article className="simple-page__card">
          <strong>VIP Lounges</strong>
          <p>Không gian chờ riêng và chỗ ngồi cao cấp.</p>
        </article>
      </div>
    </section>
  )
}