# Math Solve

[![CI](https://github.com/congtran18/math-solve/actions/workflows/ci.yml/badge.svg)](https://github.com/congtran18/math-solve/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?logo=vite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Nginx-2496ED?logo=docker&logoColor=white)

Interactive symbolic math solver, linear system analyzer, and equation graphing web application built with **React 18**, **TypeScript**, **Vite**, **MathJS**, and **Plotly**.

## Features

- **Agentic Symbolic Solver (`/agentic-solver`):**
  - Parses linear systems (`y = ax + b and y = cx + d`), computes intersections with parallel-line guards, and verifies solutions with residual delta checks.
  - Analyzes arbitrary quadratic polynomials (`ax^2 + bx + c`) with symbolic derivatives (`math.derivative`), discriminant classification (real/repeated/complex roots), vertex calculation, and interactive Plotly graphs.
- **Equation Image Scanner & LaTeX Calculator (`/scan`, `/calculator`):**
  - Configurable optional remote OCR/CAS integration via `VITE_API_BASE_URL` with safe `sandbox="allow-scripts"` MathJax step-by-step rendering.
- **Tested & Containerized:** Strict TypeScript (`tsc --noEmit`), ESLint 9, Vitest unit tests, GitHub Actions CI, and multi-stage Nginx Docker build.

## Architecture

```mermaid
flowchart LR
    U["User Input / Image"] --> R{"Route"}
    R -->|"/agentic-solver"| S["Symbolic Solver (MathJS)"]
    R -->|"/scan"| O["Optional OCR/CAS API"]
    R -->|"/calculator"| M["MathJax Sandbox"]
    S --> P["Interactive Graph (Plotly)"]
```

## Getting Started

```bash
npm install
cp .env.example .env.local   # Optional: set VITE_API_BASE_URL for OCR backend
npm run dev
```

### Run with Docker

```bash
docker compose up --build
```

App will be served at `http://localhost:3000`.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
