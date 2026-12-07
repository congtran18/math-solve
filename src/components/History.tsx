import { Card, Container, Badge } from 'react-bootstrap';

interface SampleProblem {
  id: string;
  prompt: string;
  category: string;
  solutions: string[];
}

const SAMPLE_PROBLEMS: SampleProblem[] = [
  { id: 'lin-1', prompt: 'Solve y = 2x - 3 and y = -x + 6', category: 'Linear System', solutions: ['(3, 3)'] },
  { id: 'quad-1', prompt: 'x^2 - 5x + 6', category: 'Quadratic', solutions: ['x = 2', 'x = 3'] },
  { id: 'quad-2', prompt: 'x^2 - 6x + 9', category: 'Repeated Root', solutions: ['x = 3'] },
  { id: 'quad-3', prompt: 'x^2 + 4', category: 'Complex Roots', solutions: ['0 + 2i', '0 - 2i'] },
];

export default function History() {
  return (
    <Container className="py-4">
      <h2 className="mb-3">Sample Benchmark Problems</h2>
      <div className="d-flex flex-column gap-3">
        {SAMPLE_PROBLEMS.map((item) => (
          <Card key={item.id}>
            <Card.Body className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <Badge bg="secondary" className="me-2">
                  {item.category}
                </Badge>
                <code>{item.prompt}</code>
              </div>
              <div>
                <strong>Expected: </strong>
                {item.solutions.join(', ')}
              </div>
            </Card.Body>
          </Card>
        ))}
      </div>
    </Container>
  );
}
