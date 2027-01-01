// Общее для всех страниц: меню, появление блоков, формы в WhatsApp
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
function setMenu(open) {
  burger.setAttribute('aria-expanded', open);
  menu.classList.toggle('open', open);
}
if (burger) {                                   // на главной меню нет: там сами карточки
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', e => { if (!e.target.closest('header') || e.target.closest('#menu a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
}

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

// Телефон: в поле остаются только цифры. +7 (701) 123-45-67, у других стран + и цифры подряд
const english = document.documentElement.lang === 'en';
function phoneMask(text, pasted) {
  text = text.slice(Math.max(0, text.lastIndexOf('+')));        // номер с плюсом вставили после готового +7
  let plus = text.startsWith('+'), d = text.replace(/\D/g, '');
  if (!plus && d.startsWith('00')) { plus = true; d = d.slice(2); }
  if (!plus && !english && pasted && d.length === 10) d = '7' + d;      // 701 123 45 67
  if (!plus && !english && d[0] === '8') d = '7' + d.slice(1);          // 8 701 123 45 67
  if (!d) return plus ? '+' : '';
  if (d[0] !== '7') return '+' + d.slice(0, 15);
  let n = d.slice(1);
  // После готового +7 набрали ещё раз 8 или 7: кодов 770, 772, 773, 774 и 779 нет, значит, первая цифра лишняя
  if (n[0] === '8' || /^77[02349]/.test(n) || (pasted && n.length === 11 && n[0] === '7')) n = n.slice(1);
  const [, code, a, b, c] = n.match(/^(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})/);
  return '+7' + (code && ` (${code}`) + (a && `) ${a}`) + (b && `-${b}`) + (c && `-${c}`);
}
document.querySelectorAll('input[type=tel]').forEach(field => {
  let before = '';
  field.addEventListener('focus', () => { if (!field.value && !english) field.value = before = '+7'; });
  field.addEventListener('blur', () => { if (/^\+7?$/.test(field.value)) field.value = before = ''; });
  field.addEventListener('input', () => {
    const { value, selectionStart: at } = field;
    const left = value.slice(0, at).replace(/\D/g, '').length, end = at === value.length;
    field.value = before = phoneMask(value, value.length - before.length > 1);
    if (end) return;
    let i = 0;                                                  // правят в середине: курсор остаётся у той же цифры
    for (let n = 0; i < field.value.length && n < left; i++) if (/\d/.test(field.value[i])) n++;
    field.setSelectionRange(i, i);
  });
});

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

// Звонки, карта и заявки для админки; само посещение считает скрипт в начале страницы (counter в build.mjs). Работает только на своём сервере: на демо и в файлах с диска адреса /api нет
const ours = /^https?:$/.test(location.protocol) && !location.hostname.endsWith('github.io');
const page = (location.pathname.replace(/(index)?\.html$/, '') || '/').slice(0, 120);
const send = (url, data) => ours && navigator.sendBeacon?.(url, new Blob([JSON.stringify(data)], { type: 'application/json' }));
const hit = type => send('/api/hit', { type, page, lang: document.documentElement.lang, from: document.referrer.slice(0, 300) });
document.addEventListener('click', e => {
  const href = e.target.closest('a')?.getAttribute('href') ?? '';
  if (href.startsWith('tel:')) hit('call');
  if (href.endsWith('.kmz')) hit('map');
});
