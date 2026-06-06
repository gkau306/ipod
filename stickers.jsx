// Cute hand-coded stickers (pure CSS/HTML, no emoji, no SVG) + bottom tray.
// Each sticker is drawn in a 64×64 art box, then scaled to display size.
// A white "die-cut" outline is applied via stacked drop-shadows on the wrapper.

// ─── die-cut white outline filter ──────────────────
function dieCut(w) {
  const dirs = [[w,0],[-w,0],[0,w],[0,-w],[w,w],[-w,-w],[w,-w],[-w,w],[w*0.5,w],[-w*0.5,-w]];
  return dirs.map(([x,y]) => `drop-shadow(${x}px ${y}px 0 #fff)`).join(' ')
    + ' drop-shadow(0 4px 5px rgba(0,0,0,.28))';
}

// glossy highlight blob
const Gloss = ({ l = '24%', t = '18%', w = '26%', h = '20%', o = 0.65 }) => (
  <div style={{
    position: 'absolute', left: l, top: t, width: w, height: h,
    background: `rgba(255,255,255,${o})`, borderRadius: '50%',
    filter: 'blur(1.5px)', pointerEvents: 'none',
  }} />
);

// ─── sticker art renderers (authored in a 64×64 box) ──────────────
const ART = {
  heart: () => (
    <>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(155deg, #ff9ec4 0%, #ff4f8b 48%, #e21f63 100%)',
        clipPath: "path('M32 57 C 12 41, 5 29, 5 19 C 5 10, 13 6, 21 8.5 C 27 10.3, 32 17, 32 17 C 32 17, 37 10.3, 43 8.5 C 51 6, 59 10, 59 19 C 59 29, 52 41, 32 57 Z')",
      }} />
      <Gloss l="20%" t="20%" w="22%" h="16%" />
    </>
  ),
  star: () => (
    <>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(160deg, #ffe27a 0%, #ffc23d 55%, #ff9e1f 100%)',
        clipPath: 'polygon(50% 3%, 61% 35%, 96% 35%, 68% 57%, 79% 92%, 50% 70%, 21% 92%, 32% 57%, 4% 35%, 39% 35%)',
      }} />
      <Gloss l="38%" t="20%" w="18%" h="14%" />
    </>
  ),
  sparkle: () => (
    <>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(160deg, #d9f2ff 0%, #7ec8ff 55%, #4aa6ff 100%)',
        clipPath: 'polygon(50% 0, 58% 42%, 100% 50%, 58% 58%, 50% 100%, 42% 58%, 0 50%, 42% 42%)',
      }} />
      <Gloss l="40%" t="30%" w="20%" h="16%" o={0.8} />
    </>
  ),
  butterfly: () => (
    <>
      {/* wings */}
      {[
        { l: '4%',  t: '8%',  w: '44%', h: '40%', rot: -12, grad: 'linear-gradient(135deg,#9b7bff,#5a8bff)' },
        { l: '52%', t: '8%',  w: '44%', h: '40%', rot: 12,  grad: 'linear-gradient(225deg,#9b7bff,#5a8bff)' },
        { l: '8%',  t: '46%', w: '38%', h: '40%', rot: 14,  grad: 'linear-gradient(135deg,#7b9bff,#5ad0ff)' },
        { l: '54%', t: '46%', w: '38%', h: '40%', rot: -14, grad: 'linear-gradient(225deg,#7b9bff,#5ad0ff)' },
      ].map((wg, i) => (
        <div key={i} style={{
          position: 'absolute', left: wg.l, top: wg.t, width: wg.w, height: wg.h,
          background: wg.grad, borderRadius: '50% 50% 48% 52%',
          transform: `rotate(${wg.rot}deg)`,
        }} />
      ))}
      {/* body */}
      <div style={{
        position: 'absolute', left: '47%', top: '14%', width: '6%', height: '64%',
        background: 'linear-gradient(180deg,#3a2a5a,#1a1030)', borderRadius: 6,
      }} />
      {/* antennae */}
      <div style={{ position: 'absolute', left: '46%', top: '6%', width: '2px', height: '10px', background: '#3a2a5a', transform: 'rotate(-25deg)', transformOrigin: 'bottom' }} />
      <div style={{ position: 'absolute', left: '52%', top: '6%', width: '2px', height: '10px', background: '#3a2a5a', transform: 'rotate(25deg)', transformOrigin: 'bottom' }} />
      <Gloss l="14%" t="16%" w="16%" h="12%" o={0.5} />
    </>
  ),
  daisy: () => (
    <>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} style={{
          position: 'absolute', left: '50%', top: '50%', width: '24%', height: '40%',
          background: 'linear-gradient(180deg,#ffffff,#ffe8f2)',
          borderRadius: '50%',
          transform: `translate(-50%,-50%) rotate(${i * 45}deg) translateY(-42%)`,
          boxShadow: 'inset 0 -2px 3px rgba(255,150,190,.25)',
        }} />
      ))}
      <div style={{
        position: 'absolute', left: '50%', top: '50%', width: '34%', height: '34%',
        transform: 'translate(-50%,-50%)', borderRadius: '50%',
        background: 'radial-gradient(circle at 38% 35%, #ffe27a, #ffae2e 70%, #f3911a)',
      }} />
    </>
  ),
  bow: () => (
    <>
      {/* left + right loops */}
      <div style={{
        position: 'absolute', left: '4%', top: '26%', width: '44%', height: '48%',
        background: 'linear-gradient(135deg,#ff9ecb,#ff5ba0)',
        clipPath: 'polygon(100% 0, 100% 100%, 6% 82%, 0 50%, 6% 18%)',
        borderRadius: 6,
      }} />
      <div style={{
        position: 'absolute', left: '52%', top: '26%', width: '44%', height: '48%',
        background: 'linear-gradient(225deg,#ff9ecb,#ff5ba0)',
        clipPath: 'polygon(0 0, 0 100%, 94% 82%, 100% 50%, 94% 18%)',
        borderRadius: 6,
      }} />
      {/* knot */}
      <div style={{
        position: 'absolute', left: '50%', top: '50%', width: '20%', height: '34%',
        transform: 'translate(-50%,-50%)', borderRadius: 5,
        background: 'linear-gradient(180deg,#ff7bb5,#e23c80)',
      }} />
      <Gloss l="12%" t="30%" w="16%" h="12%" o={0.55} />
    </>
  ),
  cloud: () => (
    <>
      <div style={{
        position: 'absolute', left: '8%', top: '36%', width: '84%', height: '40%',
        background: 'linear-gradient(180deg,#ffffff,#d8ecff)', borderRadius: 999,
      }} />
      <div style={{ position: 'absolute', left: '16%', top: '30%', width: '34%', height: '40%', background: 'linear-gradient(180deg,#ffffff,#e4f1ff)', borderRadius: '50%' }} />
      <div style={{ position: 'absolute', left: '40%', top: '20%', width: '42%', height: '48%', background: 'linear-gradient(180deg,#ffffff,#e4f1ff)', borderRadius: '50%' }} />
      <Gloss l="24%" t="34%" w="20%" h="14%" o={0.8} />
    </>
  ),
  rainbow: () => (
    <>
      {[
        { c: '#ff6b8a', s: '4%',  d: '92%' },
        { c: '#ffc23d', s: '14%', d: '72%' },
        { c: '#5fd08a', s: '24%', d: '52%' },
        { c: '#5aa6ff', s: '34%', d: '32%' },
      ].map((b, i) => (
        <div key={i} style={{
          position: 'absolute', left: b.s, top: '24%', width: b.d, height: b.d,
          borderRadius: '50%', border: '5px solid ' + b.c,
          borderBottomColor: 'transparent', borderLeftColor: 'transparent', borderRightColor: 'transparent',
          transform: 'rotate(-45deg)',
        }} />
      ))}
      <div style={{ position: 'absolute', left: '2%', top: '58%', width: '26%', height: '26%', background: '#fff', borderRadius: '50%' }} />
      <div style={{ position: 'absolute', left: '72%', top: '58%', width: '26%', height: '26%', background: '#fff', borderRadius: '50%' }} />
    </>
  ),
  mushroom: () => (
    <>
      {/* cap */}
      <div style={{
        position: 'absolute', left: '8%', top: '14%', width: '84%', height: '46%',
        background: 'radial-gradient(circle at 40% 30%, #ff7a7a, #e02b2b 75%)',
        borderRadius: '50% 50% 42% 42% / 70% 70% 30% 30%',
      }} />
      {/* spots */}
      <div style={{ position: 'absolute', left: '24%', top: '26%', width: '14%', height: '12%', background: '#fff', borderRadius: '50%' }} />
      <div style={{ position: 'absolute', left: '52%', top: '20%', width: '18%', height: '15%', background: '#fff', borderRadius: '50%' }} />
      <div style={{ position: 'absolute', left: '62%', top: '40%', width: '11%', height: '10%', background: '#fff', borderRadius: '50%' }} />
      {/* stem */}
      <div style={{
        position: 'absolute', left: '34%', top: '54%', width: '32%', height: '36%',
        background: 'linear-gradient(180deg,#fff4e0,#f3dcb0)', borderRadius: '0 0 40% 40%',
      }} />
    </>
  ),
  cherry: () => (
    <>
      {/* stems */}
      <div style={{ position: 'absolute', left: '46%', top: '14%', width: '24%', height: '34%', borderTop: '3px solid #4a8a3a', borderRight: '3px solid #4a8a3a', borderRadius: '0 60% 0 0', transform: 'rotate(8deg)' }} />
      <div style={{ position: 'absolute', left: '30%', top: '14%', width: '20%', height: '40%', borderTop: '3px solid #4a8a3a', borderLeft: '3px solid #4a8a3a', borderRadius: '60% 0 0 0', transform: 'rotate(-8deg)' }} />
      {/* leaf */}
      <div style={{ position: 'absolute', left: '50%', top: '8%', width: '22%', height: '12%', background: 'linear-gradient(135deg,#7ed06a,#3f9a32)', borderRadius: '0 80% 0 80%', transform: 'rotate(-18deg)' }} />
      {/* berries */}
      <div style={{ position: 'absolute', left: '16%', top: '50%', width: '34%', height: '34%', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #ff6b6b, #c81d1d 75%)' }} />
      <div style={{ position: 'absolute', left: '50%', top: '52%', width: '34%', height: '34%', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #ff6b6b, #c81d1d 75%)' }} />
    </>
  ),
  bolt: () => (
    <>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(160deg,#fff07a,#ffc222 60%,#ff9e1f)',
        clipPath: 'polygon(52% 2%, 20% 56%, 44% 56%, 30% 98%, 82% 40%, 54% 40%, 70% 2%)',
      }} />
      <Gloss l="40%" t="20%" w="12%" h="14%" o={0.7} />
    </>
  ),
  smiley: () => (
    <>
      <div style={{
        position: 'absolute', inset: '6%', borderRadius: '50%',
        background: 'radial-gradient(circle at 38% 32%, #ffe27a, #ffba2e 72%, #f59f1c)',
      }} />
      {/* eyes */}
      <div style={{ position: 'absolute', left: '32%', top: '38%', width: '8%', height: '12%', background: '#3a2a10', borderRadius: '50%' }} />
      <div style={{ position: 'absolute', left: '60%', top: '38%', width: '8%', height: '12%', background: '#3a2a10', borderRadius: '50%' }} />
      {/* blush */}
      <div style={{ position: 'absolute', left: '22%', top: '52%', width: '14%', height: '9%', background: 'rgba(255,120,150,.6)', borderRadius: '50%' }} />
      <div style={{ position: 'absolute', left: '64%', top: '52%', width: '14%', height: '9%', background: 'rgba(255,120,150,.6)', borderRadius: '50%' }} />
      {/* smile */}
      <div style={{ position: 'absolute', left: '36%', top: '54%', width: '28%', height: '20%', border: '3px solid #3a2a10', borderTop: 'none', borderLeft: 'none', borderRight: 'none', borderRadius: '0 0 50% 50%' }} />
    </>
  ),
};

const STICKER_KINDS = [
  { id: 'heart',     label: 'heart',     size: 58, art: 'heart' },
  { id: 'star',      label: 'star',      size: 56, art: 'star' },
  { id: 'sparkle',   label: 'sparkle',   size: 50, art: 'sparkle' },
  { id: 'butterfly', label: 'butterfly', size: 62, art: 'butterfly' },
  { id: 'daisy',     label: 'daisy',     size: 56, art: 'daisy' },
  { id: 'bow',       label: 'bow',       size: 58, art: 'bow' },
  { id: 'cloud',     label: 'cloud',     size: 60, art: 'cloud' },
  { id: 'rainbow',   label: 'rainbow',   size: 62, art: 'rainbow' },
  { id: 'mushroom',  label: 'mushroom',  size: 54, art: 'mushroom' },
  { id: 'cherry',    label: 'cherry',    size: 54, art: 'cherry' },
  { id: 'bolt',      label: 'bolt',      size: 52, art: 'bolt' },
  { id: 'smiley',    label: 'smiley',    size: 54, art: 'smiley' },
];

function kindById(id) { return STICKER_KINDS.find((k) => k.id === id); }

// Render the actual sticker art at a given display size, with die-cut border
function StickerArt({ kind, size, outline = 2.5 }) {
  const k = typeof kind === 'string' ? kindById(kind) : kind;
  if (!k) return null;
  const render = ART[k.art];
  return (
    <div style={{
      width: size, height: size, position: 'relative',
      filter: dieCut(outline),
    }}>
      <div style={{
        position: 'absolute', left: '50%', top: '50%',
        width: 64, height: 64,
        transform: `translate(-50%,-50%) scale(${size / 64})`,
        transformOrigin: 'center',
      }}>
        {render && render()}
      </div>
    </div>
  );
}

// ─── One placed sticker on the canvas ──────────────
function PlacedSticker({ s, onMove, onRemove, dragging, setDragging }) {
  const start = React.useRef(null);

  const onDown = (e) => {
    e.stopPropagation();
    const pt = e.touches ? e.touches[0] : e;
    start.current = { x: pt.clientX, y: pt.clientY, sx: s.x, sy: s.y };
    setDragging(s.id);
  };
  React.useEffect(() => {
    if (dragging !== s.id) return;
    const move = (e) => {
      const pt = e.touches ? e.touches[0] : e;
      onMove(s.id, start.current.sx + (pt.clientX - start.current.x), start.current.sy + (pt.clientY - start.current.y));
    };
    const up = () => setDragging(null);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', up);
    };
  }, [dragging, s.id]);

  const k = kindById(s.kind);
  if (!k) return null;
  return (
    <div
      onMouseDown={onDown}
      onTouchStart={onDown}
      onDoubleClick={(e) => { e.stopPropagation(); onRemove(s.id); }}
      title="drag to move · double-click to remove"
      style={{
        position: 'absolute',
        left: s.x, top: s.y,
        width: k.size, height: k.size,
        cursor: dragging === s.id ? 'grabbing' : 'grab',
        transform: `rotate(${s.rot}deg) scale(${dragging === s.id ? 1.12 : 1})`,
        transition: dragging === s.id ? 'none' : 'transform 220ms cubic-bezier(.34,1.5,.64,1)',
        userSelect: 'none',
        zIndex: dragging === s.id ? 100 : 20,
        touchAction: 'none',
      }}
    >
      <StickerArt kind={k} size={k.size} />
    </div>
  );
}

// ─── Bottom sticker tray ───────────────────────────
function StickerDrawer({ onAdd, open, onToggle }) {
  return (
    <>
      {/* toggle tab — bottom-left, always visible */}
      <button
        onClick={onToggle}
        className="sticker-tab"
        style={{
          position: 'fixed',
          left: 20,
          bottom: open ? 152 : 20,
          zIndex: 62,
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '10px 16px',
          borderRadius: 999,
          border: 'none',
          cursor: 'pointer',
          fontFamily: "'Bricolage Grotesque', sans-serif",
          fontWeight: 800,
          fontSize: 14,
          letterSpacing: '-0.01em',
          color: '#fff',
          background: 'linear-gradient(135deg,#ff6fb0,#ff3a82)',
          boxShadow: '0 8px 20px -6px rgba(255,58,130,.55)',
          transition: 'bottom 340ms cubic-bezier(.34,1.3,.64,1), transform 150ms',
        }}
      >
        <span style={{ display: 'inline-flex', width: 18, height: 18 }}>
          <StickerArt kind="heart" size={18} outline={1.5} />
        </span>
        {open ? 'done' : 'stickers'}
      </button>

      {/* bottom sheet tray */}
      <div style={{
        position: 'fixed',
        left: 0, right: 0, bottom: 0,
        transform: `translateY(${open ? 0 : 160}px)`,
        height: 140,
        background: 'rgba(255,255,255,.94)',
        backdropFilter: 'blur(16px)',
        borderTop: '1px solid rgba(255,180,210,.6)',
        boxShadow: '0 -12px 30px -12px rgba(0,0,0,.18)',
        transition: 'transform 340ms cubic-bezier(.34,1.3,.64,1)',
        zIndex: 60,
        display: 'flex',
        flexDirection: 'column',
        padding: '12px 18px 10px',
        boxSizing: 'border-box',
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 8 }}>
          <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 16, color: '#1a1a1a', letterSpacing: '-0.02em' }}>
            sticker book
          </span>
          <span style={{ fontFamily: "'VT323', monospace", fontSize: 14, color: '#a06b80' }}>
            tap to add → drag onto your player → double-click to peel off
          </span>
        </div>
        <div style={{
          display: 'flex',
          gap: 10,
          overflowX: 'auto',
          overflowY: 'hidden',
          paddingBottom: 6,
          flex: 1,
          alignItems: 'center',
        }} className="sticker-scroll">
          {STICKER_KINDS.map((k) => (
            <button
              key={k.id}
              onClick={() => onAdd(k.id)}
              title={k.label}
              style={{
                flexShrink: 0,
                width: 74, height: 74,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(255,240,247,.7)',
                border: '1.5px solid transparent',
                borderRadius: 14,
                cursor: 'pointer',
                transition: 'all 160ms cubic-bezier(.34,1.5,.64,1)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#ffc0d8'; e.currentTarget.style.transform = 'translateY(-4px) scale(1.06)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,240,247,.7)'; e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'none'; }}
            >
              <StickerArt kind={k} size={k.size * 0.82} />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

Object.assign(window, { STICKER_KINDS, kindById, StickerArt, PlacedSticker, StickerDrawer });
