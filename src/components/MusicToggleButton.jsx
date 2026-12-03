import { useEffect, useRef, useState } from "react";
import "./MusicToggleButton.css";

const BUTTON_SIZE = 56;
const DRAG_THRESHOLD = 6;

function MusicToggleButton({ isPlaying, progress, onToggle }) {
  const btnRef = useRef(null);
  const dragStateRef = useRef({
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  });

  // Posisi awal di kanan bawah area undangan
  const [pos, setPos] = useState({ x: 280, y: 680 });

  useEffect(() => {
    const container = btnRef.current?.closest(".opening");
    const width = container ? container.clientWidth : window.innerWidth;
    const height = container ? container.clientHeight : window.innerHeight;

    setPos({
      x: Math.max(14, width - BUTTON_SIZE - 16),
      y: Math.max(14, height - BUTTON_SIZE - 24),
    });
  }, []);

  const clampPosition = (x, y) => {
    const container = btnRef.current?.closest(".opening");
    const maxW = container ? container.clientWidth : window.innerWidth;
    const maxH = container ? container.clientHeight : window.innerHeight;

    return {
      x: Math.min(Math.max(10, x), Math.max(10, maxW - BUTTON_SIZE - 10)),
      y: Math.min(Math.max(10, y), Math.max(10, maxH - BUTTON_SIZE - 10)),
    };
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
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

  // Lingkaran progress di bagian dalam tombol
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.min(1, Math.max(0, progress || 0));
  const strokeDashoffset = circumference * (1 - clampedProgress);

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
        {/* Lingkaran dasar / track dalam */}
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="rgba(166, 148, 122, 0.35)"
          strokeWidth="4.5"
        />

        {/* Lingkaran progress lagu (penuh saat lagu habis) */}
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="#b8a182"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 28 28)"
        />
      </svg>

      {/* Ikon Pause (||) saat menyala / Play (▶) saat mati */}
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