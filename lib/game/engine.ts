import type {
  BangTaiChinh,
  LuaChonDoiNguoi,
  SanPhamVay,
  TheDoiNguoi,
  NguoiChoi,
  TaiSan,
  TheChiTien,
  TheChoDoi,
  TheCoHoi,
  TrangThaiGame,
} from './types'
import {
  BAN_CO,
  BOI_SO_VAY,
  CHI_PHI_MOI_CON,
  CHO_DOI,
  CO_HOI_LON,
  CO_HOI_NHO,
  DANH_SACH_NGHE,
  GIONG_BAO,
  LAI_TIET_KIEM_THANG,
  LAI_VAY_MOI_BOI_SO,
  LAM_PHAT_CHI_PHI,
  MAT_VIEC,
  MAU_NGUOI_CHOI,
  NGHIA_TINH,
  SO_LUOT_TOI_DA,
  TANG_LUONG_NAM,
  TEN_MAY,
  THANG_MOI_KY_LUONG,
  THEM_MIENG_AN,
  TIEU_VAT,
  TY_LE_BAO_HIEM_BAT_BUOC,
  TY_LE_TRO_CAP_THAT_NGHIEP,
  dinhDangTien,
  tinhThueTNCN,
} from './data'
import {
  BUOC_VAY,
  DIEM_TIN_DUNG_BAN_DAU,
  DIEM_TIN_DUNG_TOI_THIEU,
  DOI_NGUOI,
  KHOANG_CACH_MOC,
  SAN_PHAM_VAY,
  TY_LE_TRA_NO_TOI_DA,
} from './doi-song'

// ═══════════════════════════════════════════════════════════════════
// Bộ máy trò chơi. Mọi hàm đều nhận state và trả về state MỚI.
// ═══════════════════════════════════════════════════════════════════

const nhanNgauNhien = <T,>(ds: T[]): T => ds[Math.floor(Math.random() * ds.length)]
const sao = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T
const idMoi = () => Math.random().toString(36).slice(2, 10)

// ─── Tính bảng tài chính ───────────────────────────────────────────

export function tinhBangTaiChinh(p: NguoiChoi): BangTaiChinh {
  const dangDiLam = p.luotNghi <= 0
  const luongGross = dangDiLam ? p.luong : 0
  // Y hệt bảng lương ngoài đời: BHXH/BHYT/BHTN trừ trước, rồi tới thuế TNCN
  // trên phần còn lại sau khi trừ giảm trừ gia cảnh (bản thân + mỗi con).
  const baoHiemBatBuoc = Math.round(luongGross * TY_LE_BAO_HIEM_BAT_BUOC)
  const sauBaoHiem = luongGross - baoHiemBatBuoc
  const thueTNCN = dangDiLam ? tinhThueTNCN(sauBaoHiem, p.soCon) : 0
  const thuNhapChuDong = sauBaoHiem - thueTNCN

  const thuNhapThuDong = p.taiSan.reduce((s, t) => s + t.dongTien, 0)
  const chiPhiSinhHoat = p.chiPhiCoDinh.reduce((s, c) => s + c.soTien, 0)
  const chiPhiCon = p.soCon * CHI_PHI_MOI_CON
  const chiPhiTraNo = p.no.reduce((s, n) => s + n.traHangThang, 0)
  const tongChiPhi = chiPhiSinhHoat + chiPhiCon + chiPhiTraNo
  const tongThuNhap = thuNhapChuDong + thuNhapThuDong

  return {
    luongGross,
    baoHiemBatBuoc,
    thueTNCN,
    thuNhapChuDong,
    thuNhapThuDong,
    tongThuNhap,
    chiPhiSinhHoat,
    chiPhiCon,
    chiPhiTraNo,
    tongChiPhi,
    dongTienThang: tongThuNhap - tongChiPhi,
    tienDenDich: Math.max(0, tongChiPhi - thuNhapThuDong),
    phanTramTuDo: tongChiPhi === 0 ? 100 : Math.min(100, (thuNhapThuDong / tongChiPhi) * 100),
  }
}

/** Đã thoát kiếp làm thuê chưa: thu nhập thụ động phủ được toàn bộ chi phí. */
export function daTuDo(p: NguoiChoi): boolean {
  const b = tinhBangTaiChinh(p)
  return b.thuNhapThuDong >= b.tongChiPhi && b.tongChiPhi > 0
}

// ─── Khởi tạo ──────────────────────────────────────────────────────

function taoNguoiChoi(
  ngheId: string,
  ten: string,
  mau: string,
  laMay: boolean
): NguoiChoi {
  const nghe = DANH_SACH_NGHE.find(n => n.id === ngheId) ?? DANH_SACH_NGHE[0]
  return {
    id: idMoi(),
    ten,
    mau,
    laMay,
    ngheId: nghe.id,
    luong: nghe.luong,
    chiPhiCoDinh: sao(nghe.chiPhi),
    no: nghe.no.map(n => ({ ...n, id: idMoi() })),
    taiSan: [],
    tienMat: nghe.tienMat,
    soCon: nghe.soCon,
    viTri: 0,
    thangTroiQua: 0,
    luotNghi: 0,
    luotDoiXucXac: 0,
    daTuDo: false,
    thangTuDo: null,
    tuoiBanDau: nghe.tuoiBanDau,
    daCuoi: nghe.tinhTrang === 'da-cuoi',
    mocDaQua: [],
    thangMocGanNhat: -99,
    coBaoHiem: false,
    diemTinDung: DIEM_TIN_DUNG_BAN_DAU,
  }
}

/** Tuổi hiện tại, tính từ tuổi lúc vào ván cộng thời gian đã trôi. */
export function tuoiCua(p: NguoiChoi): number {
  return p.tuoiBanDau + Math.floor(p.thangTroiQua / 12)
}

export function khoiTaoGame(
  ngheId: string,
  tenNguoiChoi: string,
  soDoiThu: number
): TrangThaiGame {
  const nguoiChoi: NguoiChoi[] = [
    taoNguoiChoi(ngheId, tenNguoiChoi.trim() || 'Bạn', MAU_NGUOI_CHOI[0], false),
  ]

  const ngheKhac = DANH_SACH_NGHE.filter(n => n.id !== ngheId)
  for (let i = 0; i < soDoiThu; i++) {
    const nghe = ngheKhac[i % ngheKhac.length]
    nguoiChoi.push(taoNguoiChoi(nghe.id, TEN_MAY[i % TEN_MAY.length], MAU_NGUOI_CHOI[i + 1], true))
  }

  return {
    giaiDoan: 'cho-do-xuc-xac',
    nguoiChoi,
    luotCua: 0,
    thang: 0,
    soLuot: 0,
    xucXac: null,
    theDangMo: null,
    nhatKy: [],
    nextLogId: 1,
    mocDangCho: null,
    nguoiThang: null,
  }
}

// ─── Nhật ký ───────────────────────────────────────────────────────

function ghi(s: TrangThaiGame, p: NguoiChoi, noiDung: string, kieu: 'tot' | 'xau' | 'thuong' = 'thuong') {
  s.nhatKy.unshift({ id: s.nextLogId++, nguoiChoiId: p.id, noiDung, kieu })
  if (s.nhatKy.length > 60) s.nhatKy.length = 60
}

// ─── Tiền bạc ──────────────────────────────────────────────────────

/** Trừ tiền. Nếu thiếu thì tự vay khẩn theo bội số 5 triệu, lãi 150k/tháng mỗi bội số. */
function tru(s: TrangThaiGame, p: NguoiChoi, soTien: number) {
  p.tienMat -= soTien
  if (p.tienMat >= 0) return

  const thieu = -p.tienMat
  const soBoi = Math.ceil(thieu / BOI_SO_VAY)
  const vay = soBoi * BOI_SO_VAY
  p.tienMat += vay

  const cu = p.no.find(n => n.ten === 'Vay nóng lúc kẹt tiền')
  if (cu) {
    cu.duNo += vay
    cu.traHangThang += soBoi * LAI_VAY_MOI_BOI_SO
  } else {
    p.no.push({
      id: idMoi(),
      ten: 'Vay nóng lúc kẹt tiền',
      duNo: vay,
      traHangThang: soBoi * LAI_VAY_MOI_BOI_SO,
      traTruocHan: true,
    })
  }
  p.diemTinDung = Math.max(0, p.diemTinDung - 12)
  ghi(s, p, `Hết tiền mặt, phải vay nóng ${dinhDangTien(vay)}. Mỗi tháng gánh thêm ${dinhDangTien(soBoi * LAI_VAY_MOI_BOI_SO)} tiền lãi.`, 'xau')
}

/** Số tiền lớn nhất có thể trả cho một khoản nợ, làm tròn xuống triệu. */
export function soTienTraDuoc(tienMat: number, duNo: number): number {
  const theoTien = Math.floor(tienMat / 1_000_000) * 1_000_000
  return Math.min(theoTien, duNo)
}

/** Trả nợ bằng tiền mặt. Trả được bao nhiêu thì tiền góp hàng tháng nhẹ đi bấy nhiêu. */
export function traNo(s0: TrangThaiGame, noId: string): TrangThaiGame {
  const s = sao(s0)
  const p = s.nguoiChoi[s.luotCua]
  const no = p.no.find(n => n.id === noId)
  if (!no) return s0

  const tra = soTienTraDuoc(p.tienMat, no.duNo)
  if (tra < 1_000_000) return s0

  const tyLe = tra / no.duNo
  const bot = Math.round(no.traHangThang * tyLe)

  p.tienMat -= tra
  if (tra >= no.duNo) {
    p.no = p.no.filter(n => n.id !== noId)
    p.diemTinDung = Math.min(100, p.diemTinDung + 8)
    ghi(s, p, `Trả dứt điểm khoản "${no.ten}" ${dinhDangTien(tra)}. Chi phí mỗi tháng nhẹ đi ${dinhDangTien(no.traHangThang)}.`, 'tot')
  } else {
    no.duNo -= tra
    no.traHangThang = Math.max(0, no.traHangThang - bot)
    ghi(s, p, `Trả bớt ${dinhDangTien(tra)} cho khoản "${no.ten}". Mỗi tháng nhẹ đi ${dinhDangTien(bot)}, còn nợ ${dinhDangTien(no.duNo)}.`, 'tot')
  }

  kiemTraThang(s, p)
  return s
}

// ─── Kiểm tra thắng ────────────────────────────────────────────────

function kiemTraThang(s: TrangThaiGame, p: NguoiChoi) {
  if (p.daTuDo || !daTuDo(p)) return
  p.daTuDo = true
  p.thangTuDo = p.thangTroiQua
  ghi(s, p, `${p.ten} đã thoát kiếp làm thuê. Thu nhập thụ động phủ hết chi phí sau ${moTaThoiGian(p.thangTroiQua)}.`, 'tot')
  // Người chơi thật về đích thì kết thúc ván. Máy về đích trước thì chỉ ghi nhận,
  // ván vẫn chạy tiếp để người chơi được chơi cho trọn.
  if (!p.laMay) {
    s.nguoiThang = p.id
    s.giaiDoan = 'ket-thuc'
  } else if (!s.nguoiThang) {
    s.nguoiThang = p.id
  }
}

export function moTaThoiGian(thang: number): string {
  const nam = Math.floor(thang / 12)
  const du = thang % 12
  if (nam === 0) return `${du} tháng`
  if (du === 0) return `${nam} năm`
  return `${nam} năm ${du} tháng`
}

// ─── Đổ xúc xắc và di chuyển ───────────────────────────────────────

export function doXucXac(s0: TrangThaiGame): TrangThaiGame {
  if (s0.giaiDoan !== 'cho-do-xuc-xac') return s0
  const s = sao(s0)
  const p = s.nguoiChoi[s.luotCua]

  s.soLuot++

  if (p.luotNghi > 0) {
    s.xucXac = null
    // Tính lương/trợ cấp TRƯỚC khi trừ lượt nghỉ, để tinhBangTaiChinh biết
    // đúng là quý này đang thất nghiệp (nếu trừ trước thì lượt nghỉ cuối
    // cùng bị tính nhầm thành có lương).
    ganKyLuong(s, p, 1)
    p.luotNghi--
    ghi(s, p, `${p.ten} đang thất nghiệp, ngồi nhà một lượt mà chi phí vẫn chạy.`, 'xau')
    s.theDangMo = {
      kieu: 'thong-bao',
      tieuDe: 'Đang thất nghiệp',
      noiDung: 'Không có lương nhưng tiền nhà, tiền ăn, tiền nợ vẫn phải trả đủ. Còn ' + p.luotNghi + ' lượt nữa mới đi làm lại.',
      kieuMau: 'xau',
    }
    if (s.giaiDoan !== 'ket-thuc') s.giaiDoan = 'xu-ly-o'
    return s
  }

  const soXucXac = p.luotDoiXucXac > 0 ? 2 : 1
  if (p.luotDoiXucXac > 0) p.luotDoiXucXac--
  const xucXac = Array.from({ length: soXucXac }, () => 1 + Math.floor(Math.random() * 6))
  const buoc = xucXac.reduce((a, b) => a + b, 0)
  s.xucXac = xucXac

  const viTriCu = p.viTri
  p.viTri = (viTriCu + buoc) % BAN_CO.length

  // Đếm số ô Ngày Lương đi qua (tính cả ô dừng chân)
  let soKyLuong = 0
  for (let i = 1; i <= buoc; i++) {
    if (BAN_CO[(viTriCu + i) % BAN_CO.length].loai === 'ngay-luong') soKyLuong++
  }
  if (soKyLuong > 0) ganKyLuong(s, p, soKyLuong)

  if (s.giaiDoan === 'ket-thuc') return s
  s.giaiDoan = 'xu-ly-o'
  xuLyO(s, p)
  return s
}

/** Nhận dòng tiền cho `soKy` kỳ lương, mỗi kỳ là một quý. */
function ganKyLuong(s: TrangThaiGame, p: NguoiChoi, soKy: number) {
  const soThang = THANG_MOI_KY_LUONG * soKy
  const thangCu = p.thangTroiQua
  const dangThatNghiepKyNay = p.luotNghi > 0
  p.thangTroiQua += soThang
  // Đồng hồ hiển thị bám theo người chơi thật, không cộng dồn lượt của máy
  if (!p.laMay) s.thang = p.thangTroiQua

  // ── Lạm phát + thưởng Tết: mỗi năm trôi qua ──
  const namCu = Math.floor(thangCu / 12)
  const namMoi = Math.floor(p.thangTroiQua / 12)
  const soNamMoi = namMoi - namCu
  if (soNamMoi > 0) {
    apDungLamPhat(s, p, soNamMoi)
    if (!dangThatNghiepKyNay) {
      for (let i = 0; i < soNamMoi; i++) capThuongTet(s, p)
    }
  }

  // ── Trợ cấp thất nghiệp (BHTN) nếu quý này đang nghỉ do mất việc ──
  if (dangThatNghiepKyNay) {
    const troCap = Math.round(p.luong * TY_LE_TRO_CAP_THAT_NGHIEP) * soThang
    if (troCap > 0) {
      p.tienMat += troCap
      ghi(s, p, `Trợ cấp thất nghiệp (BHTN): nhận ${dinhDangTien(troCap)} trong lúc chờ việc mới.`, 'thuong')
    }
  }

  // ── Lãi tiết kiệm trên tiền mặt dương ──
  if (p.tienMat > 0) {
    const lai = Math.round(p.tienMat * LAI_TIET_KIEM_THANG * soThang)
    if (lai > 0) {
      p.tienMat += lai
      // Chỉ ghi log khi lãi đáng kể (> 100k) để khỏi spam
      if (lai >= 100_000) {
        ghi(s, p, `Lãi tiết kiệm: +${dinhDangTien(lai)}.`, 'tot')
      }
    }
  }

  // ── Tự động trả gốc nợ ──
  traGocTuDong(s, p, soThang)

  // ── Tính dòng tiền tháng sau khi đã áp lạm phát và trả gốc ──
  const b = tinhBangTaiChinh(p)
  const soTien = b.dongTienThang * soThang

  if (soTien >= 0) {
    p.tienMat += soTien
    ghi(s, p, `Ngày lương: nhận ${dinhDangTien(soTien)} cho ${soThang} tháng.`, 'tot')
  } else {
    ghi(s, p, `Ngày lương: âm ${dinhDangTien(-soTien)}. Kiếm không đủ tiêu.`, 'xau')
    tru(s, p, -soTien)
  }
  kiemTraThang(s, p)
  xepMocDoiNguoi(s, p)
}

/** Thưởng Tết (lương tháng 13), đã trừ bảo hiểm và thuế như đời thật. */
function capThuongTet(s: TrangThaiGame, p: NguoiChoi) {
  const baoHiem = Math.round(p.luong * TY_LE_BAO_HIEM_BAT_BUOC)
  const sauBaoHiem = p.luong - baoHiem
  const thue = tinhThueTNCN(sauBaoHiem, p.soCon)
  const thuongRong = sauBaoHiem - thue
  if (thuongRong <= 0) return
  p.tienMat += thuongRong
  ghi(s, p, `Thưởng Tết: nhận thêm ${dinhDangTien(thuongRong)} (lương tháng 13, đã trừ bảo hiểm và thuế).`, 'tot')
}

// ─── Lạm phát ─────────────────────────────────────────────────────

/**
 * Mỗi năm: chi phí sinh hoạt tăng 4%, lương tăng 3%.
 * Nợ trả góp KHÔNG tăng (lãi suất cố định, giống đời thật).
 * Đây là bài học cốt lõi: đi làm thuê mãi thì lạm phát ăn mòn dần.
 */
function apDungLamPhat(s: TrangThaiGame, p: NguoiChoi, soNam: number) {
  const heSoChi = Math.pow(1 + LAM_PHAT_CHI_PHI, soNam)
  const heSoLuong = Math.pow(1 + TANG_LUONG_NAM, soNam)

  // Tăng từng khoản chi phí cố định (làm tròn tới nghìn)
  for (const c of p.chiPhiCoDinh) {
    c.soTien = Math.round((c.soTien * heSoChi) / 1000) * 1000
  }

  // Tăng lương (chỉ khi đang đi làm)
  if (p.luotNghi <= 0) {
    const luongCu = p.luong
    p.luong = Math.round((p.luong * heSoLuong) / 1000) * 1000
    const tangLuong = p.luong - luongCu
    const bTam = tinhBangTaiChinh(p)
    const tangChi = Math.round(bTam.chiPhiSinhHoat * (1 - 1 / heSoChi))
    ghi(
      s,
      p,
      `Năm mới: lương tăng ${dinhDangTien(tangLuong)} nhưng vật giá cũng lên ${dinhDangTien(tangChi)}.`,
      'thuong',
    )
  } else {
    ghi(s, p, `Năm mới: vật giá lên mà bạn vẫn đang thất nghiệp.`, 'xau')
  }
}

// ─── Tự động trả gốc nợ ────────────────────────────────────────────

/**
 * Khi trả góp hàng tháng, một phần là lãi, phần còn lại trả gốc.
 * Nợ tự giảm dần theo thời gian giống đời thật.
 * Vay nóng (lãi = traHangThang) không trả gốc được — phải trả chủ động.
 */
function traGocTuDong(s: TrangThaiGame, p: NguoiChoi, soThang: number) {
  const noHet: string[] = []
  for (const no of p.no) {
    const rate = no.laiSuatThang ?? 0.015
    const laiThang = no.duNo * rate
    const gocThang = Math.max(0, no.traHangThang - laiThang)
    if (gocThang <= 0) continue // lãi >= tiền trả → không giảm gốc (vay nóng)

    const gocTong = Math.min(no.duNo, gocThang * soThang)
    no.duNo = Math.max(0, no.duNo - gocTong)
    if (no.duNo <= 0) noHet.push(no.id)
  }

  for (const id of noHet) {
    const no = p.no.find(n => n.id === id)
    if (no) {
      ghi(s, p, `Trả xong khoản "${no.ten}". Nhẹ đi ${dinhDangTien(no.traHangThang)} mỗi tháng!`, 'tot')
      p.no = p.no.filter(n => n.id !== id)
      p.diemTinDung = Math.min(100, p.diemTinDung + 5)
    }
  }
}

// ─── Cột mốc đời người ─────────────────────────────────────────────

/** Thẻ đời người kế tiếp mà người này đủ điều kiện gặp, hoặc null. */
export function mocKeTiep(p: NguoiChoi): TheDoiNguoi | null {
  const tuoi = tuoiCua(p)
  return (
    DOI_NGUOI.find(m => {
      if (p.mocDaQua.includes(m.id)) return false
      if (tuoi < m.tuoiToiThieu) return false
      if (m.tuoiToiDa && tuoi > m.tuoiToiDa) return false
      if (m.canDaCuoi && !p.daCuoi) return false
      if (m.canChuaCuoi && p.daCuoi) return false
      if (m.canCoCon && p.soCon < 1) return false
      return true
    }) ?? null
  )
}

/**
 * Người chơi thật thì xếp cột mốc vào hàng chờ, hiện ra sau khi họ đóng
 * lá bài của ô vừa dừng. Máy thì tự quyết ngay cho khỏi mất lượt.
 */
function xepMocDoiNguoi(s: TrangThaiGame, p: NguoiChoi) {
  // Đời người không dồn cục. Hai cột mốc cách nhau ít nhất ngần này tháng.
  if (p.thangTroiQua - p.thangMocGanNhat < KHOANG_CACH_MOC) return

  const moc = mocKeTiep(p)
  if (!moc) return

  p.thangMocGanNhat = p.thangTroiQua

  if (p.laMay) {
    p.mocDaQua.push(moc.id)
    apDungLuaChon(s, p, moc, mayChonMoc(p, moc))
    return
  }
  s.mocDangCho = moc.id
}

/** Máy chọn phương án ít làm phình chi phí hàng tháng nhất. */
function mayChonMoc(p: NguoiChoi, moc: TheDoiNguoi): LuaChonDoiNguoi {
  const diem = (lc: LuaChonDoiNguoi) => {
    const chiThem = (lc.chiPhi ?? []).reduce((t, c) => t + c.soTien, 0) + (lc.themCon ?? 0) * CHI_PHI_MOI_CON
    const tienRa = -(lc.tienMat ?? 0)
    const luongThem = lc.luong ?? 0
    // Ưu tiên dòng tiền tháng, tiền mặt một lần chỉ tính nhẹ
    return luongThem - chiThem - tienRa / 40
  }
  const kha = moc.luaChon.filter(lc => (lc.tienMat ?? 0) + p.tienMat >= 0)
  const ds = kha.length > 0 ? kha : moc.luaChon
  return ds.reduce((a, b) => (diem(b) > diem(a) ? b : a))
}

/** Mở lá cột mốc đang chờ, nếu có. Gọi mỗi khi đóng một lá bài khác. */
function moMocDangCho(s: TrangThaiGame) {
  if (!s.mocDangCho || s.theDangMo) return
  const moc = DOI_NGUOI.find(m => m.id === s.mocDangCho)
  s.mocDangCho = null
  if (!moc) return
  s.theDangMo = { kieu: 'doi-nguoi', the: moc }
}

function apDungLuaChon(
  s: TrangThaiGame,
  p: NguoiChoi,
  moc: TheDoiNguoi,
  lc: LuaChonDoiNguoi
) {
  if (lc.tienMat) {
    if (lc.tienMat < 0) tru(s, p, -lc.tienMat)
    else p.tienMat += lc.tienMat
  }
  if (lc.luong) p.luong += lc.luong
  if (lc.cuoi) p.daCuoi = true
  if (lc.themCon) p.soCon += lc.themCon
  if (lc.muaBaoHiem) p.coBaoHiem = true

  // Mua nhà để ở thì thôi trả tiền thuê
  if (lc.boChiPhiNha) {
    p.chiPhiCoDinh = p.chiPhiCoDinh.filter(c => !/thuê|nhà ở|chung cư/i.test(c.ten))
  }

  for (const c of lc.chiPhi ?? []) {
    const cu = p.chiPhiCoDinh.find(x => x.ten === c.ten)
    if (cu) cu.soTien = Math.max(0, cu.soTien + c.soTien)
    else if (c.soTien > 0) p.chiPhiCoDinh.push({ ten: c.ten, soTien: c.soTien })
  }

  if (lc.taiSanTang) {
    p.taiSan.push({
      id: idMoi(),
      ten: lc.taiSanTang.ten,
      loai: lc.taiSanTang.loai,
      soLuong: 1,
      giaMua: lc.taiSanTang.giaTri,
      dongTien: lc.taiSanTang.dongTien,
      noGanLien: 0,
    })
  }

  ghi(s, p, `${moc.ten}: ${lc.ketQua}`, 'thuong')
  kiemTraThang(s, p)
}

/** Người chơi thật bấm chọn một phương án của cột mốc. */
export function chonDoiNguoi(s0: TrangThaiGame, chiSo: number): TrangThaiGame {
  if (s0.theDangMo?.kieu !== 'doi-nguoi') return s0
  const s = sao(s0)
  const moc = (s.theDangMo as { kieu: 'doi-nguoi'; the: TheDoiNguoi }).the
  const p = s.nguoiChoi[s.luotCua]
  const lc = moc.luaChon[chiSo]
  if (!lc) return s0

  p.mocDaQua.push(moc.id)
  apDungLuaChon(s, p, moc, lc)

  s.theDangMo = {
    kieu: 'thong-bao',
    tieuDe: moc.ten,
    noiDung: lc.ketQua,
    kieuMau: 'thuong',
  }
  return s
}

// ─── Ngân hàng ─────────────────────────────────────────────────────

export interface HanMucVay {
  sanPham: SanPhamVay
  canCuSo: number         // con số mà ngân hàng dựa vào
  tranSanPham: number     // trần theo chính sách của sản phẩm
  tranTraNo: number       // trần theo khả năng trả nợ hàng tháng
  vayDuoc: number         // số thực sự được vay, đã làm tròn xuống bội số
  traMoiThang: number     // tiền lãi phải trả nếu vay hết hạn mức
  lyDoTuChoi: string | null
}

/** Dư địa trả nợ còn lại mỗi tháng theo trần 45% tổng thu nhập. */
export function duDiaTraNo(p: NguoiChoi): number {
  const b = tinhBangTaiChinh(p)
  return Math.max(0, b.tongThuNhap * TY_LE_TRA_NO_TOI_DA - b.chiPhiTraNo)
}

export function tinhHanMuc(p: NguoiChoi, sp: SanPhamVay): HanMucVay {
  const b = tinhBangTaiChinh(p)
  const giaTriBds = p.taiSan
    .filter(t => t.loai === 'cho-thue' || t.loai === 'dat-nen')
    .reduce((t, a) => t + a.giaMua * a.soLuong - a.noGanLien, 0)

  const canCuSo =
    sp.canCu === 'luong'
      ? b.thuNhapChuDong
      : sp.canCu === 'thu-nhap-thu-dong'
        ? b.thuNhapThuDong
        : giaTriBds

  const tranSanPham = canCuSo * sp.boiSo
  const tranTraNo = duDiaTraNo(p) / sp.laiSuatThang
  const tho = Math.min(tranSanPham, tranTraNo)
  const vayDuoc = Math.max(0, Math.floor(tho / BUOC_VAY) * BUOC_VAY)

  let lyDoTuChoi: string | null = null
  if (p.diemTinDung < DIEM_TIN_DUNG_TOI_THIEU) {
    lyDoTuChoi = `Điểm tín dụng của bạn còn ${p.diemTinDung}. Dưới ${DIEM_TIN_DUNG_TOI_THIEU} là ngân hàng không duyệt hồ sơ nào cả. Trả bớt nợ đi rồi quay lại.`
  } else if (canCuSo <= 0) {
    lyDoTuChoi =
      sp.canCu === 'thu-nhap-thu-dong'
        ? 'Bạn chưa có đồng thu nhập thụ động nào. Ngân hàng không có gì để nhìn.'
        : sp.canCu === 'gia-tri-bat-dong-san'
          ? 'Bạn chưa có bất động sản nào đứng tên để thế chấp.'
          : 'Bạn đang không có lương.'
  } else if (vayDuoc < BUOC_VAY) {
    lyDoTuChoi = `Tiền trả nợ hàng tháng của bạn đã chạm trần ${Math.round(
      TY_LE_TRA_NO_TOI_DA * 100
    )}% thu nhập. Ngân hàng không cho vay thêm.`
  }

  return {
    sanPham: sp,
    canCuSo,
    tranSanPham,
    tranTraNo,
    vayDuoc,
    traMoiThang: Math.round(vayDuoc * sp.laiSuatThang),
    lyDoTuChoi,
  }
}

export function tatCaHanMuc(p: NguoiChoi): HanMucVay[] {
  return SAN_PHAM_VAY.map(sp => tinhHanMuc(p, sp))
}

export function vayNganHang(s0: TrangThaiGame, sanPhamId: string, soTien: number): TrangThaiGame {
  const sp = SAN_PHAM_VAY.find(x => x.id === sanPhamId)
  if (!sp) return s0
  const s = sao(s0)
  const p = s.nguoiChoi[s.luotCua]

  const hm = tinhHanMuc(p, sp)
  const vay = Math.floor(Math.min(soTien, hm.vayDuoc) / BUOC_VAY) * BUOC_VAY
  if (hm.lyDoTuChoi || vay < BUOC_VAY) return s0

  // Trả góp = lãi + gốc (giống đời thật, không phải lãi suông)
  const traThang = tinhTraGopThang(vay, sp.laiSuatThang, sp.kyHanThang)
  p.tienMat += vay

  const cu = p.no.find(n => n.ten === sp.ten)
  if (cu) {
    cu.duNo += vay
    cu.traHangThang += traThang
  } else {
    p.no.push({
      id: idMoi(),
      ten: sp.ten,
      duNo: vay,
      traHangThang: traThang,
      traTruocHan: true,
      laiSuatThang: sp.laiSuatThang,
    })
  }

  ghi(
    s,
    p,
    `Ngân hàng duyệt ${sp.ten} ${dinhDangTien(vay)}. Trả góp ${dinhDangTien(traThang)}/tháng trong ${Math.round(sp.kyHanThang / 12)} năm.`,
    'thuong'
  )
  kiemTraThang(s, p)
  return s
}

/** Tiền trả góp hàng tháng gồm cả lãi và gốc, công thức PMT chuẩn. */
function tinhTraGopThang(von: number, laiThang: number, kyHan: number): number {
  // PMT = V × r × (1+r)^n / ((1+r)^n - 1)
  const r = laiThang
  const n = kyHan
  const luythua = Math.pow(1 + r, n)
  return Math.round(von * r * luythua / (luythua - 1))
}

// ─── Xử lý ô dừng chân ─────────────────────────────────────────────

function xuLyO(s: TrangThaiGame, p: NguoiChoi) {
  const o = BAN_CO[p.viTri]

  switch (o.loai) {
    case 'ngay-luong':
      s.theDangMo = {
        kieu: 'thong-bao',
        tieuDe: 'Ngày Lương',
        noiDung: 'Tiền vào tài khoản rồi. Câu hỏi là tháng sau nó còn lại bao nhiêu.',
        kieuMau: 'tot',
      }
      break

    case 'co-hoi': {
      // Cơ hội lớn xuất hiện ít hơn, và chỉ khi người chơi đủ sức nhìn tới
      const lay = Math.random() < 0.4 ? nhanNgauNhien(CO_HOI_LON) : nhanNgauNhien(CO_HOI_NHO)
      s.theDangMo = { kieu: 'co-hoi', the: lay }
      break
    }

    case 'cho-doi': {
      const the = nhanNgauNhien(CHO_DOI)
      s.theDangMo = { kieu: 'cho-doi', the }
      break
    }

    case 'tieu-vat': {
      const the = nhanNgauNhien(TIEU_VAT)
      s.theDangMo = { kieu: 'chi-tien', the, nhan: 'Tiêu Vặt' }
      break
    }

    case 'giong-bao': {
      const the = nhanNgauNhien(GIONG_BAO)
      s.theDangMo = { kieu: 'chi-tien', the, nhan: 'Giông Bão' }
      break
    }

    case 'nghia-tinh': {
      const gop = Math.round((p.tienMat * NGHIA_TINH.tyLe) / 100_000) * 100_000
      if (gop > 0) {
        p.tienMat -= gop
        p.luotDoiXucXac += NGHIA_TINH.soLuotThuong
        ghi(s, p, `Góp ${dinhDangTien(gop)} làm việc nghĩa. ${NGHIA_TINH.soLuotThuong} lượt tới được đổ hai xúc xắc.`, 'tot')
        s.theDangMo = {
          kieu: 'thong-bao',
          tieuDe: NGHIA_TINH.ten,
          noiDung: `Bạn góp ${dinhDangTien(gop)}. ${NGHIA_TINH.soLuotThuong} lượt kế tiếp được đổ hai xúc xắc, đi nhanh hơn hẳn.`,
          kieuMau: 'tot',
        }
      } else {
        s.theDangMo = {
          kieu: 'thong-bao',
          tieuDe: NGHIA_TINH.ten,
          noiDung: 'Trong túi không còn đồng nào để góp. Lần sau vậy.',
          kieuMau: 'thuong',
        }
      }
      break
    }

    case 'them-mieng-an': {
      if (p.soCon >= THEM_MIENG_AN.soConToiDa) {
        s.theDangMo = {
          kieu: 'thong-bao',
          tieuDe: THEM_MIENG_AN.ten,
          noiDung: 'Nhà đã đủ đông rồi. Lần này bình yên.',
          kieuMau: 'thuong',
        }
      } else {
        p.soCon++
        ghi(s, p, `Nhà có thêm một đứa nhỏ. Chi phí mỗi tháng tăng ${dinhDangTien(CHI_PHI_MOI_CON)}.`, 'xau')
        s.theDangMo = {
          kieu: 'thong-bao',
          tieuDe: THEM_MIENG_AN.ten,
          noiDung: THEM_MIENG_AN.moTa,
          kieuMau: 'xau',
        }
      }
      break
    }

    case 'mat-viec': {
      p.luotNghi = MAT_VIEC.soLuotNghi
      ghi(s, p, `${p.ten} bị cắt giảm, nghỉ ${MAT_VIEC.soLuotNghi} lượt.`, 'xau')
      s.theDangMo = {
        kieu: 'thong-bao',
        tieuDe: MAT_VIEC.ten,
        noiDung: MAT_VIEC.moTa,
        kieuMau: 'xau',
      }
      break
    }
  }
}

// ─── Hành động trên thẻ ────────────────────────────────────────────

export function muaCoHoi(s0: TrangThaiGame, soLuong: number): TrangThaiGame {
  if (s0.theDangMo?.kieu !== 'co-hoi') return s0
  const s = sao(s0)
  const the = (s.theDangMo as { kieu: 'co-hoi'; the: TheCoHoi }).the
  const p = s.nguoiChoi[s.luotCua]

  const sl = Math.max(the.soLuongMin, Math.min(the.soLuongMax, Math.floor(soLuong)))
  const phaiTra = the.tienBoRa * sl
  if (phaiTra > p.tienMat) return s0

  p.tienMat -= phaiTra
  const daCo = p.taiSan.find(t => the.maThiTruong && t.maThiTruong === the.maThiTruong)
  if (daCo) {
    // Gộp cùng mã, tính giá vốn bình quân
    const tongVon = daCo.giaMua * daCo.soLuong + the.donGia * sl
    daCo.soLuong += sl
    daCo.giaMua = tongVon / daCo.soLuong
    daCo.dongTien += the.dongTien * sl
  } else {
    const ts: TaiSan = {
      id: idMoi(),
      ten: the.ten,
      loai: the.loai,
      maThiTruong: the.maThiTruong,
      soLuong: sl,
      giaMua: the.donGia,
      dongTien: the.dongTien * sl,
      noGanLien: the.vay * sl,
    }
    p.taiSan.push(ts)
  }

  const moTaSl = the.soLuongMax > 1 ? ` (${sl} đơn vị)` : ''
  ghi(
    s,
    p,
    the.dongTien > 0
      ? `Mua "${the.ten}"${moTaSl} hết ${dinhDangTien(phaiTra)}, thêm ${dinhDangTien(the.dongTien * sl)} dòng tiền mỗi tháng.`
      : `Mua "${the.ten}"${moTaSl} hết ${dinhDangTien(phaiTra)}. Chưa ra đồng nào, chờ bán mới biết lời lỗ.`,
    'tot'
  )

  kiemTraThang(s, p)
  s.theDangMo = null
  moMocDangCho(s)
  if (s.giaiDoan !== 'ket-thuc') s.giaiDoan = 'xu-ly-o'
  return s
}

export function banTaiSan(s0: TrangThaiGame, taiSanId: string): TrangThaiGame {
  if (s0.theDangMo?.kieu !== 'cho-doi') return s0
  const s = sao(s0)
  const the = (s.theDangMo as { kieu: 'cho-doi'; the: TheChoDoi }).the
  const p = s.nguoiChoi[s.luotCua]
  const ts = p.taiSan.find(t => t.id === taiSanId)
  if (!ts || !banDuoc(ts, the)) return s0

  const giaMoiDonVi = the.giaBan ?? ts.giaMua * (the.heSoGia ?? 1)
  const tongThu = giaMoiDonVi * ts.soLuong
  const conLai = tongThu - ts.noGanLien
  const von = ts.giaMua * ts.soLuong - ts.noGanLien

  p.tienMat += conLai
  p.taiSan = p.taiSan.filter(t => t.id !== taiSanId)

  const lai = conLai - von
  ghi(
    s,
    p,
    lai >= 0
      ? `Bán "${ts.ten}" thu về ${dinhDangTien(conLai)}, lời ${dinhDangTien(lai)}.`
      : `Bán "${ts.ten}" thu về ${dinhDangTien(conLai)}, lỗ ${dinhDangTien(-lai)}.`,
    lai >= 0 ? 'tot' : 'xau'
  )

  kiemTraThang(s, p)
  return s
}

/** Thẻ Chợ Đời này có mua được tài sản đó không. */
export function banDuoc(ts: TaiSan, the: TheChoDoi): boolean {
  if (!the.apDung.includes(ts.loai)) return false
  if (the.maThiTruong) return ts.maThiTruong === the.maThiTruong
  return true
}

export function traTheChiTien(s0: TrangThaiGame, dongY: boolean): TrangThaiGame {
  if (s0.theDangMo?.kieu !== 'chi-tien') return s0
  const s = sao(s0)
  const { the } = s.theDangMo as { kieu: 'chi-tien'; the: TheChiTien; nhan: string }
  const p = s.nguoiChoi[s.luotCua]

  const coBaoHiemDo = !!the.laYTe && p.coBaoHiem
  const phaiTra = coBaoHiemDo ? Math.round(the.soTien / 2) : the.soTien

  if (the.batBuoc || dongY) {
    tru(s, p, phaiTra)
    ghi(
      s,
      p,
      coBaoHiemDo
        ? `${the.ten}: mất ${dinhDangTien(phaiTra)}, bảo hiểm gánh nửa còn lại.`
        : `${the.ten}: mất ${dinhDangTien(phaiTra)}.`,
      'xau'
    )
  } else {
    ghi(s, p, `Bỏ qua "${the.ten}", giữ lại ${dinhDangTien(phaiTra)}.`, 'tot')
  }

  kiemTraThang(s, p)
  s.theDangMo = null
  moMocDangCho(s)
  if (s.giaiDoan !== 'ket-thuc') s.giaiDoan = 'xu-ly-o'
  return s
}

export function dongThe(s0: TrangThaiGame): TrangThaiGame {
  const s = sao(s0)
  s.theDangMo = null
  moMocDangCho(s)
  if (s.giaiDoan !== 'ket-thuc') s.giaiDoan = 'xu-ly-o'
  return s
}

// ─── Chuyển lượt ───────────────────────────────────────────────────

export function ketThucLuot(s0: TrangThaiGame): TrangThaiGame {
  if (s0.giaiDoan === 'ket-thuc') return s0
  const s = sao(s0)
  s.theDangMo = null

  // Còn cột mốc chưa xử lý thì mở ra trước, chưa cho qua lượt
  if (s.mocDangCho) {
    moMocDangCho(s)
    if (s.theDangMo) return s
  }

  s.xucXac = null
  s.luotCua = (s.luotCua + 1) % s.nguoiChoi.length

  if (s.soLuot >= SO_LUOT_TOI_DA * s.nguoiChoi.length) {
    s.giaiDoan = 'ket-thuc'
    if (!s.nguoiThang) {
      // Hết giờ mà chưa ai về đích: ai gần đích nhất thì đứng đầu
      const xepHang = [...s.nguoiChoi].sort(
        (a, b) => tinhBangTaiChinh(b).phanTramTuDo - tinhBangTaiChinh(a).phanTramTuDo
      )
      s.nguoiThang = xepHang[0].id
    }
    return s
  }

  s.giaiDoan = 'cho-do-xuc-xac'
  return s
}

// ─── Máy chơi ──────────────────────────────────────────────────────

/**
 * Nước đi của máy khi đang mở một lá thẻ. Trả về state đã xử lý xong thẻ.
 * Chiến lược: ưu tiên dòng tiền, chốt lời khi giá tốt, hạn chế tiêu vặt.
 */
export function mayXuLyThe(s0: TrangThaiGame): TrangThaiGame {
  const the = s0.theDangMo
  const p = s0.nguoiChoi[s0.luotCua]
  if (!the) return s0

  if (the.kieu === 'thong-bao') return dongThe(s0)

  if (the.kieu === 'doi-nguoi') {
    const lc = mayChonMoc(p, the.the)
    return chonDoiNguoi(s0, the.the.luaChon.indexOf(lc))
  }

  if (the.kieu === 'chi-tien') {
    // Máy chỉ chi khi bắt buộc, hoặc khi rất dư dả
    const chi = the.the.batBuoc || p.tienMat > the.the.soTien * 12
    return traTheChiTien(s0, chi)
  }

  if (the.kieu === 'co-hoi') {
    const c = the.the
    const duTien = p.tienMat >= c.tienBoRa * c.soLuongMin
    if (!duTien) return dongThe(s0)

    if (c.dongTien > 0) {
      // Mua càng nhiều càng tốt trong khả năng, chừa lại một khoản phòng thân
      const dutru = 15_000_000
      const khaDung = Math.max(0, p.tienMat - dutru)
      const sl = Math.max(c.soLuongMin, Math.min(c.soLuongMax, Math.floor(khaDung / c.tienBoRa)))
      if (sl * c.tienBoRa <= p.tienMat) return muaCoHoi(s0, sl)
      return dongThe(s0)
    }

    // Tài sản không dòng tiền: chỉ xuống tiền khi còn dư nhiều
    if (p.tienMat >= c.tienBoRa * c.soLuongMin * 2.5) {
      const sl = Math.max(c.soLuongMin, Math.min(c.soLuongMax, Math.floor((p.tienMat * 0.5) / c.tienBoRa)))
      return muaCoHoi(s0, sl)
    }
    return dongThe(s0)
  }

  if (the.kieu === 'cho-doi') {
    const banDuocList = p.taiSan.filter(t => banDuoc(t, the.the))
    // Chỉ chốt lời khi lãi trên 40%, và không bán thứ đang đẻ ra tiền tốt
    for (const t of banDuocList) {
      const giaMoiDonVi = the.the.giaBan ?? t.giaMua * (the.the.heSoGia ?? 1)
      const lai = giaMoiDonVi / t.giaMua
      const nenBan = t.dongTien === 0 ? lai >= 1.35 : lai >= 1.55
      if (nenBan) return dongThe(banTaiSan(s0, t.id))
    }
    return dongThe(s0)
  }

  return dongThe(s0)
}

// ─── Kết quả cuối ván ──────────────────────────────────────────────

export interface KetQua {
  thang: number
  moTaThoiGian: string
  thangCuoc: boolean
  phanTram: number
  thuNhapThuDong: number
  tongChiPhi: number
  soTaiSan: number
  giaTriTaiSan: number
  tienMat: number
  tongNo: number
  nhanXet: string
}

export function tinhKetQua(s: TrangThaiGame): KetQua {
  const p = s.nguoiChoi[0]
  const b = tinhBangTaiChinh(p)
  const giaTriTaiSan = p.taiSan.reduce((t, a) => t + a.giaMua * a.soLuong - a.noGanLien, 0)
  const tongNo = p.no.reduce((t, n) => t + n.duNo, 0)
  const thang = p.thangTuDo ?? s.thang

  let nhanXet: string
  if (p.daTuDo) {
    nhanXet =
      thang <= 60
        ? 'Nhanh hơn phần lớn người chơi. Bạn đọc được nước cờ dòng tiền từ sớm và không sa đà vào những món trông đẹp mà không đẻ ra tiền.'
        : 'Chậm mà chắc. Bạn tới đích bằng cách kiên nhẫn gom từng khoản nhỏ, đó cũng là cách phần lớn người thật đi được.'
  } else if (b.phanTramTuDo >= 60) {
    nhanXet = 'Rất gần rồi. Thu nhập thụ động đã gánh được hơn nửa chi phí, chỉ thiếu vài thương vụ nữa thôi.'
  } else if (b.phanTramTuDo >= 25) {
    nhanXet = 'Đã bắt đầu có tài sản đẻ ra tiền, nhưng chi phí vẫn đang chạy nhanh hơn. Điểm nghẽn thường nằm ở những khoản tiêu vặt và nợ trả góp.'
  } else {
    nhanXet = 'Gần như toàn bộ thu nhập đến từ sức lao động của bạn. Ngừng làm là ngừng tiền. Đây chính là cái vòng mà game này đặt tên là kiếp làm thuê.'
  }

  return {
    thang,
    moTaThoiGian: moTaThoiGian(thang),
    thangCuoc: p.daTuDo,
    phanTram: Math.round(b.phanTramTuDo),
    thuNhapThuDong: b.thuNhapThuDong,
    tongChiPhi: b.tongChiPhi,
    soTaiSan: p.taiSan.length,
    giaTriTaiSan,
    tienMat: p.tienMat,
    tongNo,
    nhanXet,
  }
}
