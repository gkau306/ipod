// Screen content — menu, now playing, playlists, cover flow, send, settings

// ─── Status bar (top of screen) ─────────────────
function StatusBar({ title, battery = 4, playing }) {
  return (
    <div style={{
      height: 22,
      background: 'linear-gradient(180deg, #6b8ec2 0%, #4f72ab 50%, #6b8ec2 100%)',
      color: 'white',
      fontFamily: "'Inter', sans-serif",
      fontSize: 11,
      fontWeight: 700,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 6px',
      borderBottom: '1px solid #345590',
    }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {playing && <span style={{
          display: 'inline-block', width: 0, height: 0,
          borderLeft: '6px solid white', borderTop: '4px solid transparent', borderBottom: '4px solid transparent',
        }} />}
      </span>
      <span style={{ fontSize: 10, letterSpacing: '0.02em' }}>{title}</span>
      <span style={{
        width: 18, height: 9,
        border: '1px solid white',
        borderRadius: 1.5,
        position: 'relative',
        padding: 1,
      }}>
        <span style={{ position: 'absolute', right: -2, top: 1.5, width: 1.5, height: 4, background: 'white' }} />
        <span style={{
          display: 'block', height: '100%', width: `${battery * 25}%`,
          background: battery > 1 ? '#7be07b' : '#ff6a6a',
        }} />
      </span>
    </div>
  );
}

// shared row styles
const rowStyle = (active) => ({
  padding: '7px 10px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  background: active ? 'linear-gradient(180deg, #6f8ec3 0%, #4d6fa8 100%)' : 'white',
  color: active ? 'white' : '#1a2840',
  borderBottom: '1px solid #e6eaef',
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
  userSelect: 'none',
});

// Scrollable list that auto-keeps the selected row in view + supports mouse wheel
function ScrollList({ selected, count, children, onScrollWheel }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rows = el.querySelectorAll('[data-row]');
    const row = rows[selected];
    if (!row) return;
    const rTop = row.offsetTop;
    const rBot = rTop + row.offsetHeight;
    const vTop = el.scrollTop;
    const vBot = vTop + el.clientHeight;
    if (rTop < vTop) el.scrollTop = rTop;
    else if (rBot > vBot) el.scrollTop = rBot - el.clientHeight;
  }, [selected, count]);

  return (
    <div
      ref={ref}
      onWheel={(e) => {
        // Let native scroll handle the visual scroll; also forward to onScrollWheel for selection
        if (onScrollWheel) {
          if (Math.abs(e.deltaY) > 8) {
            onScrollWheel(e.deltaY > 0 ? 1 : -1);
          }
        }
      }}
      style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        background: 'white',
        scrollbarWidth: 'thin',
        scrollbarColor: '#bbb transparent',
      }}
      className="hh-scrolllist"
    >
      {children}
    </div>
  );
}

// ─── Menu screen (list) ─────────────────────────
function MenuScreen({ items, selected, onItemClick, onItemHover, onScrollWheel }) {
  return (
    <ScrollList selected={selected} count={items.length} onScrollWheel={onScrollWheel}>
      {items.map((it, idx) => (
        <div
          key={it.id}
          data-row
          onClick={() => { window.SFX && window.SFX.select && window.SFX.select(); onItemClick && onItemClick(idx); }}
          onMouseEnter={() => onItemHover && onItemHover(idx)}
          style={rowStyle(idx === selected)}
        >
          <span>{it.label}</span>
          <span style={{ opacity: idx === selected ? 1 : .55 }}>›</span>
        </div>
      ))}
    </ScrollList>
  );
}

// ─── Now Playing ───────────────────────────────
function NowPlaying({ track, position, playing }) {
  if (!track) {
    return (
      <div style={{
        flex: 1, background: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#999', fontSize: 12,
        textAlign: 'center',
      }}>
        nothing playing —<br />pick a song first
      </div>
    );
  }
  const pct = (position / track.duration) * 100;
  return (
    <div style={{
      flex: 1, background: 'white', padding: '10px 10px 8px',
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      <div style={{ display: 'flex', gap: 10 }}>
        <AlbumArt cover={track.cover} artworkUrl={track.artworkUrl} size={82} sharp />
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{
            fontWeight: 700, fontSize: 13, lineHeight: 1.15, marginBottom: 4,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{track.title}</div>
          <div style={{
            fontSize: 11, opacity: .8, lineHeight: 1.2,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{track.artist}</div>
          <div style={{
            fontSize: 11, opacity: .8, lineHeight: 1.2,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>{track.album}</div>
          {track.isPreview && (
            <div style={{
              marginTop: 4,
              display: 'inline-block', alignSelf: 'flex-start',
              padding: '1px 5px',
              background: '#ffeaa0',
              border: '1px solid #d4b045',
              borderRadius: 3,
              fontSize: 9, fontWeight: 700, letterSpacing: '0.05em',
              color: '#7a5a10',
              textTransform: 'uppercase',
            }}>30s preview</div>
          )}
        </div>
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6, marginTop: 'auto',
        fontSize: 10, fontFamily: "'Inter', sans-serif", fontWeight: 700,
      }}>
        <span style={{ width: 26 }}>{fmtTime(position)}</span>
        <div style={{
          flex: 1,
          height: 8,
          background: '#e6eaef',
          border: '1px solid #c6cbd2',
          borderRadius: 2,
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${pct}%`,
            height: '100%',
            background: 'linear-gradient(180deg, #6cc6ff 0%, #2a8de8 50%, #4ba3f0 100%)',
            transition: 'width 200ms linear',
          }} />
        </div>
        <span style={{ width: 30, textAlign: 'right' }}>-{fmtTime(Math.max(0, track.duration - position))}</span>
      </div>
    </div>
  );
}

// ─── Cover Flow ───────────────────────────────
function CoverFlow({ index, tracks, onCoverClick }) {
  const positions = [-2, -1, 0, 1, 2];
  return (
    <div style={{
      flex: 1, background: 'linear-gradient(180deg, #1a1a2a 0%, #0a0a14 60%, #1a1a2a 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '40%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '100%',
        height: 90,
      }}>
        {positions.map((offset) => {
          const i = index + offset;
          if (i < 0 || i >= tracks.length) return null;
          const t = tracks[i];
          const tx = offset * 38;
          const rot = offset * -36;
          const scale = offset === 0 ? 1 : 0.78;
          const z = 10 - Math.abs(offset);
          return (
            <div key={t.id}
              onClick={() => onCoverClick && onCoverClick(i)}
              style={{
                position: 'absolute',
                left: '50%',
                top: 0,
                transform: `translateX(${tx}px) translateX(-50%) perspective(280px) rotateY(${rot}deg) scale(${scale})`,
                zIndex: z,
                transition: 'transform 320ms cubic-bezier(.34,1.1,.64,1)',
                filter: offset === 0 ? 'none' : 'brightness(0.7)',
                cursor: 'pointer',
              }}
            >
              <AlbumArt cover={t.cover} artworkUrl={t.artworkUrl} size={90} sharp />
              <div style={{
                width: 90, height: 30, marginTop: 1,
                background: t.artworkUrl ? `url(${t.artworkUrl}) center/cover` : (t.cover?.bg || '#333'),
                opacity: .35,
                transform: 'scaleY(-1)',
                maskImage: 'linear-gradient(180deg, black, transparent 80%)',
                WebkitMaskImage: 'linear-gradient(180deg, black, transparent 80%)',
              }} />
            </div>
          );
        })}
      </div>
      <div style={{
        position: 'absolute',
        bottom: 8,
        left: 0, right: 0,
        textAlign: 'center',
        color: 'white',
        fontSize: 11,
        fontWeight: 700,
        padding: '0 10px',
      }}>
        <div style={{
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{tracks[index]?.title}</div>
        <div style={{
          opacity: .7, fontWeight: 500, marginTop: 2,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{tracks[index]?.artist}</div>
      </div>
    </div>
  );
}

// ─── Playlists list ───────────────────────────
function PlaylistsScreen({ playlists, selected, onItemClick, onItemHover, onScrollWheel }) {
  return (
    <ScrollList selected={selected} count={playlists.length} onScrollWheel={onScrollWheel}>
      {playlists.map((p, idx) => (
        <div
          key={p.id}
          data-row
          onClick={() => { window.SFX && window.SFX.select && window.SFX.select(); onItemClick && onItemClick(idx); }}
          onMouseEnter={() => onItemHover && onItemHover(idx)}
          style={rowStyle(idx === selected)}
        >
          <span style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
            marginRight: 8,
          }}>{p.name}</span>
          <span style={{ fontSize: 10, opacity: idx === selected ? .8 : .5 }}>{p.tracks.length} ›</span>
        </div>
      ))}
      {playlists.length === 0 && (
        <div style={{ padding: 20, fontSize: 11, opacity: .6, textAlign: 'center' }}>
          no playlists yet
        </div>
      )}
    </ScrollList>
  );
}

// ─── Playlist detail (tracks within) ───────────
function PlaylistDetail({ playlist, selected, getTrack, onItemClick, onItemHover, onScrollWheel }) {
  if (!playlist) return null;
  const tracks = playlist.tracks.map((id) => (getTrack || trackById)(id)).filter(Boolean);
  return (
    <div style={{
      flex: 1, background: 'white',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <div style={{
        padding: '6px 10px',
        fontSize: 11,
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        background: '#f1f4f8',
        borderBottom: '1px solid #d6dce5',
        color: '#4a5a7a',
        flexShrink: 0,
      }}>{playlist.name}</div>
      <ScrollList selected={selected} count={tracks.length} onScrollWheel={onScrollWheel}>
        {tracks.map((t, idx) => (
          <div
            key={t.id + '-' + idx}
            data-row
            onClick={() => { window.SFX && window.SFX.select && window.SFX.select(); onItemClick && onItemClick(idx); }}
            onMouseEnter={() => onItemHover && onItemHover(idx)}
            style={{
              padding: '6px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: idx === selected ? 'linear-gradient(180deg, #6f8ec3 0%, #4d6fa8 100%)' : 'white',
              color: idx === selected ? 'white' : '#1a2840',
              borderBottom: '1px solid #eef1f5',
              fontSize: 12,
              cursor: 'pointer',
              userSelect: 'none',
            }}
          >
            <AlbumArt cover={t.cover} artworkUrl={t.artworkUrl} size={22} sharp />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</div>
              <div style={{ fontSize: 10, opacity: .75, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.artist}</div>
            </div>
          </div>
        ))}
        {tracks.length === 0 && (
          <div style={{ padding: 20, fontSize: 11, opacity: .55, textAlign: 'center' }}>
            empty playlist —<br />add songs from search
          </div>
        )}
      </ScrollList>
    </div>
  );
}

// ─── Send to friend ───────────────────────────
function SendScreen({ playlist, code, copied, step, shareUrl, onCopy, onShare }) {
  return (
    <div style={{
      flex: 1, background: 'white',
      padding: '10px 10px',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
    }}>
      <div style={{
        fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em',
        color: '#4a5a7a',
      }}>send a mixtape</div>

      {step === 'pick' && (
        <div style={{ fontSize: 11, lineHeight: 1.4, color: '#1a2840' }}>
          open a playlist first<br />from Playlists, then<br />come back here ♡
        </div>
      )}

      {step === 'sending' && playlist && (
        <>
          <div style={{ fontSize: 11 }}>packing <b>{playlist.name}</b>...</div>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 4, padding: '10px 0',
          }}>
            <div className="dot d1" />
            <div className="dot d2" />
            <div className="dot d3" />
          </div>
          <style>{`
            .dot { width: 6px; height: 6px; border-radius: 50%; background: #2a4ed1; animation: dotb 1.2s ease-in-out infinite; }
            .d1 { animation-delay: 0s; } .d2 { animation-delay: .2s; } .d3 { animation-delay: .4s; }
            @keyframes dotb { 0%, 100% { opacity: .25; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-3px); } }
          `}</style>
        </>
      )}

      {step === 'done' && playlist && (
        <>
          <div style={{ fontSize: 11, lineHeight: 1.3 }}>
            <b>{playlist.name}</b><br />
            <span style={{ opacity: .65 }}>ready to send ♡</span>
          </div>
          <div style={{
            marginTop: 4,
            background: '#f1f4f8',
            border: '1px dashed #8aa0c0',
            borderRadius: 4,
            padding: '6px 8px',
            fontFamily: "'VT323', monospace",
            fontSize: 11,
            color: '#2a4ed1',
            wordBreak: 'break-all',
            maxHeight: 56,
            overflow: 'hidden',
            lineHeight: 1.2,
          }}>{shareUrl || code}</div>
          <button
            onClick={onCopy}
            style={{
              padding: '6px 10px',
              background: copied ? '#7be07b' : '#2a4ed1',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 700,
              fontSize: 11,
              cursor: 'pointer',
              transition: 'background 200ms',
            }}
          >{copied ? '✓ copied!' : 'copy link'}</button>
          {typeof navigator !== 'undefined' && navigator.share && (
            <button
              onClick={onShare}
              style={{
                padding: '6px 10px',
                background: '#ff3a82',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontWeight: 700,
                fontSize: 11,
                cursor: 'pointer',
              }}
            >share ↗</button>
          )}
        </>
      )}
    </div>
  );
}

// ─── Settings ──────────────────────────────────
function SettingsScreen({ items, selected, values, onItemClick, onItemHover, onScrollWheel }) {
  return (
    <ScrollList selected={selected} count={items.length} onScrollWheel={onScrollWheel}>
      {items.map((it, idx) => (
        <div
          key={it.id}
          data-row
          onClick={() => { window.SFX && window.SFX.select && window.SFX.select(); onItemClick && onItemClick(idx); }}
          onMouseEnter={() => onItemHover && onItemHover(idx)}
          style={{
            padding: '7px 10px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: idx === selected ? 'linear-gradient(180deg, #6f8ec3 0%, #4d6fa8 100%)' : 'white',
            color: idx === selected ? 'white' : '#1a2840',
            borderBottom: '1px solid #eef1f5',
            cursor: 'pointer',
            userSelect: 'none',
            fontSize: 12,
          }}
        >
          <span>{it.label}</span>
          <span style={{ fontSize: 11, opacity: idx === selected ? .9 : .65 }}>{values[it.id]}</span>
        </div>
      ))}
    </ScrollList>
  );
}

// ─── Boot / chime screen ──────────────────────────
function BootScreen() {
  return (
    <div style={{
      flex: 1, background: 'white',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: 8,
    }}>
      <div style={{
        fontFamily: "'Bricolage Grotesque', sans-serif",
        fontWeight: 800,
        fontSize: 22,
        letterSpacing: '-0.04em',
        color: '#1a2840',
      }}>heart tune</div>
      <div style={{
        fontFamily: "'VT323', monospace",
        fontSize: 12,
        opacity: .5,
      }}>v.4.2 ♡ mini</div>
    </div>
  );
}

Object.assign(window, {
  StatusBar, MenuScreen, NowPlaying, CoverFlow,
  PlaylistsScreen, PlaylistDetail, SendScreen,
  SettingsScreen, BootScreen,
});
