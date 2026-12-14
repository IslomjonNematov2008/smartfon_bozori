import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Box, Check, Image as ImageIcon, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import type { PhoneColorOption, PhoneSpec, StorageOption } from '../data/phones';
import { formatUzs } from '../data/phones';
import Phone3DViewer from './Phone3DViewer';

interface PhoneDetailModalProps {
  phone: PhoneSpec | null;
  onClose: () => void;
  onAddToCart: (
    phone: PhoneSpec,
    storage: StorageOption,
    color: PhoneColorOption,
    openCheckout: boolean
  ) => void;
}

export default function PhoneDetailModal({
  phone,
  onClose,
  onAddToCart,
}: PhoneDetailModalProps) {
  const [selectedColor, setSelectedColor] = useState<PhoneColorOption | null>(null);
  const [selectedStorage, setSelectedStorage] = useState<StorageOption | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (phone) {
      setSelectedColor(phone.colors[0]);
      setSelectedStorage(phone.storageOptions[0]);
      setViewMode('3d');
      setAddedFeedback(false);
    }
  }, [phone]);

  useEffect(() => {
    if (!phone) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phone, onClose]);

  if (!phone || !selectedColor || !selectedStorage) return null;

  const specRows: Array<{ label: string; value: string }> = [
    { label: 'Displey', value: phone.specs.display },
    { label: 'Protsessor', value: phone.specs.processor },
    { label: 'Operativ xotira', value: phone.specs.ram },
    { label: 'Asosiy kamera', value: phone.specs.mainCamera },
    { label: 'Old kamera', value: phone.specs.frontCamera },
    { label: 'Batareya', value: phone.specs.battery },
    { label: 'Quvvatlash', value: phone.specs.charging },
    { label: 'Korpus va himoya', value: phone.specs.body },
    { label: 'Operatsion tizim', value: phone.specs.os },
    { label: 'Aloqa va portlar', value: phone.specs.connectivity },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-modal-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl border border-black/[0.08] shadow-2xl"
        >
          {/* Modal Header */}
          <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-4 bg-white/95 backdrop-blur-md border-b border-black/[0.06]">
            <div className="flex items-center gap-2 text-xs text-[#616770] truncate">
              <span className="font-semibold text-[#111315]">{phone.brand}</span>
              <span aria-hidden="true">/</span>
              <span className="truncate">{phone.model}</span>
              <span aria-hidden="true">·</span>
              <span>{phone.releaseYear}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#616770] hover:text-[#111315] hover:bg-black/[0.05] transition-colors shrink-0 cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 lg:p-8">
            {/* Left Stage: 3D Viewer / Studio Photo */}
            <div className="lg:col-span-5 space-y-4">
              {phone.imageUrl && (
                <div className="inline-flex items-center gap-1 p-1 bg-[#F1F1EE] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      viewMode === '3d'
                        ? 'bg-white text-[#111315] shadow-xs'
                        : 'text-[#616770] hover:text-[#111315]'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    3D Model
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('photo')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      viewMode === 'photo'
                        ? 'bg-white text-[#111315] shadow-xs'
                        : 'text-[#616770] hover:text-[#111315]'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Fotografiya
                  </button>
                </div>
              )}

              {viewMode === '3d' || !phone.imageUrl ? (
                <Phone3DViewer
                  phone={phone}
                  selectedColor={selectedColor}
                  heightClass="h-[380px] sm:h-[420px]"
                  compact
                />
              ) : (
                <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#ECECE8] border border-black/[0.06]">
                  <img
                    src={phone.imageUrl}
                    alt={`${phone.brand} ${phone.model}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#F7F7F5] border border-black/[0.06] text-xs text-[#616770]">
                <ShieldCheck className="w-4 h-4 text-[#0F4C81] shrink-0" />
                <span>
                  {phone.warranty} · UZIMEI bazasida rasmiy ro‘yxatdan o‘tgan
                </span>
              </div>
            </div>

            {/* Right Column: Contiguous Purchase Module + Verified Specs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#616770]">
                  <span className="font-medium text-[#15803D]">{phone.stockNote}</span>
                  <span aria-hidden="true">·</span>
                  <span>{phone.warranty}</span>
                </div>
                <h2
                  id="pdp-modal-title"
                  className="text-2xl sm:text-3xl font-semibold text-[#111315] tracking-tight"
                >
                  {phone.brand} {phone.model}
                </h2>
                <p className="text-sm text-[#616770] leading-relaxed">{phone.tagline}</p>
              </div>

              {/* Price & Monthly Plan */}
              <div className="p-4 rounded-xl bg-[#F7F7F5] border border-black/[0.06] flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <div className="text-xs text-[#616770]">Narxi</div>
                  <div className="text-2xl font-bold text-[#111315] tabular-nums">
                    {formatUzs(selectedStorage.priceUzs)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[#616770]">Muddatli to‘lov (12 oy)</div>
                  <div className="text-sm font-semibold text-[#0F4C81] tabular-nums">
                    oyiga {formatUzs(selectedStorage.monthlyUzs)} dan
                  </div>
                </div>
              </div>

              {/* Color Picker */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#111315]">Korpus rangi</span>
                  <span className="text-[#616770]">{selectedColor.name}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {phone.colors.map((color) => {
                    const active = color.name === selectedColor.name;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-[#0F4C81] bg-[#0F4C81]/[0.06] text-[#111315]'
                            : 'border-black/[0.09] bg-white text-[#616770] hover:border-black/25'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                          style={{ backgroundColor: color.hex }}
                        />
                        {color.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Storage Picker */}
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-[#111315]">Doimiy xotira hajmi</div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {phone.storageOptions.map((option) => {
                    const active = option.capacity === selectedStorage.capacity;
                    return (
                      <button
                        key={option.capacity}
                        type="button"
                        onClick={() => setSelectedStorage(option)}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-[#111315] bg-[#111315] text-white'
                            : 'border-black/[0.1] bg-white text-[#111315] hover:border-black/30'
                        }`}
                      >
                        {option.capacity}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(phone, selectedStorage, selectedColor, true);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-[#0F4C81] hover:bg-[#0C3D68] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Zakas berish — {formatUzs(selectedStorage.priceUzs)}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(phone, selectedStorage, selectedColor, false);
                    setAddedFeedback(true);
                    window.setTimeout(() => setAddedFeedback(false), 1600);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#111315] bg-[#F1F1EE] hover:bg-[#E5E5E0] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4 text-[#15803D]" />
                      Savatga qo‘shildi
                    </>
                  ) : (
                    "Savatga qo'shish"
                  )}
                </button>
              </div>

              {/* Verified Technical Specifications */}
              <div className="pt-4 border-t border-black/[0.08] space-y-3">
                <h3 className="text-sm font-semibold text-[#111315]">
                  Rasmiy texnik xususiyatlar
                </h3>
                <dl className="divide-y divide-black/[0.06] border border-black/[0.08] rounded-xl overflow-hidden">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-4 py-2.5 text-xs bg-white odd:bg-[#FAFAF8]"
                    >
                      <dt className="font-medium text-[#616770]">{row.label}</dt>
                      <dd className="sm:col-span-2 text-[#111315] leading-relaxed">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
