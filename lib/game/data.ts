import type {
  NgheNghiep,
  O,
  SanPhamVay,
  TheChiTien,
  TheChoDoi,
  TheCoHoi,
  TheDoiNguoi,
} from './types'

// ═══════════════════════════════════════════════════════════════════
// THOÁT KIẾP LÀM THUÊ — Dữ liệu nội dung
// Số liệu tham chiếu mặt bằng Việt Nam, làm tròn cho dễ chơi.
// ═══════════════════════════════════════════════════════════════════

const tr = (n: number) => n * 1_000_000
const k = (n: number) => n * 1_000

/** Chi phí nuôi mỗi đứa con, mỗi tháng. */
export const CHI_PHI_MOI_CON = tr(3)

/** Vay khẩn khi hết tiền: bội số và lãi phải trả mỗi tháng. */
export const BOI_SO_VAY = tr(5)
export const LAI_VAY_MOI_BOI_SO = k(100) // 2%/tháng — vay lúc kẹt luôn đắt

/** Số lượt tối đa của MỖI người chơi trước khi ván tự kết thúc. */
export const SO_LUOT_TOI_DA = 45

// ─── Lạm phát và lãi tiết kiệm ─────────────────────────────────────
// Mỗi năm trong game, chi phí sinh hoạt tăng và lương cũng tăng —
// nhưng chi phí tăng nhanh hơn. Đây là bài học cốt lõi: nếu chỉ đi
// làm thuê mà không xây tài sản, lạm phát ăn mòn dần dòng tiền.

/** Chi phí sinh hoạt tăng mỗi năm. */
export const LAM_PHAT_CHI_PHI = 0.04 // 4%/năm

/** Lương tăng mỗi năm (thường thấp hơn lạm phát chi phí). */
export const TANG_LUONG_NAM = 0.03 // 3%/năm

/** Tiền mặt nằm trong tài khoản có sinh lãi (gửi tiết kiệm). */
export const LAI_TIET_KIEM_THANG = 0.003 // 0,3%/tháng ≈ 3,6%/năm

// ─── Thuế và bảo hiểm bắt buộc trên lương ──────────────────────────
// Y hệt đời thật: ai đi làm cũng bị trừ ngay trên bảng lương trước khi
// tiền về tới túi. Đây là phần người chơi hay quên nhất khi tự tính
// "lương tôi 20 triệu" — thực nhận không phải 20 triệu.

/** BHXH 8% + BHYT 1,5% + BHTN 1% — phần người lao động tự đóng. */
export const TY_LE_BAO_HIEM_BAT_BUOC = 0.105

/** Giảm trừ gia cảnh khi tính thuế TNCN: bản thân và mỗi người phụ thuộc. */
export const GIAM_TRU_BAN_THAN = tr(11)
export const GIAM_TRU_NGUOI_PHU_THUOC = tr(4.4)

/** Biểu thuế TNCN luỹ tiến từng phần, theo luật hiện hành. */
export const BAC_THUE_TNCN: { den: number; thue: number }[] = [
  { den: tr(5), thue: 0.05 },
  { den: tr(10), thue: 0.1 },
  { den: tr(18), thue: 0.15 },
  { den: tr(32), thue: 0.2 },
  { den: tr(52), thue: 0.25 },
  { den: tr(80), thue: 0.3 },
  { den: Infinity, thue: 0.35 },
]

/** Thuế TNCN luỹ tiến từng phần trên thu nhập ĐÃ trừ bảo hiểm và giảm trừ gia cảnh. */
export function tinhThueTNCN(thuNhapSauBaoHiem: number, soConPhuThuoc: number): number {
  const giamTru = GIAM_TRU_BAN_THAN + soConPhuThuoc * GIAM_TRU_NGUOI_PHU_THUOC
  let conLai = Math.max(0, thuNhapSauBaoHiem - giamTru)
  let thue = 0
  let mocTruoc = 0
  for (const bac of BAC_THUE_TNCN) {
    if (conLai <= 0) break
    const trongBac = Math.min(conLai, bac.den - mocTruoc)
    thue += trongBac * bac.thue
    conLai -= trongBac
    mocTruoc = bac.den
  }
  return Math.round(thue)
}

/** Trợ cấp thất nghiệp (BHTN) khi mất việc: % của lương gross lúc còn đi làm. */
export const TY_LE_TRO_CAP_THAT_NGHIEP = 0.6

// ─── Nghề nghiệp ───────────────────────────────────────────────────

export const DANH_SACH_NGHE: NgheNghiep[] = [
  {
    id: 'cong-nhan',
    ten: 'Công nhân khu công nghiệp',
    moTa: 'Lương thấp nhưng chi tiêu gọn. Muốn thoát thì phải kiên nhẫn từng đồng.',
    luong: tr(9.5),
    chiPhi: [
      { ten: 'Ăn uống sinh hoạt', soTien: tr(3.5) },
      { ten: 'Thuê phòng trọ', soTien: tr(1.8) },
      { ten: 'Điện nước internet', soTien: k(700) },
      { ten: 'Xăng xe điện thoại', soTien: k(600) },
      { ten: 'Biếu ba mẹ', soTien: tr(1) },
    ],
    no: [{ ten: 'Trả góp xe máy', duNo: tr(12), traHangThang: k(800), traTruocHan: true, laiSuatThang: 0.012 }],
    tienMat: tr(11),
    soCon: 0,
    tuoiBanDau: 24,
    tinhTrang: 'doc-than',
  },
  {
    id: 'van-phong',
    ten: 'Nhân viên văn phòng',
    moTa: 'Lương ổn, cà phê đều, thẻ tín dụng cũng đều. Tháng nào cũng hết sạch.',
    luong: tr(15),
    chiPhi: [
      { ten: 'Ăn uống', soTien: tr(4) },
      { ten: 'Thuê nhà', soTien: tr(3.5) },
      { ten: 'Điện nước internet', soTien: k(900) },
      { ten: 'Xăng xe cà phê', soTien: tr(1.5) },
      { ten: 'Biếu ba mẹ', soTien: tr(1.5) },
    ],
    no: [
      { ten: 'Dư nợ thẻ tín dụng', duNo: tr(20), traHangThang: tr(1), traTruocHan: true, laiSuatThang: 0.025 },
      { ten: 'Trả góp xe máy', duNo: tr(15), traHangThang: tr(1.1), traTruocHan: true, laiSuatThang: 0.012 },
    ],
    tienMat: tr(12),
    soCon: 0,
    tuoiBanDau: 27,
    tinhTrang: 'doc-than',
  },
  {
    id: 'giao-vien',
    ten: 'Giáo viên tiểu học',
    moTa: 'Lương cứng cộng dạy thêm buổi tối. Có một đứa con đang tuổi ăn học.',
    luong: tr(13),
    chiPhi: [
      { ten: 'Ăn uống', soTien: tr(3.5) },
      { ten: 'Nhà ở', soTien: tr(2) },
      { ten: 'Điện nước internet', soTien: k(700) },
      { ten: 'Đi lại', soTien: k(500) },
      { ten: 'Biếu ba mẹ', soTien: tr(1) },
    ],
    no: [{ ten: 'Vay tín chấp', duNo: tr(30), traHangThang: tr(1.3), traTruocHan: true, laiSuatThang: 0.017 }],
    tienMat: tr(13),
    soCon: 1,
    tuoiBanDau: 32,
    tinhTrang: 'da-cuoi',
  },
  {
    id: 'tai-xe',
    ten: 'Tài xế công nghệ',
    moTa: 'Chạy nhiều thì có nhiều, nghỉ ngày nào mất ngày đó. Xe là cần câu cơm.',
    luong: tr(14),
    chiPhi: [
      { ten: 'Ăn uống', soTien: tr(3.5) },
      { ten: 'Thuê trọ', soTien: tr(2.5) },
      { ten: 'Xăng và bảo dưỡng xe', soTien: tr(3) },
      { ten: 'Điện thoại data', soTien: k(500) },
      { ten: 'Biếu ba mẹ', soTien: tr(1) },
    ],
    no: [{ ten: 'Trả góp xe tay ga', duNo: tr(25), traHangThang: tr(1.5), traTruocHan: true, laiSuatThang: 0.012 }],
    tienMat: tr(12),
    soCon: 0,
    tuoiBanDau: 29,
    tinhTrang: 'doc-than',
  },
  {
    id: 'lap-trinh-vien',
    ten: 'Lập trình viên',
    moTa: 'Bẫy lương cao. Kiếm gấp ba người khác mà cuối tháng vẫn không dư bao nhiêu.',
    luong: tr(32),
    chiPhi: [
      { ten: 'Ăn uống', soTien: tr(6) },
      { ten: 'Thuê chung cư', soTien: tr(7) },
      { ten: 'Điện nước internet', soTien: tr(1.5) },
      { ten: 'Xăng xe cà phê', soTien: tr(2.5) },
      { ten: 'Đồ công nghệ', soTien: tr(1.5) },
      { ten: 'Biếu ba mẹ', soTien: tr(2) },
    ],
    no: [
      { ten: 'Trả góp ô tô', duNo: tr(350), traHangThang: tr(5.5), traTruocHan: true, laiSuatThang: 0.01 },
      { ten: 'Dư nợ thẻ tín dụng', duNo: tr(40), traHangThang: tr(1.5), traTruocHan: true, laiSuatThang: 0.025 },
    ],
    tienMat: tr(30),
    soCon: 0,
    tuoiBanDau: 28,
    tinhTrang: 'doc-than',
  },
  {
    id: 'nhan-vien-kinh-doanh',
    ten: 'Nhân viên kinh doanh',
    moTa: 'Lương cứng cộng hoa hồng. Tháng nào chốt được thì vui, tháng nào không thì lo.',
    luong: tr(18),
    chiPhi: [
      { ten: 'Ăn uống', soTien: tr(4.5) },
      { ten: 'Thuê nhà', soTien: tr(3.5) },
      { ten: 'Điện nước internet', soTien: k(900) },
      { ten: 'Xăng xe tiếp khách', soTien: tr(3) },
      { ten: 'Biếu ba mẹ', soTien: tr(1.5) },
    ],
    no: [{ ten: 'Dư nợ thẻ tín dụng', duNo: tr(35), traHangThang: tr(1.8), traTruocHan: true, laiSuatThang: 0.025 }],
    tienMat: tr(10),
    soCon: 0,
    tuoiBanDau: 26,
    tinhTrang: 'doc-than',
  },
  {
    id: 'chu-quan-an',
    ten: 'Chủ quán ăn nhỏ',
    moTa: 'Tự làm chủ nhưng vẫn là làm thuê cho cái quán. Nghỉ một ngày là mất một ngày.',
    luong: tr(25),
    chiPhi: [
      { ten: 'Ăn uống cả nhà', soTien: tr(5) },
      { ten: 'Thuê nhà ở', soTien: tr(3) },
      { ten: 'Điện nước', soTien: tr(1) },
      { ten: 'Đi lại', soTien: tr(1) },
      { ten: 'Biếu ba mẹ', soTien: tr(1.5) },
    ],
    no: [{ ten: 'Vay ngân hàng mở quán', duNo: tr(150), traHangThang: tr(4), traTruocHan: true, laiSuatThang: 0.013 }],
    tienMat: tr(20),
    soCon: 2,
    tuoiBanDau: 36,
    tinhTrang: 'da-cuoi',
  },
]

// ─── Bàn cờ: vòng 20 ô ─────────────────────────────────────────────
// Mỗi lần đi qua ô Ngày Lương là một quý trôi qua (3 tháng).

export const THANG_MOI_KY_LUONG = 3

export const BAN_CO: O[] = [
  { loai: 'ngay-luong', ten: 'Ngày Lương' },
  { loai: 'co-hoi', ten: 'Cơ Hội' },
  { loai: 'tieu-vat', ten: 'Tiêu Vặt' },
  { loai: 'co-hoi', ten: 'Cơ Hội' },
  { loai: 'cho-doi', ten: 'Chợ Đời' },
  { loai: 'ngay-luong', ten: 'Ngày Lương' },
  { loai: 'co-hoi', ten: 'Cơ Hội' },
  { loai: 'giong-bao', ten: 'Giông Bão' },
  { loai: 'co-hoi', ten: 'Cơ Hội' },
  { loai: 'cho-doi', ten: 'Chợ Đời' },
  { loai: 'ngay-luong', ten: 'Ngày Lương' },
  { loai: 'co-hoi', ten: 'Cơ Hội' },
  { loai: 'nghia-tinh', ten: 'Nghĩa Tình' },
  { loai: 'co-hoi', ten: 'Cơ Hội' },
  { loai: 'tieu-vat', ten: 'Tiêu Vặt' },
  { loai: 'ngay-luong', ten: 'Ngày Lương' },
  { loai: 'co-hoi', ten: 'Cơ Hội' },
  { loai: 'them-mieng-an', ten: 'Thêm Miệng Ăn' },
  { loai: 'co-hoi', ten: 'Cơ Hội' },
  { loai: 'mat-viec', ten: 'Mất Việc' },
]

// ─── Thẻ Cơ Hội Nhỏ ────────────────────────────────────────────────

export const CO_HOI_NHO: TheCoHoi[] = [
  {
    id: 'cp-hpg',
    quyMo: 'nho',
    ten: 'Cổ phiếu thép HPG',
    moTa: 'Ngành thép đang ở đáy chu kỳ. Giá đang 24.000 một cổ phiếu.',
    loai: 'co-phieu',
    maThiTruong: 'HPG',
    donGia: k(24),
    soLuongMin: 200,
    soLuongMax: 3000,
    tienBoRa: k(24),
    vay: 0,
    dongTien: 0,
    canhBao: 'Không ra tiền hàng tháng. Chỉ lời khi bán được giá.',
  },
  {
    id: 'cp-vnm',
    quyMo: 'nho',
    ten: 'Cổ phiếu sữa VNM',
    moTa: 'Doanh nghiệp đầu ngành, giá 62.000 một cổ phiếu. Trả cổ tức đều đặn mỗi quý.',
    loai: 'co-phieu',
    maThiTruong: 'VNM',
    donGia: k(62),
    soLuongMin: 100,
    soLuongMax: 1000,
    tienBoRa: k(62),
    vay: 0,
    dongTien: k(0.4),  // cổ tức ~0,6%/tháng — thấp hơn kinh doanh nhưng ổn định
  },
  {
    id: 'cp-acb',
    quyMo: 'nho',
    ten: 'Cổ phiếu ngân hàng ACB',
    moTa: 'Nhóm ngân hàng đang tích luỹ. Giá 25.000 một cổ phiếu.',
    loai: 'co-phieu',
    maThiTruong: 'ACB',
    donGia: k(25),
    soLuongMin: 200,
    soLuongMax: 2000,
    tienBoRa: k(25),
    vay: 0,
    dongTien: 0,
  },
  {
    id: 'cp-fpt',
    quyMo: 'nho',
    ten: 'Cổ phiếu công nghệ FPT',
    moTa: 'Mảng xuất khẩu phần mềm tăng đều. Giá 120.000. Có cổ tức nhỏ hàng quý.',
    loai: 'co-phieu',
    maThiTruong: 'FPT',
    donGia: k(120),
    soLuongMin: 50,
    soLuongMax: 500,
    tienBoRa: k(120),
    vay: 0,
    dongTien: k(0.5),  // cổ tức ~0,4%/tháng — ít hơn VNM nhưng tiềm năng giá lên cao
  },
  {
    id: 'cp-shb',
    quyMo: 'nho',
    ten: 'Cổ phiếu giá rẻ SHB',
    moTa: 'Giá chỉ 11.000. Hội nhóm trên mạng đang hô hào rất dữ.',
    loai: 'co-phieu',
    maThiTruong: 'SHB',
    donGia: k(11),
    soLuongMin: 500,
    soLuongMax: 5000,
    tienBoRa: k(11),
    vay: 0,
    dongTien: 0,
    canhBao: 'Cổ phiếu đầu cơ. Lên nhanh mà xuống cũng nhanh.',
  },
  {
    id: 'quy-mo',
    quyMo: 'nho',
    ten: 'Chứng chỉ quỹ mở',
    moTa: 'Quỹ cổ phiếu tăng trưởng, có người quản lý giùm. Giá 38.000 một chứng chỉ.',
    loai: 'quy',
    maThiTruong: 'QUY',
    donGia: k(38),
    soLuongMin: 100,
    soLuongMax: 1500,
    tienBoRa: k(38),
    vay: 0,
    dongTien: 0,
  },
  {
    id: 'vang-nhan',
    quyMo: 'nho',
    ten: 'Vàng nhẫn 9999',
    moTa: 'Giá 7.400.000 một chỉ. Ba mẹ vẫn bảo có tiền thì mua vàng cất.',
    loai: 'vang',
    maThiTruong: 'VANG',
    donGia: tr(7.4),
    soLuongMin: 1,
    soLuongMax: 20,
    tienBoRa: tr(7.4),
    vay: 0,
    dongTien: 0,
  },
  {
    id: 'xe-nuoc-mia',
    quyMo: 'nho',
    ten: 'Góp vốn xe nước mía trước cổng chợ',
    moTa: 'Vốn nhỏ nhất trong bộ bài. Dì bán ở đó tám năm rồi, chỉ thiếu tiền đổi máy ép mới.',
    loai: 'kinh-doanh',
    donGia: tr(8),
    soLuongMin: 1,
    soLuongMax: 2,
    tienBoRa: tr(8),
    vay: 0,
    dongTien: k(400),
  },
  {
    id: 'shop-online',
    quyMo: 'nho',
    ten: 'Góp vốn shop quần áo online',
    moTa: 'Bạn thân đang bán tốt, cần thêm vốn nhập hàng. Chia lãi hàng tháng.',
    loai: 'kinh-doanh',
    donGia: tr(25),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(25),
    vay: 0,
    dongTien: tr(1.2),
  },
  {
    id: 'may-ban-nuoc',
    quyMo: 'nho',
    ten: 'Một máy bán nước tự động',
    moTa: 'Đặt ở sảnh chung cư, chia phần trăm cho ban quản lý.',
    loai: 'kinh-doanh',
    donGia: tr(18),
    soLuongMin: 1,
    soLuongMax: 3,
    tienBoRa: tr(18),
    vay: 0,
    dongTien: k(900),
  },
  {
    id: 'cho-vay-quen',
    quyMo: 'nho',
    ten: 'Cho người quen vay làm ăn',
    moTa: 'Anh họ mở xưởng gỗ, hứa trả lãi 3% mỗi tháng, có giấy viết tay.',
    loai: 'kinh-doanh',
    donGia: tr(30),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(30),
    vay: 0,
    dongTien: tr(1.5),
    canhBao: 'Giấy viết tay không phải là bảo đảm. Có thể mất trắng.',
  },
  {
    id: 'may-giat-say',
    quyMo: 'nho',
    ten: 'Hai máy giặt sấy đặt khu trọ',
    moTa: 'Khu trọ công nhân 60 phòng, thu tiền theo lượt giặt.',
    loai: 'kinh-doanh',
    donGia: tr(22),
    soLuongMin: 1,
    soLuongMax: 2,
    tienBoRa: tr(22),
    vay: 0,
    dongTien: tr(1.1),
  },
  {
    id: 'xe-ba-gac',
    quyMo: 'nho',
    ten: 'Góp vốn xe ba gác chở hàng',
    moTa: 'Chú tài xế cần xe, bạn bỏ vốn, chia doanh thu theo tháng.',
    loai: 'kinh-doanh',
    donGia: tr(35),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(35),
    vay: 0,
    dongTien: tr(1.8),
  },
  {
    id: 'tu-hang-truong-hoc',
    quyMo: 'nho',
    ten: 'Tủ bán hàng ở cổng trường',
    moTa: 'Bán bánh sữa và đồ dùng học tập, có người trông giùm.',
    loai: 'kinh-doanh',
    donGia: tr(15),
    soLuongMin: 1,
    soLuongMax: 3,
    tienBoRa: tr(15),
    vay: 0,
    dongTien: k(750),
  },
  {
    id: 'kenh-tiktok',
    quyMo: 'nho',
    ten: 'Mua lại kênh TikTok có sẵn view',
    moTa: 'Kênh 80 nghìn theo dõi, đang nhận booking đều đặn.',
    loai: 'kinh-doanh',
    donGia: tr(20),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(20),
    vay: 0,
    dongTien: tr(1),
    canhBao: 'Sống nhờ thuật toán. Đổi thuật toán là mất nguồn thu.',
  },
  {
    id: 'quay-banh-mi',
    quyMo: 'nho',
    ten: 'Góp vốn quầy bánh mì buổi sáng',
    moTa: 'Bán từ 5 giờ tới 9 giờ mỗi sáng, khách quen ổn định.',
    loai: 'kinh-doanh',
    donGia: tr(12),
    soLuongMin: 1,
    soLuongMax: 2,
    tienBoRa: tr(12),
    vay: 0,
    dongTien: k(600),
  },
  {
    id: 'cho-thue-xe-may',
    quyMo: 'nho',
    ten: 'Ba xe máy cho thuê chạy dịch vụ',
    moTa: 'Cho tài xế công nghệ thuê theo tháng, họ tự lo xăng và bảo dưỡng nhẹ.',
    loai: 'kinh-doanh',
    donGia: tr(45),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(45),
    vay: 0,
    dongTien: tr(2.2),
  },
  {
    id: 'may-pha-ca-phe',
    quyMo: 'nho',
    ten: 'Máy pha cà phê cho quán thuê lại',
    moTa: 'Quán không đủ vốn mua máy, thuê lại của bạn theo tháng.',
    loai: 'kinh-doanh',
    donGia: tr(28),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(28),
    vay: 0,
    dongTien: tr(1.4),
  },
  {
    id: 'tiem-tap-hoa-nho',
    quyMo: 'nho',
    ten: 'Góp vốn tiệm tạp hoá trong hẻm',
    moTa: 'Tiệm đã bán 10 năm, chủ già muốn có người góp vốn mở rộng.',
    loai: 'kinh-doanh',
    donGia: tr(40),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(40),
    vay: 0,
    dongTien: tr(2),
  },
]

// ─── Thẻ Cơ Hội Lớn ────────────────────────────────────────────────

export const CO_HOI_LON: TheCoHoi[] = [
  {
    id: 'day-tro-6-phong',
    quyMo: 'lon',
    ten: 'Dãy trọ 6 phòng ở Bình Dương',
    moTa: 'Giá 950 triệu, đặt cọc 190 triệu, vay ngân hàng phần còn lại. Đang kín phòng.',
    loai: 'cho-thue',
    donGia: tr(950),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(190),
    vay: tr(760),
    dongTien: tr(10),
  },
  {
    id: 'can-ho-mini',
    quyMo: 'lon',
    ten: 'Căn hộ mini cho thuê quận 12',
    moTa: 'Giá 480 triệu, bỏ ra 96 triệu, vay 384 triệu. Khách thuê là dân văn phòng.',
    loai: 'cho-thue',
    donGia: tr(480),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(96),
    vay: tr(384),
    dongTien: tr(5.2),
  },
  {
    id: 'nha-cap-4-long-an',
    quyMo: 'lon',
    ten: 'Nhà cấp bốn cho thuê ở Long An',
    moTa: 'Giá 700 triệu, bỏ ra 140 triệu, vay 560 triệu. Gần khu công nghiệp.',
    loai: 'cho-thue',
    donGia: tr(700),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(140),
    vay: tr(560),
    dongTien: tr(7.5),
  },
  {
    id: 'kho-hang-hoc-mon',
    quyMo: 'lon',
    ten: 'Kho hàng nhỏ cho thuê ở Hóc Môn',
    moTa: 'Giá 900 triệu, bỏ ra 180 triệu, vay 720 triệu. Đã có hợp đồng thuê 3 năm.',
    loai: 'cho-thue',
    donGia: tr(900),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(180),
    vay: tr(720),
    dongTien: tr(9.4),
  },
  {
    id: 'can-ho-dich-vu',
    quyMo: 'lon',
    ten: 'Căn hộ dịch vụ cho người nước ngoài thuê',
    moTa: 'Giá 1 tỷ 600, bỏ ra 400 triệu, vay 1 tỷ 200. Thương vụ lớn nhất trong bộ bài.',
    loai: 'cho-thue',
    donGia: tr(1600),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(400),
    vay: tr(1200),
    dongTien: tr(21.2),
  },
  {
    id: 'xe-tai-cho-thue',
    quyMo: 'lon',
    ten: 'Xe tải 1,5 tấn cho thuê chở hàng',
    moTa: 'Giá 420 triệu, bỏ ra 120 triệu, vay 300 triệu. Có mối chở hàng cố định.',
    loai: 'kinh-doanh',
    donGia: tr(420),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(120),
    vay: tr(300),
    dongTien: tr(6.2),
  },
  {
    id: 'nhuong-quyen-tra-sua',
    quyMo: 'lon',
    ten: 'Nhượng quyền quán trà sữa',
    moTa: 'Trọn gói 350 triệu gồm mặt bằng, máy móc, đào tạo. Thương hiệu có tiếng.',
    loai: 'kinh-doanh',
    donGia: tr(350),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(350),
    vay: 0,
    dongTien: tr(17.5),
    canhBao: 'Sống chết theo mặt bằng và nhân sự. Hết hạn thuê là hết.',
  },
  {
    id: 'tiem-giat-say',
    quyMo: 'lon',
    ten: 'Tiệm giặt sấy tự động 6 máy',
    moTa: 'Trọn gói 180 triệu. Không cần người trực, khách tự thao tác.',
    loai: 'kinh-doanh',
    donGia: tr(180),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(180),
    vay: 0,
    dongTien: tr(9),
  },
  {
    id: 'gop-von-nha-xuong',
    quyMo: 'lon',
    ten: 'Góp vốn nhà xưởng cho thuê',
    moTa: 'Nhóm bốn người cùng mua nhà xưởng rồi cho thuê. Phần của bạn 200 triệu.',
    loai: 'kinh-doanh',
    donGia: tr(200),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(200),
    vay: 0,
    dongTien: tr(10),
  },
  {
    id: 'mua-lai-quan-ca-phe',
    quyMo: 'lon',
    ten: 'Mua lại quán cà phê đang hoạt động',
    moTa: 'Chủ cũ về quê, sang lại 260 triệu. Sổ sách cho thấy lãi đều 18 tháng nay.',
    loai: 'kinh-doanh',
    donGia: tr(260),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(260),
    vay: 0,
    dongTien: tr(13),
  },
  {
    id: 'chuoi-may-ban-nuoc',
    quyMo: 'lon',
    ten: 'Chuỗi 10 máy bán nước tự động',
    moTa: 'Đặt ở 10 toà chung cư khác nhau. Trọn gói 150 triệu.',
    loai: 'kinh-doanh',
    donGia: tr(150),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(150),
    vay: 0,
    dongTien: tr(7.5),
  },
  {
    id: 'dat-nen-long-thanh',
    quyMo: 'lon',
    ten: 'Đất nền 100m² gần Long Thành',
    moTa: 'Giá 700 triệu, mua đứt bằng tiền mặt. Sổ đỏ riêng, đường bê tông.',
    loai: 'dat-nen',
    donGia: tr(700),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(700),
    vay: 0,
    dongTien: 0,
    canhBao: 'Không ra một đồng nào mỗi tháng. Chỉ lời khi có người mua lại.',
  },
  {
    id: 'dat-vuon-bao-loc',
    quyMo: 'lon',
    ten: 'Đất vườn 1000m² ở Bảo Lộc',
    moTa: 'Giá 450 triệu, mua đứt. Ai cũng nói vài năm nữa sẽ lên.',
    loai: 'dat-nen',
    donGia: tr(450),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(450),
    vay: 0,
    dongTien: 0,
    canhBao: 'Đất xa thành phố, có thể rất lâu mới có người hỏi mua.',
  },
  {
    id: 'dat-ven-bien',
    quyMo: 'lon',
    ten: 'Đất nền ven biển Phan Thiết',
    moTa: 'Giá 850 triệu, mua đứt. Môi giới nói sắp có dự án nghỉ dưỡng.',
    loai: 'dat-nen',
    donGia: tr(850),
    soLuongMin: 1,
    soLuongMax: 1,
    tienBoRa: tr(850),
    vay: 0,
    dongTien: 0,
    canhBao: 'Lời hứa của môi giới không phải là quy hoạch.',
  },
]

// ─── Thẻ Chợ Đời ───────────────────────────────────────────────────

export const CHO_DOI: TheChoDoi[] = [
  {
    id: 'cd-hpg-1',
    ten: 'Thép được giá trở lại',
    moTa: 'Xuất khẩu thép tăng mạnh. HPG được mua ở giá 38.000 một cổ phiếu.',
    apDung: ['co-phieu'],
    maThiTruong: 'HPG',
    giaBan: k(38),
  },
  {
    id: 'cd-hpg-2',
    ten: 'Sóng ngành thép',
    moTa: 'Nhà đầu tư đổ tiền vào nhóm thép. HPG lên 46.000 một cổ phiếu.',
    apDung: ['co-phieu'],
    maThiTruong: 'HPG',
    giaBan: k(46),
  },
  {
    id: 'cd-vnm',
    ten: 'Khối ngoại gom hàng tiêu dùng',
    moTa: 'Quỹ nước ngoài mua ròng cổ phiếu sữa. VNM lên 92.000 một cổ phiếu.',
    apDung: ['co-phieu'],
    maThiTruong: 'VNM',
    giaBan: k(92),
  },
  {
    id: 'cd-acb',
    ten: 'Ngân hàng báo lãi kỷ lục',
    moTa: 'Nhóm ngân hàng dẫn dắt thị trường. ACB lên 39.000 một cổ phiếu.',
    apDung: ['co-phieu'],
    maThiTruong: 'ACB',
    giaBan: k(39),
  },
  {
    id: 'cd-fpt',
    ten: 'Công nghệ dẫn sóng',
    moTa: 'Hợp đồng phần mềm ở Nhật tăng gấp đôi. FPT lên 195.000 một cổ phiếu.',
    apDung: ['co-phieu'],
    maThiTruong: 'FPT',
    giaBan: k(195),
  },
  {
    id: 'cd-shb',
    ten: 'Cổ phiếu giá rẻ được hô hào',
    moTa: 'Hội nhóm đẩy giá lên trong hai tuần. SHB lên 19.000 một cổ phiếu.',
    apDung: ['co-phieu'],
    maThiTruong: 'SHB',
    giaBan: k(19),
  },
  {
    id: 'cd-quy',
    ten: 'Quỹ mở tăng trưởng tốt',
    moTa: 'Quỹ báo hiệu suất năm 45%. Chứng chỉ quỹ được mua ở 55.000.',
    apDung: ['quy'],
    maThiTruong: 'QUY',
    giaBan: k(55),
  },
  {
    id: 'cd-vang-1',
    ten: 'Vàng lập đỉnh lịch sử',
    moTa: 'Người ta xếp hàng từ sáng sớm. Vàng nhẫn được mua vào 10.500.000 một chỉ.',
    apDung: ['vang'],
    maThiTruong: 'VANG',
    giaBan: tr(10.5),
  },
  {
    id: 'cd-vang-2',
    ten: 'Vàng vượt 12 triệu một chỉ',
    moTa: 'Kinh tế thế giới bất ổn, ai cũng đổ về vàng.',
    apDung: ['vang'],
    maThiTruong: 'VANG',
    giaBan: tr(12),
  },
  {
    id: 'cd-dat-1',
    ten: 'Sốt đất vùng ven',
    moTa: 'Môi giới về tận nơi hỏi mua. Mọi lô đất nền bán được gấp 1,8 lần giá mua.',
    apDung: ['dat-nen'],
    heSoGia: 1.8,
  },
  {
    id: 'cd-dat-2',
    ten: 'Công bố quy hoạch hạ tầng',
    moTa: 'Đường vành đai chạy ngang khu vực. Đất nền bán được gấp 2,3 lần.',
    apDung: ['dat-nen'],
    heSoGia: 2.3,
  },
  {
    id: 'cd-cho-thue-1',
    ten: 'Có người hỏi mua dãy trọ',
    moTa: 'Một cặp vợ chồng về hưu muốn mua bất động sản cho thuê. Trả giá gấp 1,4 lần.',
    apDung: ['cho-thue'],
    heSoGia: 1.4,
  },
  {
    id: 'cd-cho-thue-2',
    ten: 'Nhà đầu tư săn bất động sản dòng tiền',
    moTa: 'Nhóm đầu tư gom nhà cho thuê quanh khu công nghiệp. Trả gấp 1,6 lần.',
    apDung: ['cho-thue'],
    heSoGia: 1.6,
  },
  {
    id: 'cd-kinh-doanh-1',
    ten: 'Chuỗi lớn muốn mua lại cơ sở của bạn',
    moTa: 'Một chuỗi đang mở rộng, đề nghị mua lại gấp 1,9 lần số vốn bạn bỏ ra.',
    apDung: ['kinh-doanh'],
    heSoGia: 1.9,
  },
  {
    id: 'cd-kinh-doanh-2',
    ten: 'Đối tác đề nghị mua lại phần góp vốn',
    moTa: 'Người cùng góp vốn muốn ôm trọn, trả bạn gấp 1,5 lần.',
    apDung: ['kinh-doanh'],
    heSoGia: 1.5,
  },
  {
    id: 'cd-tram-lang',
    ten: 'Thị trường trầm lắng',
    moTa: 'Tháng này không ai hỏi mua gì cả. Ngồi im và giữ hàng.',
    apDung: [],
  },
  {
    id: 'cd-tra-gia-thap',
    ten: 'Người mua trả giá thấp',
    moTa: 'Có người hỏi mua bất động sản cho thuê nhưng chỉ trả nhỉnh hơn giá gốc.',
    apDung: ['cho-thue'],
    heSoGia: 1.05,
  },
]

// ─── Thẻ Tiêu Vặt ──────────────────────────────────────────────────

export const TIEU_VAT: TheChiTien[] = [
  { id: 'tv-dien-thoai', ten: 'Điện thoại đời mới vừa ra', moTa: 'Máy cũ vẫn chạy tốt, nhưng ai cũng đổi rồi.', soTien: tr(22), batBuoc: false },
  { id: 'tv-dam-cuoi', ten: 'Đám cưới đứa bạn thân', moTa: 'Không đi thì mất tình, mà đi thì mất tiền.', soTien: tr(2), batBuoc: true },
  { id: 'tv-sinh-nhat', ten: 'Sinh nhật, đãi cả nhóm một bữa', moTa: 'Lỡ hứa từ năm ngoái rồi.', soTien: tr(1.5), batBuoc: false },
  { id: 'tv-quan-ao', ten: 'Sắm đồ mới cho mùa hè', moTa: 'Sale 50%, mua hai tặng một, không mua thì phí.', soTien: tr(1.8), batBuoc: false },
  { id: 'tv-du-lich', ten: 'Chuyến du lịch Đà Nẵng bốn ngày', moTa: 'Cả nhóm đã chốt lịch, giờ rút ra thì kỳ.', soTien: tr(9), batBuoc: false },
  { id: 'tv-tivi', ten: 'Đổi tivi 55 inch cho phòng khách', moTa: 'Tivi cũ vẫn xem được, chỉ là hơi nhỏ.', soTien: tr(15), batBuoc: false },
  { id: 'tv-ban-ghe', ten: 'Ghế công thái học và bàn nâng hạ', moTa: 'Đầu tư cho sức khoẻ, bạn tự nhủ vậy.', soTien: tr(8), batBuoc: false },
  { id: 'tv-do-xe', ten: 'Độ lại xe cho ngầu', moTa: 'Bọc yên, đổi vành, dán decal. Chạy vẫn vậy nhưng nhìn khác.', soTien: tr(4), batBuoc: false },
  { id: 'tv-gio-ong', ten: 'Giỗ ông nội, gửi tiền về quê', moTa: 'Việc này thì không thể tính toán.', soTien: tr(3), batBuoc: true },
  { id: 'tv-concert', ten: 'Vé concert cho cả nhà', moTa: 'Mở bán lúc 12 giờ đêm, bạn thức canh mua bằng được.', soTien: tr(6), batBuoc: false },
  { id: 'tv-khoa-hoc', ten: 'Khoá học online đang giảm giá', moTa: 'Mua rồi để đó, nhưng cảm giác mua là đã tiến bộ.', soTien: tr(2.5), batBuoc: false },
  { id: 'tv-may-game', ten: 'Máy chơi game đời mới', moTa: 'Làm cả năm rồi, thưởng cho mình một cái.', soTien: tr(12), batBuoc: false },
]

// ─── Thẻ Giông Bão ─────────────────────────────────────────────────

export const GIONG_BAO: TheChiTien[] = [
  { id: 'gb-xe-hong', ten: 'Xe hỏng hộp số', moTa: 'Thợ báo giá xong bạn ngồi im mất mấy phút.', soTien: tr(7), batBuoc: true },
  { id: 'gb-ba-benh', ten: 'Ba bị tai biến nhẹ', moTa: 'Viện phí, thuốc men, và những đêm không ngủ.', soTien: tr(15), batBuoc: true, laYTe: true },
  { id: 'gb-vo-man-hinh', ten: 'Điện thoại rơi vỡ màn hình', moTa: 'Thay màn chính hãng gần bằng nửa cái máy.', soTien: tr(3.5), batBuoc: true },
  { id: 'gb-phat-nguoi', ten: 'Phạt nguội và bảo hiểm hết hạn', moTa: 'Nhận thông báo mới biết mình vượt đèn đỏ từ ba tháng trước.', soTien: tr(2.5), batBuoc: true },
  { id: 'gb-ngap-nha', ten: 'Mưa lớn ngập nhà', moTa: 'Nước lên tới đầu gối, đồ đạc hư gần hết.', soTien: tr(9), batBuoc: true },
  { id: 'gb-con-om', ten: 'Con ốm nằm viện một tuần', moTa: 'Nghỉ làm chăm con, vừa mất lương vừa tốn viện phí.', soTien: tr(8), batBuoc: true, laYTe: true },
  { id: 'gb-khach-tro-bo-tron', ten: 'Khách thuê trọ bỏ trốn', moTa: 'Mất tiền nhà mấy tháng, phòng còn phải sửa lại.', soTien: tr(10), batBuoc: true },
  { id: 'gb-bi-lua', ten: 'Bị dụ vào sàn đầu tư lãi 30% một tháng', moTa: 'Rút được hai lần đầu, tới lần thứ ba thì sàn sập.', soTien: tr(12), batBuoc: true },
  { id: 'gb-cat-thuong', ten: 'Công ty cắt thưởng cuối năm', moTa: 'Nhưng quà Tết hai bên nội ngoại thì vẫn phải lo.', soTien: tr(6), batBuoc: true },
  { id: 'gb-laptop-chay', ten: 'Laptop cháy nguồn', moTa: 'Không có máy thì không làm được việc, phải mua ngay.', soTien: tr(12), batBuoc: true },
  { id: 'gb-mat-vi', ten: 'Mất ví', moTa: 'Mất tiền mặt, mất giấy tờ, mất cả buổi đi làm lại.', soTien: tr(4), batBuoc: true },
  { id: 'gb-nha-dot', ten: 'Mái nhà dột, phải chống thấm lại', moTa: 'Thợ nói làm nửa vời thì năm sau dột tiếp.', soTien: tr(9), batBuoc: true },
]

// ─── Thẻ Nghĩa Tình ────────────────────────────────────────────────

export const NGHIA_TINH = {
  ten: 'Nghĩa Tình',
  moTa:
    'Có người ngỏ lời nhờ giúp: góp vào quỹ mổ tim cho trẻ em, hoặc gom quà cho bà con vùng lũ. ' +
    'Góp một phần mười tiền mặt đang có, ba lượt kế tiếp bạn được đổ hai xúc xắc, đi nhanh hơn hẳn.',
  tyLe: 0.1,
  soLuotThuong: 3,
}

// ─── Thẻ Thêm Miệng Ăn / Mất Việc ──────────────────────────────────

export const THEM_MIENG_AN = {
  ten: 'Thêm Miệng Ăn',
  moTa: 'Nhà có tin vui. Từ tháng này chi phí mỗi tháng tăng thêm 3 triệu.',
  soConToiDa: 3,
}

export const MAT_VIEC = {
  ten: 'Mất Việc',
  moTa:
    'Công ty cắt giảm nhân sự. Bạn nghỉ một lượt, không có lương nhưng chi phí thì vẫn ' +
    'phải trả đủ. May là có đóng bảo hiểm thất nghiệp, được trợ cấp một phần trong lúc chờ việc mới.',
  soLuotNghi: 1,
}

// ─── Tiện ích ──────────────────────────────────────────────────────

/** 15.000.000 → "15 tr" · 1.600.000.000 → "1,6 tỷ" · 550.000 → "550 ng" */
export function dinhDangTien(n: number): string {
  const am = n < 0
  const v = Math.abs(n)
  let s: string
  if (v >= 1_000_000_000) s = `${lamTron(v / 1_000_000_000)} tỷ`
  else if (v >= 1_000_000) s = `${lamTron(v / 1_000_000)} tr`
  else if (v >= 1_000) s = `${lamTron(v / 1_000)} ng`
  else s = String(Math.round(v))
  return (am ? '-' : '') + s
}

function lamTron(x: number): string {
  const r = Math.round(x * 10) / 10
  return String(Number.isInteger(r) ? r : r).replace('.', ',')
}

export const MAU_NGUOI_CHOI = ['#C0390E', '#1D6FA4', '#88860B', '#7A3FA0']
export const TEN_MAY = ['Hùng "ôm đất"', 'Trang "chị đại chứng khoán"', 'Bảo "vua trà sữa"']
