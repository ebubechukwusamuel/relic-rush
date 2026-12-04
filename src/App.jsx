import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createStyledCharacter } from './game/character-assets.js';
import { createRunner } from './game/runner.js';
import { CHARACTERS, DEFAULT_CHARACTER } from './game/characters.js';

const MISSION_DEFS = [
  { id: 'relics', name: 'RELIC COLLECTOR', detail: 'Collect 100 relics across your runs.', target: 100, reward: 150, unit: 'RELICS' },
  { id: 'distance', name: 'JUNGLE MARATHON', detail: 'Travel 2,000 metres in total.', target: 2000, reward: 200, unit: 'METRES' },
  { id: 'powerups', name: 'ANCIENT POWER', detail: 'Find 10 ancient power-ups.', target: 10, reward: 250, unit: 'POWER-UPS' },
];

const readNumber = (key, fallback = 0) => {
  try { return Math.max(0, Number.parseInt(localStorage.getItem(key) || '', 10) || fallback); }
  catch { return fallback; }
};
const readJson = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; }
  catch { return fallback; }
};
const formatScore = (value) => Math.floor(value || 0).toLocaleString('en-US');

function RelicMark() {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" className="brand-mark">
      <path d="M22 3.5 39 13.2v17.6L22 40.5 5 30.8V13.2L22 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="m22 10 4.9 9.1-4.9 14.1-4.9-14.1L22 10Z" fill="currentColor" />
      <path d="m11.5 16.1 6.1 2.8M32.5 16.1l-6.1 2.8M11.5 27.7l6.1-2.8m15.4 2.8-6.1-2.8" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
    </svg>
  );
}

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  if (name === 'pause') return <svg {...common}><path d="M8 5v14M16 5v14" /></svg>;
  if (name === 'play') return <svg {...common}><path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="none" /></svg>;
  if (name === 'arrow') return <svg {...common}><path d="M5 12h14M13 5l7 7-7 7" /></svg>;
  if (name === 'coin') return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M14.8 8.7c-.7-.7-1.6-1-2.8-1-1.5 0-2.5.8-2.5 1.9 0 3 5.2 1.4 5.2 4.5 0 1.2-1.1 2.2-2.8 2.2-1.2 0-2.3-.4-3.1-1.2M12 5.5v13" /></svg>;
  if (name === 'trophy') return <svg {...common}><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4" /></svg>;
  if (name === 'spark') return <svg {...common}><path d="m12 2 1.8 7.2L21 12l-7.2 2.8L12 22l-1.8-7.2L3 12l7.2-2.8L12 2Z" /></svg>;
  if (name === 'shield') return <svg {...common}><path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" /></svg>;
  return null;
}

function CharacterPreview({ character, large = false }) {
  const mountRef = useRef(null);
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    let active = true;
    let frame = 0;
    let model = null;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 30);
    camera.position.set(0.1, 1.55, 5.9);
    camera.lookAt(0, 1.12, 0);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    mount.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xfff1d8, 0x263d35, 2.1));
    const key = new THREE.DirectionalLight(0xffe2b2, 2.2);
    key.position.set(-3, 6, 5);
    scene.add(key);
    scene.add(new THREE.DirectionalLight(0x79c9b0, 0.75));
    const resize = () => {
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();
    createStyledCharacter(character.id, 2.2).then((loaded) => {
      if (!active) { loaded.dispose(); return; }
      model = loaded;
      model.holder.rotation.y = 0;
      scene.add(model.holder);
      model.play('idle', { fade: 0.01 });
    }).catch((error) => console.error(`Could not load ${character.name} preview`, error));
    let previous = 0;
    const draw = (time) => {
      frame = requestAnimationFrame(draw);
      const dt = previous ? Math.min((time - previous) / 1000, 0.04) : 0;
      previous = time;
      if (model) model.update(dt);
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      model?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [character.id, character.name]);
  return <div className={`character-preview${large ? ' large' : ''}`} ref={mountRef} role="img" aria-label={`${character.name} 3D character preview`} />;
}

export default function App() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const swipeRef = useRef(null);
  const walletRef = useRef(readNumber('relic-rush-wallet'));
  const missionsRef = useRef(readJson('relic-rush-missions', { relics: 0, distance: 0, powerups: 0, completed: [] }));
  const [phase, setPhase] = useState('ready');
  const [panel, setPanel] = useState('home');
  const [stats, setStats] = useState({ score: 0, coins: 0, distance: 0, speed: 17, best: 0, activePowerups: [] });
  const [lastRun, setLastRun] = useState(null);
  const [wallet, setWallet] = useState(walletRef.current);
  const [missions, setMissions] = useState(missionsRef.current);
  const [unlocked, setUnlocked] = useState(() => readJson('relic-rush-unlocked', [DEFAULT_CHARACTER]));
  const [selectedCharacter, setSelectedCharacter] = useState(() => {
    try { return localStorage.getItem('relic-rush-character') || DEFAULT_CHARACTER; } catch { return DEFAULT_CHARACTER; }
  });
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try { return localStorage.getItem('relic-rush-sound') !== 'off'; } catch { return true; }
  });
  const [notice, setNotice] = useState('');
  const [routeLabel, setRouteLabel] = useState('THE LOST TEMPLE');

  useEffect(() => {
    if (!mountRef.current) return undefined;
    const engine = createRunner(mountRef.current, {
      onStats: (next) => setStats(next),
      onPhase: (next) => setPhase(next),
      onRoute: (route) => setRouteLabel(route.bonus ? `${route.route} · +${route.bonus} RELICS` : route.route),
      onGameOver: (result) => {
        setLastRun(result);
        setStats((current) => ({ ...current, ...result }));
        const nextMissions = {
          ...missionsRef.current,
          relics: missionsRef.current.relics + result.coins,
          distance: missionsRef.current.distance + result.distance,
          powerups: missionsRef.current.powerups + (result.powerupsCollected || 0),
        };
        let reward = 0;
        nextMissions.completed = [...(nextMissions.completed || [])];
        for (const mission of MISSION_DEFS) {
          if (nextMissions[mission.id] >= mission.target && !nextMissions.completed.includes(mission.id)) {
            nextMissions.completed.push(mission.id);
            reward += mission.reward;
          }
        }
        missionsRef.current = nextMissions;
        setMissions(nextMissions);
        try { localStorage.setItem('relic-rush-missions', JSON.stringify(nextMissions)); } catch { /* storage may be unavailable */ }
        const nextWallet = walletRef.current + result.coins + reward;
        walletRef.current = nextWallet;
        setWallet(nextWallet);
        try { localStorage.setItem('relic-rush-wallet', String(nextWallet)); } catch { /* storage may be unavailable */ }
        setNotice(reward ? `MISSION COMPLETE · +${reward} BONUS RELICS` : 'RUN COMPLETE · RELICS ADDED TO YOUR WALLET');
        setPhase('over');
      },
    }, { characterId: selectedCharacter, soundEnabled });
    engineRef.current = engine;
    setStats((current) => ({ ...current, best: engine.getBest() }));
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [selectedCharacter, soundEnabled]);

  const startRun = useCallback(() => {
    setPanel('home');
    setNotice('');
    setRouteLabel('THE LOST TEMPLE');
    setLastRun(null);
    engineRef.current?.start();
  }, []);
  const pauseRun = useCallback(() => engineRef.current?.pause(), []);
  const resumeRun = useCallback(() => engineRef.current?.resume(), []);
  const goLeft = useCallback(() => engineRef.current?.moveLeft(), []);
  const goRight = useCallback(() => engineRef.current?.moveRight(), []);
  const jump = useCallback(() => engineRef.current?.jump(), []);
  const slide = useCallback(() => engineRef.current?.slide(), []);

  const selectCharacter = (character) => {
    if (!unlocked.includes(character.id)) {
      if (wallet < character.cost) {
        setNotice(`YOU NEED ${character.cost - wallet} MORE RELICS TO UNLOCK ${character.name}.`);
        return;
      }
      const nextWallet = wallet - character.cost;
      const nextUnlocked = [...unlocked, character.id];
      walletRef.current = nextWallet;
      setWallet(nextWallet);
      setUnlocked(nextUnlocked);
      try {
        localStorage.setItem('relic-rush-wallet', String(nextWallet));
        localStorage.setItem('relic-rush-unlocked', JSON.stringify(nextUnlocked));
      } catch { /* storage may be unavailable */ }
      setNotice(`${character.name} UNLOCKED. READY FOR THE TRAIL.`);
    }
    setSelectedCharacter(character.id);
    try { localStorage.setItem('relic-rush-character', character.id); } catch { /* storage may be unavailable */ }
  };

  const handleTouchStart = (event) => {
    const touch = event.changedTouches?.[0];
    if (!touch) return;
    swipeRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const handleTouchEnd = (event) => {
    const touch = event.changedTouches?.[0];
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!touch || !start || phase !== 'running') return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    if (Math.abs(dx) > Math.abs(dy)) (dx < 0 ? goLeft : goRight)();
    else (dy < 0 ? jump : slide)();
  };

  return (
    <main className="game-shell">
      <div className="game-world" ref={mountRef} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} />
      <div className="world-vignette" />
      <div className="world-grain" />

      <header className="topbar">
        <div className="brand-lockup">
          <RelicMark />
          <div className="brand-copy">
            <span className="brand-name">RELIC <b>RUSH</b></span>
            <span className="brand-kicker">RUN BEYOND THE RUINS</span>
          </div>
        </div>
        <div className="topbar-right">
          {phase === 'ready' && <>
            <div className="wallet-pill"><Icon name="coin" size={15} /><b>{formatScore(wallet)}</b><span>RELICS</span></div>
            <nav id="game-menu" className="main-nav" aria-label="Game menu">
              <button id="nav-play" data-testid="nav-play" className={panel === 'home' ? 'active' : ''} onClick={() => { setPanel('home'); setNotice(''); }}>PLAY</button>
              <button id="nav-heroes" data-testid="nav-heroes" className={panel === 'characters' ? 'active' : ''} onClick={() => { setPanel('characters'); setNotice(''); }}>HEROES</button>
              <button id="nav-missions" data-testid="nav-missions" className={panel === 'missions' ? 'active' : ''} onClick={() => { setPanel('missions'); setNotice(''); }}>MISSIONS</button>
              <button id="nav-guide" data-testid="nav-guide" className={panel === 'guide' ? 'active' : ''} onClick={() => { setPanel('guide'); setNotice(''); }}>GUIDE</button>
            </nav>
          </>}
          {phase === 'running' && <button id="pause-run" data-testid="pause-run" className="icon-button pause-button" onClick={pauseRun} aria-label="Pause game"><Icon name="pause" size={17} /></button>}
          {phase === 'paused' && <button id="resume-run" data-testid="resume-run" className="icon-button pause-button" onClick={resumeRun} aria-label="Resume game"><Icon name="play" size={17} /></button>}
          {phase !== 'ready' && <span className="season-tag"><span className="season-dot" /> {routeLabel}</span>}
        </div>
      </header>

      {phase === 'running' && <>
        <section className="hud" aria-label="Run statistics">
          <div className="hud-score"><span className="hud-label">DISTANCE SCORE</span><strong>{formatScore(stats.score)}</strong></div>
          <div className="hud-pills">
            <div className="hud-pill"><Icon name="coin" size={16} /><b>{formatScore(stats.coins)}</b><span>RELICS</span></div>
            <div className="hud-pill speed-pill"><Icon name="spark" size={15} /><b>{stats.speed}</b><span>KM/H</span></div>
          </div>
        </section>
        {!!stats.activePowerups?.length && <div className="powerup-status">{stats.activePowerups.map((name) => <span key={name}><Icon name="shield" size={12} /> {name}</span>)}</div>}
        <div className="run-tip" aria-hidden="true"><span className="tip-key">←</span><span className="tip-key">→</span><span className="tip-text">SWIPE TO MOVE</span></div>
      </>}

      {phase === 'ready' && panel === 'home' && <section className="intro-panel">
        <div className="intro-eyebrow"><span /> AN ANCIENT WORLD. ONE WAY OUT.</div>
        <h1>THE TEMPLE<br /><em>IS WAKING.</em></h1>
        <p className="intro-description">The old paths are crumbling. Keep moving, dodge what the jungle throws at you, and take every relic you can find.</p>
        <div className="intro-meta">
          <div><span className="meta-label">YOUR BEST</span><strong>{formatScore(stats.best)}</strong></div>
          <div className="meta-divider" />
          <div><span className="meta-label">RUNNER</span><strong>{CHARACTERS.find((item) => item.id === selectedCharacter)?.name || 'AYA'}</strong></div>
        </div>
        <button id="start-run" data-testid="start-run" className="primary-button" onClick={startRun}><span>START RUN</span><Icon name="arrow" size={18} /></button>
        <div className="start-hint">SWIPE OR USE THE ARROW KEYS TO MOVE</div>
      </section>}

      {phase === 'ready' && panel === 'characters' && <section className="menu-panel character-panel">
        <div className="menu-eyebrow">CHOOSE YOUR RUNNER</div>
        <h1 className="menu-title">THE <em>HEROES</em></h1>
        <p className="menu-intro">Every runner brings their own look to the lost trails. Unlock new heroes with relics collected on your runs.</p>
        <div className="character-showcase"><CharacterPreview large character={CHARACTERS.find((item) => item.id === selectedCharacter) || CHARACTERS[0]} /><span>YOUR SELECTED RUNNER</span></div>
        <div className="character-grid">
          {CHARACTERS.map((character) => {
            const isUnlocked = unlocked.includes(character.id);
            const isSelected = selectedCharacter === character.id;
            return <article className={`character-card ${isSelected ? 'selected' : ''}`} key={character.id}>
              <img className="character-portrait" src={`https://touhid-hz.github.io/shooter-asset-library/previews/characters/q-toonshooter-runner-casual-${['aya', 'amara', 'nia', 'zuri'].includes(character.id) ? 'female' : 'male'}.png`} alt={`${character.name} 3D character model`} loading="lazy" />
              <div className="character-copy"><span className="character-title">{character.title}</span><h3>{character.name}</h3><p>{character.description}</p></div>
              {isSelected ? <span className="character-state">SELECTED</span> : <button className="small-action" data-testid={`select-${character.id}`} onClick={() => selectCharacter(character)}>{isUnlocked ? 'SELECT HERO' : `UNLOCK · ${character.cost}`}</button>}
            </article>;
          })}
        </div>
        <button className="text-button menu-back" onClick={() => setPanel('home')}>BACK TO MAIN MENU</button>
      </section>}

      {phase === 'ready' && panel === 'missions' && <section className="menu-panel missions-panel">
        <div className="menu-eyebrow">YOUR NEXT CHALLENGES</div>
        <h1 className="menu-title">CAREER <em>MISSIONS</em></h1>
        <p className="menu-intro">Every run moves these goals forward. Complete a mission once to claim its relic reward.</p>
        <div className="mission-list">
          {MISSION_DEFS.map((mission) => {
            const progress = Math.min(missions[mission.id] || 0, mission.target);
            const complete = missions.completed?.includes(mission.id);
            return <article className={`mission-card ${complete ? 'complete' : ''}`} key={mission.id}>
              <div className="mission-top"><span>{mission.name}</span><b>{complete ? 'COMPLETED' : `+${mission.reward} RELICS`}</b></div>
              <p>{mission.detail}</p>
              <div className="mission-progress"><span style={{ width: `${(progress / mission.target) * 100}%` }} /></div>
              <div className="mission-bottom"><span>{formatScore(progress)} / {formatScore(mission.target)} {mission.unit}</span><span>{Math.floor((progress / mission.target) * 100)}%</span></div>
            </article>;
          })}
        </div>
        <button className="text-button menu-back" onClick={() => setPanel('home')}>BACK TO MAIN MENU</button>
      </section>}

      {phase === 'ready' && panel === 'guide' && <section className="menu-panel guide-panel">
        <div className="menu-eyebrow">LEARN THE OLD PATHS</div>
        <h1 className="menu-title">HOW TO <em>SURVIVE</em></h1>
        <div className="guide-grid">
          <article><span className="guide-key">← →</span><h3>CHANGE LANES</h3><p>Move between the three lanes to avoid stone pillars and broken paths.</p></article>
          <article><span className="guide-key">↑ / SPACE</span><h3>JUMP</h3><p>Leap over low barriers and gaps in the trail.</p></article>
          <article><span className="guide-key">↓</span><h3>SLIDE</h3><p>Duck beneath hanging beams and low temple traps.</p></article>
          <article><span className="guide-key"><Icon name="shield" size={19} /></span><h3>POWER-UPS</h3><p>Shield blocks one crash. Magnet pulls in nearby relics. Double Relics doubles what you collect for a short time.</p></article>
        </div>
        <div className="guide-audio"><span>GAME SOUND EFFECTS</span><button className={`toggle-button ${soundEnabled ? 'on' : ''}`} onClick={() => { const next = !soundEnabled; setSoundEnabled(next); try { localStorage.setItem('relic-rush-sound', next ? 'on' : 'off'); } catch { /* storage may be unavailable */ } }}>{soundEnabled ? 'ON' : 'OFF'}</button></div>
        <button className="text-button menu-back" onClick={() => setPanel('home')}>BACK TO MAIN MENU</button>
      </section>}

      {notice && phase === 'ready' && <div className="notice-toast">{notice}</div>}

      {phase === 'paused' && <section className="modal-backdrop"><div className="result-panel compact-panel">
        <div className="result-kicker">TAKE A BREATH</div><h2>RUN <em>PAUSED</em></h2><p>The jungle can wait. Your run is right where you left it.</p>
        <button id="keep-running" data-testid="keep-running" className="primary-button" onClick={resumeRun}><span>KEEP RUNNING</span><Icon name="play" size={17} /></button>
        <button id="restart-run" data-testid="restart-run" className="text-button" onClick={startRun}>RESTART RUN</button>
      </div></section>}

      {phase === 'over' && <section className="modal-backdrop"><div className="result-panel">
        <div className="result-kicker">THE TEMPLE CLAIMED ANOTHER</div><h2>RUN <em>OVER.</em></h2>
        <div className="final-score-label">YOUR SCORE</div><div className="final-score">{formatScore(lastRun?.score ?? stats.score)}</div>
        <div className="result-stats">
          <div><span><Icon name="coin" size={15} /> RELICS</span><strong>{formatScore(lastRun?.coins ?? stats.coins)}</strong></div>
          <div><span><Icon name="trophy" size={15} /> BEST RUN</span><strong>{formatScore(lastRun?.best ?? stats.best)}</strong></div>
          <div><span><Icon name="spark" size={15} /> DISTANCE</span><strong>{formatScore(lastRun?.distance ?? stats.distance)}m</strong></div>
        </div>
        <div className="wallet-earned">WALLET BALANCE <strong>{formatScore(wallet)} RELICS</strong></div>
        {notice && <p className="result-notice">{notice}</p>}
        <button id="run-it-back" data-testid="run-it-back" className="primary-button" onClick={startRun}><span>RUN IT BACK</span><Icon name="arrow" size={18} /></button>
        <button id="back-to-title" data-testid="back-to-title" className="text-button" onClick={() => { setLastRun(null); setPhase('ready'); setPanel('home'); }}>BACK TO TITLE</button>
      </div></section>}

      {phase === 'running' && <div className="mobile-controls" aria-label="Touch controls">
        <div className="move-controls"><button id="move-left" data-testid="move-left" onPointerDown={goLeft} aria-label="Move left">‹</button><button id="move-right" data-testid="move-right" onPointerDown={goRight} aria-label="Move right">›</button></div>
        <div className="action-controls"><button id="slide-control" data-testid="slide-control" className="slide-control" onPointerDown={slide} aria-label="Slide"><span className="action-symbol">↓</span><small>SLIDE</small></button><button id="jump-control" data-testid="jump-control" className="jump-control" onPointerDown={jump} aria-label="Jump"><span className="action-symbol">↑</span><small>JUMP</small></button></div>
      </div>}

      <footer className="bottom-bar"><span>© 2026 RELIC RUSH</span><span className="bottom-center"><i /> KEEP MOVING. STAY ALIVE.</span><span className="bottom-right">BUILT FOR THE BOLD</span></footer>
    </main>
  );
}
