import React, { useEffect, useState } from 'react';
import { Camera, Download } from 'lucide-react';
import { MadhubaniCorner } from './MadhubaniArt';

interface ThankYouGalleryProps {
  generatedImageUrl: string;
  onTakeAnother: () => void;
  onAutoReset: () => void;
}

const INACTIVITY_SECONDS = 30;

export const ThankYouGallery: React.FC<ThankYouGalleryProps> = ({
  generatedImageUrl,
  onTakeAnother,
  onAutoReset,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(INACTIVITY_SECONDS);

  // Reset inactivity countdown on any visitor interaction on the final screen
  useEffect(() => {
    const resetTimer = () => setSecondsLeft(INACTIVITY_SECONDS);
    const events: Array<keyof WindowEventMap> = [
      'pointerdown',
      'touchstart',
      'keydown',
      'mousemove',
    ];
    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    return () => {
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, []);

  // Tick down 1s at a time and trigger auto-reset when it hits 0
  useEffect(() => {
    if (secondsLeft <= 0) {
      onAutoReset();
      return undefined;
    }
    const id = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [secondsLeft, onAutoReset]);

  const handleDownload = () => {
    const link = document.createElement('a');
    const extension = generatedImageUrl.startsWith('data:image/jpeg') ? 'jpg' : 'png';
    link.href = generatedImageUrl;
    link.download = `welcome-to-bihar-${Date.now()}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="gallery-stage" aria-label="Thank You Gallery">
      <header className="gallery-header">
        <h2 className="gallery-dhanyawaad">DHANYAWAAD!</h2>
        <p className="gallery-thanks">THANK YOU FOR VISITING BIHAR STALL</p>
        <p className="gallery-tagline">Ek baar Bihar aakar toh dekhiye!</p>
      </header>

      <div className="gallery-portrait-pedestal">
        <div className="gallery-portrait-glow" aria-hidden="true" />
        <div className="gallery-frame">
          <div className="gallery-frame-inner">
            <MadhubaniCorner position="top-left" />
            <MadhubaniCorner position="top-right" />
            <MadhubaniCorner position="bottom-left" />
            <MadhubaniCorner position="bottom-right" />
            <div className="frame-brass-plaque" aria-hidden="true">
              बिहार स्टॉल • BIHAR FOOD FEST
            </div>
            <img
              src={generatedImageUrl}
              alt="AI-transformed Bihar cultural portrait"
              className="gallery-portrait-img"
            />
          </div>
        </div>
      </div>

      <div className="inactivity-pill" role="status" aria-live="polite">
        <span>
          Resetting for next visitor in <strong>{secondsLeft}s</strong>
        </span>
      </div>

      <div className="studio-actions">
        <button type="button" className="btn-royal" onClick={handleDownload}>
          <Download size={24} strokeWidth={2.4} />
          <span>DOWNLOAD YOUR PHOTO</span>
        </button>
        <button
          type="button"
          className="btn-secondary-cultural"
          onClick={onTakeAnother}
        >
          <Camera size={22} />
          <span>TAKE ANOTHER PHOTO</span>
        </button>
      </div>
    </section>
  );
};
