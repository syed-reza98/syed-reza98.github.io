import { useEffect } from 'react';
import FinTechChamber from './FinTechChamber';
import SaaSChamber from './SaaSChamber';
import AIFoundryChamber from './AIFoundryChamber';
import HardwareChamber from './HardwareChamber';
import ConstellationChamber from './ConstellationChamber';
import CommandDeckChamber from './CommandDeckChamber';
import { sound } from '../../../utils/soundEngine';

export default function ChamberTransitionManager({ activeChamber, onExitChamber }) {
  // ESC key handler to return to city
  useEffect(() => {
    if (!activeChamber) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        sound.playWarpTransition();
        onExitChamber();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeChamber, onExitChamber]);

  if (!activeChamber) return null;

  // Key remount per chamber so the entrance fade replays every visit
  const chamberNode = (() => {
    switch (activeChamber.id) {
      case 'fintech':
        return <FinTechChamber onExit={onExitChamber} />;
      case 'saas':
        return <SaaSChamber onExit={onExitChamber} />;
      case 'ai':
        return <AIFoundryChamber onExit={onExitChamber} />;
      case 'hardware':
        return <HardwareChamber onExit={onExitChamber} />;
      case 'constellation':
        return <ConstellationChamber onExit={onExitChamber} />;
      case 'command':
        return <CommandDeckChamber onExit={onExitChamber} />;
      default:
        return null;
    }
  })();

  return (
    <div key={activeChamber.id} className="chamber-enter">
      {chamberNode}
    </div>
  );
}
