'use client';

import { useState } from 'react';
import { getProvinceLabel } from '@/lib/utils';

interface ProvinceData {
  province: string;
  value: number;
  color?: string;
}

interface CambodiaMapProps {
  data?: ProvinceData[];
  onProvinceClick?: (province: string) => void;
  valueLabel?: string;
}

const PROVINCE_COORDINATES: Record<string, { path: string; transform?: string }> = {
  BANTEAY_MEANCHEY: { path: 'M 55 70 L 110 65 L 120 95 L 95 110 L 60 105 Z' },
  BATTAMBANG: { path: 'M 60 105 L 95 110 L 105 145 L 70 155 L 50 135 Z' },
  KAMPONG_CHAM: { path: 'M 220 155 L 260 148 L 270 175 L 240 185 L 215 175 Z' },
  KAMPONG_CHHNANG: { path: 'M 150 145 L 195 140 L 190 170 L 155 170 Z' },
  KAMPONG_SPEU: { path: 'M 130 175 L 190 170 L 195 200 L 175 215 L 140 210 L 125 195 Z' },
  KAMPONG_THOM: { path: 'M 170 95 L 220 88 L 230 125 L 195 130 L 165 120 Z' },
  KAMPOT: { path: 'M 130 240 L 180 235 L 185 265 L 145 270 L 125 255 Z' },
  KANDAL: { path: 'M 190 185 L 238 180 L 248 200 L 235 220 L 200 215 L 190 200 Z' },
  KEP: { path: 'M 190 270 L 210 268 L 208 278 L 192 278 Z' },
  KOH_KONG: { path: 'M 40 180 L 80 170 L 90 210 L 70 230 L 35 215 Z' },
  KRATIE: { path: 'M 265 130 L 305 125 L 310 158 L 280 160 L 260 148 Z' },
  MONDULKIRI: { path: 'M 310 115 L 360 108 L 370 150 L 330 155 L 305 145 Z' },
  OTDAR_MEANCHEY: { path: 'M 75 25 L 130 20 L 135 55 L 85 60 L 70 40 Z' },
  PAILIN: { path: 'M 35 95 L 55 90 L 58 108 L 40 110 Z' },
  PHNOM_PENH: { path: 'M 210 222 L 248 215 L 255 235 L 218 240 Z' },
  PREAH_SIHANOUK: { path: 'M 85 245 L 115 240 L 120 265 L 100 275 L 82 262 Z' },
  PREAH_VIHEAR: { path: 'M 140 20 L 195 15 L 200 50 L 160 55 L 145 40 Z' },
  PREY_VENG: { path: 'M 240 205 L 280 198 L 290 225 L 260 235 L 245 218 Z' },
  PURSAT: { path: 'M 85 110 L 135 105 L 140 145 L 110 150 L 95 130 Z' },
  RATANAKIRI: { path: 'M 330 60 L 385 55 L 395 102 L 355 108 L 325 100 Z' },
  SIEM_REAP: { path: 'M 115 55 L 165 50 L 170 85 L 130 90 L 110 75 Z' },
  STUNG_TRENG: { path: 'M 225 55 L 275 48 L 280 85 L 240 90 L 225 75 Z' },
  SVAY_RIENG: { path: 'M 255 238 L 298 230 L 305 258 L 270 265 L 255 250 Z' },
  TAKEO: { path: 'M 175 225 L 215 220 L 210 248 L 180 250 L 170 238 Z' },
  TBONG_KHMUM: { path: 'M 240 160 L 290 155 L 295 185 L 260 190 L 245 175 Z' },
};

const DEFAULT_COLORS = [
  '#dbeafe', '#bfdbfe', '#93c5fd', '#60a5fa', '#3b82f6',
  '#2563eb', '#1d4ed8', '#1e40af', '#1e3a8a', '#172554',
];

function getColor(value: number, maxValue: number): string {
  if (maxValue === 0) return '#f3f4f6';
  const ratio = value / maxValue;
  if (ratio === 0) return '#f3f4f6';
  if (ratio < 0.1) return '#dbeafe';
  if (ratio < 0.25) return '#93c5fd';
  if (ratio < 0.5) return '#60a5fa';
  if (ratio < 0.75) return '#2563eb';
  return '#1e3a8a';
}

export default function CambodiaMap({ data, onProvinceClick, valueLabel = 'Value' }: CambodiaMapProps) {
  const [tooltip, setTooltip] = useState<{ province: string; value: number; x: number; y: number } | null>(null);

  const dataMap = new Map((data || []).map((d) => [d.province, d.value]));
  const maxValue = Math.max(...Array.from(dataMap.values()), 1);

  return (
    <div className="relative">
      <svg viewBox="0 0 420 300" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        {Object.entries(PROVINCE_COORDINATES).map(([province, coords]) => {
          const value = dataMap.get(province) || 0;
          const fillColor = getColor(value, maxValue);
          return (
            <path
              key={province}
              d={coords.path}
              transform={coords.transform || ''}
              fill={fillColor}
              stroke="#ffffff"
              strokeWidth={1.5}
              className="cursor-pointer transition-opacity hover:opacity-80"
              onClick={() => onProvinceClick?.(province)}
              onMouseEnter={(e) => {
                const rect = (e.target as SVGElement).getBoundingClientRect();
                const svg = (e.target as SVGElement).closest('svg')!.getBoundingClientRect();
                setTooltip({
                  province,
                  value,
                  x: rect.left - svg.left + rect.width / 2,
                  y: rect.top - svg.top,
                });
              }}
              onMouseLeave={() => setTooltip(null)}
            />
          );
        })}
        {/* Labels for major provinces */}
        <text x="155" y="45" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Preah Vihear</text>
        <text x="85" y="85" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Siem Reap</text>
        <text x="230" y="55" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Stung Treng</text>
        <text x="350" y="85" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Ratanakiri</text>
        <text x="80" y="135" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Battambang</text>
        <text x="200" y="110" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Kampong Thom</text>
        <text x="230" y="230" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Phnom Penh</text>
        <text x="160" y="250" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Kampot</text>
        <text x="105" y="260" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Sihanouk</text>
        <text x="110" y="170" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Kampong Chhnang</text>
        <text x="275" y="175" textAnchor="middle" className="text-[6px] fill-gray-600 font-medium">Kratie</text>
      </svg>

      {tooltip && (
        <div
          className="absolute bg-gray-900 text-white text-xs rounded-lg px-3 py-2 pointer-events-none z-10 -translate-x-1/2 -translate-y-full"
          style={{ left: tooltip.x, top: tooltip.y - 8 }}
        >
          <p className="font-semibold">{getProvinceLabel(tooltip.province)}</p>
          <p className="text-gray-300">{valueLabel}: {tooltip.value.toLocaleString()}</p>
        </div>
      )}

      <div className="mt-2 flex items-center justify-end gap-2 text-xs text-gray-500">
        <span>Low</span>
        <div className="flex gap-0.5">
          {['#f3f4f6', '#dbeafe', '#93c5fd', '#60a5fa', '#2563eb', '#1e3a8a'].map((c) => (
            <div key={c} className="w-4 h-3" style={{ backgroundColor: c }} />
          ))}
        </div>
        <span>High</span>
      </div>
    </div>
  );
}
