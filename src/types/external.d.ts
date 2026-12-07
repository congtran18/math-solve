declare module 'plotly.js-dist' {
  export interface PlotDataTrace {
    x: number[];
    y: number[];
    type: string;
    mode: string;
    name?: string;
    line?: Record<string, unknown>;
    marker?: Record<string, unknown>;
  }

  export interface PlotLayout {
    title?: string;
    paper_bgcolor?: string;
    plot_bgcolor?: string;
    font?: Record<string, unknown>;
    xaxis?: Record<string, unknown>;
    yaxis?: Record<string, unknown>;
    [key: string]: unknown;
  }

  export function newPlot(
    el: HTMLElement,
    data: PlotDataTrace[],
    layout?: PlotLayout,
    config?: Record<string, unknown>,
  ): Promise<void>;

  export function purge(el: HTMLElement): void;
}

declare module 'react-math-keyboard' {
  import type { ComponentType } from 'react';
  export interface MathInputProps {
    setValue: (latex: string) => void;
  }
  const MathInput: ComponentType<MathInputProps>;
  export default MathInput;
}
