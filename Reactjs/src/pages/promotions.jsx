export default function PromotionsPage() {
  return (
    <section className="simple-page container-fluid px-3 px-lg-4">
      <div className="simple-page__hero">
        <div>
          <p className="eyebrow">Promotions</p>
          <h1>Ưu đãi và khuyến mãi</h1>
          <p>Khu vực này giữ gọn các chương trình khuyến mãi, combo vé và ưu đãi theo mùa.</p>
        </div>
      </div>

      <div className="simple-page__grid">
        <article className="simple-page__card">
          <strong>Combo cuối tuần</strong>
          <p>Mua vé kèm bắp nước với giá ưu đãi.</p>
        </article>
        <article className="simple-page__card">
          <strong>Thành viên mới</strong>
          <p>Nhận mã giảm giá cho lần đặt vé đầu tiên.</p>
        </article>
        <article className="simple-page__card">
          <strong>Gia đình</strong>
          <p>Ưu đãi cho nhóm từ 3 vé trở lên.</p>
        </article>
      </div>
    </section>
  )
}