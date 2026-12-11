import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'

// Nhạc nền: bản thu gốc "Em Đồng Ý (I Do)" — Đức Phúc × 911 × Khắc Hưng,
// nhúng sẵn dưới dạng file MP3 trong frontend (public/audio/em-dong-y-i-do.mp3).
// Phát bằng thẻ <audio> có sẵn của trình duyệt, không dùng WebAudio.
export const MUSIC_START_SECONDS = 16
const MUSIC_SRC = '/audio/em-dong-y-i-do.mp3'
const SONG_LABEL = 'Em Đồng Ý (I Do)';

export interface MusicToggleHandle {
  /** Bắt đầu phát từ giây 16. Gọi trong cử chỉ người dùng (bấm "Mở Thiệp") để trình duyệt cho phép phát. */
  start: () => void
}

const MusicToggle = forwardRef<MusicToggleHandle, { visible?: boolean }>(function MusicToggle({ visible = true }, ref) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const startedRef = useRef(false)

  const seekToStart = useCallback(() => {
    const audio = audioRef.current
    if (audio) audio.currentTime = MUSIC_START_SECONDS
  }, [])

  const start = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (startedRef.current) {
      // Đã bắt đầu rồi: chỉ phát tiếp, không tua lại giây 16.
      void audio.play().catch(() => undefined)
      return
    }
    startedRef.current = true
    // Phát NGAY trong cử chỉ chạm "Mở Thiệp". Trước đây nếu metadata chưa
    // tải xong thì play() bị hoãn tới sự kiện loadedmetadata — nằm ngoài cử
    // chỉ người dùng nên trình duyệt trong app (Zalo...) chặn phát, nhạc
    // không bao giờ kêu. Tua giây 16 trước khi có metadata vẫn được trình
    // duyệt ghi nhớ và áp dụng khi dữ liệu về.
    try { audio.currentTime = MUSIC_START_SECONDS } catch { /* metadata chưa tải */ }
    const attempt = audio.play()
    if (attempt) {
      attempt.catch(() => {
        startedRef.current = false
        // Vẫn bị chặn thì chờ lần chạm tiếp theo của khách để phát lại.
        const retry = () => start()
        window.addEventListener('touchend', retry, { once: true })
        window.addEventListener('pointerup', retry, { once: true })
      })
    }
    // Nếu cú tua bị bỏ qua vì metadata chưa tải, tua lại khi dữ liệu về.
    if (audio.readyState < 1) {
      audio.addEventListener('loadedmetadata', () => {
        if (audio.currentTime < MUSIC_START_SECONDS - 1) seekToStart()
      }, { once: true })
    }
  }, [seekToStart])

  useImperativeHandle(ref, () => ({ start }), [start])

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      // Phát tiếp đúng chỗ đang dừng, không tua lại giây 16.
      void audio.play().catch(() => undefined)
    } else {
      audio.pause()
    }
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.85
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onEnded = () => {
      // Hết bài: lặp lại từ giây 16 thay vì về đầu bài.
      seekToStart()
      void audio.play().catch(() => undefined)
    }
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)
    return () => {
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
    }
  }, [seekToStart])

  return (
    <>
      {/* Thẻ <audio> luôn gắn trong DOM để audioRef có phần tử thật;
          dock chỉ hiện sau khi bấm "Mở Thiệp" (visible). */}
      <audio ref={audioRef} src={MUSIC_SRC} preload="auto" playsInline />
      <div className="music-dock" style={{ display: visible ? 'flex' : 'none' }}>
        <span className="music-label">♫ {SONG_LABEL}</span>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
          aria-pressed={playing}
          className={`music-btn${playing ? ' animate-spin-slow' : ''}`}
          title={`${SONG_LABEL} — ${playing ? 'đang phát, bấm để tạm dừng' : 'bấm để phát'}`}
        >
          {playing ? '♫' : '♪'}
        </button>
      </div>
    </>
  )
})

export default MusicToggle
