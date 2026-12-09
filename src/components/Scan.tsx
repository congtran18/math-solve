import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Alert, Button, Container } from 'react-bootstrap';
import FadeLoader from 'react-spinners/FadeLoader';
import { formatSolverResult, type SolverResultItem } from '../lib/mathSolver';
import {
  fetchStepByStepSolution,
  isRemoteApiConfigured,
  scanSolveImage,
} from '../services/mathApi';
import PlotlyGraph from './PlotlyGraph';
import StepByStepViewer from './StepByStepViewer';

export default function Scan() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [latex, setLatex] = useState<string>();
  const [simplyMath, setSimplyMath] = useState<string>();
  const [result, setResult] = useState<SolverResultItem[]>();
  const [methods, setMethods] = useState<string[]>([]);
  const [stepByStepResult, setStepByStepResult] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Object URLs are created in the change handler, not in an effect, so the preview never waits a render.
  // The ref holds the live URL so the unmount cleanup can revoke it.
  const previewUrlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    },
    [],
  );

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const url = file ? URL.createObjectURL(file) : null;
    previewUrlRef.current = url;
    setPreviewUrl(url);
    setSelectedImage(file);
    setStepByStepResult(undefined);
    setError(null);
  };

  const handleUpload = async () => {
    if (!selectedImage) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await scanSolveImage(selectedImage);
      setLatex(data.latex);
      setResult(data.result);
      setMethods(data.methodSolve ?? []);
      setSimplyMath(data.simplyMath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStepSolve = async (method: string | null) => {
    if (!latex) return;
    setIsLoading(true);
    setStepByStepResult(undefined);
    setError(null);
    try {
      const html = await fetchStepByStepSolution(latex, method);
      setStepByStepResult(html);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch step-by-step solution.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container className="py-4 text-center">
      <h2 className="mb-3">Equation Image Scanner</h2>
      {!isRemoteApiConfigured() && (
        <Alert variant="info" className="text-start">
          Image OCR requires a backend endpoint configured via <code>VITE_API_BASE_URL</code>. For
          built-in symbolic solving and plotting, switch to the <strong>Agentic Solver</strong> tab.
        </Alert>
      )}
      {error && (
        <Alert variant="warning" className="text-start">
          {error}
        </Alert>
      )}

      <div className="my-3">
        <input accept="image/*" type="file" onChange={handleImageChange} />
      </div>

      {previewUrl && (
        <div className="my-3">
          <img
            src={previewUrl}
            alt="Equation preview"
            style={{ maxWidth: '100%', maxHeight: 320, borderRadius: 8 }}
          />
        </div>
      )}

      <Button onClick={handleUpload} disabled={!selectedImage || isLoading} className="my-2">
        Scan &amp; Solve
      </Button>

      {result && result.length > 0 && (
        <div className="my-3">
          <strong>Results: </strong>
          {result.map((item, idx) => (
            <span key={idx}>
              {idx > 0 ? ', ' : ''}x = {formatSolverResult(item)}
            </span>
          ))}
        </div>
      )}

      <div className="d-flex justify-content-center flex-wrap gap-2 my-3">
        {methods.map((method) => (
          <Button key={method} variant="outline-primary" onClick={() => handleStepSolve(method)}>
            Step Using {method}
          </Button>
        ))}
        {result && methods.length === 0 && (
          <Button variant="outline-primary" onClick={() => handleStepSolve(null)}>
            Step By Step
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="d-flex justify-content-center my-4">
          <FadeLoader loading={isLoading} aria-label="Loading Spinner" />
        </div>
      )}

      {stepByStepResult && <StepByStepViewer htmlContent={stepByStepResult} />}
      {simplyMath && <PlotlyGraph expression={simplyMath} />}
    </Container>
  );
}
