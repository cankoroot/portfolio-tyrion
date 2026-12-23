'use client';

import * as React from 'react';
import Image from 'next/image';
import { CanvasErrorBoundary } from '@/components/ui/CanvasErrorBoundary';
import { cn, safeMediaPath } from '@/lib/utils';

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = vec2(aPosition.x * 0.5 + 0.5, 0.5 - aPosition.y * 0.5);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;
  uniform sampler2D uTexture;
  uniform vec2 uPointer;
  uniform float uHover;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 uv = clamp(vUv, 0.0, 1.0);
    vec2 diff = uv - uPointer;
    float dist = sqrt(max(dot(diff, diff), 0.0001));
    float falloff = exp(-(dist * dist) * 14.0);
    float wave = sin(dist * 28.0 - uTime * 4.5) * 0.0085 * falloff * uHover;
    vec2 dir = diff / max(dist, 0.0001);
    vec2 warped = clamp(uv + dir * wave, 0.001, 0.999);

    float chroma = 0.0045 * falloff * uHover;
    vec2 rUv = clamp(warped + vec2(chroma, 0.0), 0.001, 0.999);
    vec2 bUv = clamp(warped - vec2(chroma, 0.0), 0.001, 0.999);

    float r = texture2D(uTexture, rUv).r;
    float g = texture2D(uTexture, warped).g;
    float b = texture2D(uTexture, bUv).b;
    vec3 color = clamp(vec3(r, g, b), 0.0, 1.0);
    float spec = pow(max(falloff, 0.0001), 2.0) * uHover * 0.06;
    gl_FragColor = vec4(clamp(color + vec3(spec, spec * 0.35, 0.0), 0.0, 1.0), 1.0);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export interface ShaderImageProps {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
}

export function ShaderImage({
  src,
  alt,
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  className,
  imageClassName,
}: ShaderImageProps) {
  const safeSrc = safeMediaPath(src);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const inViewRef = React.useRef(false);
  const hoveredRef = React.useRef(false);
  const pointerRef = React.useRef({ x: 0.5, y: 0.5 });
  const teardownTimerRef = React.useRef<number | null>(null);
  const cleanupGlRef = React.useRef<(() => void) | null>(null);
  const [shaderActive, setShaderActive] = React.useState(false);

  const canUseShader = React.useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)')
        .matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }, []);

  const disposeGl = React.useCallback(() => {
    if (teardownTimerRef.current !== null) {
      window.clearTimeout(teardownTimerRef.current);
      teardownTimerRef.current = null;
    }
    if (cleanupGlRef.current) {
      cleanupGlRef.current();
      cleanupGlRef.current = null;
    }
    setShaderActive(false);
  }, []);

  const mountGl = React.useCallback(() => {
    if (!safeSrc || !canUseShader() || !inViewRef.current) {
      return;
    }
    if (teardownTimerRef.current !== null) {
      window.clearTimeout(teardownTimerRef.current);
      teardownTimerRef.current = null;
    }
    if (cleanupGlRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        preserveDrawingBuffer: false,
        powerPreference: 'default',
      });
    } catch {
      gl = null;
    }
    if (!gl) {
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vert || !frag || !program) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      if (program) gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uTex = gl.getUniformLocation(program, 'uTexture');
    const uPointer = gl.getUniformLocation(program, 'uPointer');
    const uHover = gl.getUniformLocation(program, 'uHover');
    const uTime = gl.getUniformLocation(program, 'uTime');

    let disposed = false;
    let rafId: number | null = null;
    let textureReady = false;
    let hoverStrength = 0;
    const startMs = performance.now();

    const img = new window.Image();
    if (/^https:\/\//i.test(safeSrc)) {
      img.crossOrigin = 'anonymous';
    }

    const renderFrame = (nowMs: number) => {
      if (disposed || !gl) return;
      const targetHover = hoveredRef.current ? 1.0 : 0.0;
      hoverStrength += (targetHover - hoverStrength) * 0.14;

      if (textureReady) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(program);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(uTex, 0);
        gl.uniform2f(uPointer, pointerRef.current.x, pointerRef.current.y);
        gl.uniform1f(uHover, hoverStrength);
        gl.uniform1f(uTime, (nowMs - startMs) * 0.001);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (hoveredRef.current || hoverStrength > 0.01) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    img.onload = () => {
      if (disposed || !gl) return;
      try {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          img
        );
        textureReady = true;
        setShaderActive(true);
        if (rafId === null) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      } catch {
        disposeGl();
      }
    };

    img.onerror = () => {
      if (!disposed) {
        disposeGl();
      }
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (!disposed) {
        disposeGl();
      }
    };
    canvas.addEventListener('webglcontextlost', onContextLost, { once: true });

    img.src = safeSrc;

    cleanupGlRef.current = () => {
      disposed = true;
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      img.onload = null;
      img.onerror = null;
      if (gl) {
        if (texture) gl.deleteTexture(texture);
        if (buffer) gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vert);
        gl.deleteShader(frag);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }, [safeSrc, canUseShader, disposeGl]);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = Boolean(entry?.isIntersecting);
        if (!inViewRef.current) {
          hoveredRef.current = false;
          disposeGl();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      disposeGl();
    };
  }, [disposeGl]);

  if (!safeSrc) {
    return null;
  }

  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0.5,
      y: rect.height > 0 ? (event.clientY - rect.top) / rect.height : 0.5,
    };
    hoveredRef.current = true;
    mountGl();
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerRef.current = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };
  };

  const handleMouseLeave = () => {
    hoveredRef.current = false;
    if (teardownTimerRef.current !== null) {
      window.clearTimeout(teardownTimerRef.current);
    }
    teardownTimerRef.current = window.setTimeout(() => {
      teardownTimerRef.current = null;
      if (!hoveredRef.current) {
        disposeGl();
      }
    }, 260);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'group relative overflow-hidden border border-[#f0ede6]/14 bg-[#0e1013] transition-colors duration-200 hover:border-[#ff4d00]/50',
        className
      )}
    >
      <Image
        src={safeSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn(
          'object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]',
          imageClassName
        )}
      />
      <CanvasErrorBoundary fallback={null}>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200',
            shaderActive ? 'opacity-100' : 'opacity-0'
          )}
        />
      </CanvasErrorBoundary>
    </div>
  );
}
