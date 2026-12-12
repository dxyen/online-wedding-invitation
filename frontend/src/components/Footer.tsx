export default function Footer({ groomFirst = false }: { groomFirst?: boolean }) {
  return (
    <footer className="inv-footer">
      <div className="inv-mono">
        {groomFirst ? 'Y' : 'T'} <span>♥</span> {groomFirst ? 'T' : 'Y'}
      </div>
      <p className="inv-thanks">Thank You!</p>
      <p className="inv-footer-text">{groomFirst ? 'Xuân Yên & Thanh Trúc' : 'Thanh Trúc & Xuân Yên'} cùng gia đình xin chân thành cảm ơn Quý khách đã dành thời gian xem thiệp và gửi lời chúc. Rất hân hạnh được đón tiếp Quý khách trong ngày trọng đại của chúng tôi.</p>
      <p className="inv-src">Designed by {groomFirst ? 'Yên & Trúc' : 'Trúc & Yên'}</p>
    </footer>
  )
}
