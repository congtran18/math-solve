import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Container, Card, Row, Col, Form, Button, Badge, Alert } from 'react-bootstrap';
import * as Plotly from 'plotly.js-dist';
import {
  analyzeSingleExpression,
  buildLinearPlotData,
  parseLinearSystemPrompt,
  solveLinearSystem,
  type AgentReasoningStep,
  type SolvedMathOutput,
} from '../lib/mathSolver';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const BADGE_VARIANTS: Record<AgentReasoningStep['type'], string> = {
  SYSTEM: 'secondary',
  THOUGHT: 'info',
  PLAN: 'primary',
  ACTION: 'warning',
  OBSERVATION: 'success',
  WARNING: 'warning',
  ERROR: 'danger',
};

export default function AgenticSolver() {
  const [problem, setProblem] = useState('Solve y = 2x - 3 and y = -x + 6');
  const [agentLogs, setAgentLogs] = useState<AgentReasoningStep[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [solution, setSolution] = useState<SolvedMathOutput | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const graphRef = useRef<HTMLDivElement>(null);

  const appendLog = (type: AgentReasoningStep['type'], content: string) => {
    setAgentLogs((prev) => [
      ...prev,
      { type, content, timestamp: new Date().toLocaleTimeString() },
    ]);
  };

  const runAgenticReasoning = async (e: FormEvent) => {
    e.preventDefault();
    if (!problem.trim()) return;

    setIsRunning(true);
    setAgentLogs([]);
    setSolution(null);
    setErrorMessage(null);

    try {
      appendLog('SYSTEM', 'Initializing symbolic math reasoning loop...');
      await sleep(250);
      appendLog('THOUGHT', `Parsing problem input: "${problem}"`);
      await sleep(250);

      const linearPair = parseLinearSystemPrompt(problem);

      if (linearPair) {
        const [eq1, eq2] = linearPair;
        appendLog(
          'PLAN',
          `1. Extract slope-intercept coefficients.\n2. Solve intersection algebraically.\n3. Verify residual delta in both equations.\n4. Render Plotly graph.`,
        );
        await sleep(300);

        appendLog(
          'ACTION',
          `Executing solveLinearSystem(L1: y=${eq1.slope}x+${eq1.intercept}, L2: y=${eq2.slope}x+${eq2.intercept})`,
        );
        const solved = solveLinearSystem(eq1, eq2);
        appendLog(
          'OBSERVATION',
          `Intersection: (x=${solved.x}, y=${solved.y}) | Verification residual: ${solved.residualDelta.toExponential(2)}`,
        );

        const plot = buildLinearPlotData(eq1, eq2, solved.x, solved.y);
        setSolution({
          kind: 'linear-system',
          summaryPoint: { x: solved.x, y: solved.y },
          residualDelta: solved.residualDelta,
          equations: [
            `y = ${eq1.slope}x + ${eq1.intercept}`,
            `y = ${eq2.slope}x + ${eq2.intercept}`,
          ],
          steps: [
            `Equate expressions: ${eq1.slope}x + ${eq1.intercept} = ${eq2.slope}x + ${eq2.intercept}`,
            `Solve for x: x = ${solved.x}`,
            `Substitute back into L1: y = ${solved.y}`,
            `Verified intersection at (${solved.x}, ${solved.y}) with residual ${solved.residualDelta.toExponential(2)}`,
          ],
          plot,
        });
      } else {
        appendLog('PLAN', 'Evaluating single-variable expression and symbolic derivative via MathJS.');
        await sleep(250);
        const solved = analyzeSingleExpression(problem);
        appendLog(
          'OBSERVATION',
          `Computed symbolic derivative: ${solved.equations[1] ?? 'N/A'}`,
        );
        setSolution(solved);
      }

      appendLog('SYSTEM', 'Reasoning and verification completed.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to parse mathematical input.';
      appendLog('ERROR', msg);
      setErrorMessage(msg);
    } finally {
      setIsRunning(false);
    }
  };

  useEffect(() => {
    const el = graphRef.current;
    if (!el || !solution?.plot) return;

    void Plotly.newPlot(el, solution.plot.data, solution.plot.layout, { responsive: true });
    return () => {
      Plotly.purge(el);
    };
  }, [solution]);

  return (
    <Container fluid className="py-4 px-4" style={{ backgroundColor: '#0f172a', minHeight: '100vh', color: '#f8fafc' }}>
      <Container>
        <div className="mb-4">
          <Badge bg="info" text="dark" className="mb-2">
            Symbolic Sandbox + Plotly
          </Badge>
          <h2 className="fw-bold">Agentic Math Solver</h2>
          <p className="text-secondary mb-0">
            Deterministic linear system solver, quadratic root/vertex analyzer, and interactive function plotter.
          </p>
        </div>

        <Card className="bg-dark text-light border-secondary mb-4">
          <Card.Body>
            <Form onSubmit={runAgenticReasoning}>
              <Row className="g-2 align-items-center">
                <Col md={9}>
                  <Form.Control
                    type="text"
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    placeholder="e.g. Solve y = 2x - 3 and y = -x + 6  or  x^2 - 5x + 6"
                    className="bg-secondary-subtle text-dark"
                  />
                </Col>
                <Col md={3} className="d-grid">
                  <Button type="submit" variant="primary" disabled={isRunning}>
                    {isRunning ? 'Solving...' : 'Solve & Verify'}
                  </Button>
                </Col>
              </Row>
            </Form>
            <div className="mt-2 d-flex gap-2 flex-wrap">
              <Button
                size="sm"
                variant="outline-secondary"
                onClick={() => setProblem('Solve y = 2x - 3 and y = -x + 6')}
              >
                Linear System
              </Button>
              <Button
                size="sm"
                variant="outline-secondary"
                onClick={() => setProblem('x^2 - 5x + 6')}
              >
                Quadratic (x² - 5x + 6)
              </Button>
              <Button
                size="sm"
                variant="outline-secondary"
                onClick={() => setProblem('sin(x) + 0.2 * x^2')}
              >
                Trigonometric Curve
              </Button>
            </div>
          </Card.Body>
        </Card>

        {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}

        <Row className="g-4">
          <Col lg={5}>
            <Card className="bg-dark text-light border-secondary h-100">
              <Card.Header className="fw-semibold border-secondary">Reasoning Trace</Card.Header>
              <Card.Body style={{ maxHeight: 440, overflowY: 'auto', fontFamily: 'monospace', fontSize: 13 }}>
                {agentLogs.length === 0 && (
                  <p className="text-secondary mb-0">Submit an equation to trace symbolic execution and verification.</p>
                )}
                {agentLogs.map((log, idx) => (
                  <div key={`${log.timestamp}-${idx}`} className="mb-3">
                    <Badge bg={BADGE_VARIANTS[log.type]} className="me-2">
                      {log.type}
                    </Badge>
                    <small className="text-secondary">{log.timestamp}</small>
                    <pre className="mt-1 mb-0 text-light" style={{ whiteSpace: 'pre-wrap' }}>
                      {log.content}
                    </pre>
                  </div>
                ))}
              </Card.Body>
            </Card>
          </Col>

          <Col lg={7}>
            <Card className="bg-dark text-light border-secondary h-100">
              <Card.Header className="fw-semibold border-secondary">Verified Output & Plot</Card.Header>
              <Card.Body>
                {!solution ? (
                  <p className="text-secondary mb-0">Solution steps and graph will appear here.</p>
                ) : (
                  <>
                    <ul className="mb-3">
                      {solution.steps.map((step, i) => (
                        <li key={i} className="mb-1">
                          {step}
                        </li>
                      ))}
                    </ul>
                    <div ref={graphRef} style={{ width: '100%', minHeight: 340 }} />
                  </>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </Container>
  );
}
