const plot = document.querySelector('#plot');
const pathGroup = document.querySelector('#path');
const contourGroup = document.querySelector('#contours');

function shape(parent, type, attributes) {
  const item = document.createElementNS(plot.namespaceURI, type);
  for (const [name, value] of Object.entries(attributes)) item.setAttribute(name, value);
  parent.append(item);
  return item;
}

// In rotated coordinates, f(u,v) = (u² + 5v²)/2.
for (let r = 24; r <= 640; r += 24) {
  shape(contourGroup, 'ellipse', {
    rx: r, ry: r / Math.sqrt(5), opacity: 0.9 / (1 + r / 220), 'stroke-width': 1.35
  });
}
const angle = -32 * Math.PI / 180;
const c = Math.cos(angle), s = Math.sin(angle);
const algorithm = document.querySelector('#algorithm');
const steps = document.querySelector('#steps');
function solve(method, x, y) {
  let u = (x - 324) * c + (y - 206) * s;
  let v = -(x - 324) * s + (y - 206) * c;
  const points = [[x, y]];
  let du = 0, dv = 0, previousNorm2 = 0;
  for (let i = 0; i < 100 && Math.hypot(u, v) > 1; i++) {
    const gu = u, gv = 5 * v;
    if (method === 'gradient') {
      u -= 0.32 * gu;
      v -= 0.32 * gv;
    } else if (method === 'momentum') {
      du = 0.35 * du - 0.24 * gu;
      dv = 0.35 * dv - 0.24 * gv;
      u += du;
      v += dv;
    } else if (method === 'coordinate') {
      // Alternate horizontal and vertical line minimizations in plot coordinates.
      const [a, b] = i % 2 === 0 ? [c, -s] : [s, c];
      const distance = -(gu * a + gv * b) / (a * a + 5 * b * b);
      u += distance * a;
      v += distance * b;
    } else if (method === 'conjugate') {
      const norm2 = gu * gu + gv * gv;
      const beta = i === 0 ? 0 : norm2 / previousNorm2;
      du = -gu + beta * du;
      dv = -gv + beta * dv;
      const alpha = -(gu * du + gv * dv) / (du * du + 5 * dv * dv);
      u += alpha * du;
      v += alpha * dv;
      previousNorm2 = norm2;
    } else if (method === 'newton') {
      // The Hessian in these coordinates is diag(1, 5).
      u -= gu;
      v -= gv / 5;
    }
    points.push([324 + c * u - s * v, 206 + s * u + c * v]);
  }
  return points;
}
let paths;
function setStart(x, y) {
  // Fit every trajectory in the same frame, even for starts near the edges.
  paths = Array.from(algorithm.options, option => solve(option.value, x, y));
  const scale = Math.max(1, ...paths.flat().map(([px, py]) =>
    Math.max((Math.abs(px - 270) + 8) / 270, (Math.abs(py - 200) + 8) / 200)));
  plot.setAttribute('viewBox', [270 * (1 - scale), 200 * (1 - scale), 540 * scale, 400 * scale].join(' '));
  draw();
}
function draw() {
  const points = paths[algorithm.selectedIndex];
  const count = points.length - 1;
  const unit = document.documentElement.lang === 'pt-BR' ? 'passo' : 'step';
  steps.value = count + ' ' + unit + (count === 1 ? '' : 's');
  pathGroup.replaceChildren();
  shape(pathGroup, 'polyline', {
    points: points.join(' '), stroke: '#f2b134', 'stroke-width': 3.6,
    'stroke-linejoin': 'round', fill: 'none'
  });
  for (const [i, [cx, cy]] of points.entries()) {
    if (Math.hypot(cx - 324, cy - 206) > 16)
      shape(pathGroup, 'circle', {cx, cy, r: i === 0 ? 7 : 4.7});
  }
}
const starts = [[80, 167], [460, 85], [115, 270], [298, 54], [480, 267]];
let index = 0;
setStart(...starts[0]);
algorithm.addEventListener('change', draw);
document.querySelector('#restart').onclick = () => {
  index = (index + 1) % starts.length;
  setStart(...starts[index]);
};
plot.addEventListener('click', event => {
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(plot.getScreenCTM().inverse());
  setStart(Math.max(10, Math.min(530, point.x)), Math.max(10, Math.min(390, point.y)));
});
plot.removeAttribute('hidden');
document.querySelector('figcaption').hidden = false;

const controls = document.querySelector('.lang');
const elements = document.querySelectorAll('[data-pt]');
for (const el of elements) el.dataset.en = el.textContent;
const englishTitle = document.title;
function setLanguage(pt) {
  document.documentElement.lang = pt ? 'pt-BR' : 'en';
  for (const el of elements) el.textContent = pt ? el.dataset.pt : el.dataset.en;
  draw();
  for (const button of controls.querySelectorAll('button'))
    button.setAttribute('aria-pressed', button.lang === document.documentElement.lang);
  document.title = pt ? 'ProMOX · Modelagem, Otimização, Controle e Simulação de Processos | FEI' : englishTitle;
}
for (const button of controls.querySelectorAll('button')) {
  button.onclick = () => {
    const pt = button.lang === 'pt-BR';
    setLanguage(pt);
    history.replaceState(null, '', (pt ? '?lang=pt' : location.pathname) + location.hash);
  };
}
setLanguage(new URLSearchParams(location.search).get('lang') === 'pt');
controls.hidden = false;
