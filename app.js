const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const photo = id => `https://images.unsplash.com/photo-${id}?w=200&h=200&q=75&fit=crop`;
// diet: v vegetarian, vg vegan, gf no gluten, nf no nuts
const MENU = [
  { id: 1, part: 'To start', name: 'Charred leaf salad', price: 12, diet: ['v', 'vg', 'gf'], text: 'Smoked greens, red onion, walnuts, sherry dressing.', img: '1540189549336-e6e99c3679fe' },
  { id: 2, part: 'To start', name: 'Flame flatbread', price: 9, diet: ['v', 'nf'], text: 'Cultured butter, sea salt, rosemary.' },
  { id: 3, part: 'To start', name: 'Ember beets', price: 11, diet: ['v', 'vg', 'gf', 'nf'], text: 'Roasted in the coals, orange, dill.' },
  { id: 4, part: 'From the fire', name: 'Oak-smoked ribs', price: 28, diet: ['gf', 'nf'], text: 'Twelve hours over oak, pickles, burnt honey.', img: '1544025162-d76694265947' },
  { id: 5, part: 'From the fire', name: 'Grilled salmon', price: 26, diet: ['gf', 'nf'], text: 'Cucumber salsa, charred lemon.', img: '1467003909585-2f8a72700288' },
  { id: 6, part: 'From the fire', name: 'Smoked mushroom tagliatelle', price: 22, diet: ['v', 'nf'], text: 'Fresh pasta, aged cheese, thyme.', img: '1551183053-bf91a1d81141' },
  { id: 7, part: 'From the fire', name: 'Whole roast cauliflower', price: 19, diet: ['v', 'vg', 'gf'], text: 'Almond cream, chilli, herbs.' },
  { id: 8, part: 'To finish', name: 'Burnt caramel sundae', price: 9, diet: ['v', 'nf'], text: 'Vanilla ice cream, wafer, salted caramel.', img: '1551024506-0bccd828d307' },
  { id: 9, part: 'To finish', name: 'Grilled peaches', price: 8, diet: ['v', 'vg', 'gf', 'nf'], text: 'Brown sugar, lime, mint.' },
  { id: 10, menu: 'Weekend lunch', part: 'Weekend lunch', name: 'Fire-baked eggs', price: 14, diet: ['v', 'nf'], text: 'Tomato, peppers, herbs, grilled bread.' },
  { id: 11, menu: 'Weekend lunch', part: 'Weekend lunch', name: 'Smoked rib roll', price: 16, diet: ['nf'], text: 'Pulled ribs, pickles, soft roll.' },
  { id: 12, menu: 'Weekend lunch', part: 'Weekend lunch', name: 'Coal-roast grain bowl', price: 13, diet: ['v', 'vg', 'nf'], text: 'Barley, beets, greens, lemon.' },
  { id: 13, menu: 'Drinks', part: 'Wine and cocktails', name: 'House red, glass', price: 9, diet: ['v', 'vg', 'gf', 'nf'], text: 'Soft and plummy. Served at cellar temperature.' },
  { id: 14, menu: 'Drinks', part: 'Wine and cocktails', name: 'Smoked old fashioned', price: 13, diet: ['v', 'vg', 'gf', 'nf'], text: 'Bourbon, burnt orange, oak smoke.' },
  { id: 15, menu: 'Drinks', part: 'Without alcohol', name: 'Charred lemonade', price: 6, diet: ['v', 'vg', 'gf', 'nf'], text: 'Grilled lemons, thyme syrup, soda.' },
];
const DIET = { v: 'Vegetarian', vg: 'Vegan', gf: 'No gluten', nf: 'No nuts' };
// Opening hours by weekday, Sunday first. null means closed.
const HOURS = [[12, 21], null, [17, 22], [17, 22], [17, 22], [12, 23], [12, 23]];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const diets = new Set(), order = new Map();
let split = 2, slot = '', menu = 'Dinner';
const clock = h => `${h % 12 || 12}${h >= 12 ? 'pm' : 'am'}`;

function drawMenu() {
  const list = MENU.filter(d => (d.menu || 'Dinner') === menu && [...diets].every(x => d.diet.includes(x)));
  $('#dishes').innerHTML = [...new Set(list.map(d => d.part))].map(part => `<h3>${part}</h3>${list.filter(d => d.part === part).map(d => `<div class="dish">${d.img ? `<img src="${photo(d.img)}" alt="" loading="lazy">` : '<span class="noimg"></span>'}<div><p><b>${d.name}</b></p><p>${d.text}</p><p class="tags">${d.diet.map(x => DIET[x]).join(', ')}</p></div><div class="price">${money(d.price)}<button class="btn" data-add="${d.id}">Add</button></div></div>`).join('')}`).join('') || '<p>No dish meets all of those. Remove one filter, or tell us in your booking and the kitchen will adapt.</p>';
}
function totals() {
  const sub = [...order].reduce((t, [id, n]) => t + MENU.find(d => d.id === id).price * n, 0);
  return { sub, tax: sub * .08, total: sub * 1.08 };
}
function drawTable() {
  const t = totals();
  $('#table').innerHTML = '<h3>Your table</h3>' + (!order.size ? '<p>Nothing added yet. Select Add on any dish.</p>' :
    [...order].map(([id, n]) => `<div class="line"><span>${n} × ${MENU.find(d => d.id === id).name}</span><button data-remove="${id}" aria-label="Remove one">−</button></div>`).join('')
    + `<p>With about 8% tax<br><span class="big">${money(t.total)}</span></p><label>Split between<select id="split">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option ${n === split ? 'selected' : ''}>${n}</option>`).join('')}</select></label><p><b>${money(t.total / split)}</b> each, before tip</p><a class="btn primary" href="#book">Reserve with these dishes</a>`);
}
function drawSlots() {
  const f = $('#booking').elements, date = new Date(f.day.value + 'T00:00'), hours = HOURS[date.getDay()];
  if (!f.day.value || !hours) { slot = ''; $('#slots').innerHTML = `<p class="muted">${f.day.value ? 'We are closed on Mondays. Choose another day.' : 'Choose a day.'}</p>`; return; }
  const times = [];
  for (let h = hours[0]; h < hours[1] - 1; h++) times.push(`${h}:00`, `${h}:30`);
  $('#slots').innerHTML = times.map((time, i) => {
    // Made-up availability that stays the same for a given day, time and party size.
    const past = new Date(`${f.day.value}T${time.padStart(5, '0')}`) < new Date();
    const full = past || (date.getDate() * 7 + i * 5 + Number(f.guests.value)) % 6 === 0;
    if (full && slot === time) slot = '';
    return `<button type="button" data-slot="${time}" ${full ? 'disabled' : ''} aria-pressed="${slot === time}">${time}</button>`;
  }).join('');
}
function quote() {
  const f = $('#event').elements, limit = { 0: 30, 400: 50, 1500: 80 }[f.space.value], guests = Number(f.guests.value);
  $('#guestOut').textContent = guests;
  const total = guests * (Number(f.food.value) + (f.drinks.checked ? 30 : 0)) + Number(f.space.value);
  $('#quote').innerHTML = guests > limit ? `That space holds ${limit}. Choose a larger space or fewer guests.` : `<span class="big">${money(total)}</span><br><span class="muted">About ${money(total / guests)} each, before tax and service.</span>`;
  return { guests, total, ok: guests <= limit };
}
function hours() {
  const now = new Date(), today = now.getDay(), h = now.getHours() + now.getMinutes() / 60, span = HOURS[today];
  let text = span && h >= span[0] && h < span[1] ? `Open now until ${clock(span[1])}` : '';
  if (!text) for (let i = 0; i < 8; i++) {
    const d = (today + i) % 7;
    if (HOURS[d] && (i || h < HOURS[d][0])) { text = `Closed now. Opens ${i === 0 ? 'today' : i === 1 ? 'tomorrow' : DAYS[d]} at ${clock(HOURS[d][0])}`; break; }
  }
  $('#openNow').textContent = text;
  $('#hours').innerHTML = DAYS.map((d, i) => `<tr class="${i === today ? 'now' : ''}"><td>${d}</td><td>${HOURS[i] ? `${clock(HOURS[i][0])} to ${clock(HOURS[i][1])}` : 'Closed'}</td></tr>`).join('');
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-menu],[data-diet],[data-add],[data-remove],[data-slot]');
  if (!el) return;
  const d = el.dataset;
  if (d.menu) { menu = d.menu; document.querySelectorAll('[data-menu]').forEach(b => b.setAttribute('aria-pressed', b === el)); drawMenu(); }
  if (d.diet) { diets.has(d.diet) ? diets.delete(d.diet) : diets.add(d.diet); el.setAttribute('aria-pressed', diets.has(d.diet)); drawMenu(); }
  if (d.add) { order.set(Number(d.add), (order.get(Number(d.add)) || 0) + 1); drawTable(); el.textContent = 'Added'; setTimeout(() => (el.textContent = 'Add'), 900); }
  if (d.remove) { const id = Number(d.remove); order.get(id) > 1 ? order.set(id, order.get(id) - 1) : order.delete(id); drawTable(); }
  if (d.slot) { slot = d.slot; drawSlots(); }
});
document.addEventListener('change', e => { if (e.target.id === 'split') { split = Number(e.target.value); drawTable(); } });
$('#booking').addEventListener('change', drawSlots);
$('#booking').addEventListener('submit', e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  if (!slot) { $('#bookResult').textContent = 'Choose a time to finish your booking.'; return; }
  const dishes = order.size ? ` Your dishes (${money(totals().total)}) are noted.` : '';
  $('#bookResult').innerHTML = `<b>Table for ${esc(f.guests)} on ${esc(f.day)} at ${esc(slot)}, ${esc(f.name)}.</b>${dishes} This is a demo, so nothing was booked or sent.`;
});
$('#event').addEventListener('input', quote);
$('#event').addEventListener('submit', e => {
  e.preventDefault();
  if (!quote().ok) return;
  $('#quote').innerHTML += '<br><b>Request noted. This is a demo, so nothing was sent.</b>';
});

function drawGift() {
  const f = $('#gift').elements;
  $('#giftCard').innerHTML = `<b>Ember &amp; Salt</b><span class="big">${money(f.amount.value)}</span><span>For ${esc(f.to.value || 'someone good')}</span><i>${esc(f.msg.value)}</i>`;
}
$('#gift').addEventListener('input', drawGift);
$('#gift').addEventListener('submit', e => { e.preventDefault(); $('#giftResult').textContent = 'Request noted. This is a demo, so no card was sold and nothing was sent.'; });
drawGift();

const booking = $('#booking').elements;
booking.guests.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option ${n === 2 ? 'selected' : ''}>${n}</option>`).join('');
booking.day.min = new Date().toLocaleDateString('en-CA');
let next = new Date(Date.now() + 864e5);
if (!HOURS[next.getDay()]) next = new Date(Date.now() + 2 * 864e5);
booking.day.value = next.toLocaleDateString('en-CA');
drawMenu(); drawTable(); drawSlots(); quote(); hours();
