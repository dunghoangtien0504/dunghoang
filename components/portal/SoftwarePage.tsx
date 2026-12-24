'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Check, Copy, Download, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { PRODUCTS } from '@/lib/products'
import { SOFTWARE } from '@/lib/software'

const ENV_MAC = 'docker run --rm --user "$(id -u):$(id -g)" -v "$PWD:/w" -w /w node:24-alpine node scripts/tao-env.mjs'
const ENV_WIN = 'docker run --rm -v "${PWD}:/w" -w /w node:24-alpine node scripts/tao-env.mjs'
const UP = 'docker compose up -d --build'

function Cmd({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div>
      <p className="text-xs text-[#6B6B6B] mb-1">{label}</p>
      <div className="flex items-start gap-2 bg-[#002D31] rounded-xl p-3">
        <code className="flex-1 min-w-0 text-xs text-[#FBFAF7] font-mono leading-relaxed break-all">{value}</code>
        <button
          type="button" aria-label={`Chép lệnh: ${label}`}
          onClick={() => navigator.clipboard.writeText(value).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }).catch(() => {})}
          className="flex-shrink-0 p-2 -m-1 rounded-lg text-[#B9C9C6] hover:text-white">
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}

export default function SoftwarePage({ id }: { id: string }) {
  const router = useRouter()
  const s = SOFTWARE[id]
  const [state, setState] = useState<'loading' | 'ok' | 'none' | 'error'>('loading')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase!.auth.getUser()
      if (!user) { router.push('/portal/login'); return }
      const { data, error } = await supabase!.from('enrollments').select('course_id').eq('user_id', user.id).eq('course_id', id).maybeSingle()
      setState(error ? 'error' : data ? 'ok' : 'none')
    })().catch(() => setState('error'))
  }, [id, router])

  async function download() {
    setBusy(true); setErr('')
    try {
      const { data: { session } } = await supabase!.auth.getSession()
      const res = await fetch('/api/portal/tai-phan-mem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token ?? ''}` },
        body: JSON.stringify({ id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      window.location.href = data.url
    } catch (e) {
      setErr(e instanceof Error && e.message ? e.message : 'Mất kết nối. Bạn thử lại nhé.')
    } finally { setBusy(false) }
  }

  if (state === 'loading') return (
    <div className="flex justify-center py-24"><Loader2 className="w-6 h-6 animate-spin text-[#1A4335]" /></div>
  )

  return (
    <div className="min-h-dvh bg-[#FBFAF7]">
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        <a href="/portal" className="inline-flex items-center gap-1.5 text-sm text-[#4A605A] hover:text-[#002D31]"><ArrowLeft className="w-4 h-4" />Khu học viên</a>

        <div className="bg-[#002D31] rounded-2xl p-6 space-y-4">
          <div>
            <h1 className="text-xl font-black text-[#FBFAF7]">{PRODUCTS[id].name}</h1>
            <p className="text-sm text-[#B9C9C6] mt-1">Bản {s.version}, {s.size}</p>
          </div>
          {state === 'ok' && (
            <button onClick={download} disabled={busy}
              className="w-full sm:w-auto h-12 px-6 bg-[#DC143C] hover:bg-[#B30E2F] disabled:opacity-60 text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 transition-colors">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}Tải tệp cài (.zip)
            </button>
          )}
          {state === 'none' && (
            <div className="space-y-3">
              <p className="text-sm text-[#FBFAF7]">Tài khoản này chưa mua gói này.</p>
              <a href="/phan-mem" className="inline-flex h-12 px-6 items-center bg-[#DC143C] hover:bg-[#B30E2F] text-white font-bold rounded-xl transition-colors">Xem giá</a>
            </div>
          )}
          {state === 'error' && <p role="alert" className="text-sm text-[#F5B5C0]">Chưa kiểm tra được đơn mua. Bạn tải lại trang nhé.</p>}
          {err && <p role="alert" className="text-sm text-[#F5B5C0]">{err}</p>}
        </div>

        {state === 'ok' && (
          <ol className="space-y-4">
            <li className="bg-white border border-[#E2DFDA] rounded-2xl p-5 space-y-2">
              <h2 className="font-bold text-[#002D31]">1. Chuẩn bị máy</h2>
              <p className="text-sm text-[#4A605A] leading-relaxed">
                Cài <a className="underline" href="https://docs.docker.com/get-started/get-docker/" target="_blank" rel="noopener noreferrer">Docker</a> và mở lên. Máy còn trống khoảng {s.ram}. Mac, Windows hay máy chủ Linux đều được.
              </p>
            </li>
            {s.folders.map((f, i) => (
              <li key={f.dir} className="bg-white border border-[#E2DFDA] rounded-2xl p-5 space-y-3">
                <h2 className="font-bold text-[#002D31]">{i + 2}. Cài thư mục {f.dir}</h2>
                <p className="text-sm text-[#4A605A] leading-relaxed">Giải nén tệp vừa tải. Mở cửa sổ dòng lệnh (Terminal, PowerShell) ngay trong thư mục {f.dir}, chạy lần lượt hai lệnh.</p>
                <Cmd label="Tạo khoá riêng (Mac, Linux)" value={ENV_MAC} />
                <Cmd label="Tạo khoá riêng (Windows)" value={ENV_WIN} />
                <Cmd label="Chạy phần mềm (lần đầu mất chừng 5 đến 15 phút)" value={UP} />
                <p className="text-sm text-[#4A605A] leading-relaxed">Mở <strong className="text-[#002D31]">{f.open}</strong>. {f.first}</p>
              </li>
            ))}
            <li className="bg-white border border-[#E2DFDA] rounded-2xl p-5 space-y-2">
              <h2 className="font-bold text-[#002D31]">{s.folders.length + 2}. Việc làm ngay sau khi cài</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4A605A] leading-relaxed">
                <li>Chép tệp .env ra nơi khác để giữ. Đừng gửi tệp này cho ai.</li>
                {s.folders.length > 1 && <li>Nối hai bên: trong CRM vào Cài đặt → Hướng dẫn kết nối → ERP công ty, bấm Tạo mã nối, dán vào .env của ERP.</li>}
                <li>Muốn nhân viên và khách vào từ ngoài thì cần tên miền có https. Cách làm nằm trong README.md.</li>
                <li>Bản đầy đủ của trang này là tệp CAI-DAT.md trong gói.</li>
              </ul>
            </li>
          </ol>
        )}

        <p className="text-sm text-[#4A605A] pb-8">
          Kẹt bước nào thì chụp màn hình nhắn mình: <a className="underline" href="https://t.me/KentHoang" target="_blank" rel="noopener noreferrer">Telegram @KentHoang</a> hoặc <a className="underline" href="https://zalo.me/0938725413" target="_blank" rel="noopener noreferrer">Zalo 0938725413</a>.
        </p>
      </div>
    </div>
  )
}
