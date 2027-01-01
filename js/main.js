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
