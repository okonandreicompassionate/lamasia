import React, { useEffect, useRef } from 'react';
import { PlayerStats } from '../types/game';

interface RadarChartProps {
  stats: PlayerStats;
  size?: number;
}

export const RadarChart: React.FC<RadarChartProps> = ({ stats, size = 220 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const center = size / 2;
    const radius = size * 0.38;

    const attributes = [
      { label: 'PAC', value: stats.pace },
      { label: 'SHO', value: stats.shooting },
      { label: 'PAS', value: stats.passing },
      { label: 'DRI', value: stats.dribbling },
      { label: 'DEF', value: stats.defending },
      { label: 'PHY', value: stats.physical },
      { label: 'VIS', value: stats.vision },
      { label: 'CMP', value: stats.composure },
    ];

    const totalAxes = attributes.length;
    const angleStep = (Math.PI * 2) / totalAxes;

    ctx.clearRect(0, 0, size, size);

    // Draw concentric polygon webs (25%, 50%, 75%, 100%)
    const levels = [0.25, 0.5, 0.75, 1.0];
    levels.forEach((level) => {
      ctx.beginPath();
      for (let i = 0; i < totalAxes; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = center + Math.cos(angle) * (radius * level);
        const y = center + Math.sin(angle) * (radius * level);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = level === 1.0 ? 'rgba(237, 187, 0, 0.4)' : 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Draw axis lines from center
    for (let i = 0; i < totalAxes; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const x = center + Math.cos(angle) * radius;
      const y = center + Math.sin(angle) * radius;
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.stroke();

      // Draw axis labels
      const labelDist = radius + 16;
      const lx = center + Math.cos(angle) * labelDist;
      const ly = center + Math.sin(angle) * labelDist;

      ctx.fillStyle = '#EDBB00';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(attributes[i].label, lx, ly);
    }

    // Draw stat polygon fill
    ctx.beginPath();
    attributes.forEach((attr, i) => {
      const normalizedValue = Math.min(100, Math.max(20, attr.value)) / 100;
      const angle = i * angleStep - Math.PI / 2;
      const x = center + Math.cos(angle) * (radius * normalizedValue);
      const y = center + Math.sin(angle) * (radius * normalizedValue);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    // Gradient fill
    const grad = ctx.createRadialGradient(center, center, 0, center, center, radius);
    grad.addColorStop(0, 'rgba(0, 77, 152, 0.5)');
    grad.addColorStop(0.7, 'rgba(165, 0, 68, 0.6)');
    grad.addColorStop(1, 'rgba(237, 187, 0, 0.7)');

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#EDBB00';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw point markers
    attributes.forEach((attr, i) => {
      const normalizedValue = Math.min(100, Math.max(20, attr.value)) / 100;
      const angle = i * angleStep - Math.PI / 2;
      const x = center + Math.cos(angle) * (radius * normalizedValue);
      const y = center + Math.sin(angle) * (radius * normalizedValue);

      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#EDBB00';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }, [stats, size]);

  return (
    <div className="flex flex-col items-center justify-center p-2">
      <canvas
        ref={canvasRef}
        style={{ width: `${size}px`, height: `${size}px` }}
        className="drop-shadow-[0_0_12px_rgba(237,187,0,0.25)]"
      />
      <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-amber-400">
        <span>⚡ OVR: {stats.overall}</span>
        <span className="text-slate-500">•</span>
        <span>DNA: {stats.vision}</span>
        <span className="text-slate-500">•</span>
        <span>CMP: {stats.composure}</span>
      </div>
    </div>
  );
};
