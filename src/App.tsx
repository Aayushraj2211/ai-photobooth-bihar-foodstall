import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  FloatingCulturalParticles,
  MadhubaniStageBorder,
  ToranGarland,
} from './components/MadhubaniArt';
import { WelcomeScreen } from './components/WelcomeScreen';
import { CurtainTransition } from './components/CurtainTransition';
import { type BiharTheme, CameraBooth } from './components/CameraBooth';
import { TransformLoader } from './components/TransformLoader';
import { ThankYouGallery } from './components/ThankYouGallery';
import {
  playCurtainRevealChime,
  playPortraitReadyChime,
  setSoundMuted,
} from './utils/studioSound';

type StudioStep = 'welcome' | 'camera' | 'transforming' | 'gallery';
type CurtainPhase = 'closed' | 'opening' | 'open';

const STALL_STORAGE_KEY = 'bihar_booth_custom_stall_image';

function loadSavedStallImage(): string | null {
  try {
    return window.localStorage.getItem(STALL_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function App() {
  const [step, setStep] = useState<StudioStep>('welcome');
  const [curtainPhase, setCurtainPhase] = useState<CurtainPhase>('open');
  const [selectedTheme, setSelectedTheme] = useState<BiharTheme>('stall');
  const [customStallImage, setCustomStallImage] = useState<string | null>(loadSavedStallImage);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [transformError, setTransformError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);

  const curtainTimerRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (curtainTimerRef.current) window.clearTimeout(curtainTimerRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const handleToggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  const handleSetCustomStallImage = useCallback((dataUrl: string | null) => {
    setCustomStallImage(dataUrl);
    try {
      if (dataUrl) {
        window.localStorage.setItem(STALL_STORAGE_KEY, dataUrl);
      } else {
        window.localStorage.removeItem(STALL_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleEnter = useCallback(() => {
    if (curtainTimerRef.current) window.clearTimeout(curtainTimerRef.current);
    setCapturedImage(null);
    setGeneratedImage(null);
    setTransformError(null);
    setCurtainPhase('closed');
    setStep('camera');
    playCurtainRevealChime();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setCurtainPhase('opening');
      });
    });

    curtainTimerRef.current = window.setTimeout(() => {
      setCurtainPhase('open');
    }, 2150);
  }, []);

  const runAiTransformation = useCallback(
    async (imageDataUrl: string, theme: BiharTheme, stallImg: string | null) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      setStep('transforming');
      setTransformError(null);

      try {
        const response = await fetch('/api/transform', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageDataUrl,
            theme,
            stallImageDataUrl: theme === 'stall' && stallImg ? stallImg : undefined,
          }),
          signal: controller.signal,
        });

        const payload = (await response.json().catch(() => ({}))) as {
          imageDataUrl?: string;
          error?: string;
        };

        if (!response.ok || !payload.imageDataUrl) {
          throw new Error(
            payload.error ||
              `Image transformation failed (status ${response.status}). Please try again.`
          );
        }

        setGeneratedImage(payload.imageDataUrl);
        setStep('gallery');
        playPortraitReadyChime();
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message =
          err instanceof Error
            ? err.message
            : 'Could not reach the AI portrait service. Please check the server and try again.';
        setTransformError(message);
      }
    },
    []
  );

  const handleContinueToAi = () => {
    if (!capturedImage) return;
    void runAiTransformation(capturedImage, selectedTheme, customStallImage);
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setTransformError(null);
    setStep('camera');
  };

  const handleTakeAnother = useCallback(() => {
    setCapturedImage(null);
    setGeneratedImage(null);
    setTransformError(null);
    setStep('camera');
  }, []);

  const handleResetToWelcome = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();
    setCapturedImage(null);
    setGeneratedImage(null);
    setTransformError(null);
    setCurtainPhase('open');
    setStep('welcome');
  }, []);

  return (
    <div className="studio-shell">
      <FloatingCulturalParticles />
      <ToranGarland />
      <MadhubaniStageBorder />

      <button
        type="button"
        className="sound-toggle"
        onClick={handleToggleSound}
        aria-label={muted ? 'Unmute studio sound' : 'Mute studio sound'}
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        <span>{muted ? 'Sound Off' : 'Sound On'}</span>
      </button>

      {step === 'welcome' && (
        <WelcomeScreen
          onEnter={handleEnter}
          disabled={curtainPhase !== 'open'}
        />
      )}

      {step === 'camera' && (
        <CameraBooth
          capturedImage={capturedImage}
          selectedTheme={selectedTheme}
          customStallImage={customStallImage}
          onSelectTheme={setSelectedTheme}
          onSetCustomStallImage={handleSetCustomStallImage}
          onCapture={(img) => setCapturedImage(img)}
          onRetake={handleRetake}
          onContinue={handleContinueToAi}
          active={step === 'camera'}
        />
      )}

      {step === 'transforming' && (
        <TransformLoader
          error={transformError}
          onRetry={() => {
            if (capturedImage) {
              void runAiTransformation(capturedImage, selectedTheme, customStallImage);
            }
          }}
          onRetake={handleRetake}
        />
      )}

      {step === 'gallery' && generatedImage && (
        <ThankYouGallery
          generatedImageUrl={generatedImage}
          onTakeAnother={handleTakeAnother}
          onAutoReset={handleResetToWelcome}
        />
      )}

      <CurtainTransition phase={curtainPhase} />
    </div>
  );
}

export default App;
