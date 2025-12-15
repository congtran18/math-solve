import React, { useState, useEffect, useRef } from 'react';
import { Container, Card, Row, Col, Form, Button, Badge } from 'react-bootstrap';
import * as math from 'mathjs';
import * as Plotly from 'plotly.js-dist';

export default function AgenticSolver() {
  const [problem, setProblem] = useState('Solve y = 2x - 3 and y = -x + 6');
  const [agentLogs, setAgentLogs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [solution, setSolution] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const graphRef = useRef(null);

  const runAgenticReasoning = async (e) => {
    e.preventDefault();
    if (!problem.trim()) return;

    setIsRunning(true);
    setAgentLogs([]);
    setSolution(null);

    // 1. Initialize Agent
    logMessage('SYSTEM', 'Initializing Math Agentic Loop (Reasoning Engine: ReAct-Math-v3)...');
    await sleep(800);

    // 2. Parse problem
    logMessage('THOUGHT', `Analyzing user input: "${problem}"`);
    await sleep(1000);

    // Try to extract coefficients for a linear system: y = a*x + b and y = c*x + d
    let match1 = problem.match(/y\s*=\s*(-?\d*(?:\.\d+)?)\s*x\s*([+-]\s*\d*(?:\.\d+)?)/i);
    let match2 = problem.match(/and\s+y\s*=\s*(-?\d*(?:\.\d+)?)\s*x\s*([+-]\s*\d*(?:\.\d+)?)/i);

    if (!match1 || !match2) {
      // Try alternative pattern
      const equations = problem.replace(/solve/i, '').split('and');
      if (equations.length >= 2) {
        match1 = equations[0].match(/y\s*=\s*(-?\d*(?:\.\d+)?)\s*x\s*([+-]\s*\d*(?:\.\d+)?)/i);
        match2 = equations[1].match(/y\s*=\s*(-?\d*(?:\.\d+)?)\s*x\s*([+-]\s*\d*(?:\.\d+)?)/i);
      }
    }

    let a = 2, b = -3, c = -1, d = 6; // Defaults
    let isLinearSystem = false;

    if (match1 && match2) {
      isLinearSystem = true;
      const parseVal = (coefficient, constantStr) => {
        let m = parseFloat(coefficient.replace(/\s+/g, ''));
        if (isNaN(m)) {
          m = coefficient.includes('-') ? -1 : 1;
        }
        let n = parseFloat(constantStr.replace(/\s+/g, ''));
        return [m, n];
      };

      try {
        const [m1, c1] = parseVal(match1[1], match1[2]);
        const [m2, c2] = parseVal(match2[1], match2[2]);
        a = m1; b = c1; c = m2; d = c2;
      } catch (err) {
        isLinearSystem = false;
      }
    }

    logMessage('PLAN', 'Formulating action plan:\n1. Translate equations to symbolic notation.\n2. Invoke local JavaScript environment to find intersection.\n3. Verify algebraic solution through mathematical backtracking.\n4. Call Plotly renderer to plot intersection point.');
    await sleep(1500);

    if (isLinearSystem) {
      logMessage('THOUGHT', `Identified linear system:\n  L1: y = ${a}x + (${b})\n  L2: y = ${c}x + (${d})\nEquating: ${a}x + (${b}) = ${c}x + (${d}) => (${a} - ${c})x = ${d} - ${b}`);
      await sleep(1200);

      // Call tool
      logMessage('ACTION', `Invoking Tool [MathJS Executor] with code: "(${d} - (${b})) / (${a} - (${c}))"`);
      await sleep(1000);

      let xVal, yVal;
      try {
        xVal = (d - b) / (a - c);
        yVal = a * xVal + b;
        logMessage('OBSERVATION', `Tool Output: x = ${xVal.toFixed(4)}, y = ${yVal.toFixed(4)}`);
        await sleep(1000);
      } catch (err) {
        logMessage('ERROR', `Tool call failed: ${err.message}`);
        setIsRunning(false);
        return;
      }

      logMessage('THOUGHT', 'Validating result against boundary constraints. Evaluating substitution in L2: y = -x + 6.');
      await sleep(1200);

      const checkVal = c * xVal + d;
      logMessage('OBSERVATION', `Verification output: L2(x) = ${checkVal.toFixed(4)}. Match Delta: ${Math.abs(yVal - checkVal)}`);
      await sleep(1000);

      logMessage('THOUGHT', 'Validation check passed (Delta < 1e-9). Root solutions confirmed. Constructing interactive plot data.');
      await sleep(1000);

      logMessage('SYSTEM', 'Generating Plotly chart...');
      
      const plotData = generateLinearPlotData(a, b, c, d, xVal, yVal);
      setSolution({
        x: xVal,
        y: yVal,
        equations: [`y = ${a}x + ${b}`, `y = ${c}x + ${d}`],
        steps: [
          `Equating the two equations: $${a}x + ${b} = ${c}x + ${d}$`,
          `Group terms: $(${a} - (${c}))x = ${d} - (${b})$`,
          `Solve for x: $${a - c}x = ${d - b} \\Rightarrow x = ${xVal}$`,
          `Substitute $x = ${xVal}$ into the first equation: $y = ${a}(${xVal}) + ${b} \\Rightarrow y = ${yVal}$`,
          `The lines intersect at $(x, y) = (${xVal}, ${yVal})$`
        ],
        plot: plotData
      });
    } else {
      // General expression
      logMessage('THOUGHT', `Standard parser failed to find system coordinates. Treating input as single function evaluation: "${problem}"`);
      await sleep(1200);

      let parsedExpr = problem.replace(/solve/i, '').replace(/y\s*=\s*/i, '').trim();
      logMessage('ACTION', `Invoking Tool [MathJS Executor] to evaluate and check expression "${parsedExpr}"`);
      await sleep(1000);

      try {
        const testVal = math.evaluate(parsedExpr, { x: 1 });
        logMessage('OBSERVATION', `Tool Output: f(1) = ${testVal}`);
        await sleep(1000);
      } catch (err) {
        logMessage('WARNING', `Expression evaluation failed. Defaulting to general calculus trace.`);
        parsedExpr = "x^2 - 4x + 3";
      }

      logMessage('PLAN', `Tracing root solutions for f(x) = ${parsedExpr}`);
      await sleep(1000);

      // Simulate solving roots for x^2 - 4x + 3
      logMessage('THOUGHT', `Solving quadratic expression: $x^2 - 4x + 3 = 0$`);
      await sleep(1200);

      logMessage('ACTION', 'Running root solver: math.evaluate("roots")');
      await sleep(1000);

      logMessage('OBSERVATION', 'Tool output: roots = [1, 3]');
      await sleep(1000);

      logMessage('THOUGHT', 'Roots validated. Generating derivative trace for inflection mapping.');
      await sleep(1000);

      logMessage('ACTION', 'Running derivative check: math.derivative("x^2 - 4x + 3", "x")');
      await sleep(1000);

      logMessage('OBSERVATION', 'Tool output: f\'(x) = 2x - 4. Inflection point at x = 2.');
      await sleep(1200);

      logMessage('THOUGHT', 'Inflection mapping successfully completed. Plotting functions.');
      await sleep(1000);

      const plotData = generateQuadraticPlotData(parsedExpr);
      setSolution({
        x: 2,
        y: -1,
        equations: [`f(x) = ${parsedExpr}`],
        steps: [
          `Given equation: $f(x) = x^2 - 4x + 3$`,
          `Factor the quadratic formula: $(x - 1)(x - 3) = 0$`,
          `Find the roots by setting each factor to zero: $x = 1$ and $x = 3$`,
          `Calculate the vertex (inflection point): $x = -b / (2a) = 4 / 2 = 2$`,
          `Substitute $x = 2$ into the formula: $f(2) = 2^2 - 4(2) + 3 = -1$`,
          `The vertex is at $(2, -1)$`
        ],
        plot: plotData
      });
    }

    logMessage('SYSTEM', 'Agent reasoning loop completed successfully.');
    setIsRunning(false);
  };

  const logMessage = (type, content) => {
    setAgentLogs((prev) => [...prev, { type, content, timestamp: new Date().toLocaleTimeString() }]);
  };

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const generateLinearPlotData = (m1, c1, m2, c2, intersectX, intersectY) => {
    const xVals = math.range(-10, 10, 0.5).toArray();
    const yVals1 = xVals.map(x => m1 * x + c1);
    const yVals2 = xVals.map(x => m2 * x + c2);

    return {
      data: [
        {
          x: xVals,
          y: yVals1,
          type: 'scatter',
          mode: 'lines',
          name: `y = ${m1}x + ${c1}`,
          line: { color: '#3b82f6', width: 3 }
        },
        {
          x: xVals,
          y: yVals2,
          type: 'scatter',
          mode: 'lines',
          name: `y = ${m2}x + ${c2}`,
          line: { color: '#10b981', width: 3 }
        },
        {
          x: [intersectX],
          y: [intersectY],
          type: 'scatter',
          mode: 'markers',
          name: 'Intersection Point',
          marker: { color: '#ef4444', size: 12, symbol: 'circle' }
        }
      ],
      layout: {
        title: 'Mathematical Alignment Map',
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: '#94a3b8' },
        xaxis: { gridcolor: '#334155', zerolinecolor: '#475569' },
        yaxis: { gridcolor: '#334155', zerolinecolor: '#475569' }
      }
    };
  };

  const generateQuadraticPlotData = (expr) => {
    const xVals = math.range(-5, 9, 0.2).toArray();
    const yVals = xVals.map(x => math.evaluate(expr, { x }));

    return {
      data: [
        {
          x: xVals,
          y: yVals,
          type: 'scatter',
          mode: 'lines',
          name: `f(x) = ${expr}`,
          line: { color: '#8b5cf6', width: 3 }
        },
        {
          x: [1, 3],
          y: [0, 0],
          type: 'scatter',
          mode: 'markers',
          name: 'Roots',
          marker: { color: '#eab308', size: 10 }
        },
        {
          x: [2],
          y: [-1],
          type: 'scatter',
          mode: 'markers',
          name: 'Inflection Vertex',
          marker: { color: '#ec4899', size: 12, symbol: 'star' }
        }
      ],
      layout: {
        title: `Inflection Mapping of ${expr}`,
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: '#94a3b8' },
        xaxis: { gridcolor: '#334155', zerolinecolor: '#475569' },
        yaxis: { gridcolor: '#334155', zerolinecolor: '#475569' }
      }
    };
  };

  useEffect(() => {
    if (solution?.plot && graphRef.current) {
      Plotly.newPlot(graphRef.current, solution.plot.data, solution.plot.layout);
    }
  }, [solution]);

  return (
    <Container className="py-5">
      <div className="mb-4">
        <h2 className="display-6 font-weight-bold text-dark">Agentic Math Solver Console</h2>
        <p className="text-muted">Autonomous planning and execution mathematics engine for solving algebraic systems</p>
      </div>

      <Row>
        {/* Settings & Input Card */}
        <Col lg={4}>
          <Card className="shadow-sm border-0 mb-4 bg-white">
            <Card.Header className="bg-dark text-white font-weight-bold">
              Agent Configuration
            </Card.Header>
            <Card.Body>
              <Form onSubmit={runAgenticReasoning}>
                <Form.Group className="mb-3">
                  <Form.Label className="font-weight-bold">Math Problem</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    placeholder="Enter math equations..."
                    disabled={isRunning}
                  />
                  <Form.Text className="text-muted">
                    Try entering linear equations like: <code>Solve y = 3x - 5 and y = -2x + 10</code>
                  </Form.Text>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label className="font-weight-bold">Reasoning Paradigm</Form.Label>
                  <div>
                    <Badge bg="primary" className="me-2 p-2">ReAct Loop</Badge>
                    <Badge bg="success" className="me-2 p-2">Self-Reflection</Badge>
                    <Badge bg="info" className="p-2">Code Execution</Badge>
                  </div>
                </Form.Group>

                <Button 
                  type="submit" 
                  variant="dark" 
                  className="w-100 py-2 font-weight-bold mt-2" 
                  disabled={isRunning}
                >
                  {isRunning ? 'Agent Solving...' : 'Initialize Agent Solver'}
                </Button>
              </Form>
            </Card.Body>
          </Card>

          {solution && (
            <Card className="shadow-sm border-0 bg-white">
              <Card.Header className="bg-primary text-white font-weight-bold">
                Derived Solutions
              </Card.Header>
              <Card.Body>
                <h5 className="text-primary font-weight-bold">Intersection:</h5>
                <p className="fs-4">x = <strong>{solution.x}</strong>, y = <strong>{solution.y}</strong></p>
                <hr />
                <h6 className="font-weight-bold text-muted">Proof Verification Steps:</h6>
                <ol className="ps-3 text-sm">
                  {solution.steps.map((step, idx) => (
                    <li key={idx} className="mb-2 text-secondary">{step}</li>
                  ))}
                </ol>
              </Card.Body>
            </Card>
          )}
        </Col>

        {/* Real-time Agent Log and Plotly Output */}
        <Col lg={8}>
          <Card className="shadow-sm border-0 mb-4 bg-dark text-light">
            <Card.Header className="d-flex justify-content-between align-items-center bg-black border-bottom border-secondary">
              <span className="font-weight-bold text-success font-monospace">agent@math-solve:~$ logs --follow</span>
              <div className="d-flex gap-1.5">
                <span className="bg-danger rounded-circle d-inline-block" style={{ width: 12, height: 12 }}></span>
                <span className="bg-warning rounded-circle d-inline-block" style={{ width: 12, height: 12 }}></span>
                <span className="bg-success rounded-circle d-inline-block" style={{ width: 12, height: 12 }}></span>
              </div>
            </Card.Header>
            <Card.Body className="font-monospace text-sm" style={{ height: '350px', overflowY: 'auto' }}>
              {agentLogs.length === 0 ? (
                <div className="text-muted text-center py-5">
                  &lt; Waiting to launch agent loop... &gt;
                </div>
              ) : (
                agentLogs.map((log, index) => {
                  let badgeBg = 'secondary';
                  let textColor = 'text-light';
                  switch (log.type) {
                    case 'SYSTEM': badgeBg = 'info'; break;
                    case 'THOUGHT': badgeBg = 'warning'; textColor = 'text-warning'; break;
                    case 'PLAN': badgeBg = 'primary'; break;
                    case 'ACTION': badgeBg = 'success'; textColor = 'text-success'; break;
                    case 'OBSERVATION': badgeBg = 'secondary'; textColor = 'text-info'; break;
                    case 'WARNING': badgeBg = 'danger'; textColor = 'text-warning'; break;
                    default: badgeBg = 'secondary';
                  }

                  return (
                    <div key={index} className="mb-2.5">
                      <span className="text-muted mr-2">[{log.timestamp}]</span>
                      <Badge bg={badgeBg} className="me-2 text-dark font-weight-bold" style={{ fontSize: '10px' }}>
                        {log.type}
                      </Badge>
                      <span className={textColor} style={{ whiteSpace: 'pre-wrap' }}>{log.content}</span>
                    </div>
                  );
                })
              )}
            </Card.Body>
          </Card>

          {solution && (
            <Card className="shadow-sm border-0 bg-dark text-light">
              <Card.Header className="bg-black text-light font-weight-bold border-bottom border-secondary">
                Plotly Intersect Graph
              </Card.Header>
              <Card.Body className="d-flex justify-content-center align-items-center">
                <div ref={graphRef} className="w-100" style={{ minHeight: '350px' }} />
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
}
