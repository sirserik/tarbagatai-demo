// Логотип на главной слегка поворачивается за мышкой
const logo = document.querySelector('.logo');
if (logo && !calm && matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', e => {
    logo.style.setProperty('--ry', `${(e.clientX / innerWidth - .5) * 18}deg`);
    logo.style.setProperty('--rx', `${(.5 - e.clientY / innerHeight) * 14}deg`);
  });
}

// Кнопки «Обсудить задачу» открывают окно заявки
const ask = document.getElementById('ask');
document.querySelectorAll('[data-ask]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.ask) ask.querySelector('textarea').value = b.dataset.ask;   // карточка услуги подставляет своё название
  ask.showModal();
}));

// Плашка «Лицензия…» открывает окно с документом
const doc = document.getElementById('doc');
if (doc) {
  document.querySelector('[data-doc]').addEventListener('click', () => { doc.showModal(); doc.querySelector('div').scrollTop = 0; });
  // Страницы лицензии качаем заранее, когда сама страница уже загрузилась: по нажатию они готовы сразу
  const preload = () => doc.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
  if (document.readyState === 'complete') preload(); else addEventListener('load', preload);
}

// Текущее направление в ленте всегда на виду
const tab = document.querySelector('.tabs [aria-current]');
if (tab) tab.parentElement.scrollLeft = tab.offsetLeft - 20;

// Шапка главной как тонкое стекло, пока страница не прокручена
const bar = document.querySelector('.home .top');
if (bar) {
  const mark = () => bar.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', mark, { passive: true }); mark();
}
