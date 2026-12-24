export interface Product {
  id:         string
  name:       string
  price:      number
  codePrefix: string
  successUrl: string
}

export const PRODUCTS: Record<string, Product> = {
  // ── KHÓA PHỄU — entry product, cũng là quà tặng kèm hai khóa trên ──────────
  content_368: {
    id:         'content_368',
    name:       'Content Không Cần Cảm Hứng',
    price:      368686,
    codePrefix: 'DH-CT',
    successUrl: '/cam-on-content',
  },
  // ── KHÓA 1 — 24 skill, gồm trang bán hàng + tặng Content System ─────────────
  'khoa-1': {
    id:         'khoa-1',
    name:       '24 AI Agent for Business',
    price:      868686,
    codePrefix: 'DH-K1',
    successUrl: '/cam-on-khoa-1',
  },
  khoa2_2768: {
    id:         'khoa2_2768',
    name:       'Coaching — Cầm Tay Chỉ Việc',
    price:      3868686,
    codePrefix: 'DH-K2',
    successUrl: '/cam-on-khoa-2',
  },
  // ── KHÓA LANDING PAGE — Vibe Coding + 8 skill files ──────────────────────────
  'landing-page': {
    id:         'landing-page',
    name:       'Landing Page Siêu Chuyển Đổi',
    price:      686868,
    codePrefix: 'DH-LP',
    successUrl: '/cam-on-landing-page',
  },
  // ── HỘI ĐỒNG CỐ VẤN — 5 skill giám đốc AI (CEO/CFO/CMO/CCO/CHRO), nấc giữa Khóa 1 và Coaching ──
  'hoi-dong-co-van': {
    id:         'hoi-dong-co-van',
    name:       'Hội Đồng Cố Vấn AI',
    price:      2868686,
    codePrefix: 'DH-HDCV',
    successUrl: '/cam-on-hoi-dong-co-van',
  },
  // ── META BUSINESS AI — skill setup AI cho Messenger/Instagram/WhatsApp ────────
  'meta-ai-agent': {
    id:         'meta-ai-agent',
    name:       'Setup Meta AI Agent',
    price:      99000,
    codePrefix: 'DH-MBA',
    successUrl: '/cam-on-meta-ai-agent',
  },
  // ── PHẦN MỀM — khách tải mã nguồn về tự cài, xem lib/software.ts ──────────────
  // Tiền tố bắt đầu bằng P, không trùng đầu với tiền tố cũ (app ngân hàng hay bỏ dấu gạch).
  // Thêm tiền tố mới thì thêm luôn vào regex trong app/api/webhooks/sepay/route.ts
  'crm-cong-ty': {
    id:         'crm-cong-ty',
    name:       'CRM Công ty',
    price:      1686868,
    codePrefix: 'DH-PCRM',
    successUrl: '/cam-on-phan-mem',
  },
  'erp-cong-ty': {
    id:         'erp-cong-ty',
    name:       'ERP Công ty',
    price:      1868686,
    codePrefix: 'DH-PERP',
    successUrl: '/cam-on-phan-mem',
  },
  'mini-app-cong-ty': {
    id:         'mini-app-cong-ty',
    name:       'Mini App & Trang web bán hàng',
    price:      1168686,
    codePrefix: 'DH-PAPP',
    successUrl: '/cam-on-phan-mem',
  },
  'combo-phan-mem': {
    id:         'combo-phan-mem',
    name:       'Trọn bộ CRM + ERP + Mini App',
    price:      3868686,
    codePrefix: 'DH-PALL',
    successUrl: '/cam-on-phan-mem',
  },
}

/** Tên ngắn hiển thị trong admin/portal — nguồn duy nhất, dùng chung mọi nơi */
export const COURSE_SHORT_NAMES: Record<string, string> = {
  content_368:   'Content System',
  mini_368:      'Landing Page Siêu Chuyển Đổi', // giữ để không lỗi đơn hàng cũ
  'khoa-1':      '24 AI Agent',
  khoa1_686:     '24 AI Agent', // giữ để không lỗi đơn hàng cũ
  khoa2_2768:    'Coaching',
  '1kem1':       '1 Kèm 1',
  'landing-page':      'Landing Page Siêu Chuyển Đổi',
  'meta-ai-agent':     'Setup Meta AI Agent',
  'hoi-dong-co-van':   'Hội Đồng Cố Vấn AI',
  'crm-cong-ty':       'CRM Công ty',
  'erp-cong-ty':       'ERP Công ty',
  'mini-app-cong-ty':  'Mini App & Web',
  'combo-phan-mem':    'Combo CRM + ERP + Mini App',
}

/** Lấy tên ngắn an toàn cho 1 course_id bất kỳ */
export function courseShortName(courseId: string): string {
  return COURSE_SHORT_NAMES[courseId] ?? courseId
}

/** Tạo order code ngẫu nhiên: DH-MINI-A3F9K2 */
export function genOrderCode(productId: string): string {
  const p = PRODUCTS[productId]
  if (!p) throw new Error(`Unknown product: ${productId}`)
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `${p.codePrefix}-${rand}`
}

/** Format tiền VNĐ: 368000 → "368.000đ" */
export function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN') + 'đ'
}

/** VietQR URL — QR image đã điền sẵn số tiền + nội dung */
export function vietQRUrl(amount: number, orderCode: string): string {
  const bank    = process.env.NEXT_PUBLIC_BANK_CODE    ?? 'MB'
  const account = process.env.NEXT_PUBLIC_ACCOUNT_NO   ?? ''
  const name    = process.env.NEXT_PUBLIC_ACCOUNT_NAME ?? ''
  const info    = encodeURIComponent(orderCode)
  const accName = encodeURIComponent(name)
  return `https://img.vietqr.io/image/${bank}-${account}-compact2.png?amount=${amount}&addInfo=${info}&accountName=${accName}`
}
