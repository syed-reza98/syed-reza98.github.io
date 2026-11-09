import { useRef, useEffect } from 'react';

export default function MobileFlightStick({ touchInputRef }) {
  const containerRef = useRef(null);
  const knobRef = useRef(null);
  const touchId = useRef(null);
  const centerPos = useRef({ x: 0, y: 0 });

  const maxRadius = 35; // Maximum joystick throw radius

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleTouchStart = (e) => {
      if (touchId.current !== null) return;
      const touch = e.changedTouches[0];
      touchId.current = touch.identifier;

      const rect = container.getBoundingClientRect();
      centerPos.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };

      updateKnob(touch.clientX, touch.clientY);
    };

    const handleTouchMove = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === touchId.current) {
          updateKnob(touch.clientX, touch.clientY);
          break;
        }
      }
    };

    const handleTouchEnd = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === touchId.current) {
          touchId.current = null;
          resetKnob();
          break;
        }
      }
    };

    const updateKnob = (clientX, clientY) => {
      let dx = clientX - centerPos.current.x;
      let dy = clientY - centerPos.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }

      if (knobRef.current) {
        knobRef.current.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      }

      if (touchInputRef) {
        touchInputRef.current = {
          x: dx / maxRadius,
          y: dy / maxRadius
        };
      }
    };

    const resetKnob = () => {
      if (knobRef.current) {
        knobRef.current.style.transform = 'translate(-50%, -50%)';
      }
      if (touchInputRef) {
        touchInputRef.current = { x: 0, y: 0 };
      }
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [touchInputRef]);

  return (
    <div ref={containerRef} className="mobile-flightstick-container">
      <div ref={knobRef} className="stick-knob"></div>
      <span className="stick-label">FLIGHT STICK</span>
    </div>
  );
}
