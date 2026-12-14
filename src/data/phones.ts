export type CameraStyle =
  | 'triple-square'
  | 'quad-vertical'
  | 'circular-leica'
  | 'visor-bar'
  | 'fold-strip'
  | 'circular-hasselblad'
  | 'dual-pill';

export interface PhoneColorOption {
  name: string;
  hex: string;
  frameHex: string;
  accentHex: string;
}

export interface StorageOption {
  capacity: string;
  priceUzs: number;
  monthlyUzs: number;
}

export interface PhoneSpec {
  id: string;
  brand: 'Apple' | 'Samsung' | 'Xiaomi' | 'Google' | 'OnePlus';
  model: string;
  releaseYear: number;
  tagline: string;
  imageUrl?: string;
  cameraStyle: CameraStyle;
  isFeatured?: boolean;
  stockNote: string;
  warranty: string;
  colors: PhoneColorOption[];
  storageOptions: StorageOption[];
  specs: {
    display: string;
    processor: string;
    ram: string;
    mainCamera: string;
    frontCamera: string;
    battery: string;
    charging: string;
    body: string;
    os: string;
    connectivity: string;
  };
}

export function formatUzs(amount: number): string {
  return `${new Intl.NumberFormat('uz-UZ').format(amount).replace(/,/g, ' ')} so'm`;
}

export const PHONE_CATALOG: PhoneSpec[] = [
  {
    id: 'iphone-16-pro-max',
    brand: 'Apple',
    model: 'iPhone 16 Pro Max',
    releaseYear: 2024,
    tagline: 'Grade 5 titan korpus, A18 Pro chip va 5× optik zum.',
    imageUrl: '/src/assets/images/phone_iphone_16_pro_1797264777741.jpg',
    cameraStyle: 'triple-square',
    isFeatured: true,
    stockNote: 'Sotuvda bor',
    warranty: '1 yil rasmiy kafolat',
    colors: [
      { name: 'Desert Titanium', hex: '#C6B19A', frameHex: '#B8A086', accentHex: '#2C2621' },
      { name: 'Natural Titanium', hex: '#B9B5AC', frameHex: '#9C988E', accentHex: '#353431' },
      { name: 'Black Titanium', hex: '#28292B', frameHex: '#1B1C1E', accentHex: '#4A4D52' },
      { name: 'White Titanium', hex: '#ECEBE7', frameHex: '#D5D4CE', accentHex: '#7A7974' },
    ],
    storageOptions: [
      { capacity: '256 GB', priceUzs: 16250000, monthlyUzs: 1490000 },
      { capacity: '512 GB', priceUzs: 18900000, monthlyUzs: 1730000 },
      { capacity: '1 TB', priceUzs: 21500000, monthlyUzs: 1970000 },
    ],
    specs: {
      display: '6.9" Super Retina XDR LTPO OLED, 2868×1320 (460 ppi), 120Hz ProMotion',
      processor: 'Apple A18 Pro (3 nm, 6 yadroli CPU, 6 yadroli GPU, 16 yadroli Neural Engine)',
      ram: '8 GB LPDDR5X',
      mainCamera: '48 MP Fusion (f/1.78, OIS) + 48 MP ultra keng (f/2.2) + 12 MP 5× Tetraprism telefoto',
      frontCamera: '12 MP TrueDepth (f/1.9, avtofokus, Face ID)',
      battery: '4685 mAh Li-Ion',
      charging: 'USB-C PD (27W+), MagSafe 25W simsiz quvvatlash',
      body: 'Grade 5 Titan ramka, Ceramic Shield old oyna, IP68, 227 g',
      os: 'iOS 18',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.3, NFC, USB-C (USB 3, 10 Gbit/s), eSIM + Nano-SIM',
    },
  },
  {
    id: 'samsung-s25-ultra',
    brand: 'Samsung',
    model: 'Galaxy S25 Ultra',
    releaseYear: 2025,
    tagline: '200 MP kamera, Snapdragon 8 Elite va o‘rnatilgan S Pen.',
    imageUrl: '/src/assets/images/phone_samsung_s25_ultra_1797264777520.jpg',
    cameraStyle: 'quad-vertical',
    isFeatured: true,
    stockNote: 'Sotuvda bor',
    warranty: '1 yil rasmiy kafolat',
    colors: [
      { name: 'Titanium Gray', hex: '#94938E', frameHex: '#7A7974', accentHex: '#252627' },
      { name: 'Titanium Black', hex: '#232426', frameHex: '#18191B', accentHex: '#505358' },
      { name: 'Titanium Silverblue', hex: '#A9B8C7', frameHex: '#8C9CAD', accentHex: '#2C3A47' },
      { name: 'Titanium Whitesilver', hex: '#E4E6E8', frameHex: '#C7CBCF', accentHex: '#5E646A' },
    ],
    storageOptions: [
      { capacity: '256 GB', priceUzs: 15400000, monthlyUzs: 1410000 },
      { capacity: '512 GB', priceUzs: 17100000, monthlyUzs: 1565000 },
      { capacity: '1 TB', priceUzs: 19800000, monthlyUzs: 1815000 },
    ],
    specs: {
      display: '6.9" Dynamic LTPO AMOLED 2X, 3120×1440 (QHD+), 120Hz, 2600 nit, Gorilla Armor 2',
      processor: 'Qualcomm Snapdragon 8 Elite for Galaxy (3 nm, 4.47 GHz)',
      ram: '12 GB LPDDR5X',
      mainCamera: '200 MP (f/1.7, OIS) + 50 MP ultra keng + 50 MP 5× periskop + 10 MP 3× telefoto',
      frontCamera: '12 MP Dual Pixel (f/2.2)',
      battery: '5000 mAh',
      charging: '45W simli tezkor quvvatlash, 15W simsiz Qi2 Ready',
      body: 'Titan ramka, o‘rnatilgan S Pen, IP68 suv va changdan himoya, 218 g',
      os: 'Android 15 (One UI 7, 7 yil yangilanish)',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, UWB, NFC, USB-C 3.2',
    },
  },
  {
    id: 'xiaomi-15-ultra',
    brand: 'Xiaomi',
    model: 'Xiaomi 15 Ultra',
    releaseYear: 2025,
    tagline: 'Leica 1 dyuymli sensor va 200 MP periskop optikasi.',
    imageUrl: '/src/assets/images/phone_xiaomi_15_ultra_1797264777190.jpg',
    cameraStyle: 'circular-leica',
    isFeatured: true,
    stockNote: 'Sotuvda bor',
    warranty: '1 yil rasmiy kafolat',
    colors: [
      { name: 'Silver Chrome', hex: '#262729', frameHex: '#C8CACD', accentHex: '#B71C1C' },
      { name: 'Black', hex: '#1F2023', frameHex: '#2D2E32', accentHex: '#D32F2F' },
      { name: 'White', hex: '#EFEFED', frameHex: '#D4D4D0', accentHex: '#A61C1C' },
    ],
    storageOptions: [
      { capacity: '512 GB', priceUzs: 14950000, monthlyUzs: 1370000 },
      { capacity: '1 TB', priceUzs: 16900000, monthlyUzs: 1550000 },
    ],
    specs: {
      display: '6.73" LTPO AMOLED, 3200×1440 (WQHD+), 120Hz, 3200 nit, Shield Glass 2.0',
      processor: 'Qualcomm Snapdragon 8 Elite (3 nm)',
      ram: '16 GB LPDDR5X',
      mainCamera: 'Leica 50 MP 1" LYT-900 (f/1.63, OIS) + 200 MP 4.3× periskop + 50 MP 3× + 50 MP ultra keng',
      frontCamera: '32 MP (f/2.0, 4K 60fps)',
      battery: '5410 mAh Silicon-Carbon',
      charging: '90W simli HyperCharge, 80W simsiz quvvatlash',
      body: 'Alyuminiy ramka, teksturali eko-charm va shisha tolali orqa qopqoq, IP68, 226 g',
      os: 'Android 15 (HyperOS 2)',
      connectivity: '5G, Wi-Fi 7, Bluetooth 6.0, IR blaster, NFC, USB-C 3.2 Gen 2',
    },
  },
  {
    id: 'pixel-9-pro-xl',
    brand: 'Google',
    model: 'Pixel 9 Pro XL',
    releaseYear: 2024,
    tagline: 'Super Actua displey, Tensor G4 va sof Android tajribasi.',
    imageUrl: '/src/assets/images/phone_pixel_9_pro_1797264779253.jpg',
    cameraStyle: 'visor-bar',
    stockNote: 'Sotuvda bor',
    warranty: '1 yil rasmiy kafolat',
    colors: [
      { name: 'Porcelain', hex: '#F1EFEA', frameHex: '#D8D6D0', accentHex: '#252627' },
      { name: 'Obsidian', hex: '#27292C', frameHex: '#1F2022', accentHex: '#4E5258' },
      { name: 'Hazel', hex: '#889089', frameHex: '#737A74', accentHex: '#2F3330' },
      { name: 'Rose Quartz', hex: '#E8CDD1', frameHex: '#CEAEB3', accentHex: '#584448' },
    ],
    storageOptions: [
      { capacity: '128 GB', priceUzs: 12600000, monthlyUzs: 1155000 },
      { capacity: '256 GB', priceUzs: 13850000, monthlyUzs: 1270000 },
      { capacity: '512 GB', priceUzs: 15200000, monthlyUzs: 1390000 },
    ],
    specs: {
      display: '6.8" Super Actua LTPO OLED, 2992×1344, 120Hz, 3000 nit, Gorilla Glass Victus 2',
      processor: 'Google Tensor G4 (4 nm) + Titan M2 xavfsizlik protsessori',
      ram: '16 GB LPDDR5X',
      mainCamera: '50 MP Octa PD (f/1.68, OIS) + 48 MP ultra keng (f/1.7) + 48 MP 5× Super Res Zoom',
      frontCamera: '42 MP Dual PD (f/2.2, avtofokus)',
      battery: '5060 mAh',
      charging: '37W simli tezkor quvvatlash, 23W simsiz (Pixel Stand)',
      body: '100% qayta ishlangan sayqallangan alyuminiy ramka, IP68, 221 g',
      os: 'Android 14 (7 yil OS va xavfsizlik yangilanishlari)',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.3, UWB, NFC, USB-C 3.2',
    },
  },
  {
    id: 'samsung-z-fold6',
    brand: 'Samsung',
    model: 'Galaxy Z Fold6',
    releaseYear: 2024,
    tagline: '7.6 dyuymli buklanadigan ekran va ikki karra unumdorlik.',
    imageUrl: '/src/assets/images/phone_galaxy_z_fold6_1797264778232.jpg',
    cameraStyle: 'fold-strip',
    stockNote: 'Sotuvda bor',
    warranty: '1 yil rasmiy kafolat',
    colors: [
      { name: 'Silver Shadow', hex: '#B4B7BC', frameHex: '#92969C', accentHex: '#23262B' },
      { name: 'Navy', hex: '#28364A', frameHex: '#1D2838', accentHex: '#59708F' },
      { name: 'Pink', hex: '#E9C5CB', frameHex: '#CFA5AC', accentHex: '#5E4247' },
    ],
    storageOptions: [
      { capacity: '256 GB', priceUzs: 17900000, monthlyUzs: 1640000 },
      { capacity: '512 GB', priceUzs: 19600000, monthlyUzs: 1795000 },
    ],
    specs: {
      display: '7.6" buklanadigan Dynamic LTPO AMOLED 2X (2160×1856) + 6.3" tashqi ekran (120Hz)',
      processor: 'Qualcomm Snapdragon 8 Gen 3 for Galaxy (4 nm)',
      ram: '12 GB LPDDR5X',
      mainCamera: '50 MP (f/1.8, OIS) + 12 MP ultra keng + 10 MP 3× telefoto (OIS)',
      frontCamera: '10 MP tashqi + 4 MP ichki ekran osti kamera',
      battery: '4400 mAh ikki qismli batareya',
      charging: '25W simli, 15W simsiz quvvatlash',
      body: 'Enhanced Armor Aluminum, ikki relsli FlexHinge, IP48, 239 g',
      os: 'Android 14 (One UI 6.1.1)',
      connectivity: '5G, Wi-Fi 6E, Bluetooth 5.3, UWB, NFC, USB-C 3.2',
    },
  },
  {
    id: 'oneplus-13',
    brand: 'OnePlus',
    model: 'OnePlus 13',
    releaseYear: 2024,
    tagline: '6000 mAh kremniy-uglerod batareya va 100W SUPERVOOC.',
    imageUrl: '/src/assets/images/phone_oneplus_13_1797264776871.jpg',
    cameraStyle: 'circular-hasselblad',
    stockNote: 'Sotuvda bor',
    warranty: '1 yil rasmiy kafolat',
    colors: [
      { name: 'Midnight Ocean', hex: '#263B54', frameHex: '#A6B0BC', accentHex: '#162436' },
      { name: 'Arctic Dawn', hex: '#ECECE8', frameHex: '#CBCBC5', accentHex: '#43464B' },
      { name: 'Black Eclipse', hex: '#212224', frameHex: '#18191B', accentHex: '#595D64' },
    ],
    storageOptions: [
      { capacity: '256 GB', priceUzs: 10950000, monthlyUzs: 1005000 },
      { capacity: '512 GB', priceUzs: 12300000, monthlyUzs: 1125000 },
    ],
    specs: {
      display: '6.82" 2K+ ProXDR LTPO 4.1 AMOLED, 3168×1440, 120Hz, 4500 nit',
      processor: 'Qualcomm Snapdragon 8 Elite (3 nm)',
      ram: '12 GB / 16 GB LPDDR5X',
      mainCamera: 'Hasselblad 50 MP LYT-808 (f/1.6, OIS) + 50 MP 3× Triprism telefoto + 50 MP ultra keng',
      frontCamera: '32 MP Sony IMX615 (f/2.4)',
      battery: '6000 mAh Silicon-Carbon',
      charging: '100W SUPERVOOC simli (36 daqiqada 100%), 50W AIRVOOC simsiz',
      body: 'Alyuminiy ramka, Ceramic Guard oyna, IP68 va IP69 himoya, 210 g',
      os: 'Android 15 (OxygenOS 15)',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, IR blaster, NFC, USB-C 3.2 Gen 1',
    },
  },
  {
    id: 'iphone-16',
    brand: 'Apple',
    model: 'iPhone 16',
    releaseYear: 2024,
    tagline: 'A18 protsessori, Action Button va Camera Control tugmasi.',
    cameraStyle: 'dual-pill',
    stockNote: 'Sotuvda bor',
    warranty: '1 yil rasmiy kafolat',
    colors: [
      { name: 'Ultramarine', hex: '#5D76CB', frameHex: '#4A62B5', accentHex: '#1E2A52' },
      { name: 'Teal', hex: '#639B9B', frameHex: '#4D8282', accentHex: '#1F3A3A' },
      { name: 'Black', hex: '#27292C', frameHex: '#1B1D1F', accentHex: '#484C52' },
      { name: 'White', hex: '#F3F3F0', frameHex: '#D6D6D1', accentHex: '#6F7278' },
    ],
    storageOptions: [
      { capacity: '128 GB', priceUzs: 10650000, monthlyUzs: 975000 },
      { capacity: '256 GB', priceUzs: 11950000, monthlyUzs: 1095000 },
      { capacity: '512 GB', priceUzs: 14200000, monthlyUzs: 1300000 },
    ],
    specs: {
      display: '6.1" Super Retina XDR OLED, 2556×1179 (460 ppi), 60Hz, 2000 nit',
      processor: 'Apple A18 (3 nm, 6 yadroli CPU, 5 yadroli GPU)',
      ram: '8 GB LPDDR5X',
      mainCamera: '48 MP Fusion (f/1.6, Sensor-shift OIS) + 12 MP ultra keng (f/2.2, makro)',
      frontCamera: '12 MP TrueDepth (f/1.9, Face ID)',
      battery: '3561 mAh Li-Ion',
      charging: 'USB-C PD (20W+), MagSafe 25W simsiz quvvatlash',
      body: 'Aerokosmik alyuminiy korpus, yangi avlod Ceramic Shield, IP68, 170 g',
      os: 'iOS 18',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.3, NFC, USB-C (USB 2.0)',
    },
  },
  {
    id: 'samsung-s24-ultra',
    brand: 'Samsung',
    model: 'Galaxy S24 Ultra',
    releaseYear: 2024,
    tagline: 'Yassi QHD+ displey, titan korpus va Galaxy AI imkoniyatlari.',
    cameraStyle: 'quad-vertical',
    stockNote: 'Sotuvda bor',
    warranty: '1 yil rasmiy kafolat',
    colors: [
      { name: 'Titanium Gray', hex: '#9E9B95', frameHex: '#84817B', accentHex: '#272624' },
      { name: 'Titanium Violet', hex: '#5D566E', frameHex: '#4A4458', accentHex: '#292533' },
      { name: 'Titanium Black', hex: '#27282B', frameHex: '#1C1D20', accentHex: '#4E5157' },
    ],
    storageOptions: [
      { capacity: '256 GB', priceUzs: 12450000, monthlyUzs: 1140000 },
      { capacity: '512 GB', priceUzs: 13900000, monthlyUzs: 1275000 },
    ],
    specs: {
      display: '6.8" Dynamic LTPO AMOLED 2X, 3120×1440 (QHD+), 120Hz, 2600 nit, Gorilla Armor',
      processor: 'Qualcomm Snapdragon 8 Gen 3 for Galaxy (4 nm)',
      ram: '12 GB LPDDR5X',
      mainCamera: '200 MP (f/1.7, OIS) + 50 MP 5× periskop + 12 MP ultra keng + 10 MP 3× telefoto',
      frontCamera: '12 MP Dual Pixel (f/2.2)',
      battery: '5000 mAh',
      charging: '45W simli tezkor quvvatlash, 15W simsiz',
      body: 'Titan ramka, o‘rnatilgan S Pen, IP68 himoya, 232 g',
      os: 'Android 14 (One UI 6.1, One UI 7 ga yangilanadi)',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.3, UWB, NFC, USB-C 3.2',
    },
  },
  {
    id: 'xiaomi-14t-pro',
    brand: 'Xiaomi',
    model: 'Xiaomi 14T Pro',
    releaseYear: 2024,
    tagline: '144Hz AMOLED ekran, Leica Summilux va 120W HyperCharge.',
    cameraStyle: 'triple-square',
    stockNote: 'Sotuvda bor',
    warranty: '1 yil rasmiy kafolat',
    colors: [
      { name: 'Titan Gray', hex: '#8F9398', frameHex: '#73777C', accentHex: '#25282C' },
      { name: 'Titan Blue', hex: '#6F89A2', frameHex: '#566F87', accentHex: '#1E2C3A' },
      { name: 'Titan Black', hex: '#242629', frameHex: '#1A1C1E', accentHex: '#4C5057' },
    ],
    storageOptions: [
      { capacity: '256 GB', priceUzs: 7850000, monthlyUzs: 720000 },
      { capacity: '512 GB', priceUzs: 8650000, monthlyUzs: 795000 },
    ],
    specs: {
      display: '6.67" CrystalRes AMOLED, 2712×1220, 144Hz, 4000 nit, Dolby Vision',
      processor: 'MediaTek Dimensity 9300+ (4 nm, All-Big-Core arxitektura)',
      ram: '12 GB LPDDR5X',
      mainCamera: 'Leica Summilux 50 MP Light Fusion 900 (f/1.6, OIS) + 50 MP telefoto + 12 MP ultra keng',
      frontCamera: '32 MP (f/2.0)',
      battery: '5000 mAh',
      charging: '120W simli HyperCharge (19 daqiqada 100%), 50W simsiz',
      body: 'Yuqori mustahkamlikdagi alyuminiy ramka, IP68, 209 g',
      os: 'Android 14 (HyperOS)',
      connectivity: '5G, Wi-Fi 7, Bluetooth 5.4, IR blaster, NFC, USB-C 2.0',
    },
  },
];
