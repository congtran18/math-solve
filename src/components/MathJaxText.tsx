import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    MathJax?: {
      typesetPromise?: (elements?: HTMLElement[]) => Promise<void>;
    };
  }
}

const MATHJAX_SCRIPT_ID = 'mathjax-v3-script';

export default function MathJaxText({ expression }: { expression: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const typeset = () => {
      if (containerRef.current && window.MathJax?.typesetPromise) {
        void window.MathJax.typesetPromise([containerRef.current]);
      }
    };

    if (window.MathJax?.typesetPromise) {
      typeset();
      return;
    }

    if (!document.getElementById(MATHJAX_SCRIPT_ID)) {
      const script = document.createElement('script');
      script.id = MATHJAX_SCRIPT_ID;
      script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
      script.async = true;
      script.onload = typeset;
      document.head.appendChild(script);
    }
  }, [expression]);

  return <div ref={containerRef}>{expression}</div>;
}
