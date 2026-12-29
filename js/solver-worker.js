import { advise } from './take5/engine.js';

onmessage = ({ data }) => {
  const start = performance.now();
  const { decision } = advise({ players: 4, rows: data.rows, hand: data.hand }, 20000);
  postMessage({
    id: data.id,
    ms: performance.now() - start,
    best: decision.action,
    cards: decision.candidates.map((c) => ({ card: c.action, points: c.expected })),
    rounds: decision.candidates.reduce((sum, c) => sum + c.worlds, 0),
  });
};
