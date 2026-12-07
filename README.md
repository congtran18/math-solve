# Math Solve

Interactive symbolic math solver, linear system analyzer, and equation graphing web application built with **React 18**, **TypeScript**, **Vite**, **MathJS**, and **Plotly**.

## Features

- **Agentic Symbolic Solver (`/agentic-solver`):**
  - Parses linear systems (`y = ax + b and y = cx + d`), computes intersections with parallel-line guards, and verifies solutions with residual delta checks.
  - Analyzes arbitrary quadratic polynomials (`ax^2 + bx + c`) with symbolic derivatives (`math.derivative`), discriminant classification (real/repeated/complex roots), vertex calculation, and interactive Plotly graphs.
- **Equation Image Scanner & LaTeX Calculator (`/scan`, `/calculator`):**
  - Configurable optional remote OCR/CAS integration via `VITE_API_BASE_URL` with safe `sandbox="allow-scripts"` MathJax step-by-step rendering.
- **Tested & Containerized:** Strict TypeScript (`tsc --noEmit`), ESLint 9, Vitest unit tests, GitHub Actions CI, and multi-stage Nginx Docker build.

## Getting Started

```bash
npm install
cp .env.example .env.local   # Optional: set VITE_API_BASE_URL for OCR backend
npm run dev
```

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
