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

// Главная: фон — полотно флага. Видеокарта рисует ткань, солнце и орнамент, складки и края гнутся от ветра
const flag = document.querySelector('.home main');
if (flag) {
  const c = document.createElement('canvas'), gl = c.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (gl) {
    const prog = gl.createProgram();
    const shader = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s); };
    shader(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }');
    shader(gl.FRAGMENT_SHADER, `precision highp float;
      uniform vec2 size; uniform float t, folds, amp, dpr; uniform vec4 edge; uniform vec3 sun, band; uniform sampler2D pattern;
      float fold(float p, float drop) {           // складка: свет плавно нарастает к гребню и обрывается за ним
        float u = fract(p / 6.2832);
        return smoothstep(0., .8, u) * (1. - smoothstep(1. - drop, 1., u));
      }
      void main() {
        vec2 px = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr, q = px / size;   // точка экрана, ось y вниз
        // изгиб полотна: слева, у древка, слабее, к свободному краю сильнее
        px += amp * (.35 + .65 * q.x) * vec2(sin(q.y * 7. + q.x * 2. - t * 1.7), sin(q.x * folds * .8 - q.y * 1.5 - t * 1.9) + .4 * sin(q.x * folds * 1.4 - t * 2.6));
        vec2 d = min(px - edge.xy, edge.zw - px);  // edge: левый, верхний, правый и нижний край полотна
        float inside = min(d.x, d.y), body = smoothstep(-.7, .7, inside);
        // ткань и солнце
        float r = distance(px, sun.xy) / sun.z;
        vec3 col = mix(vec3(.969, .914, .643), vec3(.839, .875, .663), smoothstep(0., .13, r));
        col = mix(col, vec3(.525, .804, .741), smoothstep(.13, .27, r));
        col = mix(col, vec3(.051, .69, .804), smoothstep(.27, .46, r));
        // орнамент по бокам; band: отступ от края, ширина, высота
        if (band.y > 0.) {
          vec2 o = vec2((min(px.x - edge.x, edge.z - px.x) - band.x) / band.y, (px.y - edge.y - band.x) / band.z);
          if (o.x > 0. && o.x < 1. && o.y > 0. && o.y < 1. && d.y > band.x) { vec4 k = texture2D(pattern, o); col = col * (1. - k.a * .9) + k.rgb * .9; }
        }
        col += .035 * sin((px.x + px.y) * 1.5) * sin((px.x - px.y) * 1.5);   // плетение
        // складки: волны бегут от левого края к правому и лежат наискосок
        float y = 1. - q.y, bend = .9 * sin(y * 3.1 + t * .5) + .7 * sin(q.x * 3.7 - y * 2. - t * .4);
        float a = q.x * folds + y * folds * .55 - t * 1.5 + bend;
        float b = q.x * folds * .62 + y * folds * .8 - t * 1.1 - bend * 1.2 + 2.;
        float thin = .5 + .5 * sin(y * 4. - q.x * 3. + t * .6);   // гребень то острый, то мягкий
        float light = .62 * fold(a, mix(.09, .4, thin)) + .38 * fold(b, mix(.35, .1, thin));
        float shine = smoothstep(.5, .95, light) * .5, shade = (1. - smoothstep(0., .5, light)) * .55;
        col = mix(mix(col, vec3(0., .2, .3), shade), vec3(.62, .97, 1.), shine);
        col += .12 * (1. - smoothstep(0., 3., inside));             // светлая кромка
        float shadow = .22 * smoothstep(-14., 0., inside);          // тень полотна на небе
        gl_FragColor = vec4(mix(vec3(0., .25, .38) * shadow, col, body), mix(shadow, 1., body));
      }`);
    gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    const set = (name, ...v) => gl['uniform' + v.length + 'f'](gl.getUniformLocation(prog, name), ...v);
    const logoBox = document.querySelector('.logo'), bar = document.querySelector('.top'), ornament = new Image();
    let W, H, sunY, sunR, woven = false;
    const draw = ms => { set('t', ms / 1000); set('sun', W / 2, sunY - scrollY, sunR); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const fit = () => {
      W = c.clientWidth; H = c.clientHeight;
      const small = W < 761, amp = small ? 6 : Math.min(18, W * .011), gap = amp * 1.1, dpr = Math.min(devicePixelRatio, 1.5);
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); gl.viewport(0, 0, c.width, c.height);
      set('size', W, H); set('dpr', dpr); set('folds', small ? 8 : 15); set('amp', amp);
      set('edge', gap, bar.offsetHeight + gap, W - gap, H - gap);
      sunY = logoBox.getBoundingClientRect().top + scrollY + logoBox.offsetHeight / 2; sunR = Math.hypot(W / 2, H * .7);
      const wide = woven && getComputedStyle(flag, '::before').display !== 'none' ? W * .023 : 0;   // на узком экране орнамента нет
      set('band', W * .006, wide, wide * ornament.naturalHeight / ornament.naturalWidth);
      if (wide) weave(wide * dpr);
      draw(performance.now());
    };
    const weave = w => {   // орнамент в точный размер, чтобы узор был чётким
      const o = document.createElement('canvas'); o.width = Math.ceil(w); o.height = Math.min(4096, Math.ceil(w * ornament.naturalHeight / ornament.naturalWidth));
      o.getContext('2d').drawImage(ornament, 0, 0, o.width, o.height);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o);
      for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    };
    c.className = 'flag'; c.setAttribute('aria-hidden', 'true'); flag.prepend(c); document.body.classList.add('waving');
    fit(); addEventListener('resize', fit); addEventListener('load', fit);
    ornament.onload = () => { woven = true; try { fit(); } catch { woven = false; fit(); } };   // при открытии файлом Safari не даёт читать картинку: тогда полотно без орнамента
    ornament.src = getComputedStyle(flag, '::before').backgroundImage.slice(5, -2);
    let last = 0;
    const loop = ms => { if (ms - last > 30) { last = ms; draw(ms); } requestAnimationFrame(loop); };
    if (calm) addEventListener('scroll', () => draw(0)); else requestAnimationFrame(loop);
  }
}
