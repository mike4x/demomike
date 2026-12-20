/**
 * Các thiết lập chủ đề và cấu hình bảng màu
 * Mỗi chủ đề bao gồm 5 bảng màu HDR (để nội suy mượt mà bằng shader), một màu cho ngôi sao năm cánh ở trên cùng,
 * một dải màu nền vũ trụ, hiệu ứng sương mù mặt đất, màu sắc cho các dải ruy băng xoắn ốc, cùng với màu sắc cho ngôn ngữ giao diện và các hạt ánh sao.

export const THEMES = {
  pinkGold: {
    id: 'pinkGold',
    name: 'Ngân hà vàng hồng',
    swatch: 'linear-gradient(135deg, #f9dda0 0%, #f3a6d2 100%)',
    accent: '#f9dda0',
    accentSoft: 'rgba(249, 221, 160, 0.24)',
    palette: [
      [2.35, 1.85, 0.96], // 0: Màu vàng sâm panh làm ánh sáng chủ đạo
      [2.15, 1.18, 1.72], // 1: Tông màu chủ đạo là hồng phấn
      [3.15, 2.86, 3.00], // 2: Màu trắng hồng ánh ngọc trai làm điểm nhấn
      [1.65, 0.78, 1.32], // 3: Những tua rua màu đỏ tươi đậm / Khối tích không gian nội thất
      [3.65, 2.85, 1.65], // 4: Những chùm tia sáng rực rỡ / Các món đồ trang trí lấp lánh
    ],
    starBody: [3.55, 2.26, 0.75],
    starCore: [9.5, 8.6, 6.8],
    skyBase: [0.006, 0.004, 0.006],
    skyGlow: [0.015, 0.007, 0.005],
    floorHaze: [0.030, 0.015, 0.008],
    ribbonColor: [2.75, 2.18, 2.52],
    textColor: '#f7e4f0',
    textShadow: '0 1px 2px #000, 0 0 6px #f5c9e9, 0 0 18px #e79abc',
    sparkColors: [
      [3.8, 2.8, 1.4],
      [3.6, 2.1, 2.9],
      [4.2, 3.9, 3.5],
    ],
  },
  auroraIce: {
    id: 'auroraIce',
    name: 'Cực quang xanh băng',
    swatch: 'linear-gradient(135deg, #a8f5ff 0%, #6d9bff 100%)',
    accent: '#9eeeff',
    accentSoft: 'rgba(158, 238, 255, 0.24)',
    palette: [
      [1.35, 2.30, 2.85], // 0: Xanh Tinh Thể Băng (Màu chủ đạo)
      [0.95, 2.35, 2.05], // 1: Xanh Lục Lam Cực Quang
      [2.85, 3.15, 3.45], // 2: Trắng Bạc Tuyết Sương
      [0.68, 1.28, 2.15], // 3: Xanh Biển Sâu
      [2.60, 3.55, 3.85], // 4: Xanh Kim Cương Ánh Sao
    ],
    starBody: [1.65, 2.85, 3.85],
    starCore: [8.4, 9.5, 10.2],
    skyBase: [0.003, 0.006, 0.011],
    skyGlow: [0.005, 0.013, 0.020],
    floorHaze: [0.008, 0.022, 0.036],
    ribbonColor: [1.85, 2.85, 3.35],
    textColor: '#e4f6ff',
    textShadow: '0 1px 2px #000, 0 0 6px #9ae8ff, 0 0 18px #58a6ff',
    sparkColors: [
      [1.9, 3.4, 4.1],
      [1.6, 3.8, 3.1],
      [3.8, 4.1, 4.4],
    ],
  },
  classicEmerald: {
    id: 'classicEmerald',
    name: 'Xanh lục vàng cổ điển',
    swatch: 'linear-gradient(135deg, #f8d47b 0%, #37b874 100%)',
    accent: '#f8d47b',
    accentSoft: 'rgba(248, 212, 123, 0.24)',
    palette: [
      [2.55, 2.00, 0.88], // 0: Ánh vàng ấm áp
      [0.82, 2.05, 1.18], // 1: Lá thông xanh lục bảo
      [3.15, 2.95, 2.35], // 2: Dải ruy băng trắng ấm
      [0.48, 1.38, 0.76], // 3: Xanh lá thông đậm
      [3.65, 1.72, 1.15], // 4: Các điểm nhấn màu vàng-đỏ lễ hội
    ],
    starBody: [3.65, 2.35, 0.72],
    starCore: [9.8, 8.9, 6.5],
    skyBase: [0.004, 0.007, 0.005],
    skyGlow: [0.007, 0.015, 0.008],
    floorHaze: [0.020, 0.024, 0.009],
    ribbonColor: [2.95, 2.48, 1.48],
    textColor: '#fdf2d6',
    textShadow: '0 1px 2px #000, 0 0 6px #f6d37b, 0 0 18px #d78a35',
    sparkColors: [
      [3.9, 2.9, 1.1],
      [1.6, 3.3, 1.9],
      [4.0, 2.0, 1.4],
    ],
  },
  violetNebula: {
    id: 'violetNebula',
    name: 'Tinh vân tím violet',
    swatch: 'linear-gradient(135deg, #c9a0ff 0%, #ff7ec9 100%)',
    accent: '#dbb6ff',
    accentSoft: 'rgba(219, 182, 255, 0.24)',
    palette: [
      [1.92, 1.42, 2.75], // 0: Sắc Tím Mơ Màng
      [2.32, 1.15, 2.38], // 1: Tím Đỏ Neon (Neon Magenta)
      [3.12, 2.76, 3.45], // 2: Tím Tử Đinh Hương Ánh Trăng (Moonlight Lilac)
      [1.18, 0.72, 2.05], // 3: Tím Chàm Không Gian Sâu (Deep-Space Indigo-Violet)
      [2.65, 2.35, 3.95], // 4: Kim Cương Tím Thiên Hà (Galactic Violet Diamond)
    ],
    starBody: [2.85, 2.05, 3.65],
    starCore: [9.4, 8.8, 10.2],
    skyBase: [0.006, 0.004, 0.011],
    skyGlow: [0.013, 0.006, 0.021],
    floorHaze: [0.022, 0.010, 0.032],
    ribbonColor: [2.58, 1.92, 3.15],
    textColor: '#f3e7ff',
    textShadow: '0 1px 2px #000, 0 0 6px #d6a4ff, 0 0 18px #a15eff',
    sparkColors: [
      [3.2, 2.1, 4.2],
      [3.8, 1.9, 3.3],
      [4.1, 3.8, 4.5],
    ],
  },
};

export const THEME_ORDER = ['classicEmerald', 'pinkGold', 'auroraIce', 'violetNebula'];

export const QUALITY_PRESETS = {
  low: {
    id: 'low',
    label: 'Mượt',
    scaleDesktop: 0.16,
    scaleMobile: 0.12,
    maxDpr: 1.0,
    maxDim: 1280,
    sizeBoost: 1.24,
  },
  medium: {
    id: 'medium',
    label: 'Tiêu chuẩn',
    scaleDesktop: 0.30,
    scaleMobile: 0.20,
    maxDpr: 1.25,
    maxDim: 1600,
    sizeBoost: 1.14,
  },
  high: {
    id: 'high',
    label: 'Chi tiết cao',
    scaleDesktop: 0.56,
    scaleMobile: 0.35,
    maxDpr: 1.5,
    maxDim: 1920,
    sizeBoost: 1.04,
  },
};
