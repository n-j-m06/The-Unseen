
function GameTimer({ secondsRemaining = 60 }) {
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;

  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(
    seconds
  ).padStart(2, '0')}`;

  const isUrgent = secondsRemaining <= 10;

  return (
    <div className={`game-clock ${isUrgent ? 'urgent' : ''}`}>
      <h3>TIME LEFT</h3>
      <p>{formattedTime}</p>
      <strong>2 MINUTE RESCUE CHALLENGE</strong>
    </div>
  );
}

export default GameTimer;
