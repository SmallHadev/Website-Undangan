import { useEffect, useRef, useState } from "react";
import "./MusicToggleButton.css";

const BUTTON_SIZE = 56;
const DRAG_THRESHOLD = 6;
const RADIUS = 18;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function MusicToggleButton({ isPlaying, subscribeProgress, onToggle }) {
  const btnRef = useRef(null);
  const circleRef = useRef(null);
  const dragStateRef = useRef({
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  const [pos, setPos] = useState({ x: 330, y: 740 });

  const getBounds = () => {
    const container = btnRef.current?.closest(".opening");
    if (!container) {
      return {
        width: window.innerWidth,
        height: window.innerHeight,
      };
    }
    return {
      width: container.clientWidth,
      height: container.clientHeight,
    };
  };

  const clampPosition = (x, y) => {
    const { width, height } = getBounds();
    return {
      x: Math.min(Math.max(12, x), Math.max(12, width - BUTTON_SIZE - 12)),
      y: Math.min(Math.max(12, y), Math.max(12, height - BUTTON_SIZE - 16)),
    };
  };

  useEffect(() => {
    const { width, height } = getBounds();
    setPos(
      clampPosition(width - BUTTON_SIZE - 16, height - BUTTON_SIZE - 24)
    );
  }, []);

  // Update lingkaran progress langsung di SVG tanpa re-render React
  useEffect(() => {
    if (!subscribeProgress) return;
    return subscribeProgress((ratio) => {
      if (!circleRef.current) return;
      const clamped = Math.min(1, Math.max(0, ratio || 0));
      circleRef.current.style.strokeDashoffset = `${
        CIRCUMFERENCE * (1 - clamped)
      }`;
    });
  }, [subscribeProgress]);

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    const state = dragStateRef.current;
    if (state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (Math.hypot(dx, dy) > DRAG_THRESHOLD) {
      state.moved = true;
    }

    if (state.moved) {
      setPos(clampPosition(state.originX + dx, state.originY + dy));
    }
  };

  const handlePointerUp = (e) => {
    const state = dragStateRef.current;
    if (state.pointerId !== e.pointerId) return;

    const wasMoved = state.moved;
    dragStateRef.current.pointerId = null;

    if (!wasMoved) {
      onToggle?.();
    }
  };

  return (
    <button
      ref={btnRef}
      type="button"
      className={`music-float-btn ${isPlaying ? "is-playing" : "is-paused"}`}
      style={{
        width: `${BUTTON_SIZE}px`,
        height: `${BUTTON_SIZE}px`,
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      aria-label={isPlaying ? "Matikan musik latar" : "Putar musik latar"}
      title="Geser tombol atau klik untuk ON/OFF musik"
    >
      <svg
        className="music-ring-svg"
        viewBox="0 0 56 56"
        width="56"
        height="56"
        aria-hidden="true"
      >
        <circle
          cx="28"
          cy="28"
          r={RADIUS}
          fill="none"
          stroke="rgba(166, 148, 122, 0.35)"
          strokeWidth="4.5"
        />

        <circle
          ref={circleRef}
          cx="28"
          cy="28"
          r={RADIUS}
          fill="none"
          stroke="#b8a182"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
          transform="rotate(-90 28 28)"
        />
      </svg>

      <span className="music-icon-wrap" aria-hidden="true">
        {isPlaying ? (
          <span className="music-pause-bars">
            <span className="music-bar" />
            <span className="music-bar" />
          </span>
        ) : (
          <span className="music-play-triangle" />
        )}
      </span>
    </button>
  );
}

export default MusicToggleButton;