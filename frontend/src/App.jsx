
import { useEffect, useRef, useState } from 'react';
import GameScene from './game/GameScene';
import CityMap from './game/CityMap';
import GameTimer from './game/GameTimer';
import { createRipple } from './game/rippleEffects';

const TOTAL_CIVILIANS = 12;

const getRoundDuration = (roundNumber) =>
  roundNumber === 1 ? 120 : 150;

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
  const [mapData, setMapData] = useState(null);

  const [controlsReady, setControlsReady] = useState(false);
  const [pressedKeys, setPressedKeys] = useState([]);

  const [round, setRound] = useState(1);
  const [sceneVersion, setSceneVersion] = useState(0);

  const [rescuedCivilians, setRescuedCivilians] = useState([]);
  const [rippleMessage, setRippleMessage] = useState('');

  const [secondsRemaining, setSecondsRemaining] = useState(
    getRoundDuration(1)
  );

  const [gameStatus, setGameStatus] = useState('playing');

  // CUMULATIVE AND CURRENT ROUND SCORE
  const [score, setScore] = useState(0);
  const [roundCashScore, setRoundCashScore] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);

  // BEST SCORE IS ONLY STORED IN THIS SESSION.
  // Refreshing or closing the tab resets it to zero.
  const [bestScore, setBestScore] = useState(0);

  const [musicMuted, setMusicMuted] = useState(false);
  const [musicVolume, setMusicVolume] = useState(35);

  const welcomeMusicRef = useRef(null);
  const gameplayMusicRef = useRef(null);
  const welcomeAllowedRef = useRef(true);

  // COLLECT CASH BUNDLES
  const handleCashCollect = (points) => {
    if (gameStatus !== 'playing' || !controlsReady) return;

    // Each bundle calls this with exactly 5 points.
    setScore((previous) => previous + 5);
    setRoundCashScore((previous) => previous + 5);
  };

  // ROUND STAR THRESHOLDS
  const getRoundStars = (points = roundCashScore) => {
    if (points >= 105) return 3;
    if (points >= 70) return 2;
    if (points >= 35) return 1;
    return 0;
  };

  // INITIALIZE BACKGROUND MUSIC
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

  // UPDATE MUSIC VOLUME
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

  // START GAMEPLAY SOUNDTRACK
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

  // RETURN TO WELCOME SOUNDTRACK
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

  // FOUR-KEY CONTROL AWARENESS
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

  // GAME COUNTDOWN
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

  // TIME UP: UPDATE SESSION BEST SCORE
  useEffect(() => {
    if (
      gameStarted &&
      controlsReady &&
      secondsRemaining === 0 &&
      gameStatus === 'playing'
    ) {
      const achievedNewBest = score > bestScore;

      setIsNewBest(achievedNewBest);

      if (achievedNewBest) {
        setBestScore(score);
      }

      setGameStatus('gameOver');
    }
  }, [
    gameStarted,
    controlsReady,
    secondsRemaining,
    gameStatus,
    score,
    bestScore,
  ]);

  // RESCUE CIVILIANS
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

  // OPEN RESCUE BRIEFING
  const openBriefing = () => {
    setShowBriefing(true);
  };

  // START GAME
  const continueToGame = () => {
    startGameMusic();

    setSceneVersion((previous) => previous + 1);

    setRound(1);
    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(getRoundDuration(1));
    setGameStatus('playing');

    setScore(0);
    setRoundCashScore(0);
    setIsNewBest(false);

    setPressedKeys([]);
    setControlsReady(false);

    setShowBriefing(false);
    setSettingsOpen(false);
    setGameStarted(true);
  };

  // RESTART CURRENT ROUND
  const restartRound = () => {
    // Remove only the points collected in this round.
    setScore((previous) =>
      Math.max(0, previous - roundCashScore)
    );

    setRoundCashScore(0);

    // Respawn all cash bundles.
    setSceneVersion((previous) => previous + 1);

    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(getRoundDuration(round));
    setGameStatus('playing');
    setSettingsOpen(false);
    setIsNewBest(false);

    setPressedKeys([]);
    setControlsReady(false);
  };

  // RESTART ENTIRE GAME
  const restartGame = () => {
    setScore(0);
    setRoundCashScore(0);

    // Respawn all cash bundles.
    setSceneVersion((previous) => previous + 1);

    setRound(1);
    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(getRoundDuration(1));
    setGameStatus('playing');
    setSettingsOpen(false);
    setIsNewBest(false);

    setPressedKeys([]);
    setControlsReady(false);

    // Best score is preserved during this browser session.
  };

  // EXIT TO WELCOME SCREEN
  const exitToWelcome = () => {
    returnToWelcomeMusic();

    setSceneVersion((previous) => previous + 1);

    setGameStarted(false);
    setShowBriefing(false);
    setSettingsOpen(false);

    setRound(1);
    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(getRoundDuration(1));
    setGameStatus('playing');

    setScore(0);
    setRoundCashScore(0);
    setIsNewBest(false);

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
                <strong>02:00</strong>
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
            key={`${round}-${sceneVersion}`}
            onHelp={handleHelp}
            onCashCollect={handleCashCollect}
            round={round}
            canHelp={gameStatus === 'playing' && controlsReady}
            controlsEnabled={controlsReady}
            onMapUpdate={setMapData}
          />
          
          <CityMap mapData={mapData} />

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

          {/* TOP-RIGHT CASH SCORE AND SETTINGS */}
          <div
            style={{
              position: 'absolute',
              top: '16px',
              right: '20px',
              zIndex: 30,
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div
              className="score-counter"
              style={{
                position: 'static',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: '12px',
                color: '#f4f7fb',
                background: 'rgba(5, 13, 24, 0.82)',
                border: '1px solid rgba(160, 190, 220, 0.24)',
                backdropFilter: 'blur(8px)',
                whiteSpace: 'nowrap',
                fontSize: '13px',
              }}
            >
              <span style={{ letterSpacing: '0.5px' }}>
                CASH COLLECTED
              </span>

              <strong style={{ color: '#8ff0b4' }}>
                {roundCashScore} PTS
              </strong>
            </div>

            <button
              className="settings-button"
              style={{ position: 'static' }}
              onClick={() => setSettingsOpen((previous) => !previous)}
              aria-label="Open settings"
              title="Settings"
            >
              ⚙
            </button>
          </div>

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
              <h1 style={{
                fontSize: 'clamp(24px, 4vw, 38px)',
                letterSpacing: '3px',
                lineHeight: 1.2,
                margin: '0 0 8px',
              }}>
                ROUND {round} COMPLETE!
              </h1>

              <h2>ALL 12 CIVILIANS RESCUED</h2>

              <p>You saved everyone before time ran out.</p>

              <div
                className="round-stars"
                style={{
                  position: 'relative',
                  zIndex: 2,
                  isolation: 'isolate',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  margin: '10px 0',
                  visibility: 'visible',
                  opacity: 1,
                }}
              >
                <h2 style={{
                  margin: '12px 0',
                  color: '#a8eaff',
                  fontSize: 'clamp(16px, 3vw, 25px)',
                  letterSpacing: '3px',
                }}>
                  YOUR ROUND RATING
                </h2>

                <div
                  aria-label={`${getRoundStars()} out of 3 stars`}
                  style={{
                    position: 'relative',
                    zIndex: 3,
                    display: 'block',
                    minHeight: '54px',
                    fontSize: '42px',
                    lineHeight: 1.2,
                    color: '#ffd700',
                    letterSpacing: '8px',
                    textShadow: '0 0 16px rgba(255, 215, 0, 0.75)',
                    visibility: 'visible',
                    opacity: 1,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {'★'.repeat(getRoundStars())}
                  {'☆'.repeat(3 - getRoundStars())}
                </div>

                <p>Cash collected this round: {roundCashScore} points</p>
                <p>Total score: {score} points</p>
              </div>

              <button onClick={() => {
                const nextRound = round + 1;

                setSceneVersion((previous) => previous + 1);

                setRound(nextRound);
                setRescuedCivilians([]);
                setRippleMessage('');
                setSecondsRemaining(getRoundDuration(nextRound));
                setGameStatus('playing');

                // Reset round score while preserving cumulative score.
                setRoundCashScore(0);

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

              {/* FINAL SCORE AND SESSION BEST SCORE */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '12px',
                  width: 'min(420px, 100%)',
                  boxSizing: 'border-box',
                  margin: '22px auto',
                  visibility: 'visible',
                  opacity: 1,
                }}
              >
                <div style={{
                  padding: '18px 12px',
                  borderRadius: '14px',
                  background: '#142b40',
                  border: '1px solid rgba(150, 190, 225, 0.4)',
                  color: '#ffffff',
                  textAlign: 'center',
                }}>
                  <div style={{
                    fontSize: '11px',
                    letterSpacing: '1.5px',
                    color: '#c4d8eb',
                    fontWeight: '700',
                  }}>
                    FINAL SCORE
                  </div>

                  <div style={{
                    fontSize: '30px',
                    fontWeight: '800',
                    color: '#ffffff',
                    marginTop: '6px',
                    lineHeight: 1.3,
                  }}>
                    {score}
                  </div>

                  <div style={{
                    fontSize: '10px',
                    color: '#c4d8eb',
                    letterSpacing: '1px',
                  }}>
                    POINTS
                  </div>
                </div>

                <div style={{
                  padding: '18px 12px',
                  borderRadius: '14px',
                  background: '#303b24',
                  border: '1px solid rgba(220, 195, 105, 0.5)',
                  color: '#ffffff',
                  textAlign: 'center',
                }}>
                  <div style={{
                    fontSize: '11px',
                    letterSpacing: '1.5px',
                    color: '#f0e5b5',
                    fontWeight: '700',
                  }}>
                    BEST SCORE
                  </div>

                  <div style={{
                    fontSize: '30px',
                    fontWeight: '800',
                    color: '#ffdf7a',
                    marginTop: '6px',
                    lineHeight: 1.3,
                  }}>
                    {bestScore}
                  </div>

                  <div style={{
                    fontSize: '10px',
                    color: '#f0e5b5',
                    letterSpacing: '1px',
                  }}>
                    POINTS
                  </div>
                </div>
              </div>

              {isNewBest && (
                <div style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'inline-block',
                  margin: '0 auto 18px',
                  padding: '8px 16px',
                  borderRadius: '999px',
                  color: '#ffe58a',
                  background: 'rgba(184, 139, 35, 0.25)',
                  border: '1px solid rgba(255, 215, 110, 0.5)',
                  fontSize: '12px',
                  fontWeight: '800',
                  letterSpacing: '1.2px',
                }}>
                  🏆 NEW PERSONAL BEST!
                </div>
              )}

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
