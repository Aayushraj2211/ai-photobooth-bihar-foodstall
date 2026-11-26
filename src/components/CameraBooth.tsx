import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, RefreshCw, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { MadhubaniCorner } from './MadhubaniArt';
import { playCountdownTick, playShutterClick } from '../utils/studioSound';

export type BiharTheme = 'stall' | 'mithila' | 'nalanda' | 'chhath';

const THEME_OPTIONS: Array<{ id: BiharTheme; label: string; badge: string }> = [
  { id: 'stall', label: 'Our Food Stall', badge: 'Live Stall Vibe' },
  { id: 'mithila', label: 'Mithila Mahal', badge: 'Madhubani Art' },
  { id: 'nalanda', label: 'Nalanda Heritage', badge: 'Ancient Arches' },
  { id: 'chhath', label: 'Chhath Sandhya', badge: 'Golden Diyas' },
];

const DEFAULT_STALL_SRC = '/images/bihar-food-stall.jpg';

interface CameraBoothProps {
  capturedImage: string | null;
  selectedTheme: BiharTheme;
  customStallImage: string | null;
  onSelectTheme: (theme: BiharTheme) => void;
  onSetCustomStallImage: (dataUrl: string | null) => void;
  onCapture: (dataUrl: string) => void;
  onRetake: () => void;
  onContinue: () => void;
  active: boolean;
}

type CameraStatus = 'initializing' | 'ready' | 'error';

export const CameraBooth: React.FC<CameraBoothProps> = ({
  capturedImage,
  selectedTheme,
  customStallImage,
  onSelectTheme,
  onSetCustomStallImage,
  onCapture,
  onRetake,
  onContinue,
  active,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stallFileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('initializing');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [shutterActive, setShutterActive] = useState(false);

  const activeStallSrc = customStallImage || DEFAULT_STALL_SRC;

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopStream();
    setCameraStatus('initializing');
    setErrorMessage('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('error');
      setErrorMessage(
        'Camera access is not supported in this browser or requires HTTPS / localhost.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setCameraStatus('ready');
    } catch (err) {
      const msg =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Camera permission was denied. Please allow camera access in your browser and tap Retry.'
          : err instanceof DOMException && err.name === 'NotFoundError'
          ? 'No webcam was detected on this device. Connect a camera or upload a photo below.'
          : 'Unable to start the webcam. Please check that no other app is using the camera.';
      setCameraStatus('error');
      setErrorMessage(msg);
    }
  }, [stopStream]);

  useEffect(() => {
    if (!active) return;
    if (!capturedImage) {
      void startCamera();
    } else {
      stopStream();
    }
    return () => {
      stopStream();
    };
  }, [active, capturedImage, startCamera, stopStream]);

  const snapPhotoFromVideo = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0 || video.videoHeight === 0) {
      return;
    }

    playShutterClick();
    setShutterActive(true);

    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    const targetW = Math.round(video.videoWidth * scale);
    const targetH = Math.round(video.videoHeight * scale);

    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.translate(targetW, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, targetW, targetH);
      ctx.restore();

      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      setTimeout(() => {
        setShutterActive(false);
        onCapture(dataUrl);
      }, 320);
    } else {
      setShutterActive(false);
    }
  }, [onCapture]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown > 0) {
      playCountdownTick(countdown === 1);
      const timer = window.setTimeout(() => {
        setCountdown((prev) => (prev !== null ? prev - 1 : null));
      }, 950);
      return () => window.clearTimeout(timer);
    }

    setCountdown(null);
    snapPhotoFromVideo();
    return undefined;
  }, [countdown, snapPhotoFromVideo]);

  const handleCaptureClick = () => {
    if (cameraStatus !== 'ready' || countdown !== null || shutterActive) return;
    setCountdown(3);
  };

  const handleFallbackUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onCapture(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStallPhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      // Downscale stall photo via offscreen canvas so localStorage & API payloads stay compact
      const img = new Image();
      img.onload = () => {
        const maxW = 1280;
        const scale = Math.min(1, maxW / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, c.width, c.height);
          onSetCustomStallImage(c.toDataURL('image/jpeg', 0.88));
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <section className="studio-workspace studio-workspace--with-stall" aria-label="Photobooth Camera Studio">
      <header className="studio-header">
        <h2 className="studio-header__title">
          {capturedImage ? 'PREVIEW YOUR PORTRAIT' : 'STRIKE A ROYAL POSE'}
        </h2>
        <p className="studio-header__hint">
          {capturedImage
            ? 'Select your Bihar backdrop style below, then tap Continue.'
            : 'Smile for the camera! Thank you for visiting our Bihar Food Stall.'}
        </p>
      </header>

      <div className="camera-booth-grid">
        {/* Live Webcam / Captured Photo Frame */}
        <div className="camera-frame-outer">
          <div className="camera-frame-inner">
            <div className="camera-madhubani-mat" />
            <MadhubaniCorner position="top-left" />
            <MadhubaniCorner position="top-right" />
            <MadhubaniCorner position="bottom-left" />
            <MadhubaniCorner position="bottom-right" />

            <div className="frame-brass-plaque" aria-hidden="true">
              बिहार स्टॉल • BIHAR STUDIO
            </div>

            {capturedImage ? (
              <img
                src={capturedImage}
                alt="Captured visitor portrait"
                className="captured-preview-img"
              />
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="camera-video camera-video--mirrored"
                  style={{ display: cameraStatus === 'ready' ? 'block' : 'none' }}
                />

                {cameraStatus === 'initializing' && (
                  <div className="camera-status-panel">
                    <h3>Opening Studio Lens...</h3>
                    <p>Please allow webcam access if your browser prompts you.</p>
                  </div>
                )}

                {cameraStatus === 'error' && (
                  <div className="camera-status-panel">
                    <h3>Camera Access Needed</h3>
                    <p>{errorMessage}</p>
                    <div className="studio-actions">
                      <button
                        type="button"
                        className="btn-secondary-cultural"
                        onClick={() => void startCamera()}
                      >
                        <RefreshCw size={20} />
                        <span>RETRY CAMERA</span>
                      </button>
                      <button
                        type="button"
                        className="btn-secondary-cultural"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload size={20} />
                        <span>UPLOAD PHOTO</span>
                      </button>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleFallbackUpload}
                    />
                  </div>
                )}
              </>
            )}

            {countdown !== null && countdown > 0 && (
              <div className="countdown-overlay" role="status" aria-live="polite">
                <div key={countdown} className="countdown-ring">
                  <span className="countdown-digit">{countdown}</span>
                </div>
              </div>
            )}

            {shutterActive && (
              <>
                <div className="shutter-blade shutter-blade--top" />
                <div className="shutter-blade shutter-blade--bottom" />
                <div className="shutter-flash" />
              </>
            )}
          </div>
        </div>

        {/* Food Stall Photo & Thank You Showcase Card (visible while clicking pics!) */}
        <aside className="stall-showcase-card" aria-label="Our Bihar Food Stall">
          <div className="stall-photo-frame">
            <img
              src={activeStallSrc}
              alt="Our Bihar Food Stall at the College Food Fest"
              className="stall-photo-img"
            />
            <span className="stall-badge">BIHAR FOOD FEST STALL</span>
          </div>

          <div className="stall-thanks-banner">
            <p className="stall-thanks-title">THANK YOU FOR VISITING!</p>
            <p className="stall-thanks-sub">
              धन्यवाद • Enjoy our authentic Litti Chokha, Thekua &amp; Bihar hospitality
            </p>
          </div>

          <div className="stall-organizer-tools">
            <button
              type="button"
              className="stall-upload-btn"
              onClick={() => stallFileInputRef.current?.click()}
            >
              <ImagePlus size={14} />
              <span>{customStallImage ? 'Change My Stall Photo' : 'Use My Stall Photo'}</span>
            </button>
            {customStallImage && (
              <button
                type="button"
                className="stall-reset-btn"
                onClick={() => onSetCustomStallImage(null)}
                title="Restore default Bihar Food Stall image"
              >
                <RotateCcw size={13} />
                <span>Default</span>
              </button>
            )}
            <input
              ref={stallFileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleStallPhotoUpload}
            />
          </div>
        </aside>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div className="theme-selector-row" role="radiogroup" aria-label="Bihar Cultural Backdrop Style">
        {THEME_OPTIONS.map((item) => {
          const isSelected = selectedTheme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`theme-pill ${isSelected ? 'theme-pill--active' : ''}`}
              onClick={() => onSelectTheme(item.id)}
              disabled={countdown !== null || shutterActive}
            >
              <span className="theme-pill__title">{item.label}</span>
              <span className="theme-pill__sub">{item.badge}</span>
            </button>
          );
        })}
      </div>

      <div className="studio-actions">
        {!capturedImage ? (
          <button
            type="button"
            className="btn-royal"
            onClick={handleCaptureClick}
            disabled={cameraStatus !== 'ready' || countdown !== null || shutterActive}
          >
            <Camera size={26} strokeWidth={2.4} />
            <span>
              {countdown !== null ? `GET READY (${countdown})` : 'CAPTURE PHOTO'}
            </span>
          </button>
        ) : (
          <>
            <button
              type="button"
              className="btn-secondary-cultural"
              onClick={onRetake}
            >
              <RefreshCw size={22} />
              <span>RETAKE</span>
            </button>
            <button
              type="button"
              className="btn-royal"
              onClick={onContinue}
            >
              <Sparkles size={24} strokeWidth={2.4} />
              <span>CONTINUE</span>
            </button>
          </>
        )}
      </div>
    </section>
  );
};
