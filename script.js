const root = document.documentElement;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Greeting in three languages, with words that type themselves
const talk = {
  en: { hi: 'Hey, I’m Noorhan.', do: 'I build useful', words: ['tech projects.', 'web systems.', 'automation projects.'], sub: $('#sub').textContent },
  ku: { hi: 'سڵاو، من نوورهانم.', do: 'پڕۆژەی بەسوود دروست دەکەم', words: ['لە تەکنەلۆژیا.', 'لە سیستەمی وێب.', 'لە ئۆتۆماسیۆن.'], sub: 'خوێندکاری ئەندازیاری کۆمپیوتەرم لە سلێمانی.' },
  ar: { hi: 'مرحباً، أنا نورهان.', do: 'أبني مشاريع مفيدة في', words: ['التقنية.', 'أنظمة الويب.', 'الأتمتة.'], sub: 'طالبة هندسة حاسوب في السليمانية.' }
};
let words = talk.en.words, w = 0, n = words[0].length, back = true, timer;
const type = () => {
  n += back ? -1 : 1; $('#word').textContent = words[w].slice(0, n);
  let wait = back ? 40 : 80;
  if (back && n <= 0) { back = false; w = (w + 1) % words.length; wait = 250; }
  else if (!back && n >= words[w].length) { back = true; wait = 2200; }
  timer = setTimeout(type, wait);
};
if (!still) timer = setTimeout(type, 2200);
$$('.lang button').forEach(b => b.onclick = () => {
  const l = b.dataset.l, t = talk[l], rtl = l === 'en' ? 'ltr' : 'rtl';
  $$('.lang button').forEach(o => o.setAttribute('aria-pressed', o === b));
  for (const e of [$('h1'), $('#sub')]) { e.dir = rtl; e.lang = l === 'ku' ? 'ckb' : l; }
  $('#hi').textContent = t.hi; $('#do').textContent = t.do; $('#sub').textContent = t.sub;
  words = t.words; w = 0; n = words[0].length; back = true; $('#word').textContent = words[0];
  clearTimeout(timer); if (!still) timer = setTimeout(type, 2200);
});

// Tap the photo for a fact
const facts = ['I speak Kurdish, Arabic and English.', 'I made smart eyeglasses for visually impaired people.', 'I won Best Social Impact Project with my teammate Vare.', 'I share what I learn about machine learning.', 'My next big one is my graduation project.', 'Open to opportunities'];
let fact = 0;
$('#me').onclick = () => { $('#say').textContent = facts[fact++ % facts.length]; };

// The statement lights up word by word
const why = $('#why'); why.innerHTML = why.textContent.split(' ').map(t => `<span>${t}</span>`).join(' ');

// Local time in Sulaymaniyah
const clock = () => { $('#clock').textContent = 'It’s ' + new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Baghdad', hour: '2-digit', minute: '2-digit' }) + ' for me in Sulaymaniyah'; };
clock(); setInterval(clock, 10000);

// Tech stack: pick one to highlight the projects that use it
const hint = $('#hint'), first = hint.textContent;
$$('.stack button').forEach(b => b.onclick = () => {
  const on = b.getAttribute('aria-pressed') !== 'true', t = b.dataset.t;
  $$('.stack button').forEach(o => o.setAttribute('aria-pressed', on && o === b));
  let c = 0;
  $$('.cards li').forEach(l => { const m = l.dataset.t.split(' ').includes(t); c += m; l.classList.toggle('dim', on && !m); });
  hint.textContent = on ? `${b.textContent.trim()} is used in ${c} project${c === 1 ? '' : 's'} below` : first;
});

// Cards lean toward the pointer
if (!still) $$('.card').forEach(c => {
  c.onpointermove = e => { if (e.pointerType !== 'mouse') return; const r = c.getBoundingClientRect();
    c.style.setProperty('--x', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2));
    c.style.setProperty('--y', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(2)); };
  c.onpointerleave = () => { c.style.setProperty('--x', 0); c.style.setProperty('--y', 0); };
});

// Project window, with previous and next
const dlg = $('#project'), det = $('.det'), tpl = $$('template'); let at = 0;
const show = i => {
  at = (i + tpl.length) % tpl.length;
  det.replaceChildren(tpl[at].content.cloneNode(true));
  $('#count').textContent = `${at + 1} of ${tpl.length}`;
  const pages = det.querySelector('.pages');
  if (pages) for (let p = 1; p <= 11; p++) { const im = new Image(993, 1404); im.loading = 'lazy'; im.src = `images/report-${p}.webp`; im.alt = `Report page ${p}`; pages.append(im); }
  if (!dlg.open) { dlg.showModal(); document.body.style.overflow = 'hidden'; }
  dlg.scrollTop = 0;
};
$$('.card').forEach((c, i) => c.onclick = () => show(i));
$('#prev').onclick = () => show(at - 1);
$('#next').onclick = () => show(at + 1);
$('#close').onclick = () => dlg.close();
dlg.onclose = () => { document.body.style.overflow = ''; };
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
dlg.onkeydown = e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); };

// Certificates and posts tabs
const tabs = $$('.tabs button');
const pick = i => tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = k !== i; });
tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { pick(1 - i); tabs[1 - i].focus(); } }; });

// Menu highlight and timeline follow the scroll
const tl = $('.tl'), links = $$('nav a');
const onScroll = () => {
  const r = tl.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .85 - r.top) / r.height));
  tl.style.setProperty('--p', p);
  [...tl.children].forEach((l, i) => l.classList.toggle('on', p >= i / tl.children.length && p > 0));
  const q = why.getBoundingClientRect(), k = still ? 1 : (innerHeight * .92 - q.top) / (innerHeight * .45);
  [...why.children].forEach((e, i) => e.classList.toggle('off', k < (i + 1) / why.children.length));
  let c = 'home';
  for (const id of ['about', 'projects', 'contact']) if ($('#' + id).getBoundingClientRect().top < innerHeight * .45) c = id;
  if (scrollY > 0 && innerHeight + scrollY > root.scrollHeight - 8) c = 'contact';
  links.forEach(a => a.classList.toggle('on', a.hash === '#' + c));
};
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

// Dark and light mode, remembered for the next visit
document.getElementById('theme').onclick = () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
};
