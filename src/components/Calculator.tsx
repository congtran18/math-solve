import { useState } from 'react';
import { Alert, Button, Container } from 'react-bootstrap';
import MathInput from 'react-math-keyboard';
import { formatSolverResult, type SolverResultItem } from '../lib/mathSolver';
import {
  fetchStepByStepSolution,
  isRemoteApiConfigured,
  solveCalculatorExpression,
} from '../services/mathApi';
import PlotlyGraph from './PlotlyGraph';
import StepByStepViewer from './StepByStepViewer';

export default function Calculator() {
  const [latex, setLatex] = useState('');
  const [asciimath, setAsciimath] = useState<string>();
  const [simplyMath, setSimplyMath] = useState<string>();
  const [result, setResult] = useState<SolverResultItem[]>();
  const [methods, setMethods] = useState<string[]>([]);
  const [stepByStepResult, setStepByStepResult] = useState<string>();
  const [error, setError] = useState<string | null>(null);

  const handleSolveMath = async () => {
    setError(null);
    try {
      const data = await solveCalculatorExpression(latex);
      setAsciimath(data.asciimath);
      setResult(data.result);
      setMethods(data.methodSolve ?? []);
      setSimplyMath(data.simplyMath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to solve expression.');
    }
  };

  const handleStepSolve = async (method: string) => {
    setError(null);
    try {
      const html = await fetchStepByStepSolution(latex, method);
      setStepByStepResult(html);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch step-by-step trace.');
    }
  };

  return (
    <Container className="py-4">
      <h2 className="mb-3">Interactive LaTeX Calculator</h2>
      {!isRemoteApiConfigured() && (
        <Alert variant="info">
          Remote OCR/CAS API (<code>VITE_API_BASE_URL</code>) is not configured. Use the{' '}
          <strong>Agentic Solver</strong> tab for offline symbolic & graphing workflows.
        </Alert>
      )}
      {error && <Alert variant="warning">{error}</Alert>}

      <MathInput setValue={setLatex} />
      <Button className="my-3" onClick={handleSolveMath} disabled={!latex.trim()}>
        Solve
      </Button>

      {asciimath && <p className="text-muted">Parsed: {asciimath}</p>}

      {result && result.length > 0 && (
        <div className="mb-3">
          <strong>Results: </strong>
          {result.map((item, idx) => (
            <span key={idx}>
              {idx > 0 ? ', ' : ''}x = {formatSolverResult(item)}
            </span>
          ))}
        </div>
      )}

      <div className="d-flex flex-wrap gap-2 mb-3">
        {methods.map((method) => (
          <Button key={method} variant="outline-primary" onClick={() => handleStepSolve(method)}>
            Step Using {method}
          </Button>
        ))}
      </div>

      {stepByStepResult && <StepByStepViewer htmlContent={stepByStepResult} />}
      {simplyMath && <PlotlyGraph expression={simplyMath} />}
    </Container>
  );
}
