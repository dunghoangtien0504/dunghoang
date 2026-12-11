import { timingSafeEqual } from 'crypto'

// So sánh chuỗi bí mật theo thời gian không đổi; trả false nếu thiếu giá trị.
export function safeEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false
  const ba = Buffer.from(a)
  const bb = Buffer.from(b)
  return ba.length === bb.length && timingSafeEqual(ba, bb)
}

// Cron của Vercel tự gửi header `Authorization: Bearer <CRON_SECRET>`.
// Không nhận bí mật qua query string (lộ trong log và vercel.json).
export function isAuthorizedCron(req: Request): boolean {
  const bearer = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  return safeEqual(bearer ?? req.headers.get('x-cron-secret'), process.env.CRON_SECRET)
}
