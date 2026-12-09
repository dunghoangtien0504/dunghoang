import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── Brand: 5 quy tắc cứng ──────────────────────────────────
        'brand-dark':    '#002D31',   // Header · Footer · Nút tròn
        'brand-bg':      '#FBFAF7',   // Nền toàn trang (duy nhất)
        'brand-accent':  '#DC143C',   // CHỈ 1 ĐIỂM — CTA / tiêu đề
        'brand-olive':   '#B8882D',   // Vàng — Badge · Icon · Đường kẻ (<5%)
        'brand-border':  '#4A605A',   // Đường viền card · Chữ nhãn phụ
        'brand-sage':    '#1A4335',   // Xanh ngọc đậm — trạng thái đang chọn

        // ── Surface system (trên nền cream) ────────────────────────
        background:      '#FBFAF7',   // = brand-bg
        surface:         '#FFFFFF',   // Card / panel chính
        'surface-2':     '#F5F3EF',   // Card phụ / hover light
        'surface-3':     '#EEEBE6',   // Hover, selected row
        border:          '#E2DFDA',   // Border mặc định (warm gray)
        'border-strong': '#4A605A',   // Border nổi bật = brand-border

        // ── Sidebar (luôn dark) ─────────────────────────────────────
        'sidebar-bg':    '#002D31',   // = brand-dark
        'sidebar-hover': '#0A3D41',
        'sidebar-active':'#1A4335',
        'sidebar-border':'#1A4335',

        // ── Typography ─────────────────────────────────────────────
        'text-primary':  '#002D31',   // = brand-dark, đọc trên cream
        'text-secondary':'#4A605A',   // = brand-border
        'text-muted':    '#6B6B6B',   // Xanh-xám mờ
        'text-on-dark':  '#FBFAF7',   // Chữ trên nền dark (sidebar/header)
        'text-on-dark-2':'#9FB5B0',   // Chữ mờ trên nền dark

        // ── Semantic ───────────────────────────────────────────────
        primary:         '#DC143C',   // = brand-accent (CTA)
        'primary-dark':  '#B30E2F',
        'primary-light': '#E8475F',
        success:         '#1A4335',
        'success-light': '#EDF2EF',
        danger:          '#DC2626',
        'danger-light':  '#FEF2F2',
        warning:         '#B8882D',   // = brand-olive
        'warning-light': '#FAFADB',
        info:            '#1D6FA4',
        'info-light':    '#EFF6FF',
      },

      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },

      boxShadow: {
        card:       '0 1px 3px rgba(0,45,49,0.08), 0 1px 2px rgba(0,45,49,0.05)',
        'card-md':  '0 4px 12px rgba(0,45,49,0.10)',
        'card-lg':  '0 8px 24px rgba(0,45,49,0.12)',
        'sidebar':  '2px 0 12px rgba(0,0,0,0.15)',
        'btn':      '0 1px 3px rgba(220,20,60,0.25)',
        'btn-hover':'0 4px 12px rgba(220,20,60,0.30)',
        'inner':    'inset 0 1px 3px rgba(0,0,0,0.06)',
      },

      animation: {
        'fade-in':   'fadeIn 0.2s ease-in-out',
        'slide-in':  'slideIn 0.2s ease-out',
        'slide-up':  'slideUp 0.25s ease-out',
      },
      keyframes: {
        fadeIn:  { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideIn: { '0%': { transform: 'translateX(-8px)', opacity: '0' }, '100%': { transform: 'translateX(0)', opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(8px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
      },
    },
  },
  plugins: [],
}
export default config
