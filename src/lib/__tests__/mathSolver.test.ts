import { describe, expect, it } from 'vitest';
import {
  analyzeSingleExpression,
  formatSolverResult,
  parseLinearSystemPrompt,
  smartRound,
  solveLinearSystem,
} from '../mathSolver';

describe('mathSolver', () => {
  it('rounds floats to precision while keeping integers exact', () => {
    expect(smartRound(4, 5)).toBe(4);
    expect(smartRound(2.3333333, 3)).toBe(2.333);
  });

  it('formats real and complex numbers cleanly', () => {
    expect(formatSolverResult(3.1415926, 2)).toBe('3.14');
    expect(formatSolverResult({ re: 3, im: -2.23607 })).toBe('3 - 2.23607i');
  });

  it('parses and solves linear systems with near-zero residual', () => {
    const pair = parseLinearSystemPrompt('Solve y = 2x - 3 and y = -x + 6');
    expect(pair).not.toBeNull();
    const solved = solveLinearSystem(pair![0], pair![1]);
    expect(solved.x).toBe(3);
    expect(solved.y).toBe(3);
    expect(solved.residualDelta).toBeLessThan(1e-9);
  });

  it('throws a clear error for parallel lines instead of returning Infinity', () => {
    expect(() =>
      solveLinearSystem({ slope: 2, intercept: 1 }, { slope: 2, intercept: -5 }),
    ).toThrow(/parallel/i);
  });

  it('computes real roots and vertex for any quadratic expression', () => {
    const solved = analyzeSingleExpression('x^2 - 5x + 6');
    expect(solved.kind).toBe('quadratic');
    expect(solved.summaryPoint).toEqual({ x: 2.5, y: -0.25 });
    expect(solved.steps.some((s) => s.includes('x_1 = 2') && s.includes('x_2 = 3'))).toBe(true);
  });

  it('handles complex quadratic roots cleanly', () => {
    const solved = analyzeSingleExpression('x^2 + 4');
    expect(solved.kind).toBe('quadratic');
    expect(solved.steps.some((s) => s.includes('Complex conjugate roots'))).toBe(true);
  });
});
