import React, { useEffect, useState } from 'react';

interface CurtainTransitionProps {
  /** 'closed' = curtains meet in center, 'opening' = sliding open over ~2.1s, 'open' = hidden */
  phase: 'closed' | 'opening' | 'open';
}

export const CurtainTransition: React.FC<CurtainTransitionProps> = ({ phase }) => {
  const [visible, setVisible] = useState(phase !== 'open');

  useEffect(() => {
    if (phase !== 'open') {
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, [phase]);

  if (!visible) return null;

  return (
    <div
      className={`curtain-overlay ${
        phase === 'opening' ? 'curtain-overlay--opening' : 'curtain-overlay--blocking'
      }`}
      aria-hidden="true"
    >
      <div className="curtain-spotlight" />
      <div className="curtain-valance" />
      <div className="curtain-panel curtain-panel--left" />
      <div className="curtain-panel curtain-panel--right" />
      <div className="curtain-seal">BIHAR STUDIO</div>
    </div>
  );
};
