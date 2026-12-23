'use client';

import * as React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';

export interface CanvasErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  title?: string;
  description?: string;
  retryLabel?: string;
}

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

export class CanvasErrorBoundary extends React.Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  constructor(props: CanvasErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }

      return (
        <HardwareModule
          tone="chassis"
          className="flex min-h-[200px] flex-col items-center justify-center p-6 text-center"
        >
          <AlertTriangle className="h-5 w-5 text-[#ff4d00]" />
          <p className="mt-3 font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {'RENDER // FALLBACK'}
          </p>
          <h3 className="font-display mt-1.5 text-base font-semibold text-[#f0ede6]">
            {this.props.title ?? 'Görünüm yüklenemedi'}
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#8a8984]">
            {this.props.description ??
              'Etkileşimli katman geçici olarak devre dışı bırakıldı. Yeniden deneyebilirsiniz.'}
          </p>
          <div className="mt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={this.handleReset}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{this.props.retryLabel ?? 'Yeniden Dene'}</span>
            </Button>
          </div>
        </HardwareModule>
      );
    }

    return this.props.children;
  }
}
