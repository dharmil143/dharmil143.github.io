// Illustration of two independent layers of tenant isolation, with made-up rows.
const ROWS = [['Sharma Traders', 'Plywood 18 mm', '₹1,850'], ['Sharma Traders', 'Door closer', '₹640'], ['Patel Hardware', 'Plywood 18 mm', '₹1,790'], ['Patel Hardware', 'Hinge 4 in', '₹85']];
const box = document.querySelector('#tenancy');
const app = box.querySelector('[name=app]'), db = box.querySelector('[name=db]');
function show() {
  const safe = app.checked || db.checked;
  box.querySelector('tbody').innerHTML = ROWS.filter((r) => !safe || r[0] === 'Sharma Traders')
    .map((r) => `<tr class="${r[0] === 'Sharma Traders' ? '' : 'leak'}">${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('');
  box.querySelector('.result').textContent = app.checked && db.checked
    ? 'Both layers are on. Sharma Traders sees only its own products.'
    : app.checked ? 'The app’s filter still holds, but one forgotten filter would now be a leak.'
      : db.checked ? 'The app forgot its filter, and the database still returned only Sharma Traders’ rows.'
        : 'Both layers are off: Sharma Traders can read Patel Hardware’s rates.';
}
box.addEventListener('change', show);
show();
box.hidden = false;
