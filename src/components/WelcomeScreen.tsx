import React from 'react';
import { Landmark, Sparkles } from 'lucide-react';
import { BrassDiya, MithilaSuryaEmblem } from './MadhubaniArt';

interface WelcomeScreenProps {
  onEnter: () => void;
  disabled?: boolean;
}

const BIHAR_MONUMENTS = [
  'Nalanda University',
  'Mahabodhi Temple',
  'Golghar Patna',
  'Rajgir Shanti Stupa',
  'Sher Shah Suri Tomb',
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onEnter, disabled = false }) => {
  return (
    <div className="welcome-backdrop-wrap">
      <div
        className="welcome-monuments-bg"
        style={{ backgroundImage: "url('/images/bihar-monuments-hero.jpg')" }}
        aria-hidden="true"
      />
      <div className="welcome-monuments-scrim" aria-hidden="true" />

      <main className="welcome-stage welcome-stage--monuments" aria-label="Welcome to Bihar Photobooth">
        <MithilaSuryaEmblem className="welcome-emblem" />

        <div className="welcome-kicker">प्रणाम • Bihar Heritage Photo Studio</div>

        <h1 className="welcome-title">WELCOME TO BIHAR</h1>

        <p className="welcome-subtitle">
          Experience the culture, flavours and traditions of Bihar.
        </p>

        <div className="welcome-monuments-strip" aria-label="Featured Bihar Monuments">
          {BIHAR_MONUMENTS.map((monument) => (
            <span key={monument} className="monument-chip">
              <Landmark size={13} aria-hidden="true" />
              <span>{monument}</span>
            </span>
          ))}
        </div>

        <div className="welcome-diyas-row">
          <BrassDiya />
          <button
            type="button"
            className="btn-royal btn-royal--enter"
            onClick={onEnter}
            disabled={disabled}
            aria-label="Enter the Bihar AI Photobooth"
          >
            <Sparkles size={26} strokeWidth={2.4} />
            <span>ENTER</span>
          </button>
          <BrassDiya />
        </div>
      </main>
    </div>
  );
};
