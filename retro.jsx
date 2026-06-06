// Retro Mac OS "Platinum" (OS 8/9) desktop environment — wraps the player in
// vintage window chrome with a top menu bar, beveled frame, and desktop icons.

const { useState: _rUseState, useEffect: _rUseEffect, useRef: _rUseRef } = React;

// ─── Bevel helpers (Platinum 3D look) ──────────────
const BEVEL_RAISED = 'inset 1px 1px 0 #ffffff, inset -1px -1px 0 #777f87, inset 2px 2px 0 #e4e7ea, inset -2px -2px 0 #aab0b6';
const BEVEL_SUNKEN = 'inset -1px -1px 0 #ffffff, inset 1px 1px 0 #777f87, inset -2px -2px 0 #e4e7ea, inset 2px 2px 0 #aab0b6';
const PLATINUM = '#cdd2d7';
const PLATINUM_DK = '#9aa1a8';
const MAC_FONT = "'Tahoma', 'Geneva', 'Helvetica Neue', sans-serif";

// ─── Top menu bar ──────────────────────────────────
function MacMenuBar({ onAbout }) {
  const [time, setTime] = _rUseState('');
  _rUseEffect(() => {
    const upd = () => {
      const d = new Date();
      let h = d.getHours();
      const m = String(d.getMinutes()).padStart(2, '0');
      const ap = h >= 12 ? 'PM' : 'AM';
      h = h % 12; if (h === 0) h = 12;
      setTime(`${h}:${m} ${ap}`);
    };
    upd();
    const id = setInterval(upd, 10000);
    return () => clearInterval(id);
  }, []);

  const menus = ['File', 'Edit', 'View', 'Special', 'Sound'];
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0,
      height: 22,
      background: PLATINUM,
      boxShadow: 'inset 0 1px 0 #ffffff, inset 0 -1px 0 #888e94, 0 1px 3px rgba(0,0,0,.25)',
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      padding: '0 8px',
      fontFamily: MAC_FONT,
      fontSize: 12.5,
      fontWeight: 700,
      color: '#1a1a1a',
      zIndex: 90,
      userSelect: 'none',
    }}>
      {/* heart "apple" menu */}
      <div
        onClick={onAbout}
        style={{
          display: 'flex', alignItems: 'center',
          padding: '0 8px', height: '100%', cursor: 'pointer',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = '#1a4ed1'; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
      >
        <span style={{
          display: 'inline-block', width: 13, height: 13,
          background: '#ff2e6b',
          clipPath: "path('M6.5 12s-5-3-6.2-6.3C-.5 3 2.2.3 4.3 1.3 5.5 1.8 6.5 3 6.5 3s1-1.2 2.2-1.7C10.8.3 13.5 3 12.7 5.7 11.5 9 6.5 12 6.5 12z')",
        }} />
      </div>
      <span style={{
        fontFamily: MAC_FONT, fontWeight: 800, padding: '0 8px',
        letterSpacing: '-0.01em',
      }}>heart tune</span>
      {menus.map((m) => (
        <div
          key={m}
          style={{ padding: '2px 8px', height: '100%', display: 'flex', alignItems: 'center', cursor: 'default', fontWeight: 500 }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#1a4ed1'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#1a1a1a'; }}
        >{m}</div>
      ))}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{
          display: 'inline-block', width: 16, height: 13,
          background: '#fff',
          boxShadow: BEVEL_SUNKEN,
          position: 'relative',
        }}>
          {/* tiny speaker bars */}
          <span style={{ position: 'absolute', left: 3, top: 3, width: 3, height: 7, background: '#1a1a1a' }} />
          <span style={{ position: 'absolute', left: 7, top: 1, width: 0, height: 0, borderTop: '5px solid transparent', borderBottom: '5px solid transparent', borderLeft: '5px solid #1a1a1a' }} />
        </span>
        <span style={{ fontWeight: 600 }}>{time}</span>
      </div>
    </div>
  );
}

// ─── Desktop icons (top-right, classic Mac) ────────
function DesktopIcons() {
  const Icon = ({ glyph, label, top }) => (
    <div style={{
      position: 'absolute',
      right: 16, top,
      width: 76,
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
      cursor: 'default',
      userSelect: 'none',
    }}>
      {glyph}
      <span style={{
        fontFamily: MAC_FONT, fontSize: 11, fontWeight: 600,
        color: '#1a1a1a',
        background: 'rgba(255,255,255,.55)',
        padding: '0 4px', borderRadius: 2,
        textAlign: 'center', lineHeight: 1.3,
        maxWidth: 76,
      }}>{label}</span>
    </div>
  );

  // HD: a beige beveled drive box
  const hd = (
    <div style={{
      width: 38, height: 30,
      background: 'linear-gradient(180deg, #e8e0d0 0%, #cabfa8 100%)',
      boxShadow: BEVEL_RAISED,
      borderRadius: 2,
      position: 'relative',
    }}>
      <div style={{ position: 'absolute', right: 4, top: 5, width: 14, height: 3, background: '#8a7f68', boxShadow: 'inset 0 1px 0 #6a5f48' }} />
      <div style={{ position: 'absolute', right: 4, top: 10, width: 14, height: 2, background: '#b3a888' }} />
    </div>
  );
  // Folder
  const folder = (
    <div style={{ width: 40, height: 30, position: 'relative' }}>
      <div style={{ position: 'absolute', left: 2, top: 2, width: 18, height: 6, background: 'linear-gradient(180deg,#9fd0ff,#6fb0f0)', borderRadius: '3px 3px 0 0', boxShadow: 'inset 1px 1px 0 #cfe8ff' }} />
      <div style={{ position: 'absolute', left: 0, top: 7, width: 40, height: 22, background: 'linear-gradient(180deg,#bfe0ff,#7fb8f0)', borderRadius: '2px', boxShadow: 'inset 1px 1px 0 #e0f0ff, inset -1px -1px 0 #4f88c0' }} />
    </div>
  );
  // Trash
  const trash = (
    <div style={{ width: 26, height: 32, position: 'relative', margin: '0 auto' }}>
      <div style={{ position: 'absolute', left: 3, top: 0, width: 20, height: 4, background: '#c8cdd2', boxShadow: BEVEL_RAISED, borderRadius: '3px 3px 0 0' }} />
      <div style={{ position: 'absolute', left: 5, top: 4, width: 16, height: 26, background: 'linear-gradient(180deg,#d8dde2,#b0b6bc)', boxShadow: BEVEL_RAISED, borderRadius: '0 0 3px 3px' }}>
        <div style={{ position: 'absolute', left: 4, top: 3, width: 2, height: 18, background: '#9aa1a8' }} />
        <div style={{ position: 'absolute', left: 8, top: 3, width: 2, height: 18, background: '#9aa1a8' }} />
        <div style={{ position: 'absolute', left: 12, top: 3, width: 2, height: 18, background: '#9aa1a8' }} />
      </div>
    </div>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'auto' }}>
        <Icon glyph={hd} label="Macintosh HD" top={34} />
        <Icon glyph={folder} label="my mixtapes" top={110} />
        <Icon glyph={trash} label="Trash" top={186} />
      </div>
    </div>
  );
}

// ─── Window chrome wrapping the device ─────────────
function RetroWindow({ active, children }) {
  const [pos, setPos] = _rUseState({ x: 0, y: 0 });
  const [dragging, setDragging] = _rUseState(false);
  const start = _rUseRef(null);

  _rUseEffect(() => {
    if (!dragging) return;
    const move = (e) => {
      const pt = e.touches ? e.touches[0] : e;
      setPos({
        x: start.current.px + (pt.clientX - start.current.x),
        y: start.current.py + (pt.clientY - start.current.y),
      });
    };
    const up = () => setDragging(false);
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
  }, [dragging]);

  if (!active) return children;

  const onTitleDown = (e) => {
    const pt = e.touches ? e.touches[0] : e;
    start.current = { x: pt.clientX, y: pt.clientY, px: pos.x, py: pos.y };
    setDragging(true);
  };

  const titleBox = (raised) => ({
    width: 13, height: 13,
    background: PLATINUM,
    boxShadow: raised ? BEVEL_RAISED : BEVEL_SUNKEN,
    cursor: 'default',
  });

  return (
    <div style={{
      transform: `translate(${pos.x}px, ${pos.y}px)`,
      background: PLATINUM,
      padding: 4,
      borderRadius: 4,
      boxShadow: `${BEVEL_RAISED}, 0 24px 50px -16px rgba(0,0,0,.5)`,
    }}>
      {/* Title bar with pinstripes */}
      <div
        onMouseDown={onTitleDown}
        onTouchStart={onTitleDown}
        style={{
          height: 22,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '0 6px',
          cursor: dragging ? 'grabbing' : 'grab',
          background: 'repeating-linear-gradient(0deg, #cdd2d7 0px, #cdd2d7 1px, #eef1f4 1px, #eef1f4 2px)',
          boxShadow: 'inset 1px 1px 0 #ffffff, inset -1px -1px 0 #888e94',
          borderRadius: '3px 3px 0 0',
          userSelect: 'none',
          marginBottom: 4,
        }}
      >
        {/* close box */}
        <div style={titleBox(true)} />
        {/* title plaque */}
        <div style={{
          flex: 1,
          textAlign: 'center',
          fontFamily: MAC_FONT,
          fontWeight: 800,
          fontSize: 12.5,
          color: '#1a1a1a',
          letterSpacing: '-0.01em',
          whiteSpace: 'nowrap',
        }}>
          <span style={{ background: PLATINUM, padding: '0 10px' }}>heart tune ♡ player</span>
        </div>
        {/* zoom + collapse boxes */}
        <div style={titleBox(true)} />
        <div style={{ ...titleBox(true), position: 'relative' }}>
          <span style={{ position: 'absolute', left: 2, top: 5, right: 2, height: 2, background: '#1a1a1a' }} />
        </div>
      </div>
      {/* sunken well that holds the device */}
      <div style={{
        background: PLATINUM,
        padding: 14,
        borderRadius: 3,
        boxShadow: BEVEL_SUNKEN,
      }}>
        {children}
      </div>
      {/* status strip */}
      <div style={{
        marginTop: 4,
        height: 18,
        display: 'flex',
        alignItems: 'center',
        padding: '0 8px',
        fontFamily: MAC_FONT,
        fontSize: 10.5,
        fontWeight: 600,
        color: '#3a3a3a',
        boxShadow: BEVEL_SUNKEN,
        borderRadius: 3,
        background: PLATINUM,
        justifyContent: 'space-between',
      }}>
        <span>12 items</span>
        <span>—</span>
        <span>42.7 MB</span>
      </div>
    </div>
  );
}

Object.assign(window, { MacMenuBar, DesktopIcons, RetroWindow, BEVEL_RAISED, BEVEL_SUNKEN });
