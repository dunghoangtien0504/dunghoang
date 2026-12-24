import { safeEqual } from '@/lib/secure-compare'
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { sendEmail } from '@/lib/resend'
import { getWelcomeEmail } from '@/lib/emails/welcome'
import { getKhoa1EmailDay1 } from '@/lib/emails/khoa1-onboarding'
import { formatVND } from '@/lib/products'
import { getLandingEmailDay1 } from '@/lib/emails/landing-onboarding'
import { getMetaAIAgentWelcome } from '@/lib/emails/meta-ai-agent-welcome'
import { getSoftwareWelcome } from '@/lib/emails/software-welcome'
import { isSoftware } from '@/lib/software'

// Sepay gửi POST này mỗi khi có tiền vào tài khoản
export async function POST(req: NextRequest) {
  try {
    // Xác thực API Key từ Sepay
    const apiKey = req.headers.get('authorization')?.replace('Apikey ', '')
    if (!safeEqual(apiKey, process.env.SEPAY_WEBHOOK_SECRET)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { content, transferAmount, referenceCode, id: sepayId } = body

    // Tìm mã đơn hàng trong nội dung chuyển khoản
    // Hỗ trợ cả trường hợp app ngân hàng tự động bỏ dấu gạch ngang (VD: DHMBAX7TO8P thay vì DH-MBA-X7TO8P)
    const orderCodeMatch = content?.match(/DH-?(CT|MINI|K1|K2|LP|MBA|HDCV|PCRM|PERP|PAPP|PALL)-?([A-Z0-9]+)/i)
    if (!orderCodeMatch) {
      console.log('[sepay] Không có mã DH trong nội dung:', content)
      return NextResponse.json({ success: true, message: 'Bỏ qua — không có mã đơn hàng' }, { status: 200 })
    }

    const prefix = orderCodeMatch[1].toUpperCase()
    const code = orderCodeMatch[2].toUpperCase()
    const normalizedOrderCode = `DH-${prefix}-${code}`

    // Tìm đơn hàng trong database theo mã chuẩn hóa (DH-PREFIX-CODE), nếu không thấy thử mã thô
    let { data: order } = await supabaseAdmin
      .from('orders')
      .select('*, subscribers(email, name)')
      .eq('order_code', normalizedOrderCode)
      .maybeSingle()

    if (!order) {
      const rawCode = orderCodeMatch[0].toUpperCase()
      const { data: rawOrder } = await supabaseAdmin
        .from('orders')
        .select('*, subscribers(email, name)')
        .eq('order_code', rawCode)
        .maybeSingle()
      order = rawOrder
    }

    const orderCode = order ? order.order_code : normalizedOrderCode

    if (!order) {
      // Đơn chưa có — ghi lại để admin xem
      await supabaseAdmin.from('orders').insert({
        order_code: orderCode,
        email:      'unknown@sepay.vn',
        amount:     transferAmount,
        status:     'pending',
        sepay_ref:  referenceCode || sepayId,
        paid_at:    new Date().toISOString(),
      })

      const teleMessage = `⚠️ <b>GIAO DỊCH LẠ (MÃ ĐƠN KHÔNG KHỚP DATABASE)</b>\n` +
        `- Mã đơn nhận được: <code>${orderCode}</code>\n` +
        `- Nội dung chuyển khoản: <code>${content}</code>\n` +
        `- Số tiền nhận: <b>${formatVND(transferAmount)}</b>\n` +
        `- Mã giao dịch Sepay: <code>${referenceCode || sepayId}</code>`
      await sendTelegramAlert(teleMessage)

      return NextResponse.json({ success: true, message: 'Mã không khớp đơn nào — đã ghi lại để kiểm tra' })
    }

    // Đơn đã xử lý rồi
    if (order.status === 'completed') {
      return NextResponse.json({ success: true, message: `Đơn ${orderCode} đã xử lý trước đó` })
    }

    const email = (order.subscribers as { email: string; name: string } | null)?.email || order.email
    const name  = (order.subscribers as { email: string; name: string } | null)?.name  || order.name || 'bạn'

    // ── Kiểm tra số tiền ──────────────────────────────────────────────
    const expected = order.amount
    const received = transferAmount

    if (received < expected) {
      const shortfall = expected - received
      // Gửi email báo thiếu tiền
      await sendEmail({
        to:      email,
        subject: `[DungHoang.com] Đơn ${orderCode} — còn thiếu ${formatVND(shortfall)}`,
        html: `
          <div style="font-family:sans-serif;max-width:540px;margin:0 auto;color:#002D31">
            <p>Bạn ơi,</p>
            <p>Mình nhận được chuyển khoản <strong>${formatVND(received)}</strong> cho đơn hàng <strong>${orderCode}</strong> rồi.</p>
            <p>Nhưng đơn của bạn là <strong>${order.course_name}</strong> — ${formatVND(expected)}.</p>
            <p>Còn thiếu <strong style="color:#DC143C">${formatVND(shortfall)}</strong> nữa bạn nhé.</p>
            <p>Bạn chuyển thêm đúng số tiền còn thiếu, với cùng nội dung chuyển khoản <strong>${orderCode}</strong> là mình kích hoạt ngay.</p>
            <p>Hoặc liên hệ mình qua Telegram <a href="https://t.me/KentHoang">@KentHoang</a> để được hỗ trợ nhanh hơn nhé.</p>
            <p>Cảm ơn bạn,<br/>Dũng Hoàng</p>
          </div>
        `,
      })

      // Ghi lại số tiền đã nhận để tracking
      await supabaseAdmin
        .from('orders')
        .update({ sepay_ref: referenceCode || sepayId })
        .eq('order_code', orderCode)

      console.log(`[sepay] ${orderCode} thiếu ${formatVND(shortfall)} — đã gửi email ${email}`)
      return NextResponse.json({ success: true, message: `Thiếu ${formatVND(shortfall)} — đã gửi email nhắc` })
    }

    // ── Đủ tiền → kích hoạt ──────────────────────────────────────────
    // THỨ TỰ QUAN TRỌNG: chỉ đánh dấu completed SAU KHI đã tạo xong tài khoản
    // và enrollment. Nếu đánh dấu trước mà giữa chừng lỗi, Sepay retry sẽ thấy
    // "đã xử lý rồi" và bỏ qua → khách trả tiền nhưng không vào được khu học.
    if (!email) {
      await sendTelegramAlert(
        `⚠️ <b>ĐƠN KHÔNG CÓ EMAIL</b>\n- Mã đơn: <code>${orderCode}</code>\n` +
        `- Số tiền: <b>${formatVND(received)}</b>`
      )
      return NextResponse.json({ error: `Đơn ${orderCode} không có email` }, { status: 500 })
    }

    // ── 1. Tạo hoặc lấy Supabase Auth user — BẮT BUỘC thành công ──────
    let userId = await findUserIdByEmail(email)

    if (!userId) {
      const { data: newUser, error: createErr } = await supabaseAdmin.auth.admin.createUser({
        email,
        email_confirm: true,
        user_metadata: { name },
      })
      userId = newUser?.user?.id

      if (!userId) {
        // Không tạo được tài khoản → KHÔNG đánh dấu completed, để Sepay retry
        console.error('[sepay] createUser lỗi:', createErr)
        await sendTelegramAlert(
          `🚨 <b>KÍCH HOẠT THẤT BẠI — KHÔNG TẠO ĐƯỢC TÀI KHOẢN</b>\n` +
          `- Mã đơn: <code>${orderCode}</code>\n- Email: ${email}\n` +
          `- Số tiền: <b>${formatVND(received)}</b>\n- Lỗi: ${createErr?.message ?? 'không rõ'}\n` +
          `👉 Cần kích hoạt tay cho khách.`
        )
        return NextResponse.json({ error: 'Không tạo được tài khoản' }, { status: 500 })
      }
    }

    // ── 2. Ghi enrollment — BẮT BUỘC thành công ───────────────────────
    if (order.course_id) {
      const { error: enrErr } = await supabaseAdmin.from('enrollments').upsert({
        user_id:     userId,
        course_id:   order.course_id,
        enrolled_at: new Date().toISOString(),
      }, { onConflict: 'user_id,course_id' })

      if (enrErr) {
        console.error('[sepay] enrollment lỗi:', enrErr)
        await sendTelegramAlert(
          `🚨 <b>KÍCH HOẠT THẤT BẠI — KHÔNG GHI ĐƯỢC ENROLLMENT</b>\n` +
          `- Mã đơn: <code>${orderCode}</code>\n- Email: ${email}\n` +
          `- Khóa: ${order.course_id}\n- Lỗi: ${enrErr.message}\n` +
          `👉 Cần kích hoạt tay cho khách.`
        )
        return NextResponse.json({ error: 'Không ghi được enrollment' }, { status: 500 })
      }

      // Hội Đồng Cố Vấn bao gồm trọn bộ Khóa 1 → mở khóa cả 24 agent
      if (order.course_id === 'hoi-dong-co-van') {
        await supabaseAdmin.from('enrollments').upsert({
          user_id:     userId,
          course_id:   'khoa-1',
          enrolled_at: new Date().toISOString(),
        }, { onConflict: 'user_id,course_id' })
      }
    }

    // ── 3. Khách đã chắc chắn có quyền truy cập → đánh dấu completed ──
    await supabaseAdmin
      .from('orders')
      .update({ status: 'completed', paid_at: new Date().toISOString(), sepay_ref: referenceCode || sepayId })
      .eq('order_code', orderCode)

    // ── 4. Việc phụ: email, chuỗi chăm sóc, affiliate ─────────────────
    // Từ đây trở xuống lỗi không được phép chặn việc kích hoạt. Mỗi phần
    // bọc riêng để một phần hỏng không kéo theo phần còn lại.
    {
      // Guest checkout: tạo link 1 chạm vào khu học. Khách mua không cần
      // tài khoản trước; link recovery cho họ đặt mật khẩu lần đầu rồi vào thẳng.
      const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dunghoang.com'
      let accessUrl: string | undefined
      try {
        const { data: linkData } = await supabaseAdmin.auth.admin.generateLink({
          type:    'recovery',
          email,
          options: { redirectTo: `${SITE_URL}/portal/dat-lai-mat-khau` },
        })
        accessUrl = linkData?.properties?.action_link ?? undefined
      } catch (e) {
        console.error('[sepay] generateLink lỗi:', e)
      }

      await safe('gửi email chào mừng', async () => {
      if (isSoftware(order.course_id)) {
        const welcome = getSoftwareWelcome(name, order.course_id, accessUrl)
        await sendEmail({ to: email, subject: welcome.subject, html: welcome.html })
      } else if (order.course_id === 'meta-ai-agent') {
        const welcome = getMetaAIAgentWelcome(name, accessUrl)
        await sendEmail({ to: email, subject: welcome.subject, html: welcome.html })
      } else if (order.course_id === 'landing-page') {
        const welcome = getLandingEmailDay1(name, accessUrl)
        await sendEmail({ to: email, subject: welcome.subject, html: welcome.html })
      } else if (order.course_id === 'khoa-1' || order.course_id === 'khoa1_686') {
        // Khóa 1 → dùng email onboarding riêng + khởi động chuỗi chăm sóc
        const welcome = getKhoa1EmailDay1(name, accessUrl)
        await sendEmail({ to: email, subject: welcome.subject, html: welcome.html })

        // Đảm bảo subscriber tồn tại để gắn vào email_sequences
        const { data: subRow } = await supabaseAdmin
          .from('subscribers')
          .upsert({ email: email.toLowerCase(), name }, { onConflict: 'email' })
          .select('id')
          .single()

        const subscriberId = subRow?.id ?? order.subscriber_id
        if (subscriberId) {
          const enrolledAt = new Date().toISOString()
          await supabaseAdmin.from('email_sequences').insert({
            subscriber_id:  subscriberId,
            sequence_name:  'khoa1_onboarding',
            current_day:    1,           // Email 1 đã gửi ngay → cron xử lý email 2-5
            status:         'active',
            started_at:     enrolledAt,
            last_sent_at:   enrolledAt,
          })
        }
      } else {
        // Các khóa khác: email welcome chung
        const welcome = getWelcomeEmail(name, order.course_id, order.course_name, accessUrl)
        await sendEmail({ to: email, subject: welcome.subject, html: welcome.html })
      }
      })

      // Chuỗi chăm sóc chéo "cross_sell_nurture" — chạy cho MỌI khách hàng,
      // bất kể mua khóa nào. Mỗi đơn hàng mới = 1 lượt quan tâm mới, nên kể cả
      // khách đã từng huỷ đăng ký, mua thêm khóa tiếp theo vẫn tự động bật lại.
      await safe('chuỗi chăm sóc chéo', async () => {
      const { data: nurtureSubRow } = await supabaseAdmin
        .from('subscribers')
        .upsert({ email: email.toLowerCase(), name }, { onConflict: 'email' })
        .select('id, tags')
        .single()

      const nurtureSubscriberId = nurtureSubRow?.id ?? order.subscriber_id
      if (nurtureSubscriberId) {
        // Gỡ tag "unsubscribed" cũ — khách vừa mua nghĩa là chủ động quan tâm lại
        if (nurtureSubRow?.tags?.includes('unsubscribed')) {
          await supabaseAdmin
            .from('subscribers')
            .update({ tags: nurtureSubRow.tags.filter((t: string) => t !== 'unsubscribed') })
            .eq('id', nurtureSubscriberId)
        }

        // (subscriber_id, sequence_name) là unique — phải kiểm tra bản ghi đã có
        // (bất kể status) trước khi insert, nếu không sẽ vi phạm constraint.
        const { data: existingNurture } = await supabaseAdmin
          .from('email_sequences')
          .select('id, status')
          .eq('subscriber_id', nurtureSubscriberId)
          .eq('sequence_name', 'cross_sell_nurture')
          .maybeSingle()

        if (!existingNurture) {
          const enrolledAt = new Date().toISOString()
          await supabaseAdmin.from('email_sequences').insert({
            subscriber_id: nurtureSubscriberId,
            sequence_name: 'cross_sell_nurture',
            current_day:   0,           // Email đầu tiên của chuỗi bắn sau 2 ngày qua cron
            status:        'active',
            started_at:    enrolledAt,
            last_sent_at:  enrolledAt,
          })
        } else if (existingNurture.status !== 'active') {
          // Đã có chuỗi nhưng đang paused/completed/unsubscribed → bật lại từ đầu
          await supabaseAdmin
            .from('email_sequences')
            .update({ status: 'active', current_day: 0, last_sent_at: new Date().toISOString() })
            .eq('id', existingNurture.id)
        }
      }
      })

      // Tag subscriber "đã mua"
      await safe('gắn tag đã mua', async () => {
        if (order.subscriber_id) {
          const tag = `da_mua_${order.course_id}`
          await supabaseAdmin.rpc('append_tag', { subscriber_id: order.subscriber_id, tag })
        }
      })
    }

    // Hoa hồng affiliate
    await safe('hoa hồng affiliate', async () => {
      if (!order.affiliate_code) return
      const { data: affRow } = await supabaseAdmin
        .from('affiliates')
        .select('id, commission_pct')
        .eq('ref_code', order.affiliate_code)
        .single()

      if (affRow) {
        const commissionAmt = Math.round((received * affRow.commission_pct) / 100)
        await supabaseAdmin
          .from('orders')
          .update({ commission: commissionAmt })
          .eq('order_code', orderCode)
        await supabaseAdmin.rpc('affiliate_add_commission', {
          p_affiliate_id: affRow.id,
          p_amount:       commissionAmt,
        })
      }
    })

    // Upsert contact — tạo mới nếu chưa có, upgrade stage nếu là Hội viên
    await safe('cập nhật contact', async () => {
      if (email === 'unknown@sepay.vn') return
      const newStage = order.course_id === 'hoi-dong-co-van' ? 'Hội viên' : 'Khách hàng'
      await supabaseAdmin.from('contacts').upsert(
        {
          email,
          name,
          stage:                newStage,
          interested_course_id: order.course_id,
          updated_at:           new Date().toISOString(),
        },
        { onConflict: 'email' }
      )
      // Nếu đã là Hội viên, không hạ xuống — chỉ update nếu stage cũ không cao hơn
      if (newStage !== 'Hội viên') {
        await supabaseAdmin
          .from('contacts')
          .update({ stage: newStage, updated_at: new Date().toISOString() })
          .eq('email', email)
          .in('stage', ['KH Tiềm năng', 'Người mua hàng'])
      }
    })

    console.log(`[sepay] ${orderCode} (${order.course_name}) — kích hoạt cho ${email}`)

    // Gửi Telegram báo thành công
    const teleMessage = `🔔 <b>ĐƠN HÀNG THÀNH CÔNG!</b>\n` +
      `- Mã đơn: <code>${orderCode}</code>\n` +
      `- Khách hàng: <b>${name}</b> (${email})\n` +
      `- Khóa học: <b>${order.course_name}</b>\n` +
      `- Số tiền nhận: <b>${formatVND(received)}</b>\n` +
      `- Mã giao dịch Sepay: <code>${referenceCode || sepayId}</code>`
    await sendTelegramAlert(teleMessage)

    return NextResponse.json({ success: true, message: `Đơn ${orderCode} đã xử lý` })

  } catch (err) {
    console.error('[sepay-webhook]', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

/**
 * Chạy một việc phụ sau khi đơn đã kích hoạt xong. Lỗi chỉ ghi log,
 * không bao giờ ném ra ngoài — khách đã có quyền truy cập rồi, một email
 * hay một bản ghi CRM hỏng không được phép làm webhook trả về 500.
 */
async function safe(label: string, fn: () => Promise<void>) {
  try {
    await fn()
  } catch (err) {
    console.error(`[sepay] ${label} lỗi:`, err)
  }
}

/**
 * Tìm user theo email. Duyệt hết các trang thay vì chỉ lấy 1000 user đầu —
 * nếu bỏ sót user đã tồn tại, createUser sẽ fail và khách mất quyền truy cập.
 */
async function findUserIdByEmail(email: string): Promise<string | undefined> {
  const target = email.toLowerCase()
  const PER_PAGE = 1000
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: PER_PAGE })
    if (error) {
      console.error('[sepay] listUsers lỗi:', error)
      return undefined
    }
    const users = data?.users ?? []
    const found = users.find(u => u.email?.toLowerCase() === target)
    if (found) return found.id
    if (users.length < PER_PAGE) return undefined   // đã hết trang
  }
  return undefined
}

async function sendTelegramAlert(message: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) return

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
      }),
    })
  } catch (err) {
    console.error('[telegram-alert-error]', err)
  }
}
