// Device chrome — body, screen frame, click wheel with drag scroll, heart headphones

const COLOR_PRESETS = {
  white:    { device: '#fafafa', shade: '#c7c7c7', hi: '#ffffff', bg: '#eef0f2', bgDeep: '#d8dde2', accent: '#7a7a7a' },
  pink:     { device: '#ffb6d0', shade: '#d27ea0', hi: '#ffe2ee', bg: '#ffe6ef', bgDeep: '#f8c3d5', accent: '#c2477a' },
  mint:     { device: '#b5e8cc', shade: '#6fb692', hi: '#dff7eb', bg: '#e5f7ee', bgDeep: '#bee6cf', accent: '#3a8f63' },
  lavender: { device: '#d4c1ff', shade: '#9a86d4', hi: '#ecdfff', bg: '#eee4ff', bgDeep: '#d6c2f6', accent: '#6b4dc0' },
  sky:      { device: '#bcdcff', shade: '#7faadf', hi: '#e0eeff', bg: '#e2eeff', bgDeep: '#bfd4f4', accent: '#3a6fc0' },
};

// ─── Heart headphones ─────────────────────────────
function HeartHeadphones({ playing, bpm = 100, color = 'pink', visible = true }) {
  if (!visible) return null;
  const beatMs = Math.round(60000 / bpm);
  return (
    <div className="hh-wrap" style={{
      position: 'absolute',
      left: '50%',
      top: '50%',
      width: 380,
      transform: 'translate(-110%, -40%) rotate(-12deg)',
      pointerEvents: 'none',
      zIndex: 1,
      opacity: .85,
    }}>
      <img
        src="assets/heart-headphones.png"
        alt="heart-shaped earbuds"
        style={{
          width: '100%',
          display: 'block',
          mixBlendMode: 'multiply',
          animation: playing ? `hh-pulse ${beatMs}ms ease-in-out infinite` : 'hh-sway 6s ease-in-out infinite',
          transformOrigin: '50% 18%',
        }}
      />
      <style>{`
        @keyframes hh-pulse {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 4px 12px rgba(0,0,0,.1)); }
          30% { transform: scale(1.04); filter: drop-shadow(0 6px 18px rgba(255,80,140,.35)); }
          50% { transform: scale(0.99); filter: drop-shadow(0 4px 12px rgba(0,0,0,.1)); }
          70% { transform: scale(1.025); filter: drop-shadow(0 5px 14px rgba(255,80,140,.25)); }
        }
        @keyframes hh-sway {
          0%, 100% { transform: rotate(-1deg); }
          50% { transform: rotate(1.5deg); }
        }
      `}</style>
    </div>
  );
}

// ─── Click wheel ─────────────────────────────────
function ClickWheel({ onMenu, onPrev, onNext, onPlayPause, onSelect, onScroll, color }) {
  const wheelRef = React.useRef(null);
  const lastAngleRef = React.useRef(null);
  const accumRef = React.useRef(0);
  const draggingRef = React.useRef(false);
  const [pressed, setPressed] = React.useState(null);

  const getAngle = (e, rect) => {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - cx;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - cy;
    return Math.atan2(y, x) * 180 / Math.PI;
  };

  const onPointerDown = (e) => {
    if (!wheelRef.current) return;
    const rect = wheelRef.current.getBoundingClientRect();
    const a = getAngle(e, rect);
    lastAngleRef.current = a;
    accumRef.current = 0;
    draggingRef.current = true;
  };
  const onPointerMove = (e) => {
    if (!draggingRef.current || !wheelRef.current) return;
    const rect = wheelRef.current.getBoundingClientRect();
    const a = getAngle(e, rect);
    let delta = a - lastAngleRef.current;
    // wrap
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngleRef.current = a;
    accumRef.current += delta;
    // every ~24 degrees, trigger a scroll tick
    while (accumRef.current > 24) {
      window.SFX && window.SFX.scroll && window.SFX.scroll();
      onScroll && onScroll(1);
      accumRef.current -= 24;
    }
    while (accumRef.current < -24) {
      window.SFX && window.SFX.scroll && window.SFX.scroll();
      onScroll && onScroll(-1);
      accumRef.current += 24;
    }
  };
  const onPointerUp = () => {
    draggingRef.current = false;
    lastAngleRef.current = null;
  };

  React.useEffect(() => {
    const up = () => onPointerUp();
    const move = (e) => onPointerMove(e);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', move);
    window.addEventListener('touchend', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
    };
  });

  const c = COLOR_PRESETS[color] || COLOR_PRESETS.pink;
  const wheelTint = color === 'white' ? '#f4f4f4' : '#ffffff';
  const wheelShade = color === 'white' ? '#cfcfcf' : '#e6e6e6';
  const inkColor = c.accent;

  const btn = (pos, label, key, onClick) => {
    const positions = {
      top:    { left: '50%', top: '12%',    transform: 'translate(-50%, 0)' },
      left:   { left: '12%', top: '50%',    transform: 'translate(0, -50%)' },
      right:  { left: '88%', top: '50%',    transform: 'translate(-100%, -50%)' },
      bottom: { left: '50%', top: '88%',    transform: 'translate(-50%, -100%)' },
    };
    return (
      <button
        key={key}
        onMouseDown={() => setPressed(key)}
        onMouseUp={() => setPressed(null)}
        onMouseLeave={() => setPressed(null)}
        onTouchStart={() => setPressed(key)}
        onTouchEnd={() => setPressed(null)}
        onClick={(e) => { e.stopPropagation(); onClick && onClick(); }}
        style={{
          position: 'absolute',
          ...positions[pos],
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: inkColor,
          fontFamily: pos === 'top' ? "'Inter', sans-serif" : "inherit",
          fontSize: pos === 'top' ? 13 : 15,
          fontWeight: pos === 'top' ? 700 : 500,
          letterSpacing: pos === 'top' ? '0.15em' : 0,
          padding: pos === 'top' ? '0' : '4px 6px',
          opacity: pressed === key ? .55 : .85,
          transform: positions[pos].transform + (pressed === key ? ' scale(0.92)' : ''),
          transition: 'transform 80ms ease, opacity 80ms ease',
          userSelect: 'none',
        }}
      >{label}</button>
    );
  };

  return (
    <div
      ref={wheelRef}
      onMouseDown={onPointerDown}
      onTouchStart={onPointerDown}
      style={{
        position: 'relative',
        width: 220,
        height: 220,
        margin: '0 auto',
        borderRadius: '50%',
        background: `radial-gradient(circle at 35% 30%, ${wheelTint} 0%, ${wheelTint} 60%, ${wheelShade} 100%)`,
        boxShadow: `
          inset 0 4px 10px rgba(255,255,255,.7),
          inset 0 -4px 12px rgba(0,0,0,.08),
          0 8px 20px -8px rgba(0,0,0,.25)
        `,
        cursor: 'grab',
        touchAction: 'none',
      }}
    >
      {btn('top', 'MENU', 'menu', onMenu)}
      {btn('left', '◀◀', 'prev', onPrev)}
      {btn('right', '▶▶', 'next', onNext)}
      {btn('bottom', '▶ ||', 'play', onPlayPause)}
      {/* center select button */}
      <button
        onMouseDown={(e) => { e.stopPropagation(); setPressed('center'); }}
        onMouseUp={() => setPressed(null)}
        onMouseLeave={() => setPressed(null)}
        onTouchStart={(e) => { e.stopPropagation(); setPressed('center'); }}
        onTouchEnd={() => setPressed(null)}
        onClick={(e) => {
          e.stopPropagation();
          window.SFX && window.SFX.select && window.SFX.select();
          onSelect && onSelect();
        }}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: `translate(-50%, -50%) ${pressed === 'center' ? 'scale(0.9)' : 'scale(1)'}`,
          width: 78,
          height: 78,
          borderRadius: '50%',
          border: 'none',
          cursor: 'pointer',
          background: `radial-gradient(circle at 35% 30%, #ffffff 0%, #f5f5f5 70%, #d8d8d8 100%)`,
          boxShadow: `
            inset 0 2px 4px rgba(255,255,255,.8),
            inset 0 -3px 8px rgba(0,0,0,.12),
            0 3px 8px rgba(0,0,0,.15)
          `,
          transition: pressed === 'center' ? 'transform 60ms ease' : 'transform 260ms cubic-bezier(.34,1.56,.64,1)',
        }}
      />
    </div>
  );
}

// ─── Device body ────────────────────────────────
function DeviceBody({ color, children, clickwheel }) {
  const c = COLOR_PRESETS[color] || COLOR_PRESETS.pink;
  return (
    <div className="device-shell" style={{
      position: 'relative',
      width: 340,
      height: 580,
      borderRadius: 36,
      background: `linear-gradient(160deg, ${c.hi} 0%, ${c.device} 35%, ${c.device} 65%, ${c.shade} 100%)`,
      boxShadow: `
        inset 0 2px 0 rgba(255,255,255,.6),
        inset 0 -3px 0 rgba(0,0,0,.12),
        inset 6px 0 14px rgba(255,255,255,.18),
        inset -6px 0 14px rgba(0,0,0,.08),
        0 30px 60px -20px rgba(0,0,0,.35),
        0 12px 24px -10px rgba(0,0,0,.25)
      `,
      padding: '22px 22px 26px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: 22,
      transition: 'background 500ms ease',
    }}>
      {/* metallic top sheen */}
      <div style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 36,
        background: 'linear-gradient(180deg, rgba(255,255,255,.45) 0%, transparent 12%, transparent 88%, rgba(0,0,0,.06) 100%)',
        pointerEvents: 'none',
      }} />
      {/* headphone jack */}
      <div style={{
        position: 'absolute',
        top: -10,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 16,
        height: 14,
        borderRadius: '50% 50% 6px 6px / 70% 70% 30% 30%',
        background: `linear-gradient(180deg, ${c.shade}, ${c.device})`,
        boxShadow: 'inset 0 -2px 0 rgba(0,0,0,.15)',
      }}>
        <div style={{
          position: 'absolute',
          top: 2, left: '50%',
          transform: 'translateX(-50%)',
          width: 6, height: 6,
          borderRadius: '50%',
          background: '#1a1a1a',
        }} />
      </div>
      {/* screen area */}
      <div style={{ flex: 1, position: 'relative', zIndex: 1 }}>
        {children}
      </div>
      {/* clickwheel area */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {clickwheel}
      </div>
    </div>
  );
}

// ─── Screen frame ────────────────────────────────
function ScreenFrame({ children, color }) {
  return (
    <div style={{
      width: '100%',
      height: 220,
      borderRadius: 6,
      background: '#dadbe0',
      padding: 4,
      boxSizing: 'border-box',
      boxShadow: 'inset 0 2px 4px rgba(0,0,0,.25), 0 1px 0 rgba(255,255,255,.4)',
    }}>
      <div style={{
        width: '100%',
        height: '100%',
        borderRadius: 3,
        background: '#e8f1fb',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
        color: '#1a2840',
      }}>
        {children}
      </div>
    </div>
  );
}

Object.assign(window, { COLOR_PRESETS, HeartHeadphones, ClickWheel, DeviceBody, ScreenFrame });
