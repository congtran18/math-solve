import { useRef, useState } from 'react';

function buildMathJaxDocument(htmlFragment: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <script id="MathJax-script" async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>
</head>
<body style="font-family: system-ui, sans-serif; padding: 12px;">
  <div id="exercise-1">${htmlFragment}</div>
</body>
</html>`;
}

export default function StepByStepViewer({ htmlContent }: { htmlContent: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(420);

  return (
    <div className="d-flex justify-content-center my-4">
      <iframe
        title="Step-by-Step Math Solution"
        sandbox="allow-scripts"
        ref={iframeRef}
        srcDoc={buildMathJaxDocument(htmlContent)}
        onLoad={() => {
          const doc = iframeRef.current?.contentWindow?.document;
          if (doc?.body?.scrollHeight) {
            setHeight(Math.max(360, doc.body.scrollHeight + 24));
          }
        }}
        style={{ width: '85%', height, border: '1px solid #dee2e6', borderRadius: 8 }}
      />
    </div>
  );
}
