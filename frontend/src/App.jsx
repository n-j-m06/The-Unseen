
import { useEffect, useRef, useState } from 'react';
import GameScene from './game/GameScene';
import GameTimer from './game/GameTimer';
import { createRipple } from './game/rippleEffects';

const TOTAL_CIVILIANS = 12;
const ROUND_DURATION = 240;

const REQUIRED_KEYS = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
];

const KEY_LABELS = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
};

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [showBriefing, setShowBriefing] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [controlsReady, setControlsReady] = useState(false);
  const [pressedKeys, setPressedKeys] = useState([]);

  const [round, setRound] = useState(1);
  const [rescuedCivilians, setRescuedCivilians] = useState([]);
  const [rippleMessage, setRippleMessage] = useState('');
  const [secondsRemaining, setSecondsRemaining] = useState(ROUND_DURATION);
  const [gameStatus, setGameStatus] = useState('playing');

  const [musicMuted, setMusicMuted] = useState(false);
  const [musicVolume, setMusicVolume] = useState(35);

  const welcomeMusicRef = useRef(null);
  const gameplayMusicRef = useRef(null);
  const welcomeAllowedRef = useRef(true);

  // Initialize background music.
  useEffect(() => {
    const welcomeMusic = new Audio('/audio/welcome.mp3');
    const gameplayMusic = new Audio('/audio/gameplay.mp3');

    welcomeMusic.loop = true;
    gameplayMusic.loop = true;

    welcomeMusic.volume = 0.45;
    gameplayMusic.volume = musicVolume / 100;

    welcomeMusic.preload = 'auto';
    gameplayMusic.preload = 'auto';

    welcomeMusicRef.current = welcomeMusic;
    gameplayMusicRef.current = gameplayMusic;

    welcomeMusic.play().catch(() => {});

    const startWelcomeMusic = () => {
      if (!welcomeAllowedRef.current) return;
      if (!welcomeMusic.paused) return;

      welcomeMusic.play().catch(() => {});
    };

    window.addEventListener('pointerdown', startWelcomeMusic);
    window.addEventListener('keydown', startWelcomeMusic);

    return () => {
      window.removeEventListener('pointerdown', startWelcomeMusic);
      window.removeEventListener('keydown', startWelcomeMusic);

      welcomeMusic.pause();
      gameplayMusic.pause();

      welcomeMusicRef.current = null;
      gameplayMusicRef.current = null;
    };
  }, []);

  // Update music volume.
  useEffect(() => {
    if (welcomeMusicRef.current) {
      welcomeMusicRef.current.volume = musicVolume / 100;
      welcomeMusicRef.current.muted = musicMuted;
    }

    if (gameplayMusicRef.current) {
      gameplayMusicRef.current.volume = musicVolume / 100;
      gameplayMusicRef.current.muted = musicMuted;
    }
  }, [musicVolume, musicMuted]);

  // Start gameplay soundtrack.
  const startGameMusic = () => {
    welcomeAllowedRef.current = false;

    const welcomeMusic = welcomeMusicRef.current;
    const gameplayMusic = gameplayMusicRef.current;

    if (welcomeMusic) {
      welcomeMusic.pause();
      welcomeMusic.currentTime = 0;
    }

    if (gameplayMusic) {
      gameplayMusic.pause();
      gameplayMusic.currentTime = 0;
      gameplayMusic.muted = musicMuted;
      gameplayMusic.volume = musicVolume / 100;

      gameplayMusic.play().catch((error) => {
        console.warn('Gameplay music could not start:', error);
      });
    }
  };

  // Return to welcome soundtrack.
  const returnToWelcomeMusic = () => {
    welcomeAllowedRef.current = true;

    const welcomeMusic = welcomeMusicRef.current;
    const gameplayMusic = gameplayMusicRef.current;

    if (gameplayMusic) {
      gameplayMusic.pause();
      gameplayMusic.currentTime = 0;
    }

    if (welcomeMusic) {
      welcomeMusic.muted = musicMuted;
      welcomeMusic.volume = musicVolume / 100;
      welcomeMusic.play().catch(() => {});
    }
  };

  // Listen for the four arrow keys during control awareness.
  useEffect(() => {
    if (!gameStarted || controlsReady) return;

    const handleControlKey = (event) => {
      if (!REQUIRED_KEYS.includes(event.code)) return;

      event.preventDefault();

      if (event.repeat) return;

      setPressedKeys((previous) => {
        if (previous.includes(event.code)) return previous;

        const updatedKeys = [...previous, event.code];

        if (updatedKeys.length === REQUIRED_KEYS.length) {
          setControlsReady(true);
        }

        return updatedKeys;
      });
    };

    window.addEventListener('keydown', handleControlKey, true);

    return () => {
      window.removeEventListener('keydown', handleControlKey, true);
    };
  }, [gameStarted, controlsReady]);

  // Start countdown only after control awareness is complete.
  useEffect(() => {
    if (
      !gameStarted ||
      !controlsReady ||
      gameStatus !== 'playing' ||
      settingsOpen
    ) {
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, controlsReady, gameStatus, settingsOpen]);

  // Detect game over.
  useEffect(() => {
    if (
      gameStarted &&
      controlsReady &&
      secondsRemaining === 0 &&
      gameStatus === 'playing'
    ) {
      setGameStatus('gameOver');
    }
  }, [gameStarted, controlsReady, secondsRemaining, gameStatus]);

  // Rescue civilians.
  const handleHelp = (name) => {
    if (gameStatus !== 'playing' || !controlsReady) return;
    if (rescuedCivilians.includes(name)) return;

    const updatedRescues = [...rescuedCivilians, name];

    setRescuedCivilians(updatedRescues);

    const ripple = createRipple(name);
    setRippleMessage(ripple.message);

    if (updatedRescues.length === TOTAL_CIVILIANS) {
      setGameStatus('roundComplete');
    }
  };

  // Open the rescue briefing.
  const openBriefing = () => {
    setShowBriefing(true);
  };

  // Start the game and show control awareness.
  const continueToGame = () => {
    startGameMusic();

    setRound(1);
    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(ROUND_DURATION);
    setGameStatus('playing');

    setPressedKeys([]);
    setControlsReady(false);

    setShowBriefing(false);
    setSettingsOpen(false);
    setGameStarted(true);
  };

  const restartRound = () => {
    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(ROUND_DURATION);
    setGameStatus('playing');
    setSettingsOpen(false);

    setPressedKeys([]);
    setControlsReady(false);
  };

  // Restart entire game from round 1.
  const restartGame = () => {
    setRound(1);
    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(ROUND_DURATION);
    setGameStatus('playing');
    setSettingsOpen(false);

    setPressedKeys([]);
    setControlsReady(false);
  };

  // Exit to welcome screen.
  const exitToWelcome = () => {
    returnToWelcomeMusic();

    setGameStarted(false);
    setShowBriefing(false);
    setSettingsOpen(false);
    setRound(1);
    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(ROUND_DURATION);
    setGameStatus('playing');

    setPressedKeys([]);
    setControlsReady(false);
  };

  return (
    <div className="game-container">

      {/* WELCOME SCREEN */}
      {!gameStarted && !showBriefing && (
        <div className="start-screen">
          <h1>THE UNSEEN</h1>
          <h3>When darkness falls, someone rises</h3>

          <p>The world doesn't need to know who saved it.</p>

          <button onClick={openBriefing}>
            ENTER THE CITY
          </button>
        </div>
      )}

      {/* RESCUE BRIEFING */}
      {showBriefing && !gameStarted && (
        <div className="briefing-overlay">
          <div className="briefing-dialog">
            <span className="briefing-eyebrow">
              YOUR MISSION
            </span>

            <h1>THE CITY NEEDS YOU</h1>

            <p className="briefing-description">
              Find and rescue all 12 civilians before time runs out.
              Every second counts. Explore the city, move quickly,
              and leave nobody behind.
            </p>

            <div className="briefing-objective">
              <div>
                <strong>12</strong>
                <span>CIVILIANS</span>
              </div>

              <div>
                <strong>04:00</strong>
                <span>TIME LIMIT</span>
              </div>

              <div>
                <strong>1</strong>
                <span>CHANCE</span>
              </div>
            </div>

            <button
              className="briefing-continue"
              onClick={continueToGame}
            >
              CONTINUE
            </button>
          </div>
        </div>
      )}

      {/* GAME SCREEN */}
      {gameStarted && (
        <div className="game-screen">

          <GameScene
            key={round}
            onHelp={handleHelp}
            round={round}
            canHelp={gameStatus === 'playing' && controlsReady}
            controlsEnabled={controlsReady}
          />

          {/* CONTROL AWARENESS OVERLAY */}
          {!controlsReady && (
            <div style={{
              position: 'absolute',
              inset: 0,
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(3, 9, 19, 0.82)',
              backdropFilter: 'blur(8px)',
              padding: '20px',
            }}>
              <div style={{
                width: 'min(440px, 100%)',
                padding: '32px 24px',
                border: '1px solid rgba(130, 190, 255, 0.35)',
                borderRadius: '18px',
                background: '#091626',
                color: '#f0f5ff',
                textAlign: 'center',
                boxShadow: '0 0 45px rgba(40, 130, 220, 0.16)',
              }}>
                <span style={{
                  color: '#8bbce8',
                  fontSize: '12px',
                  letterSpacing: '3px',
                  fontWeight: '700',
                }}>
                  MOVEMENT TRAINING
                </span>

                <h1 style={{
                  fontSize: '28px',
                  margin: '14px 0 10px',
                }}>
                  KNOW YOUR CONTROLS
                </h1>

                <p style={{
                  color: '#b8c7d8',
                  fontSize: '14px',
                  lineHeight: 1.6,
                  marginBottom: '25px',
                }}>
                  Press each arrow key once to activate your movement controls.
                  Your mission begins automatically after all four keys are registered.
                </p>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 65px)',
                  gridTemplateRows: 'repeat(2, 65px)',
                  gap: '9px',
                  justifyContent: 'center',
                  margin: '0 auto 25px',
                }}>
                  {[
                    null,
                    'ArrowUp',
                    null,
                    'ArrowLeft',
                    'ArrowDown',
                    'ArrowRight',
                  ].map((key, index) => {
                    const active = key && pressedKeys.includes(key);

                    return (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: '10px',
                          border: `1px solid ${
                            active ? '#42d69a' : 'rgba(160, 190, 220, 0.3)'
                          }`,
                          background: active
                            ? 'rgba(34, 150, 100, 0.3)'
                            : 'rgba(35, 55, 78, 0.75)',
                          color: active ? '#66f0b4' : '#eaf3ff',
                          fontSize: '30px',
                          fontWeight: '700',
                          boxShadow: active
                            ? '0 0 15px rgba(66, 214, 154, 0.2)'
                            : 'none',
                        }}
                      >
                        {key ? KEY_LABELS[key] : ''}
                      </div>
                    );
                  })}
                </div>

                <p style={{
                  color: '#8bbce8',
                  fontSize: '13px',
                  fontWeight: '600',
                  letterSpacing: '1px',
                }}>
                  {pressedKeys.length} / 4 KEYS ACTIVATED
                </p>

                <div style={{
                  height: '5px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.12)',
                  overflow: 'hidden',
                  marginTop: '12px',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${pressedKeys.length * 25}%`,
                    background: '#42d69a',
                    transition: 'width 0.25s ease',
                  }} />
                </div>

                <p style={{
                  color: '#8296ad',
                  fontSize: '11px',
                  marginTop: '20px',
                }}>
                  THE CITY IS WAITING FOR YOU.
                </p>
              </div>
            </div>
          )}

          {/* SETTINGS BUTTON */}
          <button
            className="settings-button"
            onClick={() => setSettingsOpen((previous) => !previous)}
            aria-label="Open settings"
            title="Settings"
          >
            ⚙
          </button>

          {/* SETTINGS MENU */}
          {settingsOpen && (
            <div className="settings-menu">
              <div className="settings-header">
                <h3>SETTINGS</h3>

                <button
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close settings"
                >
                  ×
                </button>
              </div>

              <button
                className="settings-action"
                onClick={restartRound}
              >
                ↻ Restart Round
              </button>

              <button
                className="settings-action"
                onClick={restartGame}
              >
                ⟲ Restart Game
              </button>

              <div className="volume-control">
                <div className="volume-heading">
                  <label htmlFor="music-volume">
                    Music Volume
                  </label>

                  <span>{musicVolume}%</span>
                </div>

                <input
                  id="music-volume"
                  type="range"
                  min="0"
                  max="100"
                  value={musicVolume}
                  onChange={(event) =>
                    setMusicVolume(Number(event.target.value))
                  }
                />

                <button
                  className="settings-action"
                  onClick={() => setMusicMuted((previous) => !previous)}
                >
                  {musicMuted ? '♪ Unmute Music' : '♫ Mute Music'}
                </button>
              </div>

              <button
                className="settings-exit"
                onClick={exitToWelcome}
              >
                ↩ Exit to Welcome Screen
              </button>
            </div>
          )}

          {/* GAME HUD */}
          <div className="game-hud">
            <h2>THE WATCH BEGINS</h2>
            <h3>ROUND {round}</h3>

            <GameTimer secondsRemaining={secondsRemaining} />

            <div className="rescue-counter">
              <span>PEOPLE HELPED</span>

              <strong>
                {rescuedCivilians.length}/{TOTAL_CIVILIANS}
              </strong>
            </div>

            {rippleMessage && gameStatus === 'playing' && (
              <div className="ripple-message">
                <h3>RIPPLE EFFECT</h3>
                <p>{rippleMessage}</p>
              </div>
            )}
          </div>

          {/* ROUND COMPLETE */}
          {gameStatus === 'roundComplete' && (
            <div className="game-result">
              <h1>ROUND {round} COMPLETE!</h1>
              <h2>ALL 12 CIVILIANS RESCUED</h2>

              <p>You saved everyone before time ran out.</p>

              <button onClick={() => {
                setRound((previous) => previous + 1);
                setRescuedCivilians([]);
                setRippleMessage('');
                setSecondsRemaining(ROUND_DURATION);
                setGameStatus('playing');
                setPressedKeys([]);
                setControlsReady(false);
              }}>
                NEXT ROUND
              </button>
            </div>
          )}

          {/* GAME OVER */}
          {gameStatus === 'gameOver' && (
            <div className="game-result game-over">
              <h1>TIME'S UP!</h1>
              <h2>RESCUE FAILED</h2>

              <p>
                You helped {rescuedCivilians.length} out of 12 civilians.
              </p>

              <button onClick={restartGame}>
                TRY AGAIN
              </button>
            </div>
          )}

        </div>
      )}
    </div>
  );
}

export default App;
