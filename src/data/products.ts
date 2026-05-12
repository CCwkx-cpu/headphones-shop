export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  description: string;
  features: string[];
  colors: ProductColor[];
  specs: Record<string, string>;
  theme: {
    primary: string;
    gradient: string;
    icon: string;
  };
  images: Record<string, string>; // 按颜色分类的图片
}

export interface ProductColor {
  name: string;
  value: string;
  hex: string;
}

// 使用 Unsplash 免费耳机图片
const headphoneImages = {
  pro1: {
    black: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
    white: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80",
    blue: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80",
    rose: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80",
  },
  air2: {
    black: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80",
    white: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=800&q=80",
  },
  studio3: {
    black: "https://images.unsplash.com/photo-1545127398-14699f92334b?w=800&q=80",
    silver: "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=800&q=80",
  },
  sport4: {
    orange: "https://images.unsplash.com/photo-1598331668826-20cecc596b86?w=800&q=80",
    green: "https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=800&q=80",
    black: "https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=800&q=80",
  },
};

export const products: Product[] = [
  {
    id: "pro-1",
    name: "SonicWave Pro",
    brand: "AudioTech",
    price: 299,
    originalPrice: 399,
    description:
      "高端降噪耳机，采用自适应降噪技术，40mm 钛合金驱动单元。",
    features: [
      "自适应主动降噪",
      "40 小时续航",
      "蓝牙 5.3",
      "多设备连接",
      "触控操作",
      "折叠设计",
    ],
    colors: [
      { name: "午夜黑", value: "black", hex: "#2d2d2d" },
      { name: "珍珠白", value: "white", hex: "#e8e8e8" },
      { name: "深海蓝", value: "blue", hex: "#3d5a80" },
      { name: "玫瑰金", value: "rose", hex: "#c9a07a" },
    ],
    specs: {
      "驱动单元": "40mm 钛合金",
      "频率响应": "4Hz - 40kHz",
      "阻抗": "32Ω",
      "灵敏度": "105dB",
      "降噪深度": "-35dB",
      "蓝牙版本": "5.3",
      "续航时间": "40小时",
      "充电时间": "2小时",
      "重量": "250g",
    },
    theme: {
      primary: "#3d5a80",
      gradient: "from-slate-800 to-slate-900",
      icon: "🎧",
    },
    images: headphoneImages.pro1,
  },
  {
    id: "air-2",
    name: "AirBuds Elite",
    brand: "AudioTech",
    price: 199,
    originalPrice: 249,
    description:
      "真无线耳机，轻量化设计，IPX5 防水等级。",
    features: [
      "主动降噪",
      "8 小时续航",
      "IPX5 防水",
      "无线充电",
      "低延迟模式",
      "语音助手",
    ],
    colors: [
      { name: "星空黑", value: "black", hex: "#1f1f1f" },
      { name: "云雾白", value: "white", hex: "#f0f0f0" },
    ],
    specs: {
      "驱动单元": "11mm",
      "频率响应": "20Hz - 20kHz",
      "蓝牙版本": "5.2",
      "续航时间": "8小时(耳机) + 32小时(充电盒)",
      "防水等级": "IPX5",
      "重量": "5.4g/单耳",
    },
    theme: {
      primary: "#6366f1",
      gradient: "from-indigo-900 to-indigo-950",
      icon: "🎵",
    },
    images: headphoneImages.air2,
  },
  {
    id: "studio-3",
    name: "StudioMax X",
    brand: "SoundMaster",
    price: 499,
    description:
      "专业级监听耳机，50mm 钕磁铁驱动单元，专为发烧友设计。",
    features: [
      "Hi-Res Audio 认证",
      "50mm 钕磁铁驱动",
      "可拆卸线缆",
      "记忆海绵耳罩",
      "专业监听调音",
    ],
    colors: [
      { name: "专业黑", value: "black", hex: "#1a1a1a" },
      { name: "银灰", value: "silver", hex: "#a0a0a0" },
    ],
    specs: {
      "驱动单元": "50mm 钕磁铁",
      "频率响应": "5Hz - 40kHz",
      "阻抗": "250Ω",
      "灵敏度": "102dB",
      "线缆长度": "3m 可拆卸",
      "重量": "380g",
    },
    theme: {
      primary: "#78716c",
      gradient: "from-stone-800 to-stone-900",
      icon: "🎙️",
    },
    images: headphoneImages.studio3,
  },
  {
    id: "sport-4",
    name: "SportBuds Pro",
    brand: "FitSound",
    price: 149,
    description: "运动专用耳机，耳挂式设计，稳固不掉落。",
    features: [
      "耳挂式设计",
      "IPX7 防水",
      "心率监测",
      "运动追踪",
      "环境音模式",
    ],
    colors: [
      { name: "活力橙", value: "orange", hex: "#f97316" },
      { name: "动感绿", value: "green", hex: "#22c55e" },
      { name: "经典黑", value: "black", hex: "#262626" },
    ],
    specs: {
      "驱动单元": "12mm",
      "蓝牙版本": "5.2",
      "续航时间": "12小时",
      "防水等级": "IPX7",
      "重量": "12g/单耳",
    },
    theme: {
      primary: "#f97316",
      gradient: "from-orange-900 to-orange-950",
      icon: "🏃",
    },
    images: headphoneImages.sport4,
  },
];

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
