import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { rateLimit, clientIp } from '@/lib/rate-limit'
import { sendEmail } from '@/lib/resend'
import { escapeHtml } from '@/lib/sanitize'

// POST /api/game-lead — lưu lead từ game "Thoát Kiếp Làm Thuê"
// Người đã bấm huỷ nhận email thì chỉ cập nhật thông tin, không gửi email nữa.

const TAG = 'game_dong_tien'
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.dunghoang.com'
const LINK_KE_HOACH = `${SITE}/thoat-kiep-lam-thue/ke-hoach`

interface KetQuaVan {
  thangCuoc?: boolean
  soThang?: number
  phanTram?: number
  nghe?: string
}

export async function POST(req: NextRequest) {
  try {
    const rl = rateLimit(`game-lead:${clientIp(req)}`, 8, 60 * 60_000)
    if (!rl.ok) {
      return NextResponse.json(
        { error: `Bạn gửi hơi nhiều rồi. Thử lại sau ${rl.retryAfter} giây nhé.` },
        { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
      )
    }

    const body = await req.json()
    const email = String(body.email ?? '').trim().toLowerCase()
    const ten = String(body.ten ?? '').trim().slice(0, 60)
    const dienThoai = String(body.dienThoai ?? '').trim().slice(0, 20)
    const ketQua: KetQuaVan = body.ketQua ?? {}

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Email nhìn chưa đúng, kiểm tra lại giúp mình.' }, { status: 400 })
    }

    const { data: cu } = await supabaseAdmin
      .from('subscribers')
      .select('id, tags, name, phone')
      .eq('email', email)
      .maybeSingle()

    const daHuy = cu?.tags?.includes('unsubscribed') ?? false

    if (cu) {
      const tagsMoi = Array.from(new Set([...(cu.tags ?? []), TAG]))
      await supabaseAdmin
        .from('subscribers')
        .update({
          name: ten || cu.name,
          phone: dienThoai || cu.phone,
          tags: tagsMoi,
        })
        .eq('id', cu.id)
    } else {
      const { error } = await supabaseAdmin.from('subscribers').insert({
        email,
        name: ten || null,
        phone: dienThoai || null,
        source: 'game_dong_tien',
        tags: [TAG],
      })
      if (error) {
        console.error('[game-lead] insert', error)
        return NextResponse.json({ error: 'Lưu không được, thử lại giúp mình nhé.' }, { status: 500 })
      }
    }

    // Người đã huỷ nhận email thì tôn trọng lựa chọn đó, chỉ trả link trên trang
    if (!daHuy && process.env.RESEND_API_KEY) {
      try {
        await sendEmail({
          to: email,
          subject: 'Bảng kế hoạch dòng tiền của bạn',
          html: emailKeHoach(ten || 'bạn', email, ketQua),
        })
      } catch (err) {
        console.error('[game-lead] send', err)
      }
    }

    return NextResponse.json({ success: true, linkKeHoach: LINK_KE_HOACH })
  } catch (err) {
    console.error('[game-lead]', err)
    return NextResponse.json({ error: 'Lỗi hệ thống, thử lại giúp mình nhé.' }, { status: 500 })
  }
}

function emailKeHoach(ten: string, email: string, kq: KetQuaVan): string {
  const dong = kq.thangCuoc
    ? `Trong ván vừa rồi bạn mất ${moTa(kq.soThang ?? 0)} để thu nhập thụ động phủ hết chi phí.`
    : `Trong ván vừa rồi bạn đi được ${kq.phanTram ?? 0}% quãng đường tới đích.`

  const unsub = `${SITE}/api/unsubscribe?email=${encodeURIComponent(email)}`

  return `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#F6F0E4;font-family:Georgia,serif;">
  <div style="max-width:600px;margin:0 auto;padding:32px 16px;">
    <div style="background:#fff;border:1px solid #DDD8CB;border-radius:12px;padding:36px 32px;">
      <p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#7A8C7E;margin:0 0 24px;text-align:center;">DungHoang.com</p>

      <h1 style="font-size:22px;line-height:1.4;color:#0D2B1A;margin:0 0 18px;">Chào ${escapeHtml(ten)}, đây là bảng kế hoạch dòng tiền</h1>

      <p style="font-size:16px;line-height:1.8;color:#333;margin:0 0 18px;">${escapeHtml(dong)}</p>

      <p style="font-size:16px;line-height:1.8;color:#333;margin:0 0 18px;">
        Con số trong game là giả định. Bảng dưới đây mới là của bạn: điền lương thật, chi phí thật, khoản nợ thật vào,
        nó tính ra bạn đang đứng ở đâu trên con đường đó và mỗi tháng còn thiếu bao nhiêu tiền thụ động nữa.
      </p>

      <div style="text-align:center;margin:28px 0;">
        <a href="${LINK_KE_HOACH}" style="display:inline-block;background:#C0390E;color:#fff;text-decoration:none;padding:14px 30px;border-radius:8px;font-size:15px;font-weight:bold;">Mở bảng kế hoạch</a>
      </div>

      <p style="font-size:16px;line-height:1.8;color:#333;margin:0 0 18px;">
        Điền xong nếu thấy con số hơi khó chịu thì đừng vội bỏ. Phần lớn người điền lần đầu đều thấy vậy.
        Biết mình đang ở đâu vẫn hơn là không biết.
      </p>

      <p style="font-size:16px;line-height:1.8;color:#333;margin:0;">Dũng</p>

      <hr style="border:none;border-top:1px solid #eee;margin:28px 0;" />
      <p style="text-align:center;font-size:12px;color:#aaa;margin:0;">
        Bạn nhận email này vì đã chơi game Thoát Kiếp Làm Thuê trên DungHoang.com.<br/>
        <a href="${unsub}" style="color:#aaa;">Huỷ nhận email</a>
      </p>
    </div>
  </div>
</body></html>`
}

function moTa(thang: number): string {
  const nam = Math.floor(thang / 12)
  const du = thang % 12
  if (nam === 0) return `${du} tháng`
  if (du === 0) return `${nam} năm`
  return `${nam} năm ${du} tháng`
}
