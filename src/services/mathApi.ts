import axios from 'axios';
import type { SolverResultItem } from '../lib/mathSolver';

export interface SolveResponseData {
  asciimath?: string;
  latex?: string;
  result?: SolverResultItem[];
  methodSolve?: string[];
  simplyMath?: string;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || '';

export function isRemoteApiConfigured(): boolean {
  return API_BASE_URL.length > 0;
}

export async function scanSolveImage(file: File): Promise<SolveResponseData> {
  if (!API_BASE_URL) {
    throw new Error(
      'Remote OCR API is not configured. Set VITE_API_BASE_URL in .env to enable image scanning.',
    );
  }
  const formData = new FormData();
  formData.append('image', file);

  const { data } = await axios.post<{ data: SolveResponseData }>(
    `${API_BASE_URL}/scan-solve`,
    formData,
    { timeout: 15000 },
  );
  return data.data;
}

export async function solveCalculatorExpression(latex: string): Promise<SolveResponseData> {
  if (!API_BASE_URL) {
    throw new Error(
      'Remote calculator API is not configured. Use the Agentic Solver tab for offline symbolic solving, or set VITE_API_BASE_URL.',
    );
  }
  const { data } = await axios.post<{ data: SolveResponseData }>(
    `${API_BASE_URL}/calculator`,
    { text: latex },
    { timeout: 15000 },
  );
  return data.data;
}

export async function fetchStepByStepSolution(
  latex: string,
  method?: string | null,
): Promise<string> {
  if (!API_BASE_URL) {
    throw new Error('Remote step-by-step API is not configured (VITE_API_BASE_URL).');
  }
  const payload: Record<string, string> = { textScan: `$${latex}$` };
  if (method) {
    payload.method = method;
  }

  const { data } = await axios.post<{ data: string }>(
    `${API_BASE_URL}/step-by-step`,
    payload,
    { timeout: 15000 },
  );
  return data.data;
}
