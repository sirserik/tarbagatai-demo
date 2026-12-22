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
const blocks = document.querySelectorAll('.services li, .steps li, .cta, .others a, .cols li, .tours article, .gallery button, main h2, .intro, .about img');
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
  const lines = [form.dataset.hello];
  for (const label of form.querySelectorAll('label')) {
    const field = label.querySelector('input, select, textarea');
    if (field.value.trim()) lines.push(`${label.firstChild.textContent.trim()}: ${field.value.trim()}`);
  }
  location.href = `https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(lines.join('\n'))}`;
}));
