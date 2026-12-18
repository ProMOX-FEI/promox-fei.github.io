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
function draw(x, y) {
  let u = (x - 324) * c + (y - 206) * s;
  let v = -(x - 324) * s + (y - 206) * c;
  const points = [];
  // Gradient descent with step size 0.32 along the two principal axes.
  for (let i = 0; i < 20; i++) {
    points.push([324 + c * u - s * v, 206 + s * u + c * v]);
    u *= 0.68;
    v *= -0.60;
  }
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
draw(...starts[0]);
document.querySelector('#restart').onclick = () => {
  index = (index + 1) % starts.length;
  draw(...starts[index]);
};
plot.addEventListener('click', event => {
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(plot.getScreenCTM().inverse());
  draw(Math.max(10, Math.min(530, point.x)), Math.max(10, Math.min(390, point.y)));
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
