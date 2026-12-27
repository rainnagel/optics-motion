const find = id => document.getElementById(id);
const stage = find('stage');
const jump = find('jump');
const main = document.querySelector('main');
const reading = matchMedia('(max-width: 850px) and (orientation: portrait)');
const pad = n => String(n).padStart(2, '0');

function resize() {
  const scale = Math.min(main.clientWidth / 1920, main.clientHeight / 1080);
  find('frame').style.width = 1920 * scale + 'px';
  find('frame').style.height = 1080 * scale + 'px';
  stage.style.transform = 'scale(' + scale + ')';
}
resize();
new ResizeObserver(resize).observe(main);

const frames = slides.map(({num, title, section, subtitle, blocks}) => {
  const cover = num === 1, closing = num === slides.length;
  const el = document.createElement('div');
  el.className = 'dk-frame';
  const scene = window.opticScenes[num];
  const article = document.createElement('article');
  article.className = 'optic-sheet ' + (cover ? 'bookend' : closing ? 'bookend closing' :
    [6,7,10,13].includes(num) ? 'reverse' : '');
  const label = cover || closing ? 'OPTICS MOTION   /   光学可视化' : section;
  const content = blocks.map(([a,b]) => cover
    ? '<div><strong>'+a+'</strong><span>'+b+'</span></div>'
    : '<section><h3>'+a+'</h3><p>'+b+'</p></section>').join('');
  article.innerHTML =
    '<div class="optic-exhibit">'+scene.svg+'</div>' +
    '<div class="optic-top optic-copy">'+label+'</div>' +
    '<h1 class="optic-title optic-copy">'+(cover ? '光学材料折射率<br>与色散测量系统' : title)+'</h1>' +
    '<p class="optic-sub optic-copy">'+subtitle+'</p>' +
    (cover ? '<div class="contents optic-copy"><h3>演示目录</h3><div class="chapters">'+content+'</div></div>' :
      '<div class="optic-annotations optic-copy">'+content+'</div>') +
    '<div class="optic-folio"><span>OPTICS MOTION　/　教学案例</span><span class="page-no">'+pad(num)+' / '+slides.length+'</span></div>';
  el.append(article);
  find('world').append(el);
  jump.add(new Option(pad(num)+'　'+title, num));
  return {el, scene, svg: el.querySelector('svg'), copy: el.querySelectorAll('.optic-copy')};
});

flow.mount(frames, stage, (frame, t) => {
  const progress = Math.max(0, Math.min(t / 1.12, 1));
  frame.scene.play(frame.svg, progress);
  const offset = (1 - Math.min(1, progress / .63)) ** 3;
  for (const el of frame.copy) {
    el.style.transform = offset ? 'translateY(' + 11 * offset + 'px)' : '';
    el.style.filter = offset ? 'blur(' + 2.2 * offset + 'px)' : '';
  }
});

let page;
function go(n, initial = false) {
  n = Number.isInteger(n) ? Math.max(1, Math.min(n, frames.length)) : 1;
  if (page === n) return;
  page = n;
  find('position').textContent = pad(n) + ' / ' + slides.length;
  main.scrollTop = 0;
  jump.value = String(n);
  find('back').disabled = n === 1;
  find('next').disabled = n === frames.length;
  if (initial) flow.start(n-1);
  else flow.select(n-1, reading.matches);
  history.replaceState(null, '', '#' + n);
}
go(Number(location.hash.slice(1)), true);
reading.addEventListener('change', () => flow.finish());
window.addEventListener('hashchange', () => go(Number(location.hash.slice(1))));
jump.onchange = () => { go(Number(jump.value)); jump.blur(); };
find('back').onclick = () => go(page-1);
find('next').onclick = () => go(page+1);
find('replay').onclick = flow.replay;
find('full').hidden = !document.fullscreenEnabled;
find('full').onclick = () => document.fullscreenElement
  ? document.exitFullscreen() : document.documentElement.requestFullscreen();
document.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey || e.target === jump) return;
  if (e.key === ' ' && e.target.tagName === 'BUTTON') return;
  const commands = {
    ArrowLeft: () => go(page-1), ArrowRight: () => go(page+1),
    ' ': () => go(page+1), Home: () => go(1), End: () => go(frames.length),
    r: flow.replay, f: () => find('full').click()
  };
  if (Object.hasOwn(commands, e.key)) {
    e.preventDefault();
    commands[e.key]();
  }
});
let startX;
main.onpointerdown = e => { startX = e.clientX; };
main.onpointerup = e => {
  if (startX == null) return;
  const dx = e.clientX - startX;
  startX = null;
  if (Math.abs(dx) > 36) go(page + (dx > 0 ? -1 : 1));
  else if (document.fullscreenElement) go(page + (e.clientX < innerWidth/3 ? -1 : 1));
};
main.onpointercancel = () => { startX = null; };

