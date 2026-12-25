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

// Текущее направление в ленте всегда на виду
const tab = document.querySelector('.tabs [aria-current]');
if (tab) tab.parentElement.scrollLeft = tab.offsetLeft - 20;

// Фон главной колышется, как флаг: видеокарта рисует поверх него свет и тень складок
const flag = document.querySelector('.home main');
if (flag) {
  const c = document.createElement('canvas'), gl = c.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (gl) {
    const shader = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s); };
    const prog = gl.createProgram();
    shader(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }');
    shader(gl.FRAGMENT_SHADER, `precision highp float; uniform vec2 size; uniform float t, folds;
      float cloth(vec2 q) {                       // высота ткани: волны бегут от левого края к правому
        float p = q.x * folds + q.y * 1.6 - t * 1.9 + .7 * sin(q.y * 2.6 + t * .8) + .5 * sin(q.x * 2.1 - t * .6);
        return .62 * sin(p) + .24 * sin(p * 1.9 + q.y * 2.2 + 1.3) + .3 * sin(p * .47 - t * .35);
      }
      void main() {
        vec2 q = gl_FragCoord.xy / size.y; q.x /= size.x / size.y;   // по ширине всегда от 0 до 1
        float s = (cloth(q + vec2(.004, .0015)) - cloth(q)) / .004 / folds;   // наклон ткани к свету
        s *= .55 + .45 * smoothstep(0., .35, q.x);                    // у древка ткань спокойнее
        gl_FragColor = s > 0. ? vec4(1.) * min(s * .36, .5) : vec4(0., .24, .4, 1.) * min(-s * .36, .46);
      }`);
    gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const set = (name, ...v) => gl['uniform' + v.length + 'f'](gl.getUniformLocation(prog, name), ...v);
    const draw = ms => { set('t', ms / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const fit = () => {   // рисуем втрое мельче экрана: складки мягкие, разницы не видно, а нагрузки почти нет
      c.width = Math.ceil(innerWidth / 3); c.height = Math.ceil(innerHeight / 3);
      gl.viewport(0, 0, c.width, c.height); set('size', c.width, c.height); set('folds', innerWidth < 761 ? 9 : 19); draw(performance.now());
    };
    c.className = 'flag'; c.setAttribute('aria-hidden', 'true'); flag.prepend(c); document.body.classList.add('waving');
    fit(); addEventListener('resize', fit);
    let last = 0;
    const loop = ms => { if (ms - last > 30) { last = ms; draw(ms); } requestAnimationFrame(loop); };
    if (!calm) requestAnimationFrame(loop);
  }
}
