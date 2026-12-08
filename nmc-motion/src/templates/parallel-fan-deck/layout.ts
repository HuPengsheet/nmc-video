export const CARD_WIDTH = 300;
export const CARD_HEIGHT = 420;

// Centers travel on the circumference of a circle below the deck.
export const cardPose = (index: number, count: number) => {
  const step = Math.min(338, 1460 / (count - 1));
  const angle = (index / (count - 1) - 0.5) * Math.min(32, count * 8);
  const radius =
    (step * (count - 1)) /
    (2 * Math.sin((Math.min(16, count * 4) * Math.PI) / 180));
  const radians = (angle * Math.PI) / 180;
  return {
    x: radius * Math.sin(radians),
    y: 26 + radius * (1 - Math.cos(radians)),
    angle,
    scale: Math.min(1.1, step / 307),
  };
};
