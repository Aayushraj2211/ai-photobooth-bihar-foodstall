import React, { useEffect, useState } from 'react';
import { RefreshCw, RotateCcw } from 'lucide-react';
import { MithilaMandalaLoader } from './MadhubaniArt';

interface TransformLoaderProps {
  error: string | null;
  onRetry: () => void;
  onRetake: () => void;
}

const LOADING_MESSAGES = [
  'Painting hand-crafted Mithila Madhubani motifs...',
  'Setting the royal Bihar heritage studio backdrop...',
  'Lighting festive diyas & cinematic golden glow...',
  'Preserving your natural smile & framing your portrait...',
];

export const TransformLoader: React.FC<TransformLoaderProps> = ({
  error,
  onRetry,
  onRetake,
}) => {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    if (error) return;
    const id = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [error]);

  return (
    <section className="transform-stage" aria-label="AI Portrait Transformation">
      <MithilaMandalaLoader />

      {!error ? (
        <>
          <h2 className="transform-title">CRAFTING YOUR BIHAR PORTRAIT</h2>
          <p className="transform-subtitle">{LOADING_MESSAGES[msgIndex]}</p>
        </>
      ) : (
        <>
          <h2 className="transform-title">UNABLE TO GENERATE PORTRAIT</h2>
          <div className="transform-error-box" role="alert">
            {error}
          </div>
          <div className="studio-actions">
            <button
              type="button"
              className="btn-secondary-cultural"
              onClick={onRetake}
            >
              <RotateCcw size={20} />
              <span>RETAKE PHOTO</span>
            </button>
            <button type="button" className="btn-royal" onClick={onRetry}>
              <RefreshCw size={22} />
              <span>TRY AGAIN</span>
            </button>
          </div>
        </>
      )}
    </section>
  );
};
