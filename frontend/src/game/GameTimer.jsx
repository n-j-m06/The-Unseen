import { useEffect, useState } from 'react';

function GameTimer() {
  const [elapsedMinutes, setElapsedMinutes] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedMinutes((previous) =>
        Math.min(previous + 1, 72 * 60)
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const totalMinutes = 6 * 60 + elapsedMinutes;
  const day = Math.floor(totalMinutes / (24 * 60)) + 1;
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;

  const formattedTime = `${String(hours).padStart(2, '0')}:${String(
    minutes
  ).padStart(2, '0')}`;

  const gameOver = elapsedMinutes >= 72 * 60;

  return (
    <div className="game-clock">
      <h3>DAY {Math.min(day, 3)}</h3>
      <p>{formattedTime}</p>
      <p>{gameOver ? '72 HOURS COMPLETE' : 'TIME REMAINING'}</p>
      <strong>
        {Math.floor((72 * 60 - elapsedMinutes) / 60)}h{' '}
        {(72 * 60 - elapsedMinutes) % 60}m
      </strong>
    </div>
  );
}

export default GameTimer;