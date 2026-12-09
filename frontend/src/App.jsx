import { useState } from 'react';
import GameScene from './game/GameScene';
import GameTimer from './game/GameTimer';
import { createRipple } from './game/rippleEffects';

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [rescuedCivilians, setRescuedCivilians] = useState([]);
  const [rippleMessage, setRippleMessage] = useState('');

  const handleHelp = (name) => {
    if (rescuedCivilians.includes(name)) return;

    setRescuedCivilians((previous) => [...previous, name]);

    const ripple = createRipple(name);
    setRippleMessage(ripple.message);
  };

  return (
    <div className="game-container">
      {!gameStarted ? (
        <div className="start-screen">
          <h1>THE UNSEEN</h1>
          <h3>72 HOURS OF HOPE</h3>
          <p>The world doesn't need to know who saved it.</p>

          <button onClick={() => setGameStarted(true)}>
            ENTER THE CITY
          </button>
        </div>
      ) : (
        <div className="game-screen">
          <GameScene onHelp={handleHelp} />

          <div className="game-hud">
            <h2>THE UNSEEN 72</h2>

            <GameTimer />

            <div className="rescue-counter">
              <span>PEOPLE HELPED</span>
              <strong>{rescuedCivilians.length}</strong>
            </div>

            {rippleMessage && (
              <div className="ripple-message">
                <h3>RIPPLE EFFECT</h3>
                <p>{rippleMessage}</p>
              </div>
            )}

            <p>Find someone who needs help.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;