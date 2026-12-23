const arrangement21 = [1, 6, 4, 3, 2, 5, 9, 11, 0, 7, 8, 10];
const NM = [
  'Nguyễn Văn Hùng',
  'Trần Thị Mai',
  'Lê Quốc Bảo',
  'Phạm Minh Tuấn',
  'Hoàng Thu Hà',
  'Vũ Đức Anh',
  'Đặng Thị Lan',
  'Bùi Văn Nam',
  'Ngô Thanh Sơn',
  'Đỗ Hải Yến',
  'Phan Quang Huy',
  'Lý Gia Bảo',
  'Trương Văn Kiên',
  'Dương Thị Hoa',
  'Hồ Minh Khoa',
  'Võ Thị Ngọc',
  'Đinh Công Thành',
  'Mai Xuân Trường',
  'Tạ Thị Thảo',
  'Lâm Văn Phúc',
  'Châu Bảo Ngọc',
  'Cao Đình Long',
  'Kiều Thu Trang',
  'Huỳnh Tấn Phát',
  'Thái Hữu Nghĩa',
  'Lưu Khánh Linh',
  'Quách Văn Dũng',
  'Tô Mỹ Linh',
];
const P = {
  Nhớt: 90000,
  'Lọc gió': 60000,
  'Bố thắng': 120000,
  Bugi: 50000,
  Lốp: 450000,
  'Sên nhông dĩa': 380000,
  'Ắc quy': 420000,
  'Dầu hộp số': 70000,
};
const JT = {
  oil: [
    'Thay nhớt & lọc gió',
    [
      ['Nhớt', 1],
      ['Lọc gió', 1],
    ],
    80000,
  ],
  brake: ['Thay bố thắng', [['Bố thắng', 1]], 100000],
  plug: ['Thay bugi, vệ sinh kim phun', [['Bugi', 1]], 120000],
  tire: ['Thay lốp sau', [['Lốp', 1]], 60000],
  chain: ['Thay sên nhông dĩa', [['Sên nhông dĩa', 1]], 90000],
  batt: ['Thay ắc quy', [['Ắc quy', 1]], 50000],
  full: [
    'Bảo dưỡng tổng quát',
    [
      ['Nhớt', 1],
      ['Lọc gió', 1],
      ['Dầu hộp số', 1],
      ['Bugi', 1],
    ],
    150000,
  ],
};
const BK_N = [
  'Honda Vision',
  'Yamaha Exciter',
  'Honda Winner X',
  'Suzuki Raider',
  'Kawasaki Z400',
  'Honda SH 150i',
  'Yamaha NVX',
  'Honda Air Blade',
];
NM.push(
  'Nguyễn Đăng Mạnh Tuấn',
  'Lê Minh Trí',
  'Hoàng Gia Hân',
  'Trần Thái Bảo',
  'Nguyễn Khánh Chi',
  'Đỗ Quang Hải',
  'Lý Thanh Sơn',
  'Phan Trung Kiên',
);
BK_N.unshift('Yamaha R3', 'Honda CBR500R', 'Kawasaki Ninja 300');
BK_N.push('REVORA Classic 250', 'REVORA Trail 650', 'REVORA Heritage 900');
BK_N.push(
  'Yamaha R15 V4',
  'Kawasaki ZX-25R',
  'Honda CBR250RR',
  'Yamaha MT-03',
  'KTM Duke 390',
  'BMW S 1000 RR',
  'Honda Rebel 500',
  'REVORA Rally X',
  'REVORA Volt S',
  'REVORA Café 450',
);
JT.wash = ['Rửa xe & detailing', [], 130000];
JT.check = ['Kiểm tra tổng thể', [], 100000];
// Một bảng màu chung cho vật liệu, nội thất, bảng chỉ dẫn và đồng phục.
const finishes = [
  ['Xanh biển', '#147afb', '#c6e4ff'],
  ['Vàng mật ong', '#f5ae1d', '#fce6af'],
  ['Đỏ anh đào', '#d92652', '#ffd1d8'],
  ['Hồng sen', '#eb489c', '#ffd7ef'],
  ['Cam san hô', '#fc6937', '#ffd7bd'],
  ['Xanh ngọc bích', '#0cb581', '#b7f1d7'],
  ['Tím phong lan', '#af55ec', '#ead2ff'],
  ['Xanh lam ngọc', '#009aa8', '#9ae1dc'],
  ['Đỏ lửa', '#f23927', '#ffbda7'],
  ['Chàm', '#6450d8', '#d1caff'],
  ['Xanh thiên thanh', '#00b8f0', '#adebff'],
  ['Xanh lá mạ', '#75b620', '#dcf3a2'],
  ['Hổ phách', '#ff8614', '#ffe09f'],
  ['Xanh cô ban', '#364fde', '#b9ccff'],
  ['Ngọc lam', '#00bfb2', '#a2ebdd'],
  ['Cam đồng', '#ef5921', '#ffd4af'],
  ['Tím mận', '#a535e9', '#edcbff'],
  ['Lam đại dương', '#007bc7', '#bfe9ff'],
  ['Xanh bạc hà', '#09ab73', '#bbf1db'],
  ['Vàng nghệ', '#eda900', '#ffecab'],
].map(([name, paint, tile]) => {
  const mix = (x, y, t) =>
    '#' +
    [1, 3, 5]
      .map((k) =>
        Math.round(parseInt(x.slice(k, k + 2), 16) * (1 - t) + parseInt(y.slice(k, k + 2), 16) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  return {
    name,
    paint,
    tile,
    base: parseInt(paint.slice(1), 16),
    edge: mix(tile, paint, 0.24),
    deep: mix(paint, '#0a162c', 0.51),
    glow: mix(paint, '#ffffff', 0.37),
  };
});
// Khu vực, biển trên sàn, biểu tượng, màu, trợ lý, nhiệm vụ, chuyên môn, nghiệp vụ riêng
const zones = [
  [
    'Lễ tân & tiếp nhận',
    'Lễ tân',
    'BellRing',
    '#0976da',
    'Lễ tân',
    'Nhận xe, lập phiếu và hẹn giờ bàn giao.',
    'Trưởng lễ tân|Cố vấn dịch vụ|Điều phối lịch hẹn',
    'Lập phiếu tiếp nhận',
    'new',
  ],
  [
    'Ban giám đốc',
    'Điều hành',
    'Crown',
    '#a46509',
    'Giám đốc',
    'Giám sát hiệu suất, điều hành và tổ chức họp liên phòng ban.',
    'Giám đốc|Quản lý vận hành|Thư ký cuộc họp',
    'Họp điều phối',
    'meeting',
  ],
  [
    'Kinh doanh',
    'Showroom',
    'BriefcaseBusiness',
    '#385bde',
    'Kinh doanh',
    'Tư vấn xe, bán gói dịch vụ và theo dõi báo giá.',
    'Trưởng kinh doanh|Tư vấn phụ kiện|Tư vấn dịch vụ',
    'Tư vấn gói dịch vụ',
    'sale',
  ],
  [
    'CSKH & bảo hành',
    'CSKH',
    'Headset',
    '#bf428a',
    'CRM',
    'Giao xe, lưu lịch sử và xử lý yêu cầu bảo hành.',
    'Trưởng CSKH|Chuyên viên bảo hành|Tổng đài viên',
    'Hồ sơ khách hàng',
    'crm',
  ],
  [
    'Marketing',
    'Marketing',
    'Megaphone',
    '#cd4b29',
    'Marketing',
    'Điều chỉnh ưu đãi và mô phỏng chiến dịch tìm khách mới.',
    'Trưởng marketing|Chuyên viên nội dung|Phân tích thị trường',
    'Chạy chiến dịch',
    'campaign',
  ],
  [
    'Tài chính & kế toán',
    'Kế toán',
    'Wallet',
    '#008464',
    'Tài chính',
    'Báo giá, thu tiền, theo dõi chi phí và thuế giả lập.',
    'Kế toán trưởng|Thu ngân|Kế toán công nợ',
    'Sổ thu chi & thuế',
    'finance',
  ],
  [
    'Phòng nhân sự',
    'Nhân sự',
    'UsersRound',
    '#894ccd',
    'Nhân sự',
    'Quản lý ca trực, nghỉ giữa ca và đào tạo chuyên môn.',
    'Trưởng nhân sự|Điều phối ca|Chuyên viên đào tạo',
    'Đào tạo nhân viên',
    'training',
  ],
  [
    'Chẩn đoán kỹ thuật',
    'Chẩn đoán',
    'Activity',
    '#007f95',
    'Kỹ thuật',
    'Kiểm tra tình trạng xe và chọn chuyên môn phù hợp.',
    'Kỹ sư chẩn đoán|Kỹ sư điện tử|Kỹ sư cơ khí',
    'Kiểm tra tổng thể',
    'check',
  ],
  [
    'Xưởng sửa chữa',
    'Sửa chữa',
    'Wrench',
    '#d66112',
    'Xưởng',
    'Phân tuyến sửa chữa theo động cơ, điện và gầm.',
    'Thợ máy & động cơ|Thợ điện & điện tử|Thợ gầm, phanh & lốp',
    'Phân công sửa chữa',
    'workshop',
  ],
  [
    'Kho phụ tùng',
    'Kho',
    'Boxes',
    '#6846db',
    'Thủ kho',
    'Xuất vật tư theo phiếu, kiểm kê và cảnh báo thiếu hàng.',
    'Thủ kho|Nhân viên xuất nhập|Kiểm kê viên',
    'Quản lý tồn kho',
    'stock',
  ],
  [
    'Rửa xe & detailing',
    'Chăm sóc xe',
    'Droplets',
    '#0086b1',
    'Detailing',
    'Rửa, làm sạch và chăm sóc bề mặt trước khi trả xe.',
    'Tổ trưởng chăm sóc xe|Kỹ thuật viên rửa xe|Chuyên viên detailing',
    'Nhận xe detailing',
    'wash',
  ],
  [
    'Kiểm định chất lượng',
    'Kiểm định',
    'ShieldCheck',
    '#038767',
    'Kiểm định',
    'Kiểm tra chất lượng trước khi bàn giao, theo dõi xe làm lại.',
    'Trưởng kiểm định|Kiểm soát chất lượng|Kiểm tra an toàn',
    'Hồ sơ kiểm định',
    'quality',
  ],
].map(([name, short, icon, color, agent, desc, roles, action, act], id) => ({
  id,
  name,
  short,
  icon,
  color: finishes[id].paint,
  agent,
  desc,
  roles: roles.split('|'),
  action,
  act,
}));
[NM[3], NM[28]] = [NM[28], NM[3]];
const staff = NM.map((name, i) => ({
  id: i,
  name,
  z: Math.floor(i / 3),
  role: zones[Math.floor(i / 3)].roles[i % 3],
}));
const services = Object.keys(JT),
  parts = Object.keys(P),
  speedList = [1, 2, 4, 10, 0.5];
const steps = [
  [0, 'Tiếp nhận'],
  [7, 'Chẩn đoán'],
  [2, 'Báo giá'],
  [9, 'Xuất kho'],
  [8, 'Sửa chữa'],
  [10, 'Chăm sóc xe'],
  [11, 'Kiểm định'],
  [5, 'Thanh toán'],
  [3, 'Bàn giao'],
];
const routes = { wash: [0, 2, 5, 6, 7, 8], check: [0, 1, 2, 6, 7, 8] };
const pad = (n) => String(n).padStart(2, '0'),
  cash = (n) => Math.round(n).toLocaleString('vi-VN') + ' ₫',
  choose = (a) => a[Math.floor(Math.random() * a.length)],
  dateKey = () => {
    let d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  },
  stamp = () => new Date().toLocaleTimeString('vi-VN', { hour12: false }),
  month = () => dateKey().slice(0, 7);
const cost = (k) => JT[k][2] + JT[k][1].reduce((t, [p, n]) => t + P[p] * n, 0);
const escapeHTML = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const key = typeof Access !== 'undefined' && Access ? 'revora.v11.' + Access.user.id : 'revora.moto.local.v1';
const equipmentNames = {
  7: ['Bàn nâng mô tô', 'Máy quét điện tử'],
  8: ['Bàn nâng mô tô'],
  10: ['Bệ rửa xe'],
  11: ['Bệ kiểm định', 'Máy quét điện tử'],
};

// Tổ chuyên trách tại xưởng. Mã nhân viên cũ được giữ nguyên để đọc lại hồ sơ đã lưu.
const industrialTeams = [
  [
    8,
    'Xưởng A · Đại tu động cơ',
    ['Nguyễn Hữu Lộc', 'Kỹ thuật viên đại tu'],
    ['Tạ Đức Huy', 'Giám sát chuyển động cơ'],
    ['Lê An Nhiên', 'Vận hành cầu trục'],
  ],
  [
    11,
    'Xưởng B · Lắp ráp mô tô',
    ['Ngô Minh Khôi', 'Thợ lắp ráp'],
    ['Phan Hồng Anh', 'Kiểm tra hoàn thiện'],
    ['Đỗ Khánh Nam', 'Vận hành bàn nâng'],
  ],
  [
    9,
    'Xưởng C · Kho vận phụ tùng',
    ['Đào Bảo Châu', 'Kiểm nhận phụ tùng'],
    ['Trịnh Tuấn Kiệt', 'Điều phối xuất kho'],
    ['Vũ Thu Uyên', 'Giám sát xe nâng'],
  ],
  [
    8,
    'Xưởng G · Chế tạo khung',
    ['Vũ Minh Đức', 'Lập trình robot'],
    ['Đào Yến Linh', 'Kiểm tra khung'],
    ['Ngô Tiến Nam', 'Điều phối phôi'],
  ],
  [
    7,
    'Xưởng H · Sơn tự động',
    ['Trần An Nhiên', 'Phối màu'],
    ['Hồ Thái Anh', 'Kiểm tra bề mặt'],
    ['Trịnh Trung Dũng', 'Điều khiển buồng sơn'],
  ],
  [
    8,
    'Xưởng I · Tổng lắp',
    ['Vũ Hoài Phong', 'Lắp cụm bánh'],
    ['Mai Bảo Hân', 'Kiểm tra lắp ráp'],
    ['Lê Duy Khang', 'Vận hành cổng nâng'],
  ],
  [
    11,
    'Xưởng J · Thử nghiệm',
    ['Vương Khánh Ly', 'Đo kiểm'],
    ['Phan Anh Vũ', 'Phân tích dữ liệu'],
    ['Đỗ Trường Sơn', 'Vận hành băng thử'],
  ],
  [
    9,
    'Trạm K · Xuất xưởng',
    ['Hoàng Văn Vinh', 'Giao nhận xe'],
    ['Lý Mỹ Duyên', 'Quản lý vận đơn'],
    ['Bùi Mai Chi', 'Điều phối tuyến K – F'],
  ],
];
industrialTeams.forEach(([z, unit, ...members], hall) => {
  members.forEach(([name, role]) => staff.push({ id: staff.length, z, name, role, hall, unit }));
});
const hallTeam = (i) => staff.filter((u) => u.hall === i);
const roomOf = (u) => (u.hall === undefined ? u.z : 12 + u.hall);
const roomTeam = (i) => staff.filter((u) => roomOf(u) === i);

// Dáng xe minh họa. Khung, đường kính bánh, thân và điểm tiếp xúc được dùng cả khi dắt xe.
// Giữ nguyên chỉ số cũ để đọc các phiếu và xe đã lưu từ V18.
BK_N.push(
  'Yamaha YZF-R1M',
  'Kawasaki Ninja ZX-10RR',
  'Honda CBR1000RR-R',
  'Suzuki GSX-R1000R',
  'Ducati Panigale V4 R',
  'Kawasaki Ninja H2R',
  'REVORA Apex 1000',
);
const bodyStyles = [
  ['Sport hai đèn', 0xf32b36, 1.02, 0.49, 5],
  ['Sport đường trường', 0xf25121, 1.06, 0.505, 6],
  ['Sport mui thấp', 0x77c927, 1, 0.48, 3],
  ['Tay ga gọn', 0xff94ac, 0.89, 0.395, 3],
  ['Côn tay thể thao', 0x2262f5, 0.99, 0.477, 5],
  ['Côn tay đường phố', 0xe6b22c, 1.01, 0.46, 6],
  ['Côn tay khung trần', 0x00badd, 0.97, 0.475, 4],
  ['Naked bike', 0x30a268, 1.02, 0.51, 5],
  ['Tay ga bánh lớn', 0xe0eaf4, 0.98, 0.49, 5],
  ['Maxi scooter', 0x8d54e5, 1.075, 0.431, 6],
  ['Tay ga góc cạnh', 0x32bba7, 0.94, 0.416, 4],
  ['Cổ điển', 0x994b28, 1.04, 0.493, 9],
  ['Adventure', 0xff9824, 1.1, 0.525, 7],
  ['Cruiser', 0x32415a, 1.15, 0.475, 9],
  ['Sport hạng nhẹ', 0x234dea, 0.963, 0.459, 5],
  ['Sport bốn xi-lanh', 0x83d92a, 1.025, 0.485, 6],
  ['Sport cánh đôi', 0xe03541, 1.016, 0.474, 7],
  ['Naked hai đèn', 0x199eac, 1.009, 0.498, 5],
  ['Khung mắt cáo', 0xff6818, 0.986, 0.486, 8],
  ['Superbike', 0xf5f7ff, 1.081, 0.503, 7],
  ['Bobber', 0x394653, 1.132, 0.518, 10],
  ['Rally địa hình', 0xffc624, 1.084, 0.548, 12],
  ['Xe điện đô thị', 0x33dcc0, 0.959, 0.442, 4],
  ['Café racer', 0x96322e, 1.053, 0.499, 11],
  ['1.000 cc · Crossplane', 0x244dcc, 1.058, 0.505, 6],
  ['1.000 cc · Ninja', 0x60d622, 1.075, 0.499, 7],
  ['1.000 cc · Fireblade', 0xeb2938, 1.063, 0.502, 8],
  ['1.000 cc · GSX', 0x127dda, 1.068, 0.495, 5],
  ['1.000 cc · V4', 0xc41623, 1.092, 0.514, 9],
  ['1.000 cc · Siêu nạp', 0x364351, 1.125, 0.521, 5],
  ['1.000 cc · Apex', 0xf95620, 1.103, 0.51, 10],
].map(([label, paint, axle, radius, spokes]) => ({ label, paint, axle, radius, spokes }));
function modelId(name) {
  const n = name.trim().toLowerCase();
  const special = bodyStyles.findIndex((x) => x.label.toLowerCase() === n);
  if (special >= 0) return special;
  const found = BK_N.findIndex((x) => x.toLowerCase() === n);
  if (found >= 0) return found;
  const models = [
    /\br3\b|\br15\b|\br1\b/,
    /cbr|panigale/,
    /ninja|zx/,
    /vision|lead/,
    /exciter/,
    /winner/,
    /raider|satria/,
    /z400|mt[- ]?0|duke/,
    /\bsh\b/,
    /nvx|xmax|pcx/,
    /air blade|airblade/,
    /retro|classic|cub|triumph/,
    /adv|africa|gs\b|touring|trail/,
    /harley|cruiser|rebel/,
  ];
  const m = models.findIndex((r) => r.test(n));
  if (m >= 0) return m;
  return [...n].reduce((sum, c) => (sum * 31 + c.codePointAt(0)) >>> 0, 0) % bodyStyles.length;
}
function assignDesign(j) {
  const model = modelId(j.bike);
  const used = new Set(
    active()
      .filter((q) => q !== j && q.design?.model === model)
      .map((q) => q.design.trim),
  );
  const last = S.jobs
    .slice(-32)
    .reverse()
    .find((q) => q !== j && q.design?.model === model);
  let trim = j.design?.model === model ? j.design.trim : last ? (last.design.trim + 1) % 16 : 0;
  while (used.has(trim)) trim = (trim + 1) % 16;
  j.design = { model, trim };
}

// Mỗi quyết định ấn định nơi nhận tiếp theo. null kết thúc phiếu.
// Cùng một danh mục cho màn hình 3D, sổ công việc và kiểm tra quyền tại máy chủ.
const duties = [
  [
    'LT',
    'Khăn quàng xanh',
    'Tiếp nhận xe',
    'Mẫu xe, biển số',
    'Yêu cầu của khách',
    [
      ['Chuyển chẩn đoán', 7],
      ['Chỉ rửa xe', 10],
    ],
  ],
  [
    'GĐ',
    'Vest viền vàng',
    'Phê duyệt đề xuất',
    'Tên đề xuất',
    'Căn cứ phê duyệt',
    [
      ['Duyệt', null],
      ['Từ chối', null],
      ['Yêu cầu sửa kế hoạch truyền thông', 4],
      ['Điều chỉnh lịch đào tạo', 6],
      ['Duyệt để báo giá', 2],
    ],
  ],
  [
    'KD',
    'Áo sọc đua đỏ',
    'Lập báo giá',
    'Xe hoặc mã khách',
    'Giá đề xuất (₫)',
    [
      ['Khách đồng ý', 9],
      ['Khách từ chối', null],
      ['Xin giám đốc duyệt chi phí', 1],
    ],
  ],
  [
    'CS',
    'Tai nghe hồng',
    'Bàn giao xe',
    'Xe hoặc mã bảo hành',
    'Phản hồi của khách',
    [
      ['Đã giao xe', null],
      ['Chuyển bảo hành', 7],
      ['Gửi phản hồi cho Marketing', 4],
    ],
  ],
  [
    'MK',
    'Áo cam phối chéo',
    'Đề xuất chiến dịch',
    'Tên chiến dịch',
    'Kênh và ngân sách',
    [
      ['Xin phê duyệt', 1],
      ['Lưu bản khảo sát', null],
    ],
  ],
  [
    'TC',
    'Sơ mi ngọc bích',
    'Xác nhận thanh toán',
    'Mã hóa đơn hoặc xe',
    'Số tiền đã thu (₫)',
    [['Đã thu tiền', 3]],
  ],
  [
    'NS',
    'Thẻ đeo tím',
    'Sắp lịch đào tạo',
    'Tên chuyên đề',
    'Nhân sự và lịch học',
    [
      ['Gửi duyệt lịch', 1],
      ['Đã tổ chức', null],
      ['Gửi yêu cầu thực hành đến xưởng', 8],
    ],
  ],
  [
    'CĐ',
    'Kính quét lam ngọc',
    'Chẩn đoán tình trạng',
    'Xe cần kiểm tra',
    'Kết quả chẩn đoán',
    [
      ['Yêu cầu báo giá', 2],
      ['Không cần sửa', 11],
    ],
  ],
  [
    'SC',
    'Yếm thợ máy đỏ',
    'Ghi nhận sửa chữa',
    'Xe hoặc số bàn nâng',
    'Hạng mục đã sửa',
    [
      ['Chuyển chăm sóc xe', 10],
      ['Cần thêm phụ tùng', 9],
      ['Đề nghị đào tạo kỹ thuật', 6],
    ],
  ],
  [
    'PT',
    'Áo phản quang chàm',
    'Xuất phụ tùng',
    'Xe hoặc mã yêu cầu',
    'Mã vật tư và số lượng',
    [
      ['Đã cấp cho xưởng', 8],
      ['Thiếu hàng, báo giá lại', 2],
    ],
  ],
  [
    'RX',
    'Tạp dề xanh biển',
    'Chăm sóc bề mặt',
    'Xe hoặc mã dịch vụ',
    'Gói chăm sóc đã làm',
    [['Hoàn tất vệ sinh', 11]],
  ],
  [
    'KĐ',
    'Đồng phục cờ đích',
    'Kiểm định xe',
    'Xe hoặc hồ sơ kiểm định',
    'Kết quả chạy thử',
    [
      ['Đạt yêu cầu', 5],
      ['Trả về sửa lại', 8],
    ],
  ],
];
const departments = zones.map(({ id, name, icon, color, desc, short }) => {
  const [code, uniform, task, subject, field, options] = duties[id];
  return { id, name, icon, color, desc, short, code, uniform, task, subject, field, options };
});
if (typeof module !== 'undefined' && module.exports) module.exports = { departments, BK_N, staff, arrangement21 };
