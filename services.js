'use strict';

// Replace the demo entries here. Add video: 'assets/film.mp4' to play a film
// in the detail view. The image stays in the carousel as its cover.
const projects = [
  {
    service: 'Production', project: 'In Motion', image: 'assets/sprint.webp',
    alt: 'Runner in an orange jacket racing across a sunlit landscape',
    focus: '61% 45%', field: 'Photography & production',
    description: 'For this sportswear concept, a low camera angle and a streaked horizon put the viewer in the race. We plan shoots, direct photography and edit campaign films.'
  },
  {
    service: 'Brand identity', project: 'Vyne', image: 'assets/project-1.webp',
    alt: 'Cobalt and lime packaging for a sparkling drink', focus: '47% 50%',
    field: 'Brand strategy & identity',
    description: 'Vyne pairs a sharp wordmark with lime shapes that wrap around every can. Our identity work covers positioning, naming, logo design and brand guidelines.'
  },
  {
    service: 'Digital marketing', project: 'Offset', image: 'assets/project-2.webp',
    alt: 'Fashion campaign with a rust jacket against angular concrete architecture',
    focus: '58% 25%', field: 'Digital marketing',
    description: 'Warm fabrics stand out against the hard lines of the city in this fashion campaign. We develop creative concepts, social content and paid campaigns around a specific audience.'
  },
  {
    service: 'Web design', project: 'Forma', image: 'assets/project-4.webp',
    alt: 'Dark responsive website with lime typography on a laptop and phone',
    focus: '58% 50%', field: 'Website design & development',
    description: 'A single graphic motif ties together the desktop and mobile layouts for Forma. We design the navigation, prototype the key interactions and build responsive websites.'
  },
  {
    service: 'Packaging', project: 'Rivel', image: 'assets/project-3.webp',
    alt: 'Cream skincare bottles and cartons in warm sunlight', focus: '47% 50%',
    field: 'Packaging & print design',
    description: 'Soft neutrals and small changes in color distinguish each product in the Rivel collection. We design labels, cartons and print materials, from first concepts to artwork for production.'
  }
];

const find = selector => document.querySelector(selector);
const track = find('.track');
const nav = find('#navigation');
const menu = find('.menu-toggle');
const indexPanel = find('#index-panel');
const details = find('#project-panel');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const count = projects.length;
const wrap = n => ((n % count) + count) % count;
const number = n => String(n).padStart(2, '0');
const idle = () => !indexPanel.open && !details.open && !nav.classList.contains('open');
let selected = 0;
let position = 0;
let frameId = 0;
let drag = null;
let current = -1;

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('span').textContent = open ? '−' : '+';
  nav.classList.toggle('open', open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});

function showDetail(i) {
  const p = projects[i];
  const media = document.createElement(p.video ? 'video' : 'img');
  if (p.video) {
    media.controls = true;
    media.playsInline = true;
    media.poster = p.image;
  } else {
    media.alt = p.alt;
    media.style.objectPosition = p.focus;
  }
  media.src = p.video || p.image;
  find('.media').replaceChildren(media);
  find('.panel-text .eyebrow').textContent = p.project + ' / Demo project';
  find('#detail-title').textContent = p.service;
  find('#description').textContent = p.description;
  find('.panel-text a').href = 'index.html?service=' + encodeURIComponent(p.field) + '#contact';
  details.showModal();
  details.scrollTop = 0;
}
details.onclose = () => find('.media').replaceChildren();
for (const dialog of [indexPanel, details]) {
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.onclick = e => {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  };
}

const cards = projects.map((p, i) => {
  const article = document.createElement('article');
  article.className = 'frame';
  article.innerHTML = '<img draggable="false" alt=""><div class="caption"><div><small></small><h2></h2></div><button class="more" aria-haspopup="dialog"></button></div>';
  const img = article.querySelector('img');
  if (i === 0) img.fetchPriority = 'high';
  img.src = p.image;
  img.alt = p.alt;
  img.style.objectPosition = p.focus;
  const caption = article.querySelector('.caption');
  caption.querySelector('small').textContent = p.project + ' / Demo project';
  const title = caption.querySelector('h2');
  title.textContent = p.service;
  const dot = document.createElement('span');
  dot.className = 'period';
  dot.textContent = '.';
  title.append(dot);
  const more = article.querySelector('.more');
  more.setAttribute('aria-label', 'View ' + p.service + ' project');
  more.onclick = () => showDetail(i);
  track.append(article);
  const entry = document.createElement('button');
  const thumb = img.cloneNode();
  thumb.alt = '';
  entry.append(thumb, document.createTextNode(p.service));
  entry.onclick = () => {
    indexPanel.close();
    moveTo(selected + relative(i, selected));
  };
  find('.index-list').append(entry);
  return {article, img, caption, entry, more};
});
find('#position span').textContent = number(count);
function relative(i, center) {
  return wrap(i - center + count / 2) - count / 2;
}

// Interpolate a continuous slide position. Each card moves through the same
// center point, including the last-to-first transition in either direction.
function paint() {
  const active = wrap(Math.round(position));
  const changed = active !== current;
  if (changed) {
    current = active;
    find('#position strong').textContent = number(active + 1);
    find('#announce').textContent = projects[active].service + ', ' + (active + 1) + ' of ' + count;
  }
  cards.forEach(({article, img, caption, entry, more}, i) => {
    const d = relative(i, position);
    const distance = Math.abs(d);
    const side = Math.min(distance, 1);
    if (changed) {
      article.classList.toggle('current', i === active);
      article.setAttribute('aria-hidden', String(i !== active));
      more.tabIndex = i === active ? 0 : -1;
      if (i === active) entry.setAttribute('aria-current', 'true');
      else entry.removeAttribute('aria-current');
    }
    article.hidden = distance > 1.65;
    if (article.hidden) return;
    const offset = 99 * d;
    const angle = reduce.matches ? 0 : -Math.sign(d) * side * 17;
    article.style.transform = 'translate3d(' + offset + '%,0,0) rotateY(' + angle + 'deg) scale(' + (1 - .095 * side) + ')';
    article.style.zIndex = Math.round(100 - distance * 30);
    article.style.opacity = Math.min(1, (1.65 - distance) * 2);
    img.style.filter = "brightness(" + (1 - side * .42) + ")";
    img.style.transform = reduce.matches ? 'none' : 'translateX(' + (-side * Math.sign(d) * 7) + '%) scale(' + (1.01 + side * .15) + ')';
    caption.style.opacity = Math.max(0, 1 - side * 2.5);
    caption.style.transform = 'translateY(' + side * 32 + 'px)';
  });
}
function moveTo(target) {
  selected = target;
  cancelAnimationFrame(frameId);
  const start = position;
  const duration = reduce.matches ? 0 : Math.min(840, 440 + Math.abs(target-start) * 210);
  const begin = performance.now();
  function step(time) {
    const t = duration ? Math.min(1, Math.max(0, (time - begin) / duration)) : 1;
    const progress = 1 - Math.pow(1 - t, 4) * (1 + 4*t);
    position = start + (target - start) * progress;
    if (t === 1) position = selected = wrap(target);
    paint();
    if (t < 1) frameId = requestAnimationFrame(step);
  }
  frameId = requestAnimationFrame(step);
}
find('#prev').onclick = () => moveTo(selected - 1);
find('#next').onclick = () => moveTo(selected + 1);
find('.open-index').onclick = () => indexPanel.showModal();
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {setMenu(false); menu.focus(); return;}
  if (!idle() || e.altKey || e.metaKey || e.ctrlKey || drag) return;
  const keys = {ArrowRight:1, ArrowDown:1, PageDown:1, ArrowLeft:-1, ArrowUp:-1, PageUp:-1};
  if (Object.hasOwn(keys,e.key)) {
    e.preventDefault();
    if (!e.repeat) moveTo(selected + keys[e.key]);
  } else if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault();
    moveTo(selected + relative(e.key === 'Home' ? 0 : count - 1, selected));
  }
});

// Ignore the diminishing tail of a trackpad flick, but permit an immediate reversal.
let lastWheel = -Infinity, lastStep = -Infinity, total = 0, direction = 0;
window.addEventListener('wheel', e => {
  if (!idle() || drag || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (!delta) return;
  const now = performance.now();
  const sign = Math.sign(delta);
  const reverse = sign !== direction;
  const gap = now - lastWheel;
  if (gap > 130 || reverse) total = 0;
  direction = sign;
  lastWheel = now;
  if (!reverse && now - lastStep < (gap > 130 ? 230 : 600)) return;
  total += Math.abs(delta) * [1,16,600][e.deltaMode];
  if (total >= 36) {
    lastStep = now;
    total = 0;
    moveTo(selected + sign);
  }
}, {passive:false});

track.addEventListener('pointerdown', e => {
  if (!idle() || !e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
  cancelAnimationFrame(frameId);
  drag = {id:e.pointerId, x:e.clientX, y:e.clientY, start:position, card:e.target.closest('.frame'), delta:0};
  track.setPointerCapture(e.pointerId);
  track.classList.add('dragging');
});
track.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = drag.x - e.clientX, dy = drag.y - e.clientY;
  drag.delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
  if (!reduce.matches) {
    position = drag.start + Math.max(-1, Math.min(1, drag.delta / (track.clientWidth * .62)));
    paint();
  }
});
function release(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const {delta, card, start} = drag;
  drag = null;
  track.classList.remove('dragging');
  if (e.type === 'pointerup' && Math.abs(delta) > 32) {
    moveTo(Math.round(start) + Math.sign(delta));
  } else if (e.type === 'pointerup' && Math.abs(delta) < 7 && card) {
    const i = cards.findIndex(item => item.article === card);
    if (i === current) showDetail(i);
    moveTo(Math.round(start) + relative(i, Math.round(start)));
  } else moveTo(selected);
}
for (const type of ['pointerup','pointercancel','lostpointercapture']) track.addEventListener(type, release);
function updateHint() {
  find('.hint span').textContent = matchMedia('(pointer:coarse), (max-width:600px)').matches ? 'Swipe to explore' : 'Scroll to explore';
}
window.addEventListener('resize', updateHint);
updateHint();
paint();
