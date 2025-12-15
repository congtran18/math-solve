# 📐 Math Solve Homework Helper
### Smart Agentic Mathematics Solver & Real-Time Reasoning Sandbox

[![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5-purple?style=for-the-badge&logo=bootstrap)](https://getbootstrap.com/)
[![Plotly](https://img.shields.io/badge/Plotly-Graphing-orange?style=for-the-badge&logo=plotly)](https://plotly.com/)
[![Math.js](https://img.shields.io/badge/Math.js-Parser-emerald)](https://mathjs.org/)

An interactive web application designed to automate and explain complex mathematical problems. The platform combines image scanning (OCR), symbolic equation parsing, dynamic graphing, and a state-of-the-art **Agentic Math Reasoning Engine** to provide step-by-step mathematical proofs and graphical visualizations.

---

## 🎯 Product Purpose & Core Use Cases

**Math Solve** is designed to act as an autonomous homework assistant and calculus sandbox for **Students, Educators, and Researchers**. It bridges the gap between raw equations and conceptual understanding by providing readable, logical reasoning steps and charts.

### Key Use Cases
1. **Agentic Math Solver (ReAct Paradigm)**: Users input word problems or systems of equations in plain text. The AI agent initiates an autonomous loop: planning, using local calculation tools (Math.js), observing results, validating delta thresholds, and plotting findings.
2. **Optical Character Recognition (OCR) Scanner**: Snap a photo or upload an image of a handwritten math equation. The system scans the formula, translates it to LaTeX/ASCII formats, and solves it instantly.
3. **Step-by-Step Proof Verification**: Rather than just showing the answer, the app exposes the full mathematical derivation steps rendered cleanly via MathJax.
4. **Dynamic Inflection & Intersect Graphing**: Renders interactive scatter and line plots representing the equations, highlighting roots, vertices, and intersection points in real-time.

---

## 🗺️ System Workflow Architecture

```mermaid
graph TD
    User["User / Student"] -->|Input Equation / Image| UI["React UI"]
    
    subgraph "Client Workspace"
        UI -->|Route to Agent| Agent["Autonomous ReAct Solver"]
        Agent -->|1. Formulate Plan| Plan["Plan Step-by-Step Strategy"]
        Plan -->|2. Call Tool| Tool["Math.js Code Executor"]
        Tool -->|3. Return Evaluation| Obs["Observation Result"]
        Obs -->|4. Reflect & Verify| Verify["Self-Reflection Delta Check"]
        Verify -->|5. Final Output| Solution["Derived Coordinates & Proof Steps"]
    end
    
    UI -->|Image Upload| OCR["Backend OCR API (math.astraler.com)"]
    OCR -->|Return LaTeX / ASCII| UI
    
    Solution -->|1. Generate Data| Graph["Plotly.js Chart Renderer"]
    Solution -->|2. Render Equations| MJ["MathJax Formula Renderer"]
    
    Graph -->|Interactive Canvas| UI
    MJ -->|Clean LaTeX iFrame| UI
```

---

## ✨ Key Platform Features

### 1. Agentic Solver Console (ReAct Loop)
* **Autonomous Reasoning**: Implements the **Reasoning and Action (ReAct)** pattern. The console displays the agent's real-time thoughts, planned actions, tool invocations, and validation checks.
* **Local Sandboxed Code Execution**: Executes mathematical equations safely using `math.evaluate` inside a browser-based execution sandbox.
* **Math Validation / Self-Reflection**: Substituting computed roots/intersections back into original formulas and validating that delta differences are within strict thresholds ($< 10^{-9}$).

### 2. OCR Scan Solver
* **Formula Recognition**: Communicates with backend scanning services to translate image pixels into clean symbol strings.
* **Failover Solvers**: Supports general algebra resolvers, step-by-step templates, and fallback arithmetic solvers.

### 3. High-Fidelity Formula Rendering
* **MathJax Integration**: Leverages MathJax CDN packages loaded into sandboxed iframe structures to prevent stylesheet leaks and display complex calculus symbols correctly.
* **ASCII-to-LaTeX converter**: Auto-normalizes text scans.

### 4. Interactive Plotly Graphing
* **Key Points Mapping**: Plotly.js charts automatically calculate and pinpoint key graph markers:
  * Linear intersection points (e.g. solving equations systems).
  * Inflection vertices.
  * Formula roots (where $y = 0$).

---

## 🏗️ Project Structure

```
math-solve/
├── public/                         ← Static templates and HTML entry
└── src/
    ├── App.js                      ← App routing configuration
    ├── App.css                     ← UI custom stylesheet
    ├── index.js                    ← App entry point
    └── component/                  ← Reusable React components
        ├── agentic-solver.jsx      ← Autonomous reasoning loop & Plotly sandbox
        ├── calculator.jsx          ← Math input keyboard and solver
        ├── scan.jsx                ← Image uploader and OCR handler
        ├── history.jsx             ← Past calculations ledger
        ├── plotly.js               ← Plots wrapper component
        └── mathjax.jsx             ← Math typesetting wrapper
```

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
|-------|------------------|
| **Frontend Framework** | React 18, React Router v6, TypeScript-ready JS |
| **Styling & Theme** | Bootstrap 5, React-Bootstrap |
| **Math Engine** | Math.js |
| **Interactive Graphs**| Plotly.js |
| **LaTeX Render** | MathJax CDN |
| **HTTP Client** | Axios |
| **OCR Backend API** | Astraler OCR Math Solver Engine |

---

## 🚀 Getting Started

### 1. Prerequisites
* Node.js 16+
* npm or yarn

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/congtran18/math-solve.git
cd math-solve

# Install dependencies
npm install
```

### 3. Run Locally
```bash
npm start
```
The app runs at `http://localhost:3000`.

### 4. Production Build
```bash
npm run build
```
Creates a minified bundle inside the `build/` directory ready for static hosting.

---

## 📄 License
This project is licensed under the MIT License.
