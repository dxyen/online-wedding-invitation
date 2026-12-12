import { useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { publicApi } from '../lib/api'
import { FALLBACK_SLUG, GROOM_SLUG, fallbackAlbum, fallbackEvents, fallbackGiftAccounts, fallbackGroomEvents, fallbackGroomWedding, fallbackWedding, fallbackWishes, handleImgError } from '../lib/fallback'
import type { AlbumPhoto, GiftAccount, Wedding, WeddingEvent, Wish } from '../lib/types'
import Cover from '../components/Cover'
import Petals from '../components/Petals'
import Countdown from '../components/Countdown'
import Invitation from '../components/Invitation'
import EventInfo from '../components/EventInfo'
import Schedule from '../components/Schedule'
import AlbumGallery from '../components/AlbumGallery'
import GiftBox from '../components/GiftBox'
import RsvpForm from '../components/RsvpForm'
import WishBook from '../components/WishBook'
import MusicToggle, { type MusicToggleHandle } from '../components/MusicToggle'
import Footer from '../components/Footer'
import LoadingSpinner from '../components/LoadingSpinner'

export default function InvitationPage() {
  const { slug = FALLBACK_SLUG } = useParams()
  const [searchParams] = useSearchParams()
  // Link rieng cua khach: /w/<slug>?khach=<code> — code map ve ten khach
  // qua API (link khong lo ten). Khong co code / code sai thi bia hien
  // "Quý khách" nhu cu.
  const guestCode = (searchParams.get('khach') || '').trim()
  const [guestName, setGuestName] = useState('')
  const [invitedCount, setInvitedCount] = useState(1)
  const [opened, setOpened] = useState(false)
  const [loading, setLoading] = useState(true)
  // Du lieu mau chon theo slug ngay tu dau: thiep nha trai dung mau nha trai
  // (Le Tan Hon 1/1/2027), khong roi ve mau nha gai khi API chua co.
  const isGroom = slug === GROOM_SLUG
  // Tieu de tab trinh duyet theo ben: nha trai ten chu re truoc.
  useEffect(() => {
    document.title = isGroom ? 'Xuân Yên & Thanh Trúc | Thiệp Cưới' : 'Thanh Trúc & Xuân Yên | Thiệp Cưới'
  }, [isGroom])
  const fbWedding = isGroom ? fallbackGroomWedding : fallbackWedding
  const fbEvents = isGroom ? fallbackGroomEvents : fallbackEvents
  const [wedding, setWedding] = useState<Wedding>(fbWedding)
  // Album la 6 anh that (file cuc bo), khong doi theo API — dung truc tiep,
  // khong can state.
  const album = fallbackAlbum
  const [events, setEvents] = useState<WeddingEvent[]>(fbEvents)
  const [wishes, setWishes] = useState<Wish[]>(fallbackWishes)
  const [gifts, setGifts] = useState<GiftAccount[]>(fallbackGiftAccounts)
  const musicRef = useRef<MusicToggleHandle | null>(null)

  // Tải toàn bộ dữ liệu. Mỗi mục chỉ ghi đè khi tải THÀNH CÔNG: một lần tải
  // lại lỗi (vd: backend đang rebuild đúng lúc bấm "Mở Thiệp") không được
  // kéo dữ liệu thật đã có về dữ liệu mẫu — trước đây loadAll ghi đè toàn
  // bộ state bằng fallback mỗi lần có request lỗi, nên trang cứ nhảy qua lại
  // giữa dữ liệu thật (2 ảnh + đủ lời chúc) và dữ liệu mẫu (6 ảnh + 3 lời
  // chúc). Lần tải đầu lỗi thì state vẫn giữ giá trị khởi tạo là dữ liệu mẫu.
  // Album KHONG tai tu API nua: 6 anh that la file cuc bo
  // (frontend/public/images/album/), dung truc tiep fallbackAlbum — API van
  // tra 2 anh placeholder cu nen neu tai ve se de len anh that.
  const loadAll = async () => {
    const [w, e, ws, g, guest] = await Promise.all([
      publicApi.getWedding(slug).catch(() => null),
      publicApi.getEvents(slug).catch(() => null),
      publicApi.getWishes(slug).catch(() => null),
      publicApi.getGiftAccounts(slug).catch(() => null),
      // Tra ten khach tu code tren link rieng (khong co code thi bo qua).
      guestCode ? publicApi.getGuestByCode(slug, guestCode).catch(() => null) : Promise.resolve(null)
    ])
    if (guest?.fullName) {
      setGuestName(guest.fullName)
      if (guest.invitedCount > 0) setInvitedCount(guest.invitedCount)
    }
    if (w) setWedding(w)
    else setWedding(fbWedding)
    // Chi nhan mang: neu mot endpoint list tra ve dang khac (vd object do
    // backend loi) thi bo qua thay vi set state roi trang trang do .map.
    if (Array.isArray(e)) setEvents(e)
    else if (!w) setEvents(fbEvents)
    if (Array.isArray(ws)) setWishes(ws)
    if (Array.isArray(g)) setGifts(g)
  }

  // Bấm "Mở Thiệp" là cử chỉ người dùng: phát nhạc nền ngay trong handler
  // để trình duyệt cho phép autoplay có tiếng.
  const handleOpen = () => {
    setOpened(true)
    musicRef.current?.start()
    // Tải lại dữ liệu khi mở thiệp: nếu lúc tải trang backend chưa kịp lên
    // (trang đang ở dữ liệu mẫu) thì lần này lấy dữ liệu thật về, thay vì
    // kẹt ở dữ liệu mẫu tới khi gửi lời chúc mới.
    loadAll()
  }

  const loadWishes = async () => {
    try { setWishes(await publicApi.getWishes(slug)) } catch { /* giữ fallback */ }
  }

  useEffect(() => {
    let alive = true
    ;(async () => {
      await loadAll()
      if (alive) setLoading(false)
    })()
    return () => { alive = false }
  }, [slug])

  // Mo thiep xong thi trang tu cuon nhe xuong de khach xem dan tung muc.
  // Nguoi dung cham man hinh / lan chuot / bam phim la dung han, tra
  // quyen cuon tay nhu binh thuong (khong tu chay lai).
  useEffect(() => {
    if (!opened) return
    const SPEED = 60 // px/giay — cuon nhe
    let raf = 0
    let timer = 0
    let stopped = false
    let last = 0
    let acc = 0
    const startedAt = performance.now()
    const stopEvents = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'] as const
    // CSS html { scroll-behavior: smooth } lam moi lan scrollBy(0, 1) thanh
    // mot animation rieng — tren dien thoai cac animation nho lien tuc
    // triet tieu nhau, trang gan nhu dung yen. Tat smooth trong luc tu
    // cuon, xong tra lai nhu cu.
    const root = document.documentElement
    const prevScrollBehavior = root.style.scrollBehavior
    root.style.scrollBehavior = 'auto'
    function stop() {
      if (stopped) return
      stopped = true
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
      root.style.scrollBehavior = prevScrollBehavior
      stopEvents.forEach((e) => window.removeEventListener(e, onUserInteract))
    }
    function onUserInteract() {
      // Bo qua cac su kien cham duoi cua chinh cu cham "Mở Thiệp" (ngon tay
      // con tren man hinh, hoi rung la sinh touchmove) — khong thi tu cuon
      // bi huy ngay truoc khi kip chay, nhat la tren dien thoai.
      if (performance.now() - startedAt < 800) return
      stop()
    }
    stopEvents.forEach((e) => window.addEventListener(e, onUserInteract, { passive: true }))
    // Cho khach ngam hero mot chut roi moi bat dau cuon.
    timer = window.setTimeout(() => {
      last = performance.now()
      const step = (now: number) => {
        if (stopped) return
        const dt = Math.min((now - last) / 1000, 0.05)
        last = now
        acc += SPEED * dt
        const dy = Math.floor(acc)
        if (dy > 0) {
          acc -= dy
          window.scrollBy(0, dy)
        }
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
        if (atBottom) { stop(); return }
        raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, 1500)
    return stop
  }, [opened])

  if (loading) return <LoadingSpinner />

  // Banner "API chưa kết nối" chỉ hiện khi đang hiển thị dữ liệu mẫu —
  // tức wedding vẫn là object fallback ban đầu, chưa từng tải thật được.
  const isFallback = wedding === fallbackWedding || wedding === fallbackGroomWedding
  // Anh bia la anh cuoi that cua hai vo chong (file local
  // frontend/public/images/cover.jpg, 720x1080) — khong lay tu album nua
  // de bia luon hien dung anh that, ke ca khi API/album chua co anh.
  const coverPhoto = '/images/cover.jpg'
  // Anh hero trong thiep: anh hong toan than (hero.jpg). Anh bia ngoai
  // (cover.jpg) la anh xam chan dung moi.
  const heroPhoto = '/images/hero.jpg'

  // Ngay cuoi hien dong tren hero: tinh tu weddingDate + ceremonyTime de
  // cung mot trang dung duoc cho ca thiep nha gai (27/12/2026) va nha trai
  // (1/1/2027) thay vi ghi cung nhu truoc.
  const heroDate = (() => {
    const m = (wedding.weddingDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (!m) return { weekday: 'Chủ Nhật', day: '27', month: 12, year: 2026 }
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
    const weekdays = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
    return { weekday: weekdays[d.getDay()], day: String(d.getDate()), month: d.getMonth() + 1, year: d.getFullYear() }
  })()
  const heroTime = (wedding.ceremonyTime || '08:00').slice(0, 5)

  // MusicToggle nằm ngoài nhánh điều kiện nên chỉ có một instance duy nhất:
  // thẻ <audio> không bị unmount khi chuyển từ Cover sang nội dung thiệp.
  // Dock nhạc chỉ hiện sau khi bấm "Mở Thiệp" (như bản artifact).
  return (
    <>
      {!opened ? (
        <Cover wedding={wedding} coverPhoto={coverPhoto} guestName={guestName} onOpen={handleOpen} />
      ) : (
        <div className="page">
          {isFallback && (
            <div className="bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-800">
              Chế độ xem trước — API chưa kết nối, đang hiển thị dữ liệu mẫu.
            </div>
          )}
          <main>
            <section className="hero">
              <p className="hero-save">SAVE THE DATE</p>
              <h1 className="hero-names">
                {isGroom ? wedding.groomName : wedding.brideName}
                <br />
                &amp; {isGroom ? wedding.brideName : wedding.groomName}
              </h1>
              <div className="hero-divider" aria-hidden="true">
                <span className="line" />
                <span className="orn">❦</span>
                <span className="line" />
              </div>
              <div className="hero-date">
                <span className="hero-side">{heroDate.weekday}<br />{heroTime}</span>
                <span className="hero-day">{heroDate.day}</span>
                <span className="hero-side">Tháng {heroDate.month}<br />{heroDate.year}</span>
              </div>
              <div className="wood-frame">
                <div className="wood-inner">
                  {heroPhoto ? (
                    <img src={heroPhoto} alt={isGroom ? `${wedding.groomName} & ${wedding.brideName}` : `${wedding.brideName} & ${wedding.groomName}`} onError={(e) => handleImgError(e, 1)} />
                  ) : null}
                </div>
              </div>
              <p className="sub">"6 năm yêu nhau đưa {isGroom ? 'Yên và Trúc' : 'Trúc và Yên'} về chung một điểm đến để từ hôm nay viết tiếp câu chuyện <i>trọn đời</i>."</p>
            </section>
            <Countdown targetDate={`${wedding.weddingDate}T${wedding.ceremonyTime || '08:00'}:00`} groomFirst={isGroom} />
            <Invitation wedding={wedding} events={events} />
            <EventInfo wedding={wedding} events={events} />
            <Schedule wedding={wedding} />
            <AlbumGallery photos={album} groomFirst={isGroom} />
            <RsvpForm slug={slug} initialName={guestName} initialCount={invitedCount} />
            <WishBook slug={slug} wishes={wishes} onSent={loadWishes} groomFirst={isGroom} />
            <GiftBox accounts={gifts} groomFirst={isGroom} />
          </main>
          <Footer groomFirst={isGroom} />
        </div>
      )}
      {opened && (
        <div className="petals-layer" aria-hidden="true">
          <Petals />
        </div>
      )}
      <MusicToggle ref={musicRef} visible={opened} />
    </>
  )
}
