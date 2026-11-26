import type { SanPhamVay, TheDoiNguoi } from './types'

// ═══════════════════════════════════════════════════════════════════
// ĐỜI SỐNG: cột mốc theo tuổi và ngân hàng cho vay.
// Tách khỏi data.ts cho dễ đọc, vì đây là phần nội dung dài nhất.
// ═══════════════════════════════════════════════════════════════════

const tr = (n: number) => n * 1_000_000

/** Hai cột mốc đời người phải cách nhau ít nhất ngần này tháng. */
export const KHOANG_CACH_MOC = 9

// ─── Cột mốc đời người ─────────────────────────────────────────────
// Những thẻ này không phụ thuộc xúc xắc. Chúng đến theo tuổi, giống
// ngoài đời: tới tuổi là chuyện tới, mình chỉ được chọn cách xử lý.

export const DOI_NGUOI: TheDoiNguoi[] = [
  {
    id: 'hoc-them',
    ten: 'Có nên học thêm cái nghề nữa không',
    moTa:
      'Chỗ làm mở lớp chứng chỉ buổi tối. Học xong thì làm được việc khó hơn, lương khá hơn. ' +
      'Mà học phí phải bỏ ra ngay, còn lương thì mấy tháng sau mới lên.',
    tuoiToiThieu: 27,
    luaChon: [
      {
        nhan: 'Đăng ký học',
        moTa: 'Bỏ ra 30 triệu và mấy tháng tối nào cũng bận',
        tienMat: -tr(30),
        luong: tr(5),
        ketQua: 'Học xong, bạn được giao việc khó hơn và lương lên 5 triệu mỗi tháng.',
      },
      {
        nhan: 'Để dành tiền đó',
        moTa: 'Giữ 30 triệu lại, đi làm như cũ',
        ketQua: 'Bạn giữ được tiền. Đồng nghiệp đi học thì năm sau lên chức.',
      },
    ],
  },
  {
    id: 'cuoi',
    ten: 'Cưới',
    moTa:
      'Hai bên gia đình đã gặp nhau. Giờ chỉ còn một câu hỏi rất thực tế: làm đám tới đâu.',
    tuoiToiThieu: 27,
    canChuaCuoi: true,
    luaChon: [
      {
        nhan: 'Làm đám lớn',
        moTa: 'Bốn trăm khách, nhà hàng trung tâm, 90 triệu',
        tienMat: -tr(90),
        cuoi: true,
        luong: tr(4),
        chiPhi: [{ ten: 'Chi phí gia đình', soTien: tr(2.5) }],
        ketQua:
          'Đám cưới đẹp, ai cũng khen. Tiền mừng bù được một phần, phần còn lại là của bạn. Nhà có thêm một người đi làm.',
      },
      {
        nhan: 'Làm gọn',
        moTa: 'Hai họ và bạn thân, 25 triệu',
        tienMat: -tr(25),
        cuoi: true,
        luong: tr(4),
        chiPhi: [{ ten: 'Chi phí gia đình', soTien: tr(2.5) }],
        ketQua:
          'Cưới xong vẫn còn tiền trong túi. Vài người họ hàng nói ra nói vào rồi cũng thôi.',
      },
    ],
  },
  {
    id: 'sinh-con-dau',
    ten: 'Nhà sắp có thêm người',
    moTa:
      'Hai vợ chồng ngồi tính. Có con bây giờ thì vui, mà cũng là thêm một khoản cố định suốt mười tám năm.',
    tuoiToiThieu: 28,
    canDaCuoi: true,
    luaChon: [
      {
        nhan: 'Sinh con',
        moTa: 'Chi phí nuôi con 3 triệu mỗi tháng',
        themCon: 1,
        ketQua: 'Nhà có tiếng trẻ con. Bảng chi phí của bạn cũng dài thêm một dòng.',
      },
      {
        nhan: 'Chờ thêm vài năm',
        moTa: 'Lo cho vững tài chính đã',
        ketQua: 'Hai vợ chồng thống nhất chờ. Ba mẹ hai bên hỏi hoài, bạn cứ cười trừ.',
      },
    ],
  },
  {
    id: 'thang-chuc',
    ten: 'Được đề bạt lên quản lý',
    moTa:
      'Vị trí mới lương cao hơn hẳn. Kèm theo là phải ở gần trung tâm, ăn mặc khác đi, tiếp khách nhiều hơn.',
    tuoiToiThieu: 30,
    luaChon: [
      {
        nhan: 'Nhận vị trí quản lý',
        moTa: 'Lương thêm 9 triệu, chi phí lối sống thêm 6 triệu',
        luong: tr(9),
        chiPhi: [{ ten: 'Lối sống của người quản lý', soTien: tr(6) }],
        ketQua:
          'Danh thiếp đẹp hơn, thu nhập cao hơn, mà cuối tháng dư ra không nhiều hơn bao nhiêu.',
      },
      {
        nhan: 'Ở lại vị trí cũ',
        moTa: 'Lương thêm 4 triệu, không phát sinh gì',
        luong: tr(4),
        ketQua: 'Bạn từ chối ghế quản lý. Sếp tăng lương giữ chân, và bạn tiêu vẫn như cũ.',
      },
    ],
  },
  {
    id: 'doi-viec-thanh-pho',
    ten: 'Lời mời từ thành phố lớn',
    moTa:
      'Một công ty ở Sài Gòn gọi. Lương gấp rưỡi, nhưng tiền nhà và tiền ăn ở đó cũng gấp rưỡi.',
    tuoiToiThieu: 29,
    luaChon: [
      {
        nhan: 'Khăn gói lên đường',
        moTa: 'Lương thêm 8 triệu, chi phí sống thêm 5 triệu',
        luong: tr(8),
        chiPhi: [{ ten: 'Chênh lệch chi phí thành phố lớn', soTien: tr(5) }],
        ketQua: 'Bạn đi. Thu nhập lên thật, và tiền nhà cũng lên thật.',
      },
      {
        nhan: 'Ở lại chỗ cũ',
        moTa: 'Gần nhà, gần ba mẹ',
        ketQua: 'Bạn ở lại. Vài năm sau vẫn có người nhắc chuyện này trong bữa nhậu.',
      },
    ],
  },
  {
    id: 'startup',
    ten: 'Bạn cũ rủ về làm startup',
    moTa:
      'Lương thấp hơn chỗ hiện tại, bù lại được chia cổ phần. Cổ phần thì chưa bán được cho ai lúc này.',
    tuoiToiThieu: 28,
    luaChon: [
      {
        nhan: 'Nhảy việc, nhận cổ phần',
        moTa: 'Lương giảm 4 triệu, đổi lấy phần vốn 150 triệu',
        luong: -tr(4),
        taiSanTang: {
          ten: 'Cổ phần startup của bạn cũ',
          loai: 'kinh-doanh',
          giaTri: tr(150),
          dongTien: 0,
        },
        ketQua: 'Bạn có tên trong danh sách cổ đông. Nó chỉ thành tiền khi có người mua lại.',
      },
      {
        nhan: 'Ở lại chỗ ổn định',
        moTa: 'Lương đều, ngủ ngon',
        ketQua: 'Bạn từ chối. Ba năm sau công ty đó vẫn chưa có lãi.',
      },
    ],
  },
  {
    id: 'ba-me-nghi-huu',
    ten: 'Ba mẹ nghỉ hưu',
    moTa: 'Lương hưu không đủ sống. Ba mẹ không nói ra nhưng bạn biết.',
    tuoiToiThieu: 33,
    luaChon: [
      {
        nhan: 'Gửi tiền đều mỗi tháng',
        moTa: 'Thêm 3 triệu vào chi phí hàng tháng',
        chiPhi: [{ ten: 'Phụng dưỡng ba mẹ', soTien: tr(3) }],
        ketQua: 'Tháng nào bạn cũng chuyển khoản. Đây là khoản bạn sẽ không bao giờ cắt.',
      },
      {
        nhan: 'Đưa một khoản lớn để ba mẹ tự lo',
        moTa: 'Đưa 130 triệu một lần',
        tienMat: -tr(130),
        ketQua:
          'Ba mẹ gửi tiết kiệm lấy lãi tiêu dần. Dòng tiền tháng của bạn không bị đụng tới.',
      },
    ],
  },
  {
    id: 'con-vao-lop-1',
    ten: 'Con vào lớp một',
    moTa: 'Cả xóm bàn chuyện trường lớp. Ai cũng có ý kiến, mà tiền thì bạn trả.',
    tuoiToiThieu: 32,
    canCoCon: true,
    luaChon: [
      {
        nhan: 'Trường công gần nhà',
        moTa: 'Học phí và học thêm 1,5 triệu mỗi tháng',
        chiPhi: [{ ten: 'Học phí của con', soTien: tr(1.5) }],
        ketQua: 'Con đi bộ đi học được. Bạn ngủ yên hơn khi nhìn bảng chi phí.',
      },
      {
        nhan: 'Trường tư song ngữ',
        moTa: 'Học phí 6 triệu mỗi tháng',
        chiPhi: [{ ten: 'Học phí trường tư', soTien: tr(6) }],
        ketQua: 'Con nói tiếng Anh tốt. Đích tự do của bạn vừa lùi ra xa thêm một quãng.',
      },
    ],
  },
  {
    id: 'mua-nha-o',
    ten: 'Mua nhà để ở',
    moTa:
      'Ở thuê mãi cũng chán. Nhưng nhà để ở không đẻ ra tiền, nó chỉ đổi tiền thuê thành tiền trả góp.',
    tuoiToiThieu: 33,
    luaChon: [
      {
        nhan: 'Mua căn hộ để ở',
        moTa: 'Đóng trước 300 triệu, trả góp 8 triệu mỗi tháng, thôi trả tiền thuê',
        tienMat: -tr(300),
        boChiPhiNha: true,
        chiPhi: [{ ten: 'Trả góp căn hộ đang ở', soTien: tr(8) }],
        ketQua:
          'Bạn có nhà riêng. Nó không sinh ra đồng nào, nhưng cuối tuần không ai đuổi bạn đi.',
      },
      {
        nhan: 'Tiếp tục ở thuê',
        moTa: 'Giữ tiền để mua thứ đẻ ra tiền',
        ketQua: 'Bạn ở thuê thêm vài năm nữa và dồn tiền vào tài sản có dòng tiền.',
      },
    ],
  },
  {
    id: 'thua-ke-dat',
    ten: 'Chia đất của ông bà',
    moTa: 'Mảnh đất ở quê được chia. Muốn đứng tên thì phải đưa lại tiền cho anh chị em.',
    tuoiToiThieu: 38,
    luaChon: [
      {
        nhan: 'Nhận đất, chia tiền cho anh chị',
        moTa: 'Đưa ra 100 triệu, nhận mảnh đất trị giá 400 triệu',
        tienMat: -tr(100),
        taiSanTang: {
          ten: 'Đất ông bà để lại ở quê',
          loai: 'dat-nen',
          giaTri: tr(400),
          dongTien: 0,
        },
        ketQua: 'Sổ đỏ đứng tên bạn. Đất nằm đó chờ ngày có người hỏi mua.',
      },
      {
        nhan: 'Nhường cho anh chị em',
        moTa: 'Giữ tiền mặt, giữ luôn hoà khí',
        ketQua: 'Bạn nhường. Giỗ chạp năm nào cả nhà cũng vui vẻ.',
      },
    ],
  },
  {
    id: 'sinh-con-thu-hai',
    ten: 'Có nên sinh đứa nữa không',
    moTa: 'Đứa đầu đã lớn. Ba mẹ hai bên giục có anh có em cho vui cửa vui nhà.',
    tuoiToiThieu: 34,
    canDaCuoi: true,
    canCoCon: true,
    luaChon: [
      {
        nhan: 'Sinh thêm một đứa',
        moTa: 'Thêm 3 triệu chi phí mỗi tháng',
        themCon: 1,
        ketQua: 'Nhà đông hơn, vui hơn, và tốn hơn.',
      },
      {
        nhan: 'Dừng lại ở một đứa',
        moTa: 'Dồn sức lo cho đứa đang có',
        ketQua: 'Hai vợ chồng quyết dừng. Ba mẹ hai bên nói vài câu rồi thôi.',
      },
    ],
  },
  {
    id: 'suc-khoe-40',
    ten: 'Kết quả khám sức khoẻ',
    moTa:
      'Bác sĩ khoanh đỏ mấy chỉ số. Chưa nguy hiểm, nhưng nhắc bạn rằng cơ thể cũng có tuổi.',
    tuoiToiThieu: 40,
    luaChon: [
      {
        nhan: 'Mua bảo hiểm sức khoẻ',
        moTa: '1,5 triệu mỗi tháng, các cú y tế sau này nhẹ đi một nửa',
        chiPhi: [{ ten: 'Bảo hiểm sức khoẻ', soTien: tr(1.5) }],
        muaBaoHiem: true,
        ketQua: 'Từ giờ mỗi lần nhà có người nằm viện, bạn chỉ trả một nửa.',
      },
      {
        nhan: 'Thôi, mình còn khoẻ',
        moTa: 'Không tốn đồng nào lúc này',
        ketQua: 'Bạn cất tờ kết quả vào ngăn kéo. Hy vọng là không cần tới nó.',
      },
    ],
  },
  {
    id: 'con-vao-dai-hoc',
    ten: 'Con vào đại học',
    moTa: 'Mười tám năm trôi qua nhanh thật. Giờ là khoản chi lớn nhất từ trước tới nay.',
    tuoiToiThieu: 46,
    canCoCon: true,
    luaChon: [
      {
        nhan: 'Học trong nước',
        moTa: 'Bốn năm học phí và sinh hoạt, 160 triệu',
        tienMat: -tr(160),
        ketQua: 'Con học ở thành phố, cuối tuần vẫn về nhà ăn cơm.',
      },
      {
        nhan: 'Cho con đi du học',
        moTa: 'Gom hết 600 triệu, thiếu thì phải vay',
        tienMat: -tr(600),
        ketQua: 'Bạn tiễn con ở sân bay. Về nhà mở app ngân hàng ra nhìn rất lâu.',
      },
    ],
  },
  {
    id: 'cha-me-gia-yeu',
    ten: 'Ba mẹ yếu hẳn',
    moTa:
      'Không tự lo được nữa. Không có lựa chọn nào là không tốn tiền, chỉ có tốn kiểu nào.',
    tuoiToiThieu: 50,
    luaChon: [
      {
        nhan: 'Đón ba mẹ về ở cùng',
        moTa: 'Thêm 4 triệu mỗi tháng',
        chiPhi: [{ ten: 'Chăm sóc ba mẹ', soTien: tr(4) }],
        ketQua: 'Nhà chật hơn nhưng bữa cơm đông người. Chi phí tháng dày thêm.',
      },
      {
        nhan: 'Thuê người chăm ở quê',
        moTa: 'Thêm 6,5 triệu mỗi tháng',
        chiPhi: [{ ten: 'Thuê người chăm ba mẹ', soTien: tr(6.5) }],
        ketQua: 'Bạn gửi tiền đều và về thăm cuối tuần. Tốn hơn, và bạn biết là tốn hơn.',
      },
    ],
  },
]

// ─── Ngân hàng ─────────────────────────────────────────────────────

/** Tổng tiền trả nợ mỗi tháng không được vượt phần này của tổng thu nhập. */
export const TY_LE_TRA_NO_TOI_DA = 0.45

/** Dưới điểm này thì mọi hồ sơ vay đều bị từ chối. */
export const DIEM_TIN_DUNG_TOI_THIEU = 40
export const DIEM_TIN_DUNG_BAN_DAU = 70

/** Vay theo bội số 5 triệu cho gọn. */
export const BUOC_VAY = tr(5)

export const SAN_PHAM_VAY: SanPhamVay[] = [
  {
    id: 'tin-chap',
    ten: 'Vay tín chấp',
    moTa: 'Không cần tài sản bảo đảm, duyệt trong ngày. Đổi lại lãi cao nhất và kỳ hạn ngắn nhất.',
    laiSuatThang: 0.017,
    boiSo: 5,
    canCu: 'luong',
    dieuKien: 'Hạn mức bằng 5 tháng lương · kỳ hạn 4 năm',
    kyHanThang: 48,  // 4 năm
  },
  {
    id: 'kinh-doanh',
    ten: 'Vay kinh doanh',
    moTa: 'Ngân hàng không nhìn lương, họ nhìn dòng tiền mà tài sản của bạn đang tạo ra.',
    laiSuatThang: 0.013,
    boiSo: 10,
    canCu: 'thu-nhap-thu-dong',
    dieuKien: 'Hạn mức bằng 10× thu nhập thụ động · kỳ hạn 7 năm',
    kyHanThang: 84,  // 7 năm
  },
  {
    id: 'the-chap',
    ten: 'Vay thế chấp',
    moTa: 'Lãi thấp nhất, kỳ hạn dài nhất. Cần bất động sản đứng tên bạn để bảo đảm.',
    laiSuatThang: 0.0105,
    boiSo: 0.6,
    canCu: 'gia-tri-bat-dong-san',
    dieuKien: 'Hạn mức bằng 60% giá trị BĐS · kỳ hạn 15 năm',
    kyHanThang: 180,  // 15 năm
  },
]
