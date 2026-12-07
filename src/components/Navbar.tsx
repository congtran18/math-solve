import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Link, useLocation } from 'react-router-dom';

export default function AppNavbar() {
  const { pathname } = useLocation();

  return (
    <Navbar bg="dark" data-bs-theme="dark" expand="md" className="border-bottom border-secondary">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          Math Solve
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto" activeKey={pathname === '/agentic-solver' ? '/' : pathname}>
            <Nav.Link as={Link} to="/" eventKey="/">
              Agentic Solver
            </Nav.Link>
            <Nav.Link as={Link} to="/scan" eventKey="/scan">
              Scan Equation
            </Nav.Link>
            <Nav.Link as={Link} to="/calculator" eventKey="/calculator">
              Calculator
            </Nav.Link>
            <Nav.Link as={Link} to="/history" eventKey="/history">
              Examples
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
