import { useEffect, useRef } from 'react';
import { Maximize2 } from 'lucide-react';
import { GameEngine } from '../game/engine';

interface MiniMapProps {
  engineRef: React.RefObject<GameEngine | null>;
  onOpenFullMap: () => void;
}

const ROAD_LINES = [-120, -60, 0, 60, 120];

export function MiniMap({ engineRef, onOpenFullMap }: MiniMapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let timerId = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      const engine = engineRef.current;
      if (canvas && engine) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const snap = engine.getMinimapSnapshot();
          const size = canvas.width;
          const half = size / 2;
          const scale = 0.52;

          ctx.clearRect(0, 0, size, size);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(0, 0, size, size);

          ctx.save();
          ctx.translate(half, half);

          // Draw city roads relative to player
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 7;
          for (const r of ROAD_LINES) {
            const rx = (r - snap.playerX) * scale;
            const rz = (r - snap.playerZ) * scale;
            ctx.beginPath();
            ctx.moveTo(rx, -180);
            ctx.lineTo(rx, 180);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(-180, rz);
            ctx.lineTo(180, rz);
            ctx.stroke();
          }

          // Kirkuk Landmarks (Citadel & Baba Gurgur)
          const citX = (30 - snap.playerX) * scale;
          const citZ = (-90 - snap.playerZ) * scale;
          ctx.fillStyle = '#d4a373';
          ctx.fillRect(citX - 7, citZ - 7, 14, 14);
          ctx.strokeStyle = '#fef3c7';
          ctx.lineWidth = 1;
          ctx.strokeRect(citX - 7, citZ - 7, 14, 14);

          const bgX = (90 - snap.playerX) * scale;
          const bgZ = (30 - snap.playerZ) * scale;
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.arc(bgX, bgZ, 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Shops (including red Gun Shop and amber Kirkuk Chaikhana)
          for (const s of snap.shops) {
            const sx = (s.x - snap.playerX) * scale;
            const sz = (s.z - snap.playerZ) * scale;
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
            ctx.fillRect(sx - 3.5, sz - 3.5, 7, 7);
          }

          // Street ATMs (emerald/cyan)
          if (snap.atms) {
            for (const atm of snap.atms) {
              const ax = (atm.x - snap.playerX) * scale;
              const az = (atm.z - snap.playerZ) * scale;
              ctx.fillStyle = '#10b981';
              ctx.fillRect(ax - 2.5, az - 2.5, 5, 5);
            }
          }

          // Houses (Emerald if owned, Amber if for sale)
          for (const h of snap.houses) {
            const hx = (h.x - snap.playerX) * scale;
            const hz = (h.z - snap.playerZ) * scale;
            ctx.fillStyle = h.owned ? '#10b981' : '#f59e0b';
            ctx.beginPath();
            ctx.moveTo(hx, hz - 4.5);
            ctx.lineTo(hx + 4, hz);
            ctx.lineTo(hx + 4, hz + 4);
            ctx.lineTo(hx - 4, hz + 4);
            ctx.lineTo(hx - 4, hz);
            ctx.closePath();
            ctx.fill();
          }

          // Mission beacons
          for (const m of snap.missions) {
            const mx = (m.x - snap.playerX) * scale;
            const mz = (m.z - snap.playerZ) * scale;
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(mx, mz, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // Hospital Medical Cross (+)
          if (snap.hospital) {
            const hx = (snap.hospital.x - snap.playerX) * scale;
            const hz = (snap.hospital.z - snap.playerZ) * scale;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(hx - 5, hz - 5, 10, 10);
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(hx - 1.4, hz - 3.6, 2.8, 7.2);
            ctx.fillRect(hx - 3.6, hz - 1.4, 7.2, 2.8);
          }

          // Vehicles & Police & Ambulance
          for (const v of snap.vehicles) {
            const vx = (v.x - snap.playerX) * scale;
            const vz = (v.z - snap.playerZ) * scale;
            if (Math.abs(vx) > half || Math.abs(vz) > half) continue;
            ctx.fillStyle = v.isPolice ? '#ef4444' : '#94a3b8';
            ctx.beginPath();
            ctx.arc(vx, vz, v.isPolice ? 3.2 : 2.1, 0, Math.PI * 2);
            ctx.fill();
          }

          if (snap.ambulance) {
            const ax = (snap.ambulance.x - snap.playerX) * scale;
            const az = (snap.ambulance.z - snap.playerZ) * scale;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(ax, az, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          // Active Mission Waypoint
          if (snap.waypointX !== null && snap.waypointZ !== null) {
            const wx = (snap.waypointX - snap.playerX) * scale;
            const wz = (snap.waypointZ - snap.playerZ) * scale;
            const clampedX = Math.max(-half + 8, Math.min(half - 8, wx));
            const clampedZ = Math.max(-half + 8, Math.min(half - 8, wz));
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.arc(clampedX, clampedZ, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          // Custom GPS Pin
          if (snap.customWaypointX !== null && snap.customWaypointZ !== null) {
            const cx = (snap.customWaypointX - snap.playerX) * scale;
            const cz = (snap.customWaypointZ - snap.playerZ) * scale;
            const clampedX = Math.max(-half + 8, Math.min(half - 8, cx));
            const clampedZ = Math.max(-half + 8, Math.min(half - 8, cz));
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(clampedX, clampedZ, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          // Player directional arrow at center
          ctx.rotate(-snap.playerYaw);
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.moveTo(0, 6);
          ctx.lineTo(-4.5, -5);
          ctx.lineTo(0, -2.5);
          ctx.lineTo(4.5, -5);
          ctx.closePath();
          ctx.fill();

          ctx.restore();
        }
      }
      const nextDelay = engineRef.current?.isLowPerfMode() ? 170 : 95;
      timerId = window.setTimeout(draw, nextDelay);
    };
    draw();
    return () => clearTimeout(timerId);
  }, [engineRef]);

  return (
    <button
      onClick={onOpenFullMap}
      aria-label="Open Full City Map"
      className="relative rounded-2xl overflow-hidden border-2 border-slate-700/90 hover:border-sky-400 bg-slate-900 shadow-lg w-[108px] h-[108px] sm:w-[126px] sm:h-[126px] transition-colors cursor-pointer"
    >
      <canvas ref={canvasRef} width={126} height={126} className="w-full h-full block" />
      <span className="absolute top-1 left-1.5 text-[10px] font-display font-bold text-slate-300 tracking-wider pointer-events-none">
        N
      </span>
      <span className="absolute bottom-1 right-1 p-1 rounded-md bg-slate-950/75 text-sky-300 pointer-events-none">
        <Maximize2 className="w-3 h-3" />
      </span>
    </button>
  );
}
