'use client';

import { ReactNode } from 'react';
import Scanlines from './Scanlines';
import CRTVignette from './CRTVignette';
import CRTNoise from './CRTNoise';

interface CRTScreenProps {
  children: ReactNode;
  enableScanlines?: boolean;
  enableVignette?: boolean;
  enableNoise?: boolean;
  scanlineOpacity?: number;
  vignetteIntensity?: number;
  noiseOpacity?: number;
}

export default function CRTScreen({
  children,
  enableScanlines = true,
  enableVignette = true,
  enableNoise = true,
  scanlineOpacity = 0.12,
  vignetteIntensity = 0.6,
  noiseOpacity = 0.06,
}: CRTScreenProps) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Main content */}
      {children}

      {/* CRT Effects overlays */}
      {enableScanlines && <Scanlines opacity={scanlineOpacity} />}
      {enableVignette && <CRTVignette intensity={vignetteIntensity} />}
      {enableNoise && <CRTNoise opacity={noiseOpacity} />}
    </div>
  );
}
