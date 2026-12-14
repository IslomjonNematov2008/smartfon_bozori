import { useEffect, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { PhoneColorOption, PhoneSpec, StorageOption } from '../data/phones';
import { formatUzs } from '../data/phones';

export interface CartItem {
  key: string;
  phone: PhoneSpec;
  storage: StorageOption;
  color: PhoneColorOption;
  quantity: number;
}

export interface OrderReceipt {
  orderId: string;
  totalUzs: number;
  message: string;
  telegramSent: boolean;
  customerName: string;
  phone: string;
  items: Array<{
    title: string;
    storage: string;
    colorName: string;
    quantity: number;
    lineTotalUzs: number;
  }>;
}

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onOrderSuccess: (receipt: OrderReceipt) => void;
}

const UZ_CITIES = [
  'Toshkent shahri',
  'Toshkent viloyati',
  'Samarqand',
  'Buxoro',
  'Farg‘ona',
  'Andijon',
  'Namangan',
  'Xorazm',
  'Qashqadaryo',
  'Surxondaryo',
  'Navoiy',
  'Jizzax',
  'Sirdaryo',
  'Qoraqalpog‘iston',
];

export default function CartCheckoutDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderSuccess,
}: CartCheckoutDrawerProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [city, setCity] = useState('Toshkent shahri');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'naqd' | 'karta' | 'bolib_tolash'>('naqd');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (items.length > 0 && receipt) {
      setReceipt(null);
    }
  }, [items.length, receipt]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const totalUzs = items.reduce(
    (sum, item) => sum + item.storage.priceUzs * item.quantity,
    0
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg("Savatingiz bo'sh. Avval telefon tanlang.");
      return;
    }

    if (fullName.trim().length < 2) {
      setErrorMsg('Iltimos, ism va familiyangizni kiriting.');
      return;
    }

    if (!/^[+\d\s()-]{7,25}$/.test(phone.trim())) {
      setErrorMsg("Iltimos, to'g'ri telefon raqamini kiriting (masalan: +998 90 123 45 67).");
      return;
    }

    if (address.trim().length < 3) {
      setErrorMsg("Iltimos, yetkazib berish manzilini kiriting.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            phoneId: item.phone.id,
            storage: item.storage.capacity,
            colorName: item.color.name,
            quantity: item.quantity,
          })),
          customer: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            city,
            address: address.trim(),
            paymentMethod,
            note: note.trim(),
          },
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.ok) {
        setErrorMsg(data.error || "Buyurtmani rasmiylashtirishda xatolik yuz berdi.");
        return;
      }

      const confirmedReceipt: OrderReceipt = {
        orderId: data.orderId,
        totalUzs: data.totalUzs,
        message: 'Haridingiz muvaffaqiyatli amalga oshirildi!',
        telegramSent: Boolean(data.telegramSent),
        customerName: fullName.trim(),
        phone: phone.trim(),
        items: data.items,
      };

      setReceipt(confirmedReceipt);
      onClearCart();
      onOrderSuccess(confirmedReceipt);
      setAddress('');
      setNote('');
    } catch {
      setErrorMsg("Tarmoq bilan aloqa uzildi. Iltimos, qaytadan urinib ko'ring.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Savat va buyurtma rasmiylashtirish"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg h-full bg-white border-l border-black/[0.08] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.06]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#0F4C81]" />
                <h2 className="text-lg font-semibold text-[#111315]">
                  {receipt ? 'Buyurtma holati' : 'Savat va zakas berish'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#616770] hover:text-[#111315] hover:bg-black/[0.05] transition-colors cursor-pointer"
                aria-label="Yopish"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {receipt ? (
                <div className="space-y-5">
                  <div className="p-5 rounded-2xl bg-[#ECFDF5] border border-[#10B981] text-[#065F46] space-y-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-[#065F46]">
                          Haridingiz muvaffaqiyatli amalga oshirildi!
                        </h3>
                        <p className="text-sm text-[#047857]">
                          Buyurtma raqami: <span className="font-mono font-semibold">#{receipt.orderId}</span>
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-[#047857] leading-relaxed">
                      Operatorimiz tez orada {receipt.phone} raqamiga qo‘ng‘iroq qilib yetkazib berish vaqtini tasdiqlaydi.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F7F7F5] border border-black/[0.06] space-y-3">
                    <div className="text-xs font-semibold text-[#111315]">
                      Buyurtma tafsilotlari
                    </div>
                    <div className="divide-y divide-black/[0.06]">
                      {receipt.items.map((item, idx) => (
                        <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                          <div>
                            <div className="font-medium text-[#111315]">{item.title}</div>
                            <div className="text-[#616770]">
                              {item.storage} · {item.colorName} × {item.quantity} dona
                            </div>
                          </div>
                          <div className="font-semibold text-[#111315] tabular-nums">
                            {formatUzs(item.lineTotalUzs)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-black/[0.08] flex items-center justify-between text-sm font-bold text-[#111315]">
                      <span>Jami to‘lov</span>
                      <span className="tabular-nums">{formatUzs(receipt.totalUzs)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setReceipt(null);
                      onClose();
                    }}
                    className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#111315] hover:bg-black rounded-xl transition-colors cursor-pointer"
                  >
                    Katalogga qaytish
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F1F1EE] flex items-center justify-center text-[#616770]">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-semibold text-[#111315]">Savatingiz bo‘sh</h3>
                  <p className="text-sm text-[#616770] max-w-xs mx-auto">
                    Katalogdan o‘zingizga yoqqan smartfonni tanlab, zakas tugmasini bosing.
                  </p>
                </div>
              ) : (
                <>
                  {/* Cart items */}
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#F7F7F5] border border-black/[0.06]"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-sm font-semibold text-[#111315] truncate">
                            {item.phone.brand} {item.phone.model}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-[#616770]">
                            <span>{item.storage.capacity}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/20"
                                style={{ backgroundColor: item.color.hex }}
                              />
                              {item.color.name}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-[#0F4C81] tabular-nums">
                            {formatUzs(item.storage.priceUzs * item.quantity)}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="inline-flex items-center border border-black/[0.1] bg-white rounded-lg">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              className="w-8 h-8 inline-flex items-center justify-center text-[#616770] hover:text-[#111315] cursor-pointer"
                              aria-label="Kamaytirish"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              className="w-8 h-8 inline-flex items-center justify-center text-[#616770] hover:text-[#111315] cursor-pointer"
                              aria-label="Ko'paytirish"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#616770] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            aria-label="O'chirish"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Subtotal */}
                  <div className="p-4 rounded-xl bg-[#FAFAF8] border border-black/[0.06] space-y-2 text-sm">
                    <div className="flex items-center justify-between text-[#616770]">
                      <span>Yetkazib berish</span>
                      <span className="font-medium text-[#15803D]">Bepul (O‘zbekiston bo‘ylab)</span>
                    </div>
                    <div className="flex items-center justify-between text-base font-bold text-[#111315] pt-2 border-t border-black/[0.06]">
                      <span>Jami summa</span>
                      <span className="tabular-nums">{formatUzs(totalUzs)}</span>
                    </div>
                  </div>

                  {/* Checkout Form */}
                  <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
                    <h3 className="text-sm font-semibold text-[#111315]">
                      Yetkazib berish ma’lumotlari
                    </h3>

                    {errorMsg && (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                        {errorMsg}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label htmlFor="order-fullname" className="block text-xs font-medium text-[#111315]">
                        Ism va familiya
                      </label>
                      <input
                        id="order-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Masalan: Jasur Karimov"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-black/[0.14] rounded-xl focus:outline-none focus:border-[#0F4C81]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label htmlFor="order-phone" className="block text-xs font-medium text-[#111315]">
                          Telefon raqami
                        </label>
                        <input
                          id="order-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+998 90 123 45 67"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-black/[0.14] rounded-xl font-mono focus:outline-none focus:border-[#0F4C81]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="order-city" className="block text-xs font-medium text-[#111315]">
                          Hudud / Shahar
                        </label>
                        <select
                          id="order-city"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-black/[0.14] rounded-xl focus:outline-none focus:border-[#0F4C81]"
                        >
                          {UZ_CITIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="order-address" className="block text-xs font-medium text-[#111315]">
                        Aniq manzil
                      </label>
                      <input
                        id="order-address"
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Ko'cha nomi, uy va xonadon raqami"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-black/[0.14] rounded-xl focus:outline-none focus:border-[#0F4C81]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <span className="block text-xs font-medium text-[#111315]">
                        To‘lov usuli
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'naqd', label: 'Naqd pul' },
                          { id: 'karta', label: 'Karta orqali' },
                          { id: 'bolib_tolash', label: '12 oy nasiya' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setPaymentMethod(opt.id as 'naqd' | 'karta' | 'bolib_tolash')
                            }
                            className={`py-2.5 px-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                              paymentMethod === opt.id
                                ? 'border-[#0F4C81] bg-[#0F4C81]/[0.08] text-[#0F4C81]'
                                : 'border-black/[0.1] bg-white text-[#616770] hover:text-[#111315]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="order-note" className="block text-xs font-medium text-[#111315]">
                        Qo‘shimcha izoh (ixtiyoriy)
                      </label>
                      <input
                        id="order-note"
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Yetkazish vaqti yoki qo'shimcha ma'lumot"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-black/[0.14] rounded-xl focus:outline-none focus:border-[#0F4C81]"
                      />
                    </div>
                  </form>
                </>
              )}
            </div>

            {/* Footer CTA */}
            {!receipt && items.length > 0 && (
              <div className="p-6 border-t border-black/[0.06] bg-white">
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="w-full py-3.5 px-5 text-sm font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3D68] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Buyurtma yuborilmoqda...'
                    : `Zakas berish · ${formatUzs(totalUzs)}`}
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
