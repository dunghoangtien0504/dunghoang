import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { rateLimit } from '@/lib/rate-limit'
import { SOFTWARE, SOFTWARE_BUCKET, isSoftware } from '@/lib/software'

export const dynamic = 'force-dynamic'

// Trả link tải có hạn 10 phút, chỉ cho người đã mua đúng gói.
export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
    if (!token) return NextResponse.json({ error: 'Bạn đăng nhập lại giúp mình nhé.' }, { status: 401 })

    const { data: { user }, error: authErr } = await supabaseAdmin.auth.getUser(token)
    if (authErr || !user) return NextResponse.json({ error: 'Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé.' }, { status: 401 })

    const rl = rateLimit(`tai-phan-mem:${user.id}`, 20, 10 * 60_000)
    if (!rl.ok) return NextResponse.json({ error: `Bạn thử lại sau ${rl.retryAfter} giây nhé.` }, { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } })

    const { id } = await req.json().catch(() => ({ id: null }))
    if (!isSoftware(id)) return NextResponse.json({ error: 'Không có gói này.' }, { status: 404 })

    const { data: enrolled, error: enrErr } = await supabaseAdmin
      .from('enrollments').select('id').eq('user_id', user.id).eq('course_id', id).maybeSingle()
    if (enrErr) throw enrErr
    if (!enrolled) return NextResponse.json({ error: 'Tài khoản này chưa mua gói này.' }, { status: 403 })

    const { file } = SOFTWARE[id]
    const { data, error } = await supabaseAdmin.storage.from(SOFTWARE_BUCKET).createSignedUrl(file, 600, { download: file })
    if (error || !data?.signedUrl) throw error ?? new Error('Không tạo được link tải')

    return NextResponse.json({ url: data.signedUrl }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('[tai-phan-mem]', err)
    return NextResponse.json({ error: 'Chưa lấy được tệp. Bạn thử lại, vẫn lỗi thì nhắn mình trên Telegram @KentHoang.' }, { status: 500 })
  }
}
