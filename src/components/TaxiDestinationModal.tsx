import { useEffect, useMemo, useRef } from 'react';
import { CarTaxiFront, Home, LogOut, MapPin, Navigation } from 'lucide-react';
import { GameEngine } from '../game/engine';
import { CITY_HOUSES, getKurdistanCity, KurdistanCityId, Language } from '../game/types';

interface TaxiDestinationModalProps {
  language: Language;
  cityId: KurdistanCityId;
  driverNameCkb: string;
  driverNameEn: string;
  fare: number;
  cash: number;
  engineRef: React.RefObject<GameEngine | null>;
  onSelectDestination: (x: number, z: number, labelCkb: string, labelEn: string) => void;
  onExitTaxi: () => void;
}

const ROAD_CENTERS = [-120, -60, 0, 60, 120];
const BLOCK_CENTERS = [-90, -30, 30, 90];

export function TaxiDestinationModal({
  language,
  cityId,
  driverNameCkb,
  driverNameEn,
  fare,
  cash,
  engineRef,
  onSelectDestination,
  onExitTaxi,
}: TaxiDestinationModalProps) {
  const cityDef = getKurdistanCity(cityId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const quickDestinations = useMemo(() => {
    const snap = engineRef.current?.getMinimapSnapshot();
    const list: Array<{ id: string; x: number; z: number; labelCkb: string; labelEn: string; accent: string }> = [
      {
        id: 'citadel',
        x: 30,
        z: -62,
        labelCkb: cityDef.landmark1Ckb,
        labelEn: cityDef.landmark1En,
        accent: 'border-amber-400/60 text-amber-200 bg-amber-500/15 hover:bg-amber-500/25',
      },
      {
        id: 'landmark2',
        x: 90,
        z: 58,
        labelCkb: cityDef.landmark2Ckb,
        labelEn: cityDef.landmark2En,
        accent: 'border-orange-400/60 text-orange-200 bg-orange-500/15 hover:bg-orange-500/25',
      },
      {
        id: 'teahouse',
        x: -41,
        z: -4,
        labelCkb: cityDef.teahouseCkb,
        labelEn: cityDef.teahouseEn,
        accent: 'border-yellow-400/60 text-yellow-200 bg-yellow-500/15 hover:bg-yellow-500/25',
      },
      {
        id: 'park',
        x: 30,
        z: -4,
        labelCkb: language === 'ckb' ? 'پارکی ناوەند' : 'Central Park',
        labelEn: 'Central Park',
        accent: 'border-emerald-400/60 text-emerald-200 bg-emerald-500/15 hover:bg-emerald-500/25',
      },
    ];

    if (snap) {
      for (const s of snap.shops) {
        if (s.type === 'teahouse') continue;
        const labels: Record<string, [string, string, string]> = {
          barber: ['سەرتاشخانە', 'Barbershop', 'border-sky-400/60 text-sky-200 bg-sky-500/15 hover:bg-sky-500/25'],
          salon: ['ساڵۆنی کچان', 'Girls Salon', 'border-pink-400/60 text-pink-200 bg-pink-500/15 hover:bg-pink-500/25'],
          police_station: ['بنکەی پۆلیس', 'Police Station', 'border-blue-400/60 text-blue-200 bg-blue-500/15 hover:bg-blue-500/25'],
          garage: ['گەراجی ئۆتۆمبێل', 'Auto Garage', 'border-cyan-400/60 text-cyan-200 bg-cyan-500/15 hover:bg-cyan-500/25'],
          clothes: ['جل و بەرگی کوردی', 'Kurdish Tailor', 'border-pink-400/60 text-pink-200 bg-pink-500/15 hover:bg-pink-500/25'],
          weapons: ['دوکانی چەک', 'Weapon Shop', 'border-rose-400/60 text-rose-200 bg-rose-500/15 hover:bg-rose-500/25'],
          gadgets: ['دوکانی کەرەستە', 'Gadget Shop', 'border-purple-400/60 text-purple-200 bg-purple-500/15 hover:bg-purple-500/25'],
        };
        const cfg = labels[s.type];
        if (cfg) {
          list.push({
            id: `shop-${s.type}`,
            x: s.x,
            z: s.z,
            labelCkb: cfg[0],
            labelEn: cfg[1],
            accent: cfg[2],
          });
        }
      }
      for (const h of snap.houses) {
        if (!h.owned) continue;
        const localized = cityDef.houseNames[h.id];
        const fallback = CITY_HOUSES.find((d) => d.id === h.id);
        list.push({
          id: `house-${h.id}`,
          x: h.x,
          z: h.z,
          labelCkb: localized?.nameCkb ?? fallback?.nameCkb ?? 'ماڵەکەم',
          labelEn: localized?.nameEn ?? fallback?.nameEn ?? 'My Home',
          accent: 'border-emerald-400/70 text-emerald-200 bg-emerald-500/20 hover:bg-emerald-500/30',
        });
      }
    }
    return list;
  }, [cityDef, engineRef, language]);

  useEffect(() => {
    const drawMap = () => {
      const canvas = canvasRef.current;
      const engine = engineRef.current;
      if (!canvas || !engine) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const snap = engine.getMinimapSnapshot();
      const size = canvas.width;
      const toPx = (worldCoord: number) => ((worldCoord + 165) / 330) * size;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, size, size);

      // Waterfront
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(0, toPx(148), size, toPx(165) - toPx(148));
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, toPx(156), size, size - toPx(156));

      // City Blocks
      for (const bx of BLOCK_CENTERS) {
        for (const bz of BLOCK_CENTERS) {
          const isPark = bx === 30 && bz === -30;
          ctx.fillStyle = isPark ? '#15803d' : '#1e293b';
          const x0 = toPx(bx - 22);
          const z0 = toPx(bz - 22);
          const w = toPx(bx + 22) - x0;
          ctx.fillRect(x0, z0, w, w);
        }
      }

      // Roads
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 10;
      for (const r of ROAD_CENTERS) {
        const p = toPx(r);
        ctx.beginPath();
        ctx.moveTo(p, toPx(-145));
        ctx.lineTo(p, toPx(145));
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(toPx(-145), p);
        ctx.lineTo(toPx(145), p);
        ctx.stroke();
      }

      // Landmarks
      const citX = toPx(30);
      const citZ = toPx(-90);
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(citX - 12, citZ - 12, 24, 24);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(language === 'ckb' ? cityDef.landmark1Ckb : cityDef.landmark1En, citX, citZ - 16);

      const bgX = toPx(90);
      const bgZ = toPx(30);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(bgX, bgZ, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fed7aa';
      ctx.fillText(language === 'ckb' ? cityDef.landmark2Ckb : cityDef.landmark2En, bgX, bgZ - 10);

      // Shops
      for (const s of snap.shops) {
        ctx.fillStyle =
          s.type === 'garage'
            ? '#06b6d4'
            : s.type === 'clothes'
            ? '#f472b6'
            : s.type === 'weapons'
            ? '#ef4444'
            : s.type === 'teahouse'
            ? '#d97706'
            : s.type === 'barber'
            ? '#38bdf8'
            : s.type === 'salon'
            ? '#ec4899'
            : s.type === 'police_station'
            ? '#2563eb'
            : '#a855f7';
        ctx.fillRect(toPx(s.x) - 5, toPx(s.z) - 5, 10, 10);
      }

      // Houses
      for (const h of snap.houses) {
        ctx.fillStyle = h.owned ? '#10b981' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(toPx(h.x), toPx(h.z), 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Current Taxi Position Pin
      ctx.save();
      ctx.translate(toPx(snap.playerX), toPx(snap.playerZ));
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    };

    drawMap();
    const id = window.setInterval(drawMap, 180);
    return () => clearInterval(id);
  }, [engineRef, cityDef, language]);

  const handleMapTap = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const nz = (e.clientY - rect.top) / rect.height;
    const worldX = nx * 330 - 165;
    const worldZ = nz * 330 - 165;
    onSelectDestination(
      worldX,
      worldZ,
      language === 'ckb' ? 'شوێنی دیاریکراو' : 'Map Destination',
      'Map Destination'
    );
  };

  return (
    <div className="fixed inset-0 z-30 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-slate-950/55 pointer-events-auto">
      <div className="w-full max-w-lg bg-slate-900/95 border-2 border-amber-400/70 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Taxi Chauffeur Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow">
              <CarTaxiFront className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-extrabold text-white truncate">
                {language === 'ckb' ? 'دەچیت بۆ کوێ؟' : 'Where do you want to go?'}
              </div>
              <div className="text-[11px] text-amber-300 truncate">
                {language === 'ckb'
                  ? `${driverNameCkb} · کرێ ${fare} دینار (باڵانس ${cash.toLocaleString()} دینار)`
                  : `${driverNameEn} · Fare ${fare} IQD (Cash ${cash.toLocaleString()} IQD)`}
              </div>
            </div>
          </div>

          <button
            onClick={onExitTaxi}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold min-h-[40px] whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>{language === 'ckb' ? 'دابەزین' : 'Step Out'}</span>
          </button>
        </div>

        <div className="p-3.5 overflow-y-auto space-y-3">
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-300">
            <Navigation className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              {language === 'ckb'
                ? 'دەست بنێ بە نەخشەکەدا یان شوێنێک هەڵبژێرە تا تاکسی بتبات'
                : 'Tap anywhere on the map or pick a destination'}
            </span>
          </div>

          <canvas
            ref={canvasRef}
            width={420}
            height={420}
            onClick={handleMapTap}
            className="w-full max-w-[340px] mx-auto aspect-square rounded-2xl border-2 border-slate-700 hover:border-amber-400 cursor-crosshair shadow-inner block"
          />

          {/* Quick City Destinations */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-amber-400" />
              <span>{language === 'ckb' ? 'شوێنە خێراکان' : 'Quick Destinations'}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {quickDestinations.map((dest) => (
                <button
                  key={dest.id}
                  onClick={() => onSelectDestination(dest.x, dest.z, dest.labelCkb, dest.labelEn)}
                  className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 min-h-[40px] transition-colors ${dest.accent}`}
                >
                  {dest.id.startsWith('house-') ? <Home className="w-3.5 h-3.5 shrink-0" /> : null}
                  <span className="truncate">{language === 'ckb' ? dest.labelCkb : dest.labelEn}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
