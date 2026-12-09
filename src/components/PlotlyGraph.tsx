import { useEffect, useRef } from 'react';
import * as Plotly from 'plotly.js-dist';
import * as math from 'mathjs';
import { smartRound } from '../lib/mathSolver';

export default function PlotlyGraph({ expression }: { expression: string }) {
  const graphRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = graphRef.current;
    if (!container) return;

    const xVals: number[] = [];
    const yVals: number[] = [];
    for (let x = -10; x <= 10; x += 0.2) {
      const rx = smartRound(x, 2);
      xVals.push(rx);
      yVals.push(Number(math.evaluate(expression, { x: rx })));
    }

    void Plotly.newPlot(
      container,
      [{ x: xVals, y: yVals, type: 'scatter', mode: 'lines', name: expression }],
      { title: { text: expression }, xaxis: { title: { text: 'x' } }, yaxis: { title: { text: 'y' } } },
      { responsive: true },
    );

    return () => {
      Plotly.purge(container);
    };
  }, [expression]);

  return <div ref={graphRef} className="w-100" style={{ minHeight: 380 }} />;
}
