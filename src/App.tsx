import 'bootstrap/dist/css/bootstrap.min.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppNavbar from './components/Navbar';
import AgenticSolver from './components/AgenticSolver';
import Scan from './components/Scan';
import Calculator from './components/Calculator';
import History from './components/History';

export default function App() {
  return (
    <BrowserRouter>
      <AppNavbar />
      <Routes>
        <Route path="/" element={<AgenticSolver />} />
        <Route path="/agentic-solver" element={<AgenticSolver />} />
        <Route path="/Agentic-Solver" element={<Navigate to="/agentic-solver" replace />} />
        <Route path="/scan" element={<Scan />} />
        <Route path="/calculator" element={<Calculator />} />
        <Route path="/Calculator" element={<Navigate to="/calculator" replace />} />
        <Route path="/history" element={<History />} />
        <Route path="/History" element={<Navigate to="/history" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
