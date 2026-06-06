// heattune music library — fake y2k tracklist with CSS-styled album art
// Each "cover" is a CSS gradient/pattern recipe, no external imagery needed

const TRACKS = [
  {
    id: 'sugar',
    title: 'sugar daydream',
    artist: 'cherry static',
    album: 'pink noise',
    duration: 192,
    bpm: 102,
    cover: {
      bg: 'linear-gradient(135deg, #ffb6d5 0%, #ff6fa5 50%, #ff3a82 100%)',
      shape: 'sunburst',
      shapeColor: '#fff5fa',
      label: 'cherry · static',
    },
  },
  {
    id: 'crystal',
    title: 'crystal mile',
    artist: 'glasshouse',
    album: 'low pressure',
    duration: 224,
    bpm: 88,
    cover: {
      bg: 'linear-gradient(180deg, #cce5ff 0%, #7aa6e3 100%)',
      shape: 'prism',
      shapeColor: '#ffffff',
      label: 'glasshouse',
    },
  },
  {
    id: 'mint',
    title: 'mint condition',
    artist: 'velvet loop',
    album: 'evergreen',
    duration: 168,
    bpm: 120,
    cover: {
      bg: 'linear-gradient(160deg, #d0f5e0 0%, #79d8a3 60%, #2fae6e 100%)',
      shape: 'wave',
      shapeColor: '#fffaef',
      label: 'velvet loop',
    },
  },
  {
    id: 'heart',
    title: 'heart rate',
    artist: 'KISSCODE',
    album: 'after hours',
    duration: 208,
    bpm: 130,
    cover: {
      bg: 'linear-gradient(135deg, #2a0d1f 0%, #6b1339 50%, #ff2e6b 100%)',
      shape: 'pulse',
      shapeColor: '#ffe9f0',
      label: 'KISSCODE',
    },
  },
  {
    id: 'lavender',
    title: 'lavender hour',
    artist: 'soft serve',
    album: 'pastel',
    duration: 184,
    bpm: 78,
    cover: {
      bg: 'linear-gradient(200deg, #ede0ff 0%, #c7b3ff 50%, #8c6dff 100%)',
      shape: 'orbit',
      shapeColor: '#2a1a4f',
      label: 'soft serve',
    },
  },
  {
    id: 'bubble',
    title: 'bubblegum static',
    artist: 'teen fizz',
    album: 'demo tape',
    duration: 156,
    bpm: 140,
    cover: {
      bg: 'linear-gradient(45deg, #ffd8e8 0%, #ffaad4 100%)',
      shape: 'checker',
      shapeColor: '#ff5aa6',
      label: 'teen fizz',
    },
  },
  {
    id: 'midnight',
    title: 'midnight drive',
    artist: '04 boys',
    album: 'side B',
    duration: 244,
    bpm: 96,
    cover: {
      bg: 'linear-gradient(180deg, #0a0a2a 0%, #2a1a6b 50%, #ff8a2a 100%)',
      shape: 'sun',
      shapeColor: '#ffd86b',
      label: '04 boys',
    },
  },
  {
    id: 'angel',
    title: 'angel number',
    artist: 'cherry static',
    album: 'pink noise',
    duration: 199,
    bpm: 110,
    cover: {
      bg: 'linear-gradient(160deg, #fff5fa 0%, #ffcce0 100%)',
      shape: 'halo',
      shapeColor: '#ff3a82',
      label: 'cherry · static',
    },
  },
  {
    id: 'sticker',
    title: 'sticker shock',
    artist: 'GLITTERFANG',
    album: 'mall punk',
    duration: 176,
    bpm: 152,
    cover: {
      bg: 'linear-gradient(135deg, #ff4abf 0%, #ffd84a 100%)',
      shape: 'lightning',
      shapeColor: '#2a0d1f',
      label: 'GLITTERFANG',
    },
  },
  {
    id: 'pool',
    title: 'pool party (forever)',
    artist: 'sunny side',
    album: 'split single',
    duration: 212,
    bpm: 124,
    cover: {
      bg: 'linear-gradient(180deg, #6ad4ff 0%, #2aa6e0 60%, #ffd86b 100%)',
      shape: 'wave',
      shapeColor: '#ffffff',
      label: 'sunny side',
    },
  },
  {
    id: 'phone',
    title: 'flip phone',
    artist: 'velvet loop',
    album: 'evergreen',
    duration: 188,
    bpm: 105,
    cover: {
      bg: 'linear-gradient(135deg, #fff7d6 0%, #ffd86b 100%)',
      shape: 'orbit',
      shapeColor: '#2a4a2a',
      label: 'velvet loop',
    },
  },
  {
    id: 'lipgloss',
    title: 'lipgloss',
    artist: 'KISSCODE',
    album: 'after hours',
    duration: 164,
    bpm: 128,
    cover: {
      bg: 'linear-gradient(160deg, #ff7ab3 0%, #ff3a6b 60%, #6b0d2a 100%)',
      shape: 'halo',
      shapeColor: '#fff0f4',
      label: 'KISSCODE',
    },
  },
];

const DEFAULT_PLAYLISTS = [
  { id: 'pl-fav', name: 'on repeat ♡', tracks: ['heart', 'sugar', 'lipgloss', 'angel'] },
  { id: 'pl-walk', name: 'walking home', tracks: ['lavender', 'crystal', 'phone', 'mint'] },
  { id: 'pl-drive', name: '2am drive', tracks: ['midnight', 'crystal', 'heart', 'pool'] },
  { id: 'pl-glitter', name: 'glittercore', tracks: ['sticker', 'bubble', 'lipgloss', 'sugar'] },
];

function trackById(id) {
  return TRACKS.find((t) => t.id === id);
}

function fmtTime(s) {
  if (s == null || isNaN(s)) return '0:00';
  s = Math.max(0, Math.floor(s));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

// AlbumArt — renders either a real image URL (artworkUrl) or a synthetic cover recipe
function AlbumArt({ cover, artworkUrl, size = 120, sharp = false }) {
  if (artworkUrl) {
    return (
      <div style={{
        width: size, height: size, borderRadius: sharp ? 2 : 6,
        background: `#222 url(${artworkUrl}) center/cover no-repeat`,
        boxShadow: sharp ? 'none' : '0 2px 6px rgba(0,0,0,.15)',
        flexShrink: 0,
      }} />
    );
  }
  if (!cover) {
    return (
      <div style={{
        width: size, height: size, borderRadius: sharp ? 2 : 6,
        background: '#e5e5e5'
      }} />
    );
  }
  const shapeStyle = { position: 'absolute', inset: 0, pointerEvents: 'none' };
  let shapeEl = null;
  const c = cover.shapeColor;
  switch (cover.shape) {
    case 'sunburst':
      shapeEl = (
        <div style={{
          ...shapeStyle,
          background: `repeating-conic-gradient(from 0deg at 50% 50%, ${c} 0deg 8deg, transparent 8deg 22deg)`,
          opacity: .35,
          maskImage: 'radial-gradient(circle, black 30%, transparent 70%)',
        }} />
      );
      break;
    case 'prism':
      shapeEl = (
        <div style={{
          ...shapeStyle,
          background: `conic-gradient(from 200deg at 50% 60%, ${c} 0deg 60deg, transparent 60deg 180deg, ${c} 180deg 220deg, transparent 220deg 360deg)`,
          opacity: .4,
          mixBlendMode: 'screen',
        }} />
      );
      break;
    case 'wave':
      shapeEl = (
        <div style={{
          ...shapeStyle,
          background: `repeating-linear-gradient(0deg, transparent 0 ${size*0.12}px, ${c} ${size*0.12}px ${size*0.13}px)`,
          opacity: .25,
          transform: 'skewY(-10deg)',
        }} />
      );
      break;
    case 'pulse':
      shapeEl = (
        <div style={{
          ...shapeStyle,
          background: `radial-gradient(circle at 50% 55%, ${c} 0 ${size*0.05}px, transparent ${size*0.05}px ${size*0.18}px, ${c} ${size*0.18}px ${size*0.19}px, transparent ${size*0.19}px ${size*0.32}px, ${c} ${size*0.32}px ${size*0.33}px, transparent ${size*0.33}px)`,
          opacity: .5,
        }} />
      );
      break;
    case 'orbit':
      shapeEl = (
        <div style={{
          ...shapeStyle,
          background: `radial-gradient(circle at 30% 35%, ${c} 0 ${size*0.06}px, transparent ${size*0.06}px), radial-gradient(ellipse 60% 22% at 50% 50%, transparent ${size*0.28}px, ${c} ${size*0.28}px ${size*0.30}px, transparent ${size*0.30}px)`,
          opacity: .6,
        }} />
      );
      break;
    case 'checker':
      shapeEl = (
        <div style={{
          ...shapeStyle,
          backgroundImage: `linear-gradient(45deg, ${c} 25%, transparent 25%, transparent 75%, ${c} 75%), linear-gradient(45deg, ${c} 25%, transparent 25%, transparent 75%, ${c} 75%)`,
          backgroundSize: `${size*0.16}px ${size*0.16}px`,
          backgroundPosition: `0 0, ${size*0.08}px ${size*0.08}px`,
          opacity: .25,
        }} />
      );
      break;
    case 'sun':
      shapeEl = (
        <div style={{
          ...shapeStyle,
          background: `radial-gradient(circle at 50% 70%, ${c} 0 ${size*0.18}px, transparent ${size*0.18}px)`,
        }} />
      );
      break;
    case 'halo':
      shapeEl = (
        <div style={{
          ...shapeStyle,
          background: `radial-gradient(circle at 50% 50%, transparent ${size*0.24}px, ${c} ${size*0.24}px ${size*0.27}px, transparent ${size*0.27}px ${size*0.35}px, ${c} ${size*0.35}px ${size*0.37}px, transparent ${size*0.37}px)`,
          opacity: .7,
        }} />
      );
      break;
    case 'lightning':
      shapeEl = (
        <div style={{
          ...shapeStyle,
        }}>
          <div style={{
            position: 'absolute',
            left: '40%', top: '15%',
            width: '20%', height: '70%',
            background: c,
            clipPath: 'polygon(50% 0, 100% 45%, 60% 45%, 80% 100%, 0 55%, 40% 55%)',
          }} />
        </div>
      );
      break;
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: sharp ? 2 : 6,
      background: cover.bg,
      position: 'relative',
      overflow: 'hidden',
      boxShadow: sharp ? 'none' : '0 2px 6px rgba(0,0,0,.15)',
      flexShrink: 0,
    }}>
      {shapeEl}
      <div style={{
        position: 'absolute',
        left: '6%',
        bottom: '5%',
        right: '6%',
        fontFamily: 'VT323, monospace',
        fontSize: Math.max(8, size * 0.085),
        color: cover.shapeColor,
        opacity: .9,
        textShadow: '0 1px 0 rgba(0,0,0,.2)',
        letterSpacing: '0.04em',
        lineHeight: 1,
      }}>
        {cover.label}
      </div>
    </div>
  );
}

Object.assign(window, { TRACKS, DEFAULT_PLAYLISTS, trackById, fmtTime, AlbumArt });
