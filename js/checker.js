// A simplified version of Grofit's message check, with made-up products and rates.
// The rule: the AI may only point at words in the message. Anything else is stopped here.
const MESSAGE = 'Need 18mm ply 8x4 10 sheet and door closer 4 pcs';
const CATALOG = {
  ply: { name: 'Plywood 18 mm, 8×4 ft', rate: 185000n, unit: 'sheets' },
  closer: { name: 'Door closer', rate: 64000n, unit: 'pcs' },
};
const PLY = { words: '18mm ply 8x4', product: 'ply', quantity: '10' };
const CLOSER = { words: 'door closer', product: 'closer', quantity: '4' };
const REPLIES = {
  right: [PLY, CLOSER],
  quantity: [{ ...PLY, quantity: '100' }, CLOSER],
  invented: [PLY, CLOSER, { words: 'wood glue 5kg', quantity: '2' }],
  price: [{ ...PLY, price: '950' }, CLOSER],
};

const words = MESSAGE.toLowerCase().split(/\s+/);
const inMessage = (text) => ` ${words.join(' ')} `.includes(` ${text.toLowerCase()} `);
const group = (n) => String(n).replace(/(\d)(?=(\d\d)+\d$)/g, '$1,');
const rupees = (paise) => `₹${group(paise / 100n)}.${String(paise % 100n).padStart(2, '0')}`;

const box = document.querySelector('#checker');
function show(reply) {
  let total = 0n, waiting = false;
  const lines = REPLIES[reply].map(({ words: said, product, quantity, price }) => {
    if (!inMessage(said)) return `<li class="stopped"><span class="item">${said}</span><span>Removed</span><span class="note">These words aren’t in the message.</span></li>`;
    const item = CATALOG[product];
    if (!words.includes(quantity)) {
      waiting = true;
      return `<li class="stopped ask"><span class="item">${item.name}</span><span>Quantity?</span><span class="note">The AI said ${quantity}, but the message doesn’t. A person has to enter it.</span></li>`;
    }
    const amount = item.rate * BigInt(quantity);
    total += amount;
    const note = price ? `The AI’s price of ₹${price} was ignored. Rates only come from the catalog.` : `${quantity} ${item.unit} at ${rupees(item.rate)}`;
    return `<li><span class="item">${item.name}</span><span class="money">${rupees(amount)}</span><span class="note">${note}</span></li>`;
  });
  box.querySelector('.lines').innerHTML = lines.join('');
  const gst = (total * 18n + 50n) / 100n;
  box.querySelector('.sums').innerHTML = waiting
    ? '<p class="sum total"><span>No total until the quantity is filled in</span></p>'
    : `<p class="sum"><span>GST 18%</span><span class="money">${rupees(gst)}</span></p><p class="sum total"><span>Total, rounded</span><span class="money">₹${group((total + gst + 50n) / 100n)}</span></p>`;
}
box.addEventListener('change', (e) => show(e.target.value));
show(box.querySelector('input:checked').value);
box.hidden = false;
