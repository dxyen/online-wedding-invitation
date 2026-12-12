import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'

// Thiệp nhà trai dùng trang vào riêng (groom.html) để thẻ xem trước khi
// gửi link hiện đúng ngày 01/01/2027. Trình thu thập của Zalo/Facebook
// chỉ đọc HTML tĩnh, không chạy JS, nên phải tách ngay từ HTML phục vụ.
// Query ?khach=... vẫn nguyên trên URL trình duyệt, app đọc như cũ.
const GROOM_PATH = '/w/thanh-truc-xuan-yen-0101'
function groomEntryPlugin(): Plugin {
  const rewrite = (req: IncomingMessage, _res: ServerResponse, next: () => void) => {
    if (req.url && (req.url === GROOM_PATH || req.url.startsWith(`${GROOM_PATH}?`))) {
      req.url = '/groom.html'
    }
    next()
  }
  return {
    name: 'groom-entry',
    configureServer(server) {
      server.middlewares.use(rewrite)
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite)
    }
  }
}

export default defineConfig({
  plugins: [react(), groomEntryPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        groom: resolve(__dirname, 'groom.html')
      }
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080'
    }
  }
})
