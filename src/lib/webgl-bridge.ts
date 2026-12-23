'use client';

export interface ShockwavePulse {
  x: number;
  y: number;
  z: number;
  startTime: number;
  amp: number;
}

export interface WebGLBridgeState {
  scrollProgress: number;
  scrollVelocity: number;
  scrollDirection: 1 | -1;
  pointerNdcX: number;
  pointerNdcY: number;
  pointerVelX: number;
  pointerVelY: number;
  dragOffsetX: number;
  dragOffsetY: number;
  isDragging: boolean;
  clockTime: number;
  atmosphereR: number;
  atmosphereG: number;
  atmosphereB: number;
  pulses: [ShockwavePulse, ShockwavePulse, ShockwavePulse];
  nextPulseIndex: number;
  pushPulse: (x: number, y: number, z: number, amp?: number) => void;
  setAtmosphereRgb: (r: number, g: number, b: number) => void;
}

function clamp01(value: number): number {
  return Math.min(1.0, Math.max(0.0, value));
}

export const webglBridge: WebGLBridgeState = {
  scrollProgress: 0,
  scrollVelocity: 0,
  scrollDirection: 1,
  pointerNdcX: 0,
  pointerNdcY: 0,
  pointerVelX: 0,
  pointerVelY: 0,
  dragOffsetX: 0,
  dragOffsetY: 0,
  isDragging: false,
  clockTime: 0,
  atmosphereR: 1.0,
  atmosphereG: 0.302,
  atmosphereB: 0.0,
  pulses: [
    { x: 0, y: 0, z: 0, startTime: -99, amp: 0 },
    { x: 0, y: 0, z: 0, startTime: -99, amp: 0 },
    { x: 0, y: 0, z: 0, startTime: -99, amp: 0 },
  ],
  nextPulseIndex: 0,
  pushPulse(x: number, y: number, z: number, amp = 1.0) {
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isFinite(z) ||
      !Number.isFinite(amp) ||
      !Number.isFinite(this.clockTime)
    ) {
      return;
    }
    const idx = this.nextPulseIndex % 3;
    this.pulses[idx] = {
      x,
      y,
      z,
      startTime: this.clockTime,
      amp: Math.min(2.0, Math.max(0.0, amp)),
    };
    this.nextPulseIndex = (idx + 1) % 3;
  },
  setAtmosphereRgb(r: number, g: number, b: number) {
    if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) {
      return;
    }
    this.atmosphereR = clamp01(r);
    this.atmosphereG = clamp01(g);
    this.atmosphereB = clamp01(b);
  },
};
