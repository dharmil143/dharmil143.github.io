// "Can you beat my solver?" The answer comes from the real Take 5 engine, in a worker.
const box = document.querySelector('#solver');
const [rowsEl, handEl, verdict, bars, stats, again] =
  ['.rows', '.hand', '.verdict', '.bars', '.stats', '.text-button'].map((s) => box.querySelector(s));

// The first deal is always this one, because its best card isn't the obvious one.
let deal = { rows: [[8, 14, 19, 23, 26], [41, 45], [66], [88, 90, 93]], hand: [5, 28, 47, 70, 95, 103] };
// A card's points, by the rules of the game.
const points = (c) => (c === 55 ? 7 : c % 11 === 0 ? 5 : c % 10 === 0 ? 3 : c % 5 === 0 ? 2 : 1);
const worth = (row) => { const n = row.reduce((sum, c) => sum + points(c), 0); return `${n} point${n === 1 ? '' : 's'}`; };

let id = 0, worker = null;

function newDeal() {
  const deck = Array.from({ length: 104 }, (_, i) => i + 1);
  for (let i = 103; i; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const up = (a, b) => a - b;
  const lengths = [5, 3, 2, 1].sort(() => Math.random() - 0.5);
  return { rows: lengths.map((n) => deck.splice(0, n).sort(up)), hand: deck.splice(0, 6).sort(up) };
}

function show() {
  rowsEl.innerHTML = deal.rows.map((row, i) => `<li aria-label="Row ${i + 1}: ${row.join(', ')}. Worth ${worth(row)}.">${
    Array.from({ length: 6 }, (_, k) => (row[k] ? `<span class="card" aria-hidden="true">${row[k]}</span>` : `<span class="gap${k === 5 ? ' last' : ''}" aria-hidden="true"></span>`)).join('')}<span class="worth" aria-hidden="true">${worth(row)}</span></li>`).join('');
  handEl.innerHTML = deal.hand.map((c) => `<button type="button" aria-pressed="false" aria-label="Play ${c}">${c}</button>`).join('');
  verdict.textContent = 'Pick a card to play.';
  bars.hidden = true;
  stats.textContent = '';
}

function failed() {
  verdict.textContent = 'The solver couldn’t start in this browser. You can still play the full game from the Take 5 project below.';
  again.hidden = true;
}

function play(button) {
  const mine = Number(button.textContent);
  handEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  button.setAttribute('aria-pressed', 'true');
  verdict.textContent = 'Playing out the rest of the round…';
  try {
    if (!worker) {
      worker = new Worker(new URL('./solver-worker.js', import.meta.url), { type: 'module' });
      worker.onerror = failed;
      worker.onmessage = ({ data }) => { if (data.id === id) answer(data); };
    }
    id += 1;
    worker.mine = mine;
    worker.postMessage({ id, ...deal });
  } catch { failed(); }
}

function answer({ best, cards, rounds, ms }) {
  const { mine } = worker;
  const cost = Object.fromEntries(cards.map((c) => [c.card, c.points]));
  const gap = cost[mine] - cost[best];
  verdict.textContent = mine === best
    ? `Same choice. It also plays ${best}.`
    : gap < 0.05
      ? `Too close to call: ${mine} and ${best} cost about the same.`
      : `It plays ${best}. On average your ${mine} costs ${gap.toFixed(1)} more points.`;
  const most = Math.max(...cards.map((c) => c.points), 0.1);
  bars.innerHTML = [...cards].sort((a, b) => a.points - b.points).map((c) =>
    `<li class="${c.card === best ? 'pick' : ''}"><span>${c.card}</span><i style="width:${Math.max(1, (c.points / most) * 100)}%"></i><b>${c.points.toFixed(1)}</b></li>`).join('');
  bars.hidden = false;
  stats.textContent = `Points each card is expected to cost. ${rounds.toLocaleString('en-US')} rounds simulated on your device in ${Math.max(1, Math.round(ms))} ms.`;
}

handEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) play(b); });
again.addEventListener('click', () => { id += 1; deal = newDeal(); show(); handEl.querySelector('button').focus({ preventScroll: true }); });
show();
box.hidden = false;
