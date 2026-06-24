/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';

interface CanvasProps {
  multiplier: number;
  gameState: 'idle' | 'takeoff' | 'flying' | 'crashed';
  planeOffset: { x: number; y: number };
  trailPoints: { x: number; y: number }[];
}

export const CanvasScene: React.FC<CanvasProps> = ({
  multiplier,
  gameState,
  planeOffset,
  trailPoints,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const resizeCanvas = () => {
      const container = containerRef.current;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Draw dynamic background with moving grid, clouds and aircraft
    const draw = (timestamp: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;

      // 1. Draw Sky Gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#0d0e12'); // Elegant deep space background
      gradient.addColorStop(1, '#1a1c24'); // Sleek dark slate
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // 2. Draw Moving Runway Grid Lines
      const gridOffset = (timestamp * 0.12) % 100;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;

      // Vertical perspective lines converging towards top right center
      for (let i = -width; i < width * 2; i += 60) {
        ctx.beginPath();
        ctx.moveTo(i - gridOffset, height);
        ctx.lineTo(width + 100, -100);
        ctx.stroke();
      }

      // Horizontal moving grid lines
      for (let i = 0; i < height; i += 40) {
        const y = (i + (timestamp * 0.05)) % height;
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.01 + (y / height) * 0.03})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 3. Draw Beautiful Multiplier Curve / Flight Path Trail
      if ((gameState === 'flying' || gameState === 'crashed' || gameState === 'takeoff') && trailPoints.length > 1) {
        ctx.beginPath();
        ctx.strokeStyle = '#ef4444'; // Glowing aviation red trail
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 15;

        // Draw curved line using points
        ctx.moveTo(trailPoints[0].x * width, height - trailPoints[0].y * height);
        for (let i = 1; i < trailPoints.length; i++) {
          const pt = trailPoints[i];
          ctx.lineTo(pt.x * width, height - pt.y * height);
        }
        ctx.stroke();

        // Ambient Fill under the trail curve
        ctx.lineTo(planeOffset.x * width, height);
        ctx.lineTo(trailPoints[0].x * width, height);
        ctx.closePath();
        const fillGrad = ctx.createLinearGradient(0, height - planeOffset.y * height, 0, height);
        fillGrad.addColorStop(0, 'rgba(239, 68, 68, 0.15)');
        fillGrad.addColorStop(1, 'rgba(239, 68, 68, 0.0)');
        ctx.fillStyle = fillGrad;
        ctx.shadowBlur = 0; // turn off shadow for fill
        ctx.fill();
      }

      // Reset shadows
      ctx.shadowBlur = 0;

      // 4. Draw Ambient Clouds moving from right to left
      ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
      for (let i = 0; i < 4; i++) {
        const cloudX = ((timestamp * (0.02 + i * 0.01)) + i * width * 0.3) % (width + 150) - 100;
        const cloudY = 50 + i * 80;
        ctx.beginPath();
        ctx.arc(width - cloudX, cloudY, 30 + i * 10, 0, Math.PI * 2);
        ctx.arc(width - cloudX + 25, cloudY - 10, 25 + i * 5, 0, Math.PI * 2);
        ctx.arc(width - cloudX - 25, cloudY + 5, 20 + i * 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Draw Exploding Sparks or Normal Red Airplane
      const px = planeOffset.x * width;
      const py = height - planeOffset.y * height;

      if (gameState === 'crashed') {
        // Crash explosion circles
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 25;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(px, py, 45, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f97316'; // orange flash
        ctx.beginPath();
        ctx.arc(px, py, 25, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#facc15'; // yellow spark core
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fill();

        // Text banner saying CRASHED on canvas
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'black 22px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FLEW AWAY!', px, py - 60);
      } else {
        // Regular flying plane with propeller animation
        ctx.save();
        ctx.translate(px, py);
        
        // Tilt plane upwards slightly while flying
        let angle = -0.15; // default gentle upward tilt
        if (gameState === 'idle') {
          angle = 0;
        } else if (gameState === 'takeoff') {
          angle = -0.25; // steep pitch up on runway lift off
        }
        ctx.rotate(angle);

        // Plane main glow shadow
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;

        // Draw RED classic propeller jet fuselage
        ctx.fillStyle = '#dc2626'; // Red fuselage
        ctx.beginPath();
        ctx.ellipse(0, 0, 24, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Airplane wing
        ctx.fillStyle = '#b91c1c'; // Darker red wings
        ctx.beginPath();
        ctx.ellipse(-4, 0, 6, 20, Math.PI / 6, 0, Math.PI * 2);
        ctx.fill();

        // Canopy (Cockpit)
        ctx.fillStyle = '#93c5fd'; // Light blue windshield
        ctx.beginPath();
        ctx.ellipse(6, -3, 6, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tail fin
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(-16, -3);
        ctx.lineTo(-24, -14);
        ctx.lineTo(-14, -14);
        ctx.closePath();
        ctx.fill();

        // Spinning Propeller line effect
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1.5;
        const propOffset = (timestamp * 0.05) % 15;
        ctx.beginPath();
        ctx.moveTo(25, -12 + propOffset);
        ctx.lineTo(25, 12 - propOffset);
        ctx.stroke();

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    animationFrameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [gameState, planeOffset, trailPoints]);

  return (
    <div ref={containerRef} id="canvas-wrapper" className="relative w-full h-72 md:h-96 rounded-2xl overflow-hidden border border-white/5 shadow-inner bg-[#0d0e12]">
      
      {/* Live Multiplier Counter Absolute HUD overlay */}
      <div id="live-multiplier-hud" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none select-none z-10 space-y-1">
        {gameState === 'crashed' ? (
          <div className="animate-bounce">
            <p className="text-zinc-500 uppercase tracking-widest text-xs font-black">Flew Away at</p>
            <h1 className="text-5xl md:text-7xl font-black text-red-500 drop-shadow-lg tracking-tight">
              {multiplier.toFixed(2)}x
            </h1>
          </div>
        ) : gameState === 'flying' || gameState === 'takeoff' ? (
          <div>
            <p className="text-zinc-400 uppercase tracking-widest text-[10px] md:text-xs font-black">Live Multiplier</p>
            <h1 className="text-5xl md:text-8xl font-black text-white drop-shadow-lg tracking-tight">
              {multiplier.toFixed(2)}x
            </h1>
          </div>
        ) : (
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 bg-red-600/10 text-red-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-900/30">
              ✈ Preparing Flight Engine
            </span>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Place bets & wait for automatic takeoff sequence</p>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
