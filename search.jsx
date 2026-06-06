// Real song search — uses iTunes Search API (free, CORS-friendly, 30s previews)

// Normalize iTunes result to our track shape
function normalizeITunesTrack(r) {
  return {
    id: 'it-' + r.trackId,
    title: r.trackName,
    artist: r.artistName,
    album: r.collectionName,
    duration: 30, // preview length
    bpm: 110,
    artworkUrl: (r.artworkUrl100 || '').replace('100x100', '300x300'),
    previewUrl: r.previewUrl,
    fullDuration: Math.floor((r.trackTimeMillis || 0) / 1000),
    isPreview: true,
  };
}

// Search overlay: an attached drawer that pops out from the LEFT of the device.
// Typing in a tiny screen would be a nightmare — better to give the user
// a proper text field outside the device, while keeping the retro UI inside.
function SearchPanel({ open, onClose, onAddToTracks, onAddToPlaylist, onPlayNow, playlists, onCreatePlaylist }) {
  const [query, setQuery] = React.useState('');
  const [results, setResults] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [hoverId, setHoverId] = React.useState(null);
  const [previewingId, setPreviewingId] = React.useState(null);
  const previewAudioRef = React.useRef(null);
  const inputRef = React.useRef(null);

  // Focus input when opened
  React.useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 200);
    if (!open && previewAudioRef.current) {
      previewAudioRef.current.pause();
      setPreviewingId(null);
    }
  }, [open]);

  // Debounced search
  React.useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    const id = setTimeout(async () => {
      try {
        const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=20`;
        const res = await fetch(url);
        const data = await res.json();
        const tracks = (data.results || [])
          .filter((r) => r.previewUrl)
          .map(normalizeITunesTrack);
        setResults(tracks);
      } catch (err) {
        setError('couldn\'t reach the song archive — try again');
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(id);
  }, [query]);

  const togglePreview = (track) => {
    if (previewingId === track.id) {
      previewAudioRef.current?.pause();
      setPreviewingId(null);
    } else {
      if (previewAudioRef.current) {
        previewAudioRef.current.src = track.previewUrl;
        previewAudioRef.current.play().catch(() => {});
        setPreviewingId(track.id);
      }
    }
  };

  return (
    <>
      {/* The toggle tab — sticks out from edge of screen */}
      <button
        onClick={onClose}
        style={{
          position: 'fixed',
          left: 0,
          top: 12,
          transform: `translateX(${open ? 360 : 0}px)`,
          width: 60,
          height: 82,
          padding: '8px 6px',
          background: 'rgba(255,255,255,.92)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,.9)',
          borderLeft: 'none',
          borderRadius: '0 14px 14px 0',
          cursor: 'pointer',
          fontFamily: "'Bricolage Grotesque', sans-serif",
          fontWeight: 700,
          fontSize: 14,
          letterSpacing: 0,
          color: '#1a1a1a',
          boxShadow: '4px 4px 14px -4px rgba(0,0,0,.18)',
          transition: 'transform 320ms cubic-bezier(.34,1.2,.64,1)',
          zIndex: 60,
          lineHeight: 1.1,
          textAlign: 'center',
          whiteSpace: 'pre-line',
        }}
      >
        {open ? '×\nclose' : '⌕\nsearch'}
      </button>

      <div style={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: 360,
        transform: `translateX(${open ? 0 : -360}px)`,
        background: 'rgba(255,255,255,.96)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(0,0,0,.08)',
        boxShadow: '6px 0 30px -10px rgba(0,0,0,.2)',
        transition: 'transform 320ms cubic-bezier(.34,1.2,.64,1)',
        zIndex: 55,
        display: 'flex',
        flexDirection: 'column',
        color: '#1a1a1a',
      }}>
        <div style={{
          padding: '16px 16px 12px',
          borderBottom: '1px solid #eee',
        }}>
          <div style={{
            fontFamily: "'Bricolage Grotesque', sans-serif",
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: '-0.03em',
            marginBottom: 4,
          }}>find a song ⌕</div>
          <div style={{
            fontFamily: "'VT323', monospace",
            fontSize: 14,
            opacity: .5,
            marginBottom: 12,
          }}>search any artist or track · 30s previews</div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 12px',
            background: '#f4f4f6',
            borderRadius: 10,
            border: '1px solid #e6e6ea',
          }}>
            <span style={{ fontSize: 16, opacity: .55 }}>⌕</span>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="sza, frank ocean, mitski..."
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontSize: 15,
                color: '#1a1a1a',
              }}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 14, color: '#999', padding: 2,
                }}
              >×</button>
            )}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 8px 16px' }}>
          {loading && (
            <div style={{ padding: 20, textAlign: 'center', fontSize: 13, opacity: .6 }}>
              searching...
            </div>
          )}
          {error && (
            <div style={{ padding: 20, textAlign: 'center', fontSize: 13, color: '#c44' }}>
              {error}
            </div>
          )}
          {!loading && !error && query && results.length === 0 && (
            <div style={{ padding: 20, textAlign: 'center', fontSize: 13, opacity: .6 }}>
              no results
            </div>
          )}
          {!query && !loading && (
            <div style={{ padding: 20, fontSize: 13, opacity: .55, lineHeight: 1.55 }}>
              <div style={{ marginBottom: 12, fontWeight: 600, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#1a1a1a' }}>try searching</div>
              {['sza ghost in the machine', 'mitski', 'frank ocean pink + white', 'tyler the creator', 'beabadoobee', 'clairo', 'phoebe bridgers'].map((s) => (
                <button
                  key={s}
                  onClick={() => setQuery(s)}
                  style={{
                    display: 'block',
                    padding: '6px 10px',
                    margin: '4px 0',
                    background: '#f4f4f6',
                    border: '1px solid transparent',
                    borderRadius: 6,
                    fontSize: 12,
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                    color: '#1a1a1a',
                    fontFamily: 'inherit',
                  }}
                >{s}</button>
              ))}
            </div>
          )}
          {results.map((t) => (
            <ResultRow
              key={t.id}
              track={t}
              previewing={previewingId === t.id}
              onTogglePreview={() => togglePreview(t)}
              onAddToTracks={onAddToTracks}
              onAddToPlaylist={onAddToPlaylist}
              onPlayNow={onPlayNow}
              playlists={playlists}
              onCreatePlaylist={onCreatePlaylist}
            />
          ))}
        </div>

        <audio ref={previewAudioRef} onEnded={() => setPreviewingId(null)} />
      </div>
    </>
  );
}

function ResultRow({ track, previewing, onTogglePreview, onAddToTracks, onAddToPlaylist, onPlayNow, playlists, onCreatePlaylist }) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  return (
    <div style={{
      display: 'flex',
      gap: 10,
      padding: 8,
      borderRadius: 8,
      alignItems: 'center',
      background: previewing ? '#f4f0ff' : 'transparent',
      position: 'relative',
    }}>
      <button
        onClick={onTogglePreview}
        style={{
          position: 'relative',
          width: 52, height: 52,
          flexShrink: 0,
          border: 'none',
          borderRadius: 6,
          padding: 0,
          cursor: 'pointer',
          overflow: 'hidden',
          backgroundImage: `url(${track.artworkUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          boxShadow: '0 2px 6px rgba(0,0,0,.15)',
        }}
        title={previewing ? 'pause preview' : 'play preview'}
      >
        <span style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,.35)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 18,
          opacity: previewing ? 1 : 0,
          transition: 'opacity 150ms',
        }}>{previewing ? '❚❚' : '▶'}</span>
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 600, fontSize: 13,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{track.title}</div>
        <div style={{
          fontSize: 11, opacity: .7,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{track.artist}</div>
      </div>
      <button
        onClick={() => { onAddToTracks(track); onPlayNow(track.id); }}
        title="play on device"
        style={{
          width: 30, height: 30, borderRadius: '50%',
          border: '1px solid #e6e6ea',
          background: 'white',
          cursor: 'pointer',
          fontSize: 11,
          flexShrink: 0,
        }}
      >▶</button>
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        title="add to playlist"
        style={{
          width: 30, height: 30, borderRadius: '50%',
          border: '1px solid #e6e6ea',
          background: 'white',
          cursor: 'pointer',
          fontSize: 14,
          flexShrink: 0,
          fontWeight: 600,
        }}
      >＋</button>
      {menuOpen && (
        <div style={{
          position: 'absolute',
          right: 8,
          top: '100%',
          marginTop: 4,
          background: 'white',
          border: '1px solid #e6e6ea',
          borderRadius: 8,
          boxShadow: '0 8px 24px -6px rgba(0,0,0,.18)',
          padding: 6,
          minWidth: 180,
          zIndex: 10,
        }}>
          <div style={{
            fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
            opacity: .55, padding: '4px 8px 6px',
          }}>add to playlist</div>
          {playlists.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                onAddToTracks(track);
                onAddToPlaylist(p.id, track.id);
                setMenuOpen(false);
              }}
              style={{
                display: 'block',
                width: '100%', textAlign: 'left',
                padding: '6px 8px',
                background: 'none', border: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 13,
                borderRadius: 4,
                color: '#1a1a1a',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#f4f4f6'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
            >{p.name}</button>
          ))}
          <button
            onClick={() => {
              const name = prompt('new playlist name', 'untitled');
              if (name) {
                onAddToTracks(track);
                onCreatePlaylist(name.trim(), track.id);
              }
              setMenuOpen(false);
            }}
            style={{
              display: 'block',
              width: '100%', textAlign: 'left',
              padding: '6px 8px',
              background: 'none', border: 'none', borderTop: '1px solid #eee',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 13,
              borderRadius: 4,
              color: '#2a4ed1',
              fontWeight: 600,
              marginTop: 4,
              paddingTop: 8,
            }}
          >＋ new playlist...</button>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { SearchPanel, normalizeITunesTrack });
