
import { useEffect, useState } from 'react';
import GameScene from './game/GameScene';
import GameTimer from './game/GameTimer';
import { createRipple } from './game/rippleEffects';

const TOTAL_CIVILIANS = 12;
const ROUND_DURATION = 240;

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [round, setRound] = useState(1);
  const [rescuedCivilians, setRescuedCivilians] = useState([]);
  const [rippleMessage, setRippleMessage] = useState('');
  const [secondsRemaining, setSecondsRemaining] = useState(ROUND_DURATION);
  const [gameStatus, setGameStatus] = useState('playing');

  useEffect(() => {
    if (!gameStarted || gameStatus !== 'playing') return;

    const timer = setInterval(() => {
      setSecondsRemaining((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameStatus]);

  useEffect(() => {
    if (
      gameStarted &&
      secondsRemaining === 0 &&
      gameStatus === 'playing'
    ) {
      setGameStatus('gameOver');
    }
  }, [gameStarted, secondsRemaining, gameStatus]);

  const handleHelp = (name) => {
    if (gameStatus !== 'playing') return;
    if (rescuedCivilians.includes(name)) return;

    const updatedRescues = [...rescuedCivilians, name];

    setRescuedCivilians(updatedRescues);

    const ripple = createRipple(name);
    setRippleMessage(ripple.message);

    if (updatedRescues.length === TOTAL_CIVILIANS) {
      setGameStatus('roundComplete');
    }
  };

  const startGame = () => {
    setRound(1);
    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(ROUND_DURATION);
    setGameStatus('playing');
    setGameStarted(true);
  };

  const nextRound = () => {
    setRound((previous) => previous + 1);
    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(ROUND_DURATION);
    setGameStatus('playing');
  };

  const playAgain = () => {
    setGameStarted(false);
    setRound(1);
    setRescuedCivilians([]);
    setRippleMessage('');
    setSecondsRemaining(ROUND_DURATION);
    setGameStatus('playing');
  };

  return (
    <div className="game-container">
      {!gameStarted ? (
        <div className="start-screen">
          <h1>THE UNSEEN</h1>
          <h3>72 HOURS OF HOPE</h3>
          <p>The world doesn't need to know who saved it.</p>

          <button onClick={startGame}>
            ENTER THE CITY
          </button>
        </div>
      ) : (
        <div className="game-screen">
          <GameScene
  key={round}
  onHelp={handleHelp}
  round={round}
  canHelp={gameStatus === 'playing'}
/>

          <div className="game-hud">
            <h2>THE UNSEEN 72</h2>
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

            <p>Find and help all 12 civilians before time runs out!</p>
          </div>

          {gameStatus === 'roundComplete' && (
            <div className="game-result">
              <h1>ROUND {round} COMPLETE!</h1>
              <h2>ALL 12 CIVILIANS RESCUED</h2>
              <p>You saved everyone before time ran out.</p>

              <button onClick={nextRound}>
                NEXT ROUND
              </button>
            </div>
          )}

          {gameStatus === 'gameOver' && (
            <div className="game-result game-over">
              <h1>TIME'S UP!</h1>
              <h2>RESCUE FAILED</h2>
              <p>
                You helped {rescuedCivilians.length} out of 12 civilians.
              </p>

              <button onClick={playAgain}>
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
