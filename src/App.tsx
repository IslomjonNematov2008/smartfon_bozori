import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import {
  PHONE_CATALOG,
  formatUzs,
  type PhoneColorOption,
  type PhoneSpec,
  type StorageOption,
} from './data/phones';
import Phone3DViewer from './components/Phone3DViewer';
import PhoneCard from './components/PhoneCard';
import PhoneDetailModal from './components/PhoneDetailModal';
import CartCheckoutDrawer, {
  type CartItem,
  type OrderReceipt,
} from './components/CartCheckoutDrawer';

type BrandFilter = 'Barchasi' | PhoneSpec['brand'];
type SortOrder = 'popular' | 'price-asc' | 'price-desc';

const BRAND_TABS: BrandFilter[] = [
  'Barchasi',
  'Apple',
  'Samsung',
  'Xiaomi',
  'Google',
  'OnePlus',
];

export default function App() {
  const featuredPhones = useMemo(
    () => PHONE_CATALOG.filter((p) => p.isFeatured),
    []
  );

  const [heroPhone, setHeroPhone] = useState<PhoneSpec>(featuredPhones[0] ?? PHONE_CATALOG[0]);
  const [heroColor, setHeroColor] = useState<PhoneColorOption>(
    (featuredPhones[0] ?? PHONE_CATALOG[0]).colors[0]
  );

  const [brandFilter, setBrandFilter] = useState<BrandFilter>('Barchasi');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('popular');

  const [inspectedPhone, setInspectedPhone] = useState<PhoneSpec | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [successBanner, setSuccessBanner] = useState<OrderReceipt | null>(null);

  const filteredPhones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PHONE_CATALOG.filter((phone) => {
      const matchesBrand = brandFilter === 'Barchasi' || phone.brand === brandFilter;
      const matchesQuery =
        q.length === 0 ||
        phone.model.toLowerCase().includes(q) ||
        phone.brand.toLowerCase().includes(q) ||
        phone.specs.processor.toLowerCase().includes(q);
      return matchesBrand && matchesQuery;
    });

    if (sortOrder === 'price-asc') {
      return [...list].sort(
        (a, b) => a.storageOptions[0].priceUzs - b.storageOptions[0].priceUzs
      );
    }
    if (sortOrder === 'price-desc') {
      return [...list].sort(
        (a, b) => b.storageOptions[0].priceUzs - a.storageOptions[0].priceUzs
      );
    }
    return list;
  }, [brandFilter, searchQuery, sortOrder]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleSelectHeroPhone = (phone: PhoneSpec) => {
    setHeroPhone(phone);
    setHeroColor(phone.colors[0]);
  };

  const handleAddToCart = (
    phone: PhoneSpec,
    storage: StorageOption,
    color: PhoneColorOption,
    openCheckout: boolean
  ) => {
    const key = `${phone.id}__${storage.capacity}__${color.name}`;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(10, item.quantity + 1) }
            : item
        );
      }
      return [...prev, { key, phone, storage, color, quantity: 1 }];
    });
    if (openCheckout) {
      setIsDrawerOpen(true);
    }
  };

  const handleQuickOrder = (phone: PhoneSpec) => {
    handleAddToCart(phone, phone.storageOptions[0], phone.colors[0], true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#111315]">
      {/* Top Bar Contract: 3 exact zones */}
      <header className="sticky top-0 z-40 bg-[#F7F7F5]/92 backdrop-blur-md border-b border-black/[0.06]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark only */}
          <a
            href="#bosh-sahifa"
            className="text-xl font-display font-bold tracking-tight text-[#111315] whitespace-nowrap shrink-0"
          >
            TexnoBozor
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#616770]">
            <a
              href="#katalog"
              className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Katalog
            </a>
            <a
              href="#bosh-sahifa"
              className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              3D Ko‘rgazma
            </a>
            <a
              href="#kafolat"
              className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Kafolat
            </a>
            <a
              href="#aloqa"
              className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Aloqa
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#111315] hover:bg-black rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Savat</span>
            <span className="font-mono tabular-nums text-white/80">
              ({totalCartCount})
            </span>
          </button>
        </div>
      </header>

      {/* Global Green Order Success Banner */}
      <AnimatePresence>
        {successBanner && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="bg-[#ECFDF5] border-b border-[#10B981] text-[#065F46]"
            role="status"
          >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
                <span>
                  Haridingiz muvaffaqiyatli amalga oshirildi! Buyurtma raqami:{' '}
                  <span className="font-mono">#{successBanner.orderId}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSuccessBanner(null)}
                className="p-1.5 rounded-lg text-[#047857] hover:bg-[#10B981]/15 cursor-pointer"
                aria-label="Xabarni yopish"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1">
        {/* Section 1: Storefront Hero + Interactive 3D Showcase */}
        <section id="bosh-sahifa" className="pt-10 pb-14 lg:pt-14 lg:pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              {/* Left Hero Copy & 3D Flagship Switcher */}
              <div className="lg:col-span-6 flex flex-col justify-between space-y-8 py-2">
                <div className="space-y-5">
                  <div className="flex items-center gap-2 text-xs text-[#616770]">
                    <span className="font-medium text-[#0F4C81]">Rasmiy flagmanlar</span>
                    <span aria-hidden="true">·</span>
                    <span>UZIMEI ro‘yxatidan o‘tgan</span>
                    <span aria-hidden="true">·</span>
                    <span>2024–2025 modellar</span>
                  </div>

                  <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-display font-bold leading-[1.08] tracking-tight text-[#111315] text-balance">
                    Flagman smartfonlarning zamonaviy 3D bozori
                  </h1>

                  <p className="text-base text-[#616770] leading-relaxed max-w-xl">
                    Har bir telefonning real texnik ko‘rsatkichlarini tekshiring, 3D modelni barcha burchakdan aylantirib ko‘ring va O‘zbekiston bo‘ylab bepul yetkazib berish bilan bir zumda zakas bering.
                  </p>
                </div>

                {/* Live 3D Model Selector */}
                <div className="space-y-5 p-5 rounded-2xl bg-white border border-black/[0.08]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#616770]">
                      3D stenddagi modelni tanlang
                    </span>
                    <span className="text-xs font-semibold text-[#111315] tabular-nums">
                      {formatUzs(heroPhone.storageOptions[0].priceUzs)} dan
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {featuredPhones.map((item) => {
                      const active = item.id === heroPhone.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectHeroPhone(item)}
                          className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#111315] text-white'
                              : 'bg-[#F1F1EE] text-[#616770] hover:text-[#111315]'
                          }`}
                        >
                          {item.model}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-black/[0.06]">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#616770]">Rang:</span>
                      <div className="flex items-center gap-1.5">
                        {heroPhone.colors.map((c) => {
                          const isSelected = c.name === heroColor.name;
                          return (
                            <button
                              key={c.name}
                              type="button"
                              onClick={() => setHeroColor(c)}
                              title={c.name}
                              aria-label={c.name}
                              className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                                isSelected
                                  ? 'scale-110 ring-2 ring-[#0F4C81] ring-offset-2 border-black/25'
                                  : 'border-black/20 hover:scale-105'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          );
                        })}
                      </div>
                      <span className="text-xs font-medium text-[#111315] ml-1">
                        {heroColor.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setInspectedPhone(heroPhone)}
                        className="px-3.5 py-2 text-xs font-semibold text-[#111315] bg-[#F1F1EE] hover:bg-[#E5E5E0] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Batafsil
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAddToCart(
                            heroPhone,
                            heroPhone.storageOptions[0],
                            heroColor,
                            true
                          )
                        }
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3D68] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Zakas berish
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Interactive Three.js 3D Phone */}
              <div className="lg:col-span-6">
                <Phone3DViewer phone={heroPhone} selectedColor={heroColor} />
              </div>
            </div>

            {/* Full-width 4-Column Trust Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-black/[0.08]">
              {[
                { title: '100% Original', desc: 'Zavod qadoqlangan va IMEI tasdiqlangan' },
                { title: '1 yil kafolat', desc: 'Rasmiy servis markazi kafolati' },
                { title: 'Bepul yetkazish', desc: 'Toshkent 3 soatda, viloyatlar 24 soatda' },
                { title: 'Qulay to‘lov', desc: 'Naqd, karta va 12 oylik muddatli to‘lov' },
              ].map((item) => (
                <div key={item.title} className="py-2 space-y-1">
                  <div className="text-sm font-semibold text-[#111315]">{item.title}</div>
                  <div className="text-xs text-[#616770] leading-relaxed">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Verified Phone Catalog */}
        <section id="katalog" className="py-12 lg:py-16 border-t border-black/[0.06]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#111315]">
                  Smartfonlar katalogi
                </h2>
                <p className="text-sm text-[#616770]">
                  Barcha modellar bo‘yicha aniq xususiyatlar va dolzarb narxlar.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#616770] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Model yoki chip qidirish..."
                    aria-label="Telefon qidirish"
                    className="w-56 sm:w-64 pl-9 pr-3.5 py-2 text-xs bg-white border border-black/[0.1] rounded-xl focus:outline-none focus:border-[#0F4C81]"
                  />
                </div>

                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                  aria-label="Saralash tartibi"
                  className="px-3.5 py-2 text-xs font-medium bg-white border border-black/[0.1] rounded-xl focus:outline-none focus:border-[#0F4C81]"
                >
                  <option value="popular">Ommabop modellar</option>
                  <option value="price-asc">Arzonroqdan boshlab</option>
                  <option value="price-desc">Qimmatroqdan boshlab</option>
                </select>
              </div>
            </div>

            {/* Brand Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {BRAND_TABS.map((brand) => {
                const active = brandFilter === brand;
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => setBrandFilter(brand)}
                    className={`px-4 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#111315] text-white'
                        : 'bg-white text-[#616770] border border-black/[0.08] hover:text-[#111315]'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>

            {/* Uniform 3-Column Catalog Grid */}
            {filteredPhones.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-2xl border border-black/[0.08] space-y-3">
                <p className="text-base font-semibold text-[#111315]">
                  Qidiruv bo‘yicha telefon topilmadi
                </p>
                <p className="text-sm text-[#616770]">
                  Boshqa brend yoki model nomini kiritib ko‘ring.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBrandFilter('Barchasi');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0F4C81] rounded-xl cursor-pointer"
                >
                  Barchasini ko‘rsatish
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {filteredPhones.map((phone) => (
                  <PhoneCard
                    key={phone.id}
                    phone={phone}
                    onInspect={setInspectedPhone}
                    onQuickOrder={handleQuickOrder}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Section 3: Official Guarantee & Delivery */}
        <section id="kafolat" className="py-12 lg:py-16 border-t border-black/[0.06] bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <ShieldCheck className="w-6 h-6 text-[#0F4C81]" />
              <h3 className="text-lg font-semibold text-[#111315]">
                Rasmiy UZIMEI va kafolat
              </h3>
              <p className="text-sm text-[#616770] leading-relaxed">
                Har bir qurilma zavod plombasi bilan keladi va O‘zbekiston hududida rasmiy UZIMEI ro‘yxatidan o‘tkazilgan holda topshiriladi.
              </p>
            </div>

            <div className="space-y-2.5">
              <Truck className="w-6 h-6 text-[#0F4C81]" />
              <h3 className="text-lg font-semibold text-[#111315]">
                Tezkor kuryer yetkazmasi
              </h3>
              <p className="text-sm text-[#616770] leading-relaxed">
                Toshkent shahri bo‘ylab 3 soat ichida, barcha viloyat markazlariga esa 24 soat ichida bepul yetkazib beriladi.
              </p>
            </div>

            <div className="space-y-2.5">
              <CheckCircle2 className="w-6 h-6 text-[#0F4C81]" />
              <h3 className="text-lg font-semibold text-[#111315]">
                Tekshirib olish imkoniyati
              </h3>
              <p className="text-sm text-[#616770] leading-relaxed">
                To‘lovni amalga oshirishdan avval telefonning seriya raqami, ekrani va kamera ishlashini kuryer huzurida tekshirishingiz mumkin.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="aloqa" className="border-t border-black/[0.08] bg-[#F7F7F5] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-[#616770]">
          <div className="space-y-1">
            <div className="text-sm font-display font-semibold text-[#111315]">
              TexnoBozor — Online Telefon Bozori
            </div>
            <div>Toshkent sh., Amir Temur shoh ko‘chasi · Har kuni 09:00 – 21:00</div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#katalog" className="hover:text-[#111315]">
              Katalog
            </a>
            <a href="#kafolat" className="hover:text-[#111315]">
              Kafolat shartlari
            </a>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="hover:text-[#111315] cursor-pointer"
            >
              Savat ({totalCartCount})
            </button>
          </div>
        </div>
      </footer>

      {/* Product Detail 3D Modal */}
      <PhoneDetailModal
        phone={inspectedPhone}
        onClose={() => setInspectedPhone(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart & Checkout Drawer */}
      <CartCheckoutDrawer
        isOpen={isDrawerOpen}
        items={cartItems}
        onClose={() => setIsDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        onOrderSuccess={(receipt) => setSuccessBanner(receipt)}
      />
    </div>
  );
}
