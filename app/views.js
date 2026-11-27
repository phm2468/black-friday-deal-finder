// Rendering for the Black Friday Deal Finder: turns deal records into cards.
// A card shows everything a shopper needs to act: the product, the store, the
// sale price beside the usual price, the discount computed from those two
// prices, an honest verdict light with the evidence for it, the source the
// price was read in, when it was checked, and a link out to the store.

import { CHECKED_LABEL, VERDICTS } from './data.js';

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function dealCard(deal) {
  const card = el('article', 'card');

  const top = el('div', 'card-top');
  const pct = discountPct(deal);
  top.appendChild(el('span', 'badge', '-' + pct + '%'));
  const verdict = VERDICTS[deal.verdict];
  const light = el('span', 'verdict verdict-' + deal.verdict);
  light.appendChild(el('span', 'dot'));
  light.appendChild(el('span', '', verdict.label));
  light.title = verdict.hint;
  top.appendChild(light);
  card.appendChild(top);

  card.appendChild(el('h3', 'product', deal.name));

  const meta = el('p', 'meta');
  meta.appendChild(el('span', 'store', deal.store));
  meta.appendChild(el('span', 'sep', ' · '));
  meta.appendChild(el('span', 'category', deal.category));
  card.appendChild(meta);

  const prices = el('p', 'prices');
  prices.appendChild(el('span', 'now', money(deal.price)));
  prices.appendChild(el('span', 'was', money(deal.was)));
  prices.appendChild(el('span', 'save', 'Save ' + money(deal.was - deal.price)));
  card.appendChild(prices);

  card.appendChild(el('p', 'basis', deal.basis));

  const foot = el('div', 'card-foot');
  const link = el('a', 'go', 'See it at ' + deal.store + ' →');
  link.href = deal.url;
  link.target = '_blank';
  link.rel = 'noopener';
  foot.appendChild(link);
  card.appendChild(foot);

  const proof = el('p', 'proof', CHECKED_LABEL + ' · Source: ' + deal.source);
  card.appendChild(proof);

  return card;
}

export function renderDeals(container, deals) {
  container.textContent = '';
  for (const deal of deals) container.appendChild(dealCard(deal));
}
