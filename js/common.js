// Общее для всех страниц: меню, появление блоков, формы в WhatsApp
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
function setMenu(open) {
  burger.setAttribute('aria-expanded', open);
  menu.classList.toggle('open', open);
}
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', e => { if (!e.target.closest('header') || e.target.closest('#menu a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Блоки появляются, когда до них долистали
const blocks = document.querySelectorAll('.services li, .steps li, .cta, .others a, .tours article, .gallery button, main h2, .intro, .emblem');
const seen = new IntersectionObserver(list => list.forEach(item => {
  if (!item.isIntersecting) return;
  item.target.classList.add('seen');
  seen.unobserve(item.target);
}), { rootMargin: '0px 0px -6% 0px' });
blocks.forEach(el => {
  el.classList.add('reveal');
  el.style.setProperty('--i', [...el.parentElement.children].indexOf(el) % 4);
  seen.observe(el);
});

// Окна: закрыть крестиком или щелчком мимо
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => {
  if (e.target === d || e.target.closest('[data-close]')) d.close();
}));

// Заявка: собираем поля в текст и открываем WhatsApp
document.querySelectorAll('form[data-wa]').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const lines = [form.dataset.hello], fields = {};
  for (const label of form.querySelectorAll('label')) {
    const field = label.querySelector('input, select, textarea');
    if (!field.value.trim()) continue;
    fields[field.name] = field.value.trim();
    lines.push(`${label.firstChild.textContent.trim()}: ${field.value.trim()}`);
  }
  send('/api/request', { page, lang: document.documentElement.lang, tour: form.dataset.tour ?? '', ...fields });
  location.href = `https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(lines.join('\n'))}`;
}));

// Посещения и заявки для админки. Работает только на своём сервере: на демо и в файлах с диска адреса /api нет
const ours = /^https?:$/.test(location.protocol) && !location.hostname.endsWith('github.io');
const page = (location.pathname.replace(/(index)?\.html$/, '') || '/').slice(0, 120);
const send = (url, data) => ours && navigator.sendBeacon?.(url, new Blob([JSON.stringify(data)], { type: 'application/json' }));
const hit = type => send('/api/hit', { type, page, lang: document.documentElement.lang, from: document.referrer.slice(0, 300) });
hit('view');
document.addEventListener('click', e => {
  const href = e.target.closest('a')?.getAttribute('href') ?? '';
  if (href.startsWith('tel:')) hit('call');
  if (href.endsWith('.kmz')) hit('map');
});
