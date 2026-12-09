const rippleStories = {
  Maya: {
    message: 'Maya is safe. She shares her supplies with a nearby family.',
    nextPerson: 'Nearby family',
  },

  Arun: {
    message: 'Arun is safe. He helps an injured stranger nearby.',
    nextPerson: 'Injured stranger',
  },
};

export function createRipple(name) {
  return (
    rippleStories[name] || {
      message: `${name} has been helped and decides to help someone else.`,
      nextPerson: 'Another civilian',
    }
  );
}