// heattune main app — wires device + screens + stickers + tweaks + search + real audio

const { useState, useEffect, useRef, useMemo, useCallback } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "vibe": "y2k",
  "showHeadphones": true,
  "tickSpeed": 1,
  "sfx": true
}/*EDITMODE-END*/;

const MAIN_MENU = [
  { id: 'now-playing', label: 'Now Playing' },
  { id: 'search',      label: 'Search Songs' },
  { id: 'cover-flow',  label: 'Cover Flow' },
  { id: 'playlists',   label: 'Playlists' },
  { id: 'send',        label: 'Send a Mixtape' },
  { id: 'settings',    label: 'Settings' },
];

const SETTINGS_ITEMS = [
  { id: 'color',  label: 'Color' },
  { id: 'vibe',   label: 'Vibe' },
  { id: 'shuffle',label: 'Shuffle' },
  { id: 'about',  label: 'About' },
];

function randomCode(len = 6) {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < len; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function stageBounds() {
  return { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight };
}

function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [color, setColor] = useState('pink');

  // Background color from device color
  useEffect(() => {
    const c = COLOR_PRESETS[color];
    const root = document.documentElement;
    root.style.setProperty('--bg', c.bg);
    root.style.setProperty('--bg-deep', c.bgDeep);
    root.style.setProperty('--device', c.device);
    root.style.setProperty('--device-shade', c.shade);
    root.style.setProperty('--accent', c.accent);
    document.body.dataset.vibe = tweaks.vibe;
  }, [color, tweaks.vibe]);

  // Sound on/off
  useEffect(() => {
    window.setSfxEnabled && window.setSfxEnabled(tweaks.sfx !== false);
  }, [tweaks.sfx]);

  // Nav
  const [view, setView] = useState('boot');
  const [selected, setSelected] = useState(0);
  const [stack, setStack] = useState([]);
  const [activePlaylistId, setActivePlaylistId] = useState(null);

  // Boot
  useEffect(() => {
    const t = setTimeout(() => {
      setView('main');
      window.SFX && window.SFX.boot && window.SFX.boot();
    }, 1100);
    return () => clearTimeout(t);
  }, []);

  // Custom tracks (from search) — persisted
  const [customTracks, setCustomTracks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('heattune.customTracks') || '{}'); }
    catch { return {}; }
  });
  useEffect(() => {
    try { localStorage.setItem('heattune.customTracks', JSON.stringify(customTracks)); } catch {}
  }, [customTracks]);

  const getTrack = useCallback((id) => {
    return customTracks[id] || trackById(id);
  }, [customTracks]);

  const allTracks = useMemo(() => {
    return [...TRACKS, ...Object.values(customTracks)];
  }, [customTracks]);

  // Player state
  const [currentTrackId, setCurrentTrackId] = useState('heart');
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);

  // REAL audio
  const audioRef = useRef(null);

  // Playlists
  const [playlists, setPlaylists] = useState(() => {
    try {
      const stored = localStorage.getItem('heattune.playlists');
      if (stored) return JSON.parse(stored);
    } catch {}
    return DEFAULT_PLAYLISTS;
  });
  useEffect(() => {
    try { localStorage.setItem('heattune.playlists', JSON.stringify(playlists)); } catch {}
  }, [playlists]);

  const [sendState, setSendState] = useState({ step: 'pick', code: '', copied: false, playlistId: null, shareUrl: '' });

  // Stickers
  const [stickers, setStickers] = useState(() => {
    try {
      const stored = localStorage.getItem('heattune.stickers');
      if (stored) return JSON.parse(stored);
    } catch {}
    return [
      { id: 'init1', kind: 'butterfly', x: 80, y: 120, rot: -18 },
      { id: 'init2', kind: 'sparkle',   x: window.innerWidth - 180, y: 140, rot: 12 },
      { id: 'init3', kind: 'heart',     x: window.innerWidth - 130, y: window.innerHeight - 200, rot: -8 },
    ];
  });
  useEffect(() => {
    try { localStorage.setItem('heattune.stickers', JSON.stringify(stickers)); } catch {}
  }, [stickers]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [draggingSticker, setDraggingSticker] = useState(null);

  const [cfIndex, setCfIndex] = useState(0);

  // Responsive scale — shrink the device group so it always fits above the bottom dock
  const [deviceScale, setDeviceScale] = useState(1);
  useEffect(() => {
    const recompute = () => {
      // device is ~580px tall; reserve space for top wordmark + bottom dock
      const avail = window.innerHeight - 240;
      const s = Math.max(0.5, Math.min(1, avail / 580));
      setDeviceScale(s);
    };
    recompute();
    window.addEventListener('resize', recompute);
    return () => window.removeEventListener('resize', recompute);
  }, []);

  // ─── Inbox: detect incoming mixtape from URL hash ─────
  const [incomingMix, setIncomingMix] = useState(null);
  useEffect(() => {
    try {
      const m = window.location.hash.match(/#mix=(.+)/);
      if (!m) return;
      const data = JSON.parse(decodeURIComponent(atob(m[1])));
      if (data && data.tracks && data.name) {
        setIncomingMix(data);
      }
    } catch (err) {
      console.warn('bad mix hash', err);
    }
  }, []);

  const acceptIncomingMix = () => {
    if (!incomingMix) return;
    window.SFX && window.SFX.receive && window.SFX.receive();
    // Add tracks to custom tracks
    const newCustom = { ...customTracks };
    incomingMix.tracks.forEach((t) => { newCustom[t.id] = t; });
    setCustomTracks(newCustom);
    // Add playlist
    const id = 'pl-in-' + Date.now();
    const newPl = { id, name: incomingMix.name + ' (from a friend)', tracks: incomingMix.tracks.map((t) => t.id) };
    setPlaylists((arr) => [...arr, newPl]);
    setActivePlaylistId(id);
    setIncomingMix(null);
    history.replaceState(null, '', window.location.pathname);
    setStack([]);
    setView('playlist-detail');
    setSelected(0);
  };
  const dismissIncomingMix = () => {
    setIncomingMix(null);
    history.replaceState(null, '', window.location.pathname);
  };

  const currentTrack = getTrack(currentTrackId);
  const playPlaylist = playlists.find((p) => p.id === activePlaylistId);

  // Audio sync — load new track src when track changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (currentTrack && currentTrack.previewUrl) {
      if (audio.src !== currentTrack.previewUrl) {
        audio.src = currentTrack.previewUrl;
      }
    } else {
      audio.removeAttribute('src');
      audio.load();
    }
  }, [currentTrackId, currentTrack]);

  // Play/pause control
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = tweaks.tickSpeed || 1;
    if (isPlaying && currentTrack?.previewUrl) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrackId, tweaks.tickSpeed]);

  // Position tick — real audio drives position for real tracks; fallback timer for synthetic
  useEffect(() => {
    if (!isPlaying) return;
    if (currentTrack?.previewUrl) {
      // audio's timeupdate drives position
      return;
    }
    // synthetic — fake timer
    const t = trackById(currentTrackId);
    if (!t) return;
    const id = setInterval(() => {
      setPosition((p) => {
        const next = p + (tweaks.tickSpeed || 1);
        if (next >= t.duration) return 0;
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isPlaying, currentTrackId, currentTrack, tweaks.tickSpeed]);

  // ─── Navigation helpers ──────────────────────
  const onMenu = () => {
    if (view === 'boot') return;
    if (stack.length === 0) { setView('main'); setSelected(0); return; }
    const last = stack[stack.length - 1];
    setStack(stack.slice(0, -1));
    setView(last.view);
    setSelected(last.selected);
  };
  const pushAndGo = (newView, newSelected = 0) => {
    setStack([...stack, { view, selected }]);
    setView(newView);
    setSelected(newSelected);
  };

  // ─── Activations (single source for "select" — used by both center button AND mouse click) ───
  const activateMainItem = (idx) => {
    const item = MAIN_MENU[idx];
    if (!item) return;
    setSelected(idx);
    if (item.id === 'search') {
      setSearchOpen(true);
      pushAndGo('search-active');
    } else if (item.id === 'send') {
      if (playPlaylist) {
        const tracks = playPlaylist.tracks.map(getTrack).filter(Boolean);
        const payload = { name: playPlaylist.name, tracks };
        let shareUrl = window.location.origin + window.location.pathname + '#mix=' + btoa(encodeURIComponent(JSON.stringify(payload)));
        setSendState({ step: 'sending', code: '', copied: false, playlistId: playPlaylist.id, shareUrl });
        pushAndGo('send');
        setTimeout(() => {
          setSendState((s) => ({ ...s, step: 'done', code: randomCode() }));
          window.SFX && window.SFX.success && window.SFX.success();
        }, 1100);
      } else {
        setSendState({ step: 'pick', code: '', copied: false, playlistId: null, shareUrl: '' });
        pushAndGo('send');
      }
    } else {
      pushAndGo(item.id);
    }
  };

  const activatePlaylistItem = (idx) => {
    const pl = playlists[idx];
    if (pl) {
      setActivePlaylistId(pl.id);
      setSelected(0);
      pushAndGo('playlist-detail');
    }
  };

  const activatePlaylistTrack = (idx) => {
    const pl = playlists.find((p) => p.id === activePlaylistId);
    if (!pl) return;
    const tid = pl.tracks[idx];
    if (tid) {
      setCurrentTrackId(tid);
      setPosition(0);
      setIsPlaying(true);
      pushAndGo('now-playing');
    }
  };

  const activateCover = (i) => {
    const t = allTracks[i];
    if (t) {
      setCurrentTrackId(t.id);
      setPosition(0);
      setIsPlaying(true);
      pushAndGo('now-playing');
    }
  };

  const activateSetting = (idx) => {
    setSelected(idx);
    const item = SETTINGS_ITEMS[idx];
    if (!item) return;
    if (item.id === 'color') {
      const colors = Object.keys(COLOR_PRESETS);
      const i = colors.indexOf(color);
      setColor(colors[(i + 1) % colors.length]);
      window.SFX && window.SFX.pop && window.SFX.pop();
    } else if (item.id === 'vibe') {
      const vs = ['y2k', 'soft', 'tumblr', 'clean', 'retro'];
      const i = vs.indexOf(tweaks.vibe);
      setTweak('vibe', vs[(i + 1) % vs.length]);
    } else if (item.id === 'shuffle') {
      const t = allTracks[Math.floor(Math.random() * allTracks.length)];
      setCurrentTrackId(t.id);
      setPosition(0);
      setIsPlaying(true);
      pushAndGo('now-playing');
    }
  };

  const onSelect = () => {
    if (view === 'main') activateMainItem(selected);
    else if (view === 'playlists') activatePlaylistItem(selected);
    else if (view === 'playlist-detail') activatePlaylistTrack(selected);
    else if (view === 'cover-flow') activateCover(cfIndex);
    else if (view === 'settings') activateSetting(selected);
    else if (view === 'send' && sendState.step === 'done') copyCode();
    else if (view === 'now-playing') setIsPlaying((p) => !p);
  };

  const copyCode = () => {
    const text = sendState.shareUrl || sendState.code;
    if (!text) return;
    let ok = false;
    // Try modern clipboard API first
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => {
        setSendState((s) => ({ ...s, copied: true }));
        setTimeout(() => setSendState((s) => ({ ...s, copied: false })), 2000);
      }).catch(() => fallbackCopy(text));
      return;
    }
    fallbackCopy(text);
  };

  const fallbackCopy = (text) => {
    // Fallback using a hidden textarea + execCommand (works in iframes)
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      ta.setAttribute('readonly', '');
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) {
        setSendState((s) => ({ ...s, copied: true }));
        setTimeout(() => setSendState((s) => ({ ...s, copied: false })), 2000);
      } else {
        // Last resort — show a prompt the user can copy from
        window.prompt('copy your mixtape link:', text);
      }
    } catch {
      window.prompt('copy your mixtape link:', text);
    }
  };

  const shareMix = async () => {
    if (navigator.share && sendState.shareUrl) {
      try {
        await navigator.share({
          title: 'a mixtape from heart tune',
          text: `i made you a mixtape: ${playPlaylist?.name} ♡`,
          url: sendState.shareUrl,
        });
      } catch {}
    } else {
      copyCode();
    }
  };

  const onPlayPause = () => {
    if (view === 'send' && sendState.step === 'done') {
      copyCode();
      return;
    }
    setIsPlaying((p) => {
      const next = !p;
      window.SFX && (next ? window.SFX.play && window.SFX.play() : window.SFX.pause && window.SFX.pause());
      return next;
    });
  };

  const scrollList = (dir) => {
    if (view === 'main') setSelected((s) => clamp(s + dir, 0, MAIN_MENU.length - 1));
    else if (view === 'playlists') setSelected((s) => clamp(s + dir, 0, playlists.length - 1));
    else if (view === 'playlist-detail' && playPlaylist) setSelected((s) => clamp(s + dir, 0, playPlaylist.tracks.length - 1));
    else if (view === 'cover-flow') setCfIndex((i) => clamp(i + dir, 0, allTracks.length - 1));
    else if (view === 'settings') setSelected((s) => clamp(s + dir, 0, SETTINGS_ITEMS.length - 1));
    else if (view === 'now-playing') {
      const t = getTrack(currentTrackId);
      if (t) {
        const newPos = clamp(position + dir * 2, 0, t.duration);
        setPosition(newPos);
        const audio = audioRef.current;
        if (audio && t.previewUrl) audio.currentTime = newPos;
      }
    }
  };

  const onPrev = () => {
    if (view === 'now-playing') {
      if (position > 3) {
        setPosition(0);
        const audio = audioRef.current;
        if (audio && currentTrack?.previewUrl) audio.currentTime = 0;
      } else {
        const idx = allTracks.findIndex((t) => t.id === currentTrackId);
        const next = allTracks[(idx - 1 + allTracks.length) % allTracks.length];
        setCurrentTrackId(next.id);
        setPosition(0);
      }
    } else if (view === 'cover-flow') {
      setCfIndex((i) => clamp(i - 1, 0, allTracks.length - 1));
    } else {
      scrollList(-1);
    }
  };
  const onNext = () => {
    if (view === 'now-playing') {
      const idx = allTracks.findIndex((t) => t.id === currentTrackId);
      const next = allTracks[(idx + 1) % allTracks.length];
      setCurrentTrackId(next.id);
      setPosition(0);
    } else if (view === 'cover-flow') {
      setCfIndex((i) => clamp(i + 1, 0, allTracks.length - 1));
    } else {
      scrollList(1);
    }
  };
  const onScroll = (dir) => scrollList(dir);

  // ─── Sticker helpers ────────────────────
  const addSticker = (kindId) => {
    window.SFX && window.SFX.sticker && window.SFX.sticker();
    const stage = stageBounds();
    const x = stage.x + 80 + Math.random() * (stage.w - 160);
    const y = stage.y + 80 + Math.random() * (stage.h - 160);
    setStickers((arr) => [...arr, {
      id: 's' + Date.now() + Math.random().toString(36).slice(2, 6),
      kind: kindId,
      x, y,
      rot: -20 + Math.random() * 40,
    }]);
  };
  const moveSticker = (id, x, y) => setStickers((arr) => arr.map((s) => s.id === id ? { ...s, x, y } : s));
  const removeSticker = (id) => setStickers((arr) => arr.filter((s) => s.id !== id));

  // ─── Search helpers ───────────────────
  const addCustomTrack = (track) => {
    setCustomTracks((m) => ({ ...m, [track.id]: track }));
  };
  const playTrack = (id) => {
    setCurrentTrackId(id);
    setPosition(0);
    setIsPlaying(true);
    // Open device view
    setStack([]);
    setView('now-playing');
    setSearchOpen(false);
  };
  const addToPlaylist = (playlistId, trackId) => {
    setPlaylists((arr) => arr.map((p) =>
      p.id === playlistId && !p.tracks.includes(trackId)
        ? { ...p, tracks: [...p.tracks, trackId] }
        : p
    ));
  };
  const createPlaylist = (name, firstTrackId) => {
    const id = 'pl-' + Date.now();
    setPlaylists((arr) => [...arr, { id, name, tracks: firstTrackId ? [firstTrackId] : [] }]);
  };

  // ─── Screen title ────────────────────
  const screenTitle = useMemo(() => {
    if (view === 'main' || view === 'boot') return 'heart tune';
    if (view === 'now-playing') return 'Now Playing';
    if (view === 'cover-flow') return 'Cover Flow';
    if (view === 'playlists') return 'Playlists';
    if (view === 'playlist-detail') return playPlaylist?.name || 'Playlist';
    if (view === 'send') return 'Send';
    if (view === 'search-active') return 'Search →';
    if (view === 'settings') return 'Settings';
    return 'heart tune';
  }, [view, playPlaylist]);

  // ─── Render screen body ────────────────────
  let screenBody;
  if (view === 'boot') screenBody = <BootScreen />;
  else if (view === 'main') screenBody = (
    <MenuScreen
      items={MAIN_MENU}
      selected={selected}
      onItemClick={activateMainItem}
      onItemHover={setSelected}
      onScrollWheel={onScroll}
    />
  );
  else if (view === 'now-playing') screenBody = <NowPlaying track={currentTrack} position={position} playing={isPlaying} />;
  else if (view === 'cover-flow') screenBody = (
    <CoverFlow index={cfIndex} tracks={allTracks} onCoverClick={activateCover} />
  );
  else if (view === 'playlists') screenBody = (
    <PlaylistsScreen
      playlists={playlists}
      selected={selected}
      onItemClick={activatePlaylistItem}
      onItemHover={setSelected}
      onScrollWheel={onScroll}
    />
  );
  else if (view === 'playlist-detail') screenBody = (
    <PlaylistDetail
      playlist={playPlaylist}
      selected={selected}
      getTrack={getTrack}
      onItemClick={activatePlaylistTrack}
      onItemHover={setSelected}
      onScrollWheel={onScroll}
    />
  );
  else if (view === 'send') screenBody = (
    <SendScreen
      playlist={playPlaylist}
      step={sendState.step}
      code={sendState.code}
      copied={sendState.copied}
      shareUrl={sendState.shareUrl}
      onCopy={copyCode}
      onShare={shareMix}
    />
  );
  else if (view === 'search-active') screenBody = (
    <div style={{
      flex: 1, background: 'white',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 6, padding: '0 12px', textAlign: 'center',
      color: '#1a2840',
    }}>
      <div style={{ fontSize: 30 }}>⌕</div>
      <div style={{ fontSize: 12, fontWeight: 600 }}>search the archive</div>
      <div style={{ fontSize: 10, opacity: .65, lineHeight: 1.4 }}>
        the panel is open on<br />the left ↖ — type any<br />artist or song
      </div>
    </div>
  );
  else if (view === 'settings') screenBody = (
    <SettingsScreen
      items={SETTINGS_ITEMS}
      selected={selected}
      values={{
        color: color,
        vibe: tweaks.vibe,
        shuffle: '↻',
        about: 'v.4.2',
      }}
      onItemClick={activateSetting}
      onItemHover={setSelected}
      onScrollWheel={onScroll}
    />
  );

  // Open search panel when going to search view
  useEffect(() => {
    if (view === 'search-active') setSearchOpen(true);
  }, [view]);

  return (
    <div className="stage">
      <div className="wordmark">
        <span className="heart"></span>
        heart tune<sup>♡ pocket player</sup>
      </div>
      <div className="tagline">
        a mixtape in your pocket<br />
        <span style={{ opacity: .55 }}>est. forever</span>
      </div>
      <div className="footer-note">click items on screen · drag wheel · double-click sticker to remove</div>

      {/* Heart headphones */}
      <div style={{
        position: 'absolute', left: '50%', top: '50%',
        transform: `translate(-50%, calc(-50% - 48px)) scale(${deviceScale})`, width: 900, height: 700,
        pointerEvents: 'none', zIndex: 0,
      }}>
        <HeartHeadphones
          playing={isPlaying}
          bpm={currentTrack?.bpm || 100}
          color={color}
          visible={tweaks.showHeadphones}
        />
      </div>

      {/* Retro desktop chrome (only in retro vibe) */}
      {tweaks.vibe === 'retro' && <MacMenuBar onAbout={() => { window.SFX && window.SFX.pop && window.SFX.pop(); }} />}
      {tweaks.vibe === 'retro' && <DesktopIcons />}

      {/* Device */}
      <div style={{
        position: 'absolute', left: '50%', top: '50%',
        transform: tweaks.vibe === 'retro'
          ? `translate(-50%, calc(-50% - 34px)) scale(${(deviceScale * 0.82).toFixed(3)})`
          : `translate(-50%, calc(-50% - 48px)) scale(${deviceScale})`,
        transformOrigin: 'center center',
        zIndex: 10,
      }}>
        <RetroWindow active={tweaks.vibe === 'retro'}>
        <DeviceBody color={color} clickwheel={
          <ClickWheel
            color={color}
            onMenu={onMenu}
            onPrev={onPrev}
            onNext={onNext}
            onPlayPause={onPlayPause}
            onSelect={onSelect}
            onScroll={onScroll}
          />
        }>
          <ScreenFrame color={color}>
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <StatusBar title={screenTitle} battery={4} playing={isPlaying} />
              <div key={view} className="screen-anim" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                {screenBody}
              </div>
            </div>
          </ScreenFrame>
        </DeviceBody>
        </RetroWindow>
      </div>

      {/* Real audio element */}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setPosition(e.target.currentTime)}
        onLoadedMetadata={(e) => {
          // for real tracks, duration matches the 30s preview
        }}
        onEnded={() => {
          // auto-advance
          const idx = allTracks.findIndex((t) => t.id === currentTrackId);
          const next = allTracks[(idx + 1) % allTracks.length];
          if (next) {
            setCurrentTrackId(next.id);
            setPosition(0);
            setIsPlaying(true);
          }
        }}
      />

      {/* Stickers */}
      {stickers.map((s) => (
        <PlacedSticker
          key={s.id}
          s={s}
          onMove={moveSticker}
          onRemove={removeSticker}
          dragging={draggingSticker}
          setDragging={setDraggingSticker}
        />
      ))}

      <StickerDrawer
        onAdd={addSticker}
        open={drawerOpen}
        onToggle={() => setDrawerOpen(!drawerOpen)}
      />

      {/* Search panel */}
      <SearchPanel
        open={searchOpen}
        onClose={() => setSearchOpen(!searchOpen)}
        onAddToTracks={addCustomTrack}
        onPlayNow={playTrack}
        onAddToPlaylist={addToPlaylist}
        onCreatePlaylist={createPlaylist}
        playlists={playlists}
      />

      {/* Skin / vibe switcher — always visible, top-center */}
      <div className={`skin-bar ${drawerOpen ? 'dock-hidden' : ''}`}>
        {[
          { id: 'y2k', label: 'y2k', emoji: '🦋' },
          { id: 'soft', label: 'soft', emoji: '🎀' },
          { id: 'tumblr', label: 'tumblr', emoji: '🖤' },
          { id: 'clean', label: 'clean', emoji: '◻' },
          { id: 'retro', label: 'retro os', emoji: '🖥' },
        ].map((v) => (
          <button
            key={v.id}
            className={`skin-chip ${tweaks.vibe === v.id ? 'active' : ''}`}
            onClick={() => { setTweak('vibe', v.id); window.SFX && window.SFX.pop && window.SFX.pop(); }}
          >
            <span className="skin-emoji">{v.emoji}</span>
            {v.label}
          </button>
        ))}
      </div>

      {/* Color bar */}
      <div className={`color-bar ${drawerOpen ? 'dock-hidden' : ''}`}>
        {Object.keys(COLOR_PRESETS).map((cKey) => (
          <div
            key={cKey}
            className={`swatch ${color === cKey ? 'active' : ''}`}
            onClick={() => { setColor(cKey); window.SFX && window.SFX.pop && window.SFX.pop(); }}
            style={{ background: COLOR_PRESETS[cKey].device }}
            title={cKey}
          />
        ))}
      </div>

      <TweaksPanel>
        <TweakSection label="vibe">
          <TweakRadio
            label="aesthetic"
            value={tweaks.vibe}
            options={[
              { value: 'y2k', label: 'y2k' },
              { value: 'soft', label: 'soft' },
              { value: 'tumblr', label: 'tumblr' },
              { value: 'clean', label: 'clean' },
              { value: 'retro', label: 'retro os' },
            ]}
            onChange={(v) => setTweak('vibe', v)}
          />
        </TweakSection>
        <TweakSection label="extras">
          <TweakToggle label="click sounds" value={tweaks.sfx !== false} onChange={(v) => setTweak('sfx', v)} />
          <TweakToggle label="show headphones" value={tweaks.showHeadphones} onChange={(v) => setTweak('showHeadphones', v)} />
          <TweakSlider label="playback speed" value={tweaks.tickSpeed} min={0.5} max={2} step={0.25} unit="×" onChange={(v) => setTweak('tickSpeed', v)} />
        </TweakSection>
      </TweaksPanel>

      {/* Incoming mix banner */}
      {incomingMix && (
        <div style={{
          position: 'fixed',
          top: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'white',
          borderRadius: 16,
          padding: '14px 18px',
          boxShadow: '0 20px 50px -10px rgba(0,0,0,.3)',
          border: '2px solid #ff3a82',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          zIndex: 200,
          maxWidth: '90vw',
          animation: 'mix-in 500ms cubic-bezier(.34,1.56,.64,1)',
        }}>
          <div style={{
            fontSize: 32,
            animation: 'mix-bounce 1.4s ease-in-out infinite',
          }}>💌</div>
          <div>
            <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 14, color: '#1a1a1a' }}>
              you got a mixtape ♡
            </div>
            <div style={{ fontFamily: "'VT323', monospace", fontSize: 14, color: '#666', marginTop: 2 }}>
              "{incomingMix.name}" · {incomingMix.tracks.length} songs
            </div>
          </div>
          <button
            onClick={acceptIncomingMix}
            style={{
              padding: '8px 14px',
              background: '#ff3a82',
              color: 'white',
              border: 'none',
              borderRadius: 999,
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              boxShadow: '0 4px 12px -4px rgba(255,58,130,.5)',
            }}
          >open ♡</button>
          <button
            onClick={dismissIncomingMix}
            style={{
              padding: '8px 10px',
              background: 'transparent',
              color: '#999',
              border: 'none',
              fontSize: 18,
              cursor: 'pointer',
            }}
          >×</button>
          <style>{`
            @keyframes mix-in {
              from { opacity: 0; transform: translate(-50%, -20px) scale(.9); }
              to { opacity: 1; transform: translate(-50%, 0) scale(1); }
            }
            @keyframes mix-bounce {
              0%, 100% { transform: rotate(-6deg) scale(1); }
              50% { transform: rotate(6deg) scale(1.1); }
            }
          `}</style>
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('app')).render(<App />);
