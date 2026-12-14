import { useState, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Box, Check, ShoppingBag } from 'lucide-react';
import type { PhoneSpec } from '../data/phones';
import { formatUzs } from '../data/phones';

interface PhoneCardProps {
  phone: PhoneSpec;
  onInspect: (phone: PhoneSpec) => void;
  onQuickOrder: (phone: PhoneSpec) => void;
}

function HardwareVectorStage({ phone }: { phone: PhoneSpec }) {
  const mainColor = phone.colors[0]?.hex || '#27292C';
  const frameColor = phone.colors[0]?.frameHex || '#6B7280';

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F1F1EE] via-[#E8E8E3] to-[#DFDFD9] p-6">
      <div className="flex items-center gap-4">
        {/* Back chassis illustration */}
        <div
          className="relative w-24 h-48 rounded-[20px] shadow-xl border-2 transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-2"
          style={{ backgroundColor: mainColor, borderColor: frameColor }}
        >
          {phone.cameraStyle === 'dual-pill' && (
            <div className="absolute top-3 left-3 w-8 h-16 rounded-full bg-black/25 border border-white/20 flex flex-col items-center justify-between p-1.5">
              <span className="w-4 h-4 rounded-full bg-[#111315] ring-2 ring-white/30" />
              <span className="w-4 h-4 rounded-full bg-[#111315] ring-2 ring-white/30" />
            </div>
          )}
          {phone.cameraStyle === 'quad-vertical' && (
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              <span className="w-4 h-4 rounded-full bg-[#111315] ring-2 ring-white/35" />
              <span className="w-4 h-4 rounded-full bg-[#111315] ring-2 ring-white/35" />
              <span className="w-4 h-4 rounded-full bg-[#111315] ring-2 ring-white/35" />
            </div>
          )}
          {phone.cameraStyle === 'triple-square' && (
            <div className="absolute top-3 left-3 w-11 h-11 rounded-xl bg-black/25 border border-white/20 grid grid-cols-2 gap-1 p-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-[#111315] ring-1 ring-white/40" />
              <span className="w-3.5 h-3.5 rounded-full bg-[#111315] ring-1 ring-white/40" />
              <span className="w-3.5 h-3.5 rounded-full bg-[#111315] ring-1 ring-white/40" />
            </div>
          )}
          <div className="absolute bottom-4 inset-x-0 text-center text-[10px] font-medium tracking-wider text-white/60 uppercase">
            {phone.brand}
          </div>
        </div>

        {/* Front OLED display illustration */}
        <div
          className="relative w-24 h-48 rounded-[20px] bg-[#0B0E14] shadow-2xl border-2 overflow-hidden transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-2"
          style={{ borderColor: frameColor }}
        >
          <div
            className="absolute inset-1 rounded-[15px] flex flex-col items-center justify-between py-4 px-2"
            style={{
              background: `linear-gradient(160deg, #0D1B2A 0%, ${mainColor} 55%, #090D16 100%)`,
            }}
          >
            <div className="w-7 h-1.5 rounded-full bg-black/80" />
            <div className="text-center">
              <div className="text-xl font-display font-semibold text-white tracking-tight">12:45</div>
              <div className="text-[9px] text-white/75 mt-0.5">{phone.model}</div>
            </div>
            <div className="w-10 h-1 rounded-full bg-white/50" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PhoneCard({ phone, onInspect, onQuickOrder }: PhoneCardProps) {
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 260,
    damping: 22,
  });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(px);
    mouseY.set(py);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const startingPrice = phone.storageOptions[0]?.priceUzs ?? 0;
  const startingStorage = phone.storageOptions[0]?.capacity ?? '';

  const handleBuyClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setJustAdded(true);
    onQuickOrder(phone);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <motion.article
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.18 }}
      onClick={() => onInspect(phone)}
      className="group preserve-3d flex flex-col bg-white rounded-2xl border border-black/[0.08] overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-200"
    >
      {/* Visual Stage */}
      <div className="relative aspect-[4/3] w-full bg-[#EFEFEA] overflow-hidden">
        {phone.imageUrl && !imageError ? (
          <img
            src={phone.imageUrl}
            alt={`${phone.brand} ${phone.model}`}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <HardwareVectorStage phone={phone} />
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInspect(phone);
          }}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/92 backdrop-blur-sm text-[#111315] rounded-lg border border-black/[0.08] shadow-sm hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label={`${phone.model} ni 3D rejimda ko'rish`}
        >
          <Box className="w-3.5 h-3.5 text-[#0F4C81]" />
          3D ko‘rish
        </button>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5 gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#616770]">
            <span className="font-medium text-[#111315]">{phone.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{phone.releaseYear}</span>
            <span aria-hidden="true">·</span>
            <span>{phone.stockNote}</span>
          </div>

          <h3 className="text-lg font-semibold text-[#111315] leading-snug">
            {phone.model}
          </h3>

          <p className="text-sm text-[#616770] leading-relaxed line-clamp-2">
            {phone.tagline}
          </p>

          <div className="pt-1 text-xs text-[#616770] space-y-1">
            <div className="truncate">Protsessor: {phone.specs.processor.split('(')[0].trim()}</div>
            <div className="truncate">
              Xotira: {phone.specs.ram.split(' ')[0]} {phone.specs.ram.split(' ')[1]} ·{' '}
              {phone.storageOptions.map((s) => s.capacity).join(' / ')}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[#616770]">{startingStorage} dan</div>
            <div className="text-base font-semibold text-[#111315] tabular-nums">
              {formatUzs(startingPrice)}
            </div>
          </div>

          <button
            type="button"
            onClick={handleBuyClick}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              justAdded
                ? 'bg-[#15803D] text-white'
                : 'bg-[#0F4C81] text-white hover:bg-[#0C3D68]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Qo‘shildi
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                Zakas berish
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
