import { $, clone, fill } from '../../js/core/dom.js';
import { allUsers, currentUser, deviceAccounts, switchTo } from '../../js/services/auth.js';
import { mailbox } from '../../js/services/mail.js';
import { planOf } from '../../js/services/plans.js';
import { openCompose } from '../compose/compose.js';

export function init() {
  const search = $('[data-search]', $('.contacts'));
  search.addEventListener('input', render);
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

function emailCount(email) {
  return mailbox().filter((message) => message.from === email || message.to.includes(email)).length;
}

function addBadge(card, text, ghost = false) {
  const badge = document.createElement('span');
  badge.className = ghost ? 'badge badge--ghost' : 'badge';
  badge.textContent = text;
  $('[data-badges]', card).append(badge);
}

function renderPerson(user, onDevice, me) {
  const card = clone('tpl-contact-person');
  fill(card, { name: user.name, email: user.email });
  const avatar = $('[data-avatar]', card);
  avatar.textContent = initials(user.name);
  avatar.style.setProperty('--c', user.color || 'var(--cyan)');

  const plan = planOf(user.email);
  const pill = $('[data-plan]', card);
  pill.classList.add(`plan-pill--${plan.id}`);
  pill.textContent = plan.name;

  if (user.email === me.email) addBadge(card, 'You');
  else {
    if (onDevice) addBadge(card, 'On this device', true);
    addBadge(card, `${emailCount(user.email)} emails`, true);
  }

  $('[data-act="write"]', card).addEventListener('click', () => {
    openCompose({ to: user.email });
  });

  const switchButton = $('[data-act="switch"]', card);
  if (!onDevice || user.email === me.email) switchButton.hidden = true;
  else switchButton.addEventListener('click', () => switchTo(user.email));

  return card;
}

export function render() {
  const root = $('.contacts');
  if (!root) return;

  const list = $('[data-list]', root);
  const query = $('[data-search]', root).value.trim().toLowerCase();
  const me = currentUser();
  const onDevice = new Set(deviceAccounts().map((user) => user.email));
  const people = allUsers();

  fill(root, { count: `${people.length} people on DevoriaMail` });
  list.replaceChildren();

  const filtered = people.filter((user) => `${user.name} ${user.email}`.toLowerCase().includes(query));
  filtered.forEach((user) => list.append(renderPerson(user, onDevice.has(user.email), me)));
  $('[data-empty]', root).hidden = filtered.length > 0;
}
