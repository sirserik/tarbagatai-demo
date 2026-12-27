// Слайдер: стрелки, точки, свайп, клавиши и автосмена до первого действия
const hero = document.querySelector('.hero');
const slides = [...document.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('[data-to]')];
let now = 0;
function show(i) {
  now = (i + slides.length) % slides.length;
  hero.dataset.slide = now;
  slides.forEach((s, k) => { s.inert = k !== now; });
  dots.forEach((d, k) => { if (k === now) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
}
// Фоны второго и третьего слайда грузятся после всей страницы, чтобы не задерживать первый экран
const bgs = [...document.querySelectorAll('.bg')];
const loadBgs = () => bgs.forEach(b => { if (b.dataset.srcset) { b.srcset = b.dataset.srcset; delete b.dataset.srcset; } });
if (document.readyState === 'complete') loadBgs(); else addEventListener('load', loadBgs);
const ready = i => { const b = bgs[i % bgs.length]; return b.currentSrc && b.complete; };
const auto = calm ? 0 : setInterval(() => { if (!hero.matches(':hover') && scrollY < innerHeight / 2 && ready(now + 1)) show(now + 1); }, 6000);
const manual = i => { clearInterval(auto); loadBgs(); show(i); };
document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => manual(now + Number(b.dataset.step))));
dots.forEach(d => d.addEventListener('click', () => manual(Number(d.dataset.to))));
document.querySelector('.arrows').addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') manual(now - 1);
  if (e.key === 'ArrowRight') manual(now + 1);
});
let startX = 0, startY = 0;
hero.addEventListener('touchstart', e => { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
hero.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) manual(now + (dx < 0 ? 1 : -1));
});

// Фото чуть сдвигается за мышкой
if (!calm && matchMedia('(hover: hover)').matches) hero.addEventListener('pointermove', e => {
  hero.style.setProperty('--px', `${(.5 - e.clientX / innerWidth) * 1.6}%`);
  hero.style.setProperty('--turn', `${(e.clientX / innerWidth - .5) * 22}deg`);
  hero.style.setProperty('--py', `${(.5 - e.clientY / innerHeight) * 1.6}%`);
});

// В меню подсвечен раздел, который сейчас на экране
const links = [...document.querySelectorAll('.menu nav a')];
const spy = new IntersectionObserver(list => list.forEach(s => {
  links.find(a => a.hash === '#' + s.target.id)?.classList.toggle('now', s.isIntersecting);
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section').forEach(s => spy.observe(s));

// Выбор тура: щелчок по карточке отмечает её и добавляет тур в сообщение WhatsApp
const request = document.querySelector('form[data-wa]');
const hello = request.dataset.hello;
const cards = [...document.querySelectorAll('.tours article')];
cards.forEach(c => c.addEventListener('click', () => {
  cards.forEach(x => x.classList.toggle('chosen', x === c));
  request.dataset.tour = c.querySelector('[data-tour]').dataset.tour;
  request.dataset.hello = `${hello}\n${request.dataset.tourLabel}: ${c.querySelector('[data-tour]').dataset.tour}`;
}));

// Просмотр фото
const view = document.querySelector('.view');
const pics = [...document.querySelectorAll('.gallery img')];
let pic = 0;
function open(i) {
  pic = (i + pics.length) % pics.length;
  view.querySelector('img').src = pics[pic].src;
  view.querySelector('img').alt = pics[pic].alt;
  view.querySelector('p').textContent = `${pics[pic].alt} — ${pic + 1} / ${pics.length}`;
  if (!view.open) view.showModal();
}
pics.forEach((p, i) => p.parentElement.addEventListener('click', () => open(i)));
view.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => open(pic + Number(b.dataset.go))));
view.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') open(pic - 1);
  if (e.key === 'ArrowRight') open(pic + 1);
});
