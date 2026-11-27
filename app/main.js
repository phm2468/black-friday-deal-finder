// Deal-finder behaviour: search, category / store / discount filters and
// sorting over the local deal data. Everything runs in the page from its own
// files; nothing is fetched. The starting filter state can ride in the URL
// query (for example ?discount=40 or ?category=Gaming), so a filtered view
// can be bookmarked or shared.

import { DEALS } from './data.js';
import { discountPct, renderDeals } from './views.js';

const state = { q: '', category: 'all', store: 'all', discount: 0, sort: 'discount' };

const grid = document.getElementById('grid');
const count = document.getElementById('count');
const empty = document.getElementById('empty');

function fillSelect(id, values) {
  const select = document.getElementById(id);
  for (const value of values) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  }
}

function visibleDeals() {
  const q = state.q.trim().toLowerCase();
  const list = DEALS.filter((deal) => {
    if (state.category !== 'all' && deal.category !== state.category) return false;
    if (state.store !== 'all' && deal.store !== state.store) return false;
    if (discountPct(deal) < state.discount) return false;
    if (q && !(deal.name + ' ' + deal.store + ' ' + deal.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const rank = { low: 0, strong: 1, good: 2, ordinary: 3 };
  if (state.sort === 'discount') list.sort((a, b) => discountPct(b) - discountPct(a));
  if (state.sort === 'price') list.sort((a, b) => a.price - b.price);
  if (state.sort === 'verdict') list.sort((a, b) => rank[a.verdict] - rank[b.verdict] || discountPct(b) - discountPct(a));
  return list;
}

function update() {
  const list = visibleDeals();
  renderDeals(grid, list);
  count.textContent = list.length + ' of ' + DEALS.length + ' deals';
  empty.hidden = list.length > 0;
}

function bind() {
  document.getElementById('search').addEventListener('input', (e) => { state.q = e.target.value; update(); });
  document.getElementById('category').addEventListener('change', (e) => { state.category = e.target.value; update(); });
  document.getElementById('store').addEventListener('change', (e) => { state.store = e.target.value; update(); });
  document.getElementById('discount').addEventListener('change', (e) => { state.discount = Number(e.target.value); update(); });
  document.getElementById('sort').addEventListener('change', (e) => { state.sort = e.target.value; update(); });
  document.getElementById('reset').addEventListener('click', () => {
    Object.assign(state, { q: '', category: 'all', store: 'all', discount: 0, sort: 'discount' });
    document.getElementById('search').value = '';
    document.getElementById('category').value = 'all';
    document.getElementById('store').value = 'all';
    document.getElementById('discount').value = '0';
    document.getElementById('sort').value = 'discount';
    update();
  });
}

function startFromQuery() {
  const params = new URLSearchParams(location.search);
  const category = params.get('category');
  const store = params.get('store');
  const discount = Number(params.get('discount'));
  if (category && DEALS.some((d) => d.category === category)) {
    state.category = category;
    document.getElementById('category').value = category;
  }
  if (store && DEALS.some((d) => d.store === store)) {
    state.store = store;
    document.getElementById('store').value = store;
  }
  if (discount > 0) {
    state.discount = discount;
    const select = document.getElementById('discount');
    if ([...select.options].some((o) => Number(o.value) === discount)) select.value = String(discount);
  }
}

fillSelect('category', [...new Set(DEALS.map((d) => d.category))]);
fillSelect('store', [...new Set(DEALS.map((d) => d.store))]);
bind();
startFromQuery();
update();
