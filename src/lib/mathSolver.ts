import * as math from 'mathjs';
import type { Layout, ScatterData } from 'plotly.js-dist';

export interface ComplexNumberValue {
  re: number;
  im: number;
}

export type SolverResultItem = number | string | ComplexNumberValue;

export interface PlotConfig {
  data: ScatterData[];
  layout: Partial<Layout>;
}

export interface AgentReasoningStep {
  type: 'SYSTEM' | 'THOUGHT' | 'PLAN' | 'ACTION' | 'OBSERVATION' | 'WARNING' | 'ERROR';
  content: string;
  timestamp: string;
}

export interface SolvedMathOutput {
  kind: 'linear-system' | 'quadratic' | 'expression';
  summaryPoint?: { x: number; y: number };
  equations: string[];
  steps: string[];
  plot: PlotConfig;
  residualDelta?: number;
}

export function smartRound(value: number, precision = 5): number {
  if (!Number.isFinite(value) || Number.isInteger(value)) {
    return value;
  }
  const factor = 10 ** precision;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatSolverResult(item: SolverResultItem, precision = 5): string {
  if (typeof item === 'object' && item !== null) {
    const sign = item.im >= 0 ? '+' : '-';
    return `${smartRound(item.re, precision)} ${sign} ${smartRound(Math.abs(item.im), precision)}i`;
  }
  if (typeof item === 'number') {
    return String(smartRound(item, precision));
  }
  return String(item);
}

interface LinearEquation {
  slope: number;
  intercept: number;
}

function parseLinearEquation(fragment: string): LinearEquation | null {
  const normalized = fragment.replace(/\s+/g, '').toLowerCase();
  const match = normalized.match(/y=([+-]?(?:\d+(?:\.\d+)?)?)x([+-]\d+(?:\.\d+)?)?$/);
  if (!match) {
    return null;
  }

  const rawSlope = match[1];
  let slope: number;
  if (rawSlope === '-') {
    slope = -1;
  } else if (rawSlope === '' || rawSlope === '+') {
    slope = 1;
  } else {
    slope = Number(rawSlope);
  }

  const intercept = match[2] ? Number(match[2]) : 0;
  if (!Number.isFinite(slope) || !Number.isFinite(intercept)) {
    return null;
  }

  return { slope, intercept };
}

export function solveLinearSystem(
  eq1: LinearEquation,
  eq2: LinearEquation,
): { x: number; y: number; residualDelta: number } {
  const slopeDiff = eq1.slope - eq2.slope;
  if (Math.abs(slopeDiff) < 1e-12) {
    throw new Error('Lines are parallel or coincident and have no unique intersection.');
  }

  const x = (eq2.intercept - eq1.intercept) / slopeDiff;
  const y = eq1.slope * x + eq1.intercept;
  const verificationY = eq2.slope * x + eq2.intercept;
  const residualDelta = Math.abs(y - verificationY);

  return {
    x: smartRound(x, 6),
    y: smartRound(y, 6),
    residualDelta,
  };
}

export function parseLinearSystemPrompt(prompt: string): [LinearEquation, LinearEquation] | null {
  const cleaned = prompt.replace(/solve/gi, '').trim();
  const parts = cleaned.split(/\band\b|,|;/i).map((p) => p.trim()).filter(Boolean);
  if (parts.length !== 2) {
    return null;
  }

  const eq1 = parseLinearEquation(parts[0]);
  const eq2 = parseLinearEquation(parts[1]);
  if (!eq1 || !eq2) {
    return null;
  }
  return [eq1, eq2];
}

function parseQuadraticCoefficients(expr: string): { a: number; b: number; c: number } | null {
  try {
    const f0 = Number(math.evaluate(expr, { x: 0 }));
    const f1 = Number(math.evaluate(expr, { x: 1 }));
    const fNeg1 = Number(math.evaluate(expr, { x: -1 }));
    const f2 = Number(math.evaluate(expr, { x: 2 }));

    if (![f0, f1, fNeg1, f2].every(Number.isFinite)) {
      return null;
    }

    // Verify degree <= 2 using second differences: f(2) - 2*f(1) + f(0) == 2a
    const a = (f1 + fNeg1 - 2 * f0) / 2;
    const b = (f1 - fNeg1) / 2;
    const c = f0;
    const checkAt2 = a * 4 + b * 2 + c;

    if (Math.abs(a) < 1e-9 || Math.abs(checkAt2 - f2) > 1e-6) {
      return null;
    }
    return { a: smartRound(a, 6), b: smartRound(b, 6), c: smartRound(c, 6) };
  } catch {
    return null;
  }
}

export function buildLinearPlotData(
  eq1: LinearEquation,
  eq2: LinearEquation,
  intersectX: number,
  intersectY: number,
): PlotConfig {
  const minX = Math.floor(intersectX - 8);
  const maxX = Math.ceil(intersectX + 8);
  const xVals: number[] = [];
  for (let x = minX; x <= maxX; x += 0.5) {
    xVals.push(x);
  }

  return {
    data: [
      {
        x: xVals,
        y: xVals.map((x) => eq1.slope * x + eq1.intercept),
        type: 'scatter',
        mode: 'lines',
        name: `y = ${eq1.slope}x + ${eq1.intercept}`,
        line: { color: '#3b82f6', width: 3 },
      },
      {
        x: xVals,
        y: xVals.map((x) => eq2.slope * x + eq2.intercept),
        type: 'scatter',
        mode: 'lines',
        name: `y = ${eq2.slope}x + ${eq2.intercept}`,
        line: { color: '#10b981', width: 3 },
      },
      {
        x: [intersectX],
        y: [intersectY],
        type: 'scatter',
        mode: 'markers',
        name: 'Intersection Point',
        marker: { color: '#ef4444', size: 12, symbol: 'circle' },
      },
    ],
    layout: {
      title: { text: 'Linear System Intersection' },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { color: '#94a3b8' },
      xaxis: { gridcolor: '#334155', zerolinecolor: '#475569' },
      yaxis: { gridcolor: '#334155', zerolinecolor: '#475569' },
    },
  };
}

export function buildFunctionPlotData(
  expr: string,
  center = 0,
  roots: number[] = [],
  vertex?: { x: number; y: number },
): PlotConfig {
  const start = Math.floor(center - 6);
  const end = Math.ceil(center + 6);
  const xVals: number[] = [];
  const yVals: number[] = [];

  for (let x = start; x <= end; x += 0.2) {
    const roundedX = smartRound(x, 2);
    xVals.push(roundedX);
    yVals.push(Number(math.evaluate(expr, { x: roundedX })));
  }

  const traces: ScatterData[] = [
    {
      x: xVals,
      y: yVals,
      type: 'scatter',
      mode: 'lines',
      name: `f(x) = ${expr}`,
      line: { color: '#8b5cf6', width: 3 },
    },
  ];

  if (roots.length > 0) {
    traces.push({
      x: roots,
      y: roots.map(() => 0),
      type: 'scatter',
      mode: 'markers',
      name: 'Real Roots',
      marker: { color: '#eab308', size: 10 },
    });
  }

  if (vertex) {
    traces.push({
      x: [vertex.x],
      y: [vertex.y],
      type: 'scatter',
      mode: 'markers',
      name: 'Vertex / Extremum',
      marker: { color: '#ec4899', size: 12, symbol: 'star' },
    });
  }

  return {
    data: traces,
    layout: {
      title: { text: `Function Plot: f(x) = ${expr}` },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { color: '#94a3b8' },
      xaxis: { gridcolor: '#334155', zerolinecolor: '#475569' },
      yaxis: { gridcolor: '#334155', zerolinecolor: '#475569' },
    },
  };
}

export function analyzeSingleExpression(rawInput: string): SolvedMathOutput {
  const normalized = rawInput
    .replace(/solve/gi, '')
    .replace(/f\(x\)\s*=\s*/gi, '')
    .replace(/y\s*=\s*/gi, '')
    .replace(/=\s*0\s*$/gi, '')
    .trim();

  if (!normalized) {
    throw new Error('Please enter a mathematical expression or linear system.');
  }

  // Validate syntax via mathjs parse & evaluation
  math.evaluate(normalized, { x: 1 });
  const derivativeExpr = math.derivative(normalized, 'x').toString();
  const quad = parseQuadraticCoefficients(normalized);

  if (quad) {
    const { a, b, c } = quad;
    const discriminant = b * b - 4 * a * c;
    const vertexX = smartRound(-b / (2 * a), 5);
    const vertexY = smartRound(a * vertexX * vertexX + b * vertexX + c, 5);
    const realRoots: number[] = [];

    const steps = [
      `Expression: $f(x) = ${normalized}$ ($a=${a},\\; b=${b},\\; c=${c}$)`,
      `First derivative: $f'(x) = ${derivativeExpr}$`,
      `Discriminant: $\\Delta = b^2 - 4ac = ${smartRound(discriminant, 5)}$`,
    ];

    if (discriminant > 1e-9) {
      const r1 = smartRound((-b - Math.sqrt(discriminant)) / (2 * a), 5);
      const r2 = smartRound((-b + Math.sqrt(discriminant)) / (2 * a), 5);
      realRoots.push(r1, r2);
      steps.push(`Two real roots: $x_1 = ${r1}$, $x_2 = ${r2}$`);
    } else if (Math.abs(discriminant) <= 1e-9) {
      const r = smartRound(-b / (2 * a), 5);
      realRoots.push(r);
      steps.push(`One repeated real root: $x = ${r}$`);
    } else {
      const re = smartRound(-b / (2 * a), 5);
      const im = smartRound(Math.sqrt(-discriminant) / (2 * a), 5);
      steps.push(`Complex conjugate roots: $x = ${re} \\pm ${im}i$`);
    }

    steps.push(`Vertex at $(${vertexX}, ${vertexY})$ where $f'(${vertexX}) = 0$`);

    return {
      kind: 'quadratic',
      summaryPoint: { x: vertexX, y: vertexY },
      equations: [`f(x) = ${normalized}`, `f'(x) = ${derivativeExpr}`],
      steps,
      plot: buildFunctionPlotData(normalized, vertexX, realRoots, { x: vertexX, y: vertexY }),
    };
  }

  const val0 = smartRound(Number(math.evaluate(normalized, { x: 0 })), 5);
  const val1 = smartRound(Number(math.evaluate(normalized, { x: 1 })), 5);

  return {
    kind: 'expression',
    equations: [`f(x) = ${normalized}`, `f'(x) = ${derivativeExpr}`],
    steps: [
      `Evaluated expression: $f(x) = ${normalized}$`,
      `Symbolic derivative: $f'(x) = ${derivativeExpr}$`,
      `Sample points: $f(0) = ${val0}$, $f(1) = ${val1}$`,
    ],
    plot: buildFunctionPlotData(normalized, 0),
  };
}
