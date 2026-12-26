import { useEffect, useRef } from 'react';
import { MapPin, Trash2, X } from 'lucide-react';
import { GameEngine } from '../game/engine';
import { getKurdistanCity, KurdistanCityId, Language, TEXT } from '../game/types';

interface FullMapModalProps {
  language: Language;
  cityId: KurdistanCityId;
  engineRef: React.RefObject<GameEngine | null>;
  hasCustomPin: boolean;
  onClose: () => void;
}

const ROAD_CENTERS = [-120, -60, 0, 60, 120];
const BLOCK_CENTERS = [-90, -30, 30, 90];

export function FullMapModal({ language, cityId, engineRef, hasCustomPin, onClose }: FullMapModalProps) {
  const t = TEXT[language];
  const cityDef = getKurdistanCity(cityId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

      // Grass / terrain
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, size, size);

      // Beach & Sea on bottom (+Z)
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, toPx(148), size, toPx(165) - toPx(148));
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, toPx(156), size, size - toPx(156));

      // City Blocks (Park vs Buildings)
      for (const bx of BLOCK_CENTERS) {
        for (const bz of BLOCK_CENTERS) {
          const isPark = bx === 30 && bz === -30;
          ctx.fillStyle = isPark ? '#15803d' : '#334155';
          const x0 = toPx(bx - 22);
          const z0 = toPx(bz - 22);
          const w = toPx(bx + 22) - x0;
          ctx.fillRect(x0, z0, w, w);
        }
      }

      // Roads
      ctx.strokeStyle = '#64748b';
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

      // River / Lake bank label
      ctx.fillStyle = '#e0f2fe';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${cityDef.waterCkb} · ${cityDef.waterEn}`, size / 2, toPx(161));

      // City Primary Landmark (30, -90)
      const citX = toPx(30);
      const citZ = toPx(-90);
      ctx.fillStyle = '#d4a373';
      ctx.fillRect(citX - 14, citZ - 14, 28, 28);
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 2;
      ctx.strokeRect(citX - 14, citZ - 14, 28, 28);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText(language === 'ckb' ? cityDef.landmark1Ckb : cityDef.landmark1En, citX, citZ - 18);

      // City Secondary Landmark (90, 30)
      const bgX = toPx(90);
      const bgZ = toPx(30);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(bgX, bgZ, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#fed7aa';
      ctx.fillText(language === 'ckb' ? cityDef.landmark2Ckb : cityDef.landmark2En, bgX, bgZ - 11);

      // Street Football Pitches
      for (const [fx, fz] of [
        [16, -12.5],
        [-90, 30],
      ]) {
        const px = toPx(fx);
        const pz = toPx(fz);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(px - 8, pz - 5, 16, 10);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(px - 8, pz - 5, 16, 10);
      }

      // Shops
      for (const s of snap.shops) {
        const sx = toPx(s.x);
        const sz = toPx(s.z);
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
            : s.type === 'bank'
            ? '#fbbf24'
            : '#a855f7';
        ctx.fillRect(sx - 6, sz - 6, 12, 12);
        ctx.strokeStyle = s.type === 'bank' ? '#065f46' : '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx - 6, sz - 6, 12, 12);
        if (s.type === 'bank') {
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(language === 'ckb' ? 'بانک' : 'BANK', sx, sz - 9);
        }
      }

      // Street ATMs
      if (snap.atms) {
        for (const atm of snap.atms) {
          const ax = toPx(atm.x);
          const az = toPx(atm.z);
          ctx.fillStyle = '#10b981';
          ctx.fillRect(ax - 3.5, az - 3.5, 7, 7);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.strokeRect(ax - 3.5, az - 3.5, 7, 7);
        }
      }

      // Houses (Emerald = Owned, Amber = For Sale)
      for (const h of snap.houses) {
        const hx = toPx(h.x);
        const hz = toPx(h.z);
        ctx.fillStyle = h.owned ? '#10b981' : '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(hx, hz - 7);
        ctx.lineTo(hx + 6, hz - 1);
        ctx.lineTo(hx + 6, hz + 6);
        ctx.lineTo(hx - 6, hz + 6);
        ctx.lineTo(hx - 6, hz - 1);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Mission Triggers
      for (const m of snap.missions) {
        const mx = toPx(m.x);
        const mz = toPx(m.z);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(mx, mz, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hospital Landmark (+)
      if (snap.hospital) {
        const hx = toPx(snap.hospital.x);
        const hz = toPx(snap.hospital.z);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(hx - 8, hz - 8, 16, 16);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(hx - 8, hz - 8, 16, 16);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(hx - 2, hz - 5.5, 4, 11);
        ctx.fillRect(hx - 5.5, hz - 2, 11, 4);
        ctx.fillStyle = '#fca5a5';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(language === 'ckb' ? 'نەخۆشخانە' : 'Hospital', hx, hz - 11);
      }

      // Vehicles & Police & Ambulance
      for (const v of snap.vehicles) {
        ctx.fillStyle = v.isPolice ? '#ef4444' : '#cbd5e1';
        ctx.beginPath();
        ctx.arc(toPx(v.x), toPx(v.z), v.isPolice ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (snap.ambulance) {
        const ax = toPx(snap.ambulance.x);
        const az = toPx(snap.ambulance.z);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ax, az, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Active Mission Waypoint
      if (snap.waypointX !== null && snap.waypointZ !== null) {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(toPx(snap.waypointX), toPx(snap.waypointZ), 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Custom GPS Pin
      if (snap.customWaypointX !== null && snap.customWaypointZ !== null) {
        const cx = toPx(snap.customWaypointX);
        const cz = toPx(snap.customWaypointZ);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(cx, cz, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Player Arrow
      ctx.save();
      ctx.translate(toPx(snap.playerX), toPx(snap.playerZ));
      ctx.rotate(-snap.playerYaw);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.lineTo(-6.5, -7);
      ctx.lineTo(0, -3.5);
      ctx.lineTo(6.5, -7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    };

    drawMap();
    const id = window.setInterval(drawMap, 120);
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
    engineRef.current?.setCustomWaypoint(worldX, worldZ);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/85 pointer-events-auto">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-sky-400" />
            <h2 className="text-base sm:text-lg font-bold text-white">
              {language === 'ckb' ? `نەخشەی شاری ${cityDef.nameCkb}` : `${cityDef.nameEn} Map`}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {hasCustomPin ? (
              <button
                onClick={() => engineRef.current?.clearCustomWaypoint()}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-rose-300 flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{language === 'ckb' ? 'لابردنی پین' : 'Clear Pin'}</span>
              </button>
            ) : null}
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 flex flex-col items-center gap-3 overflow-y-auto">
          <p className="text-xs text-slate-300 text-center">
            {language === 'ckb'
              ? 'دەست بنێ بە هەر شوێنێکی نەخشەکەدا بۆ دانانی نیشانەی GPS'
              : 'Tap anywhere on the city map to set a GPS Waypoint Pin'}
          </p>
          <canvas
            ref={canvasRef}
            width={460}
            height={460}
            onClick={handleMapTap}
            className="w-full max-w-[440px] aspect-square rounded-2xl border-2 border-slate-700 cursor-crosshair shadow-inner"
          />

          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-300">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500 inline-block" /> {language === 'ckb' ? 'ماڵی خۆت' : 'Owned House'}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-500 inline-block" /> {t.housesShop}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-600 inline-block" /> {language === 'ckb' ? cityDef.teahouseCkb : cityDef.teahouseEn}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-orange-500 rounded-full inline-block" /> {language === 'ckb' ? cityDef.landmark2Ckb : cityDef.landmark2En}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-red-500 inline-block" /> {t.weaponsShop}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-cyan-400 inline-block" /> {t.garageShop}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-pink-400 inline-block" /> {t.clothesShop}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-blue-600 inline-block" /> {t.policeStation}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-pink-500 inline-block" /> {t.salonShop}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-sky-400 inline-block" /> {t.barberShop}</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-yellow-400 rounded-full inline-block" /> Missions</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-sky-400 rounded-full inline-block" /> GPS Pin</span>
          </div>
        </div>
      </div>
    </div>
  );
}
