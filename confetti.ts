import confetti from 'canvas-confetti';

export function fireVotingConfetti() {
  const count = 220;
  const defaults = {
    origin: { y: 0.7 }
  };

  function fire(particleRatio: number, opts: confetti.Options) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio)
    });
  }

  // Albanian Flag palette colors
  const albanianColors = ['#dc2626', '#ef4444', '#b91c1c', '#18181b', '#000000', '#f59e0b'];

  fire(0.25, {
    spread: 26,
    startVelocity: 55,
    colors: albanianColors
  });
  fire(0.2, {
    spread: 60,
    colors: ['#ef4444', '#991b1b', '#000000']
  });
  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
    colors: ['#dc2626', '#171717', '#ffffff']
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2
  });
  fire(0.1, {
    spread: 120,
    startVelocity: 45,
    colors: albanianColors
  });
}
