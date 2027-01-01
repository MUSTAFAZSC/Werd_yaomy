// عطر أذنك: تلاوة متصلة مع عرض آية آية
(() => {
const EA = 'https://everyayah.com/data/', API = 'https://mp3quran.net/api/v3/';
// img: اسم ملف الصورة في فولدر sheikhs ، key: للبحث في mp3quran
const SHEIKHS = [
  ['alafasy','مشاري راشد العفاسي','العفاسي','Alafasy_128kbps'], ['husary','محمود خليل الحصري','الحصري','Husary_128kbps'],
  ['minshawi','محمد صديق المنشاوي','المنشاوي','Minshawy_Murattal_128kbps'], ['abdulbasit','عبد الباسط عبد الصمد','عبدالباسط','Abdul_Basit_Murattal_192kbps'],
  ['maher','ماهر المعيقلي','المعيقلي','MaherAlMuaiqly128kbps'], ['dosari','ياسر الدوسري','الدوسري','Yasser_Ad-Dussary_128kbps'],
  ['shatri','أبو بكر الشاطري','الشاطري','Abu_Bakr_Ash-Shaatree_128kbps'], ['qahtani','خالد القحطاني','القحطاني','Khaalid_Abdullaah_al-Qahtaanee_192kbps'],
  ['ossi','عبد الرحمن العوسي','العوسي'], ['abkar','إدريس أبكر','ابكر'], ['luhaidan','محمد اللحيدان','اللحيدان']
].map(([img, n, key, ea]) => ({img, n:'الشيخ ' + n, key, ea}));
document.head.append(el('style', `
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px 10px;margin-top:16px}.grid>[hidden]{display:none}
.tile{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;font-size:.85rem;line-height:1.5;color:var(--text)}
.face{width:100%;aspect-ratio:1;flex:none;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:var(--card2);border:1px solid var(--edge)}
.face img{width:100%;height:100%;object-fit:cover}.face svg{width:40%;fill:none;stroke:var(--muted);stroke-width:1.6}
.ls{display:flex;justify-content:space-between;gap:10px;width:100%;box-sizing:border-box;margin:0 0 8px;padding:12px 18px;border-radius:20px;border:1px solid var(--edge);font-family:inherit;font-size:1rem;color:var(--text);cursor:pointer}
.pl{position:fixed;inset:0;z-index:15;display:flex;flex-direction:column;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom));color:#fff;--text:#fff;--glass:rgba(255,255,255,.1);--edge:rgba(255,255,255,.22);text-align:center;
background:radial-gradient(60% 9% at 20% 24%,#dbe8ff30,transparent 70%),radial-gradient(45% 7% at 45% 21%,#dbe8ff26,transparent 70%),radial-gradient(70% 10% at 85% 42%,#b9ceff24,transparent 70%),radial-gradient(55% 8% at 10% 60%,#9fb8f01c,transparent 70%),linear-gradient(#123a8f,#071845 45%,#000 88%)}
.pl svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pl .row{display:flex;align-items:center;justify-content:center;gap:14px}.pl .head .face{width:58px}.pl .who{flex:1;text-align:right;line-height:1.5}.pl .who small{display:block;opacity:.7}
.pl .g{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:50px;min-height:50px;padding:0 14px;border-radius:30px}
.pl button.big{width:80px;height:80px}.pl .stage{flex:1;min-height:0;overflow:auto;display:flex}.pl .stage p{margin:auto;font:1.9rem/2.3 'Amiri Quran',Amiri,serif}
.pl .stage p.long{font-size:1.45rem}.pl .stage p.all{white-space:pre-line}.pl input[type=range]{width:100%;accent-color:#fff}
.pl .time{justify-content:space-between;font-size:.8rem;opacity:.75;direction:ltr}
.sheet{position:absolute;inset:80px 14px 20px;overflow:auto;padding:14px;border-radius:30px;background:rgba(20,30,60,.55);border:1px solid var(--edge);backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%)}.sheet[hidden],.sheet>[hidden]{display:none}`));
const view = el('section','','view'); view.id = 'v-listen'; view.hidden = true;
document.querySelector('.app').append(view); TITLES.listen = 'عطر أذنك';
const audio = new Audio(); let pl, timer, repeat = 0, token = 0, reads, list;
const pad = n => String(n).padStart(3, '0');
const norm = t => t.replace(/\s/g, '').replace(/[أإآ]/g, 'ا');
const icon = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const glass = (d, label, fn, cls = '') => { const b = btn('', fn, 'g ' + cls); b.innerHTML = icon(d); b.setAttribute('aria-label', label); return b; };
const close = () => { token++; clearInterval(timer); audio.onended = audio.onerror = audio.onplay = audio.onpause = null; audio.pause(); audio.removeAttribute('src'); pl?.remove(); pl = null; };
const face = s => {
  const f = el('span','','face'), img = new Image();
  img.alt = ''; img.src = `sheikhs/${s.img}.jpg`; img.onerror = () => f.innerHTML = icon('M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c1-4 4-5 7-5s6 1 7 5');
  f.append(img); return f;
};
const favs = new Set(JSON.parse(localStorage.getItem('fav') || '[]'));
const favBtn = (id, after, cls = 'g') => { const b = btn('', () => { favs.has(id) ? favs.delete(id) : favs.add(id); localStorage.setItem('fav', JSON.stringify([...favs])); paintFav(); after?.(); }, cls);
  const paintFav = () => { b.textContent = favs.has(id) ? 'في المفضلة' : 'المفضلة'; b.classList.toggle('fav', favs.has(id)); }; paintFav(); return b; };
const meta = (s, n) => { try { return JSON.parse(localStorage.getItem(`dl:${s.img}:${n}`)); } catch { return null; } };
const finder = (hint, items) => { const i = el('input'); i.type = 'search'; i.placeholder = hint; i.oninput = () => items.forEach(b => b.hidden = !norm(b.textContent).includes(norm(i.value))); return i; };
const surahRows = (s, all, list_, pick) => list_.map(x => { const b = btn('', () => pick(x.number), favs.has(`q:${x.number}`) ? 'ls fav' : 'ls'); b.append(el('span', `${ar(x.number)}. ${x.name}`), el('small', meta(s, x.number) ? 'محمّلة' : '')); return b; });
const PIN = ['القطامي','احمدعبدالرازق','عبدالرحمنمحمد','اسلامصبحي','الطاروطي'].map(t => t);
let more;
async function home() {
  const draw = () => {
    const all = [...SHEIKHS, ...(more || [])], tile = s => { const b = btn('', () => surahs(s), 'tile'); b.append(face(s), el('span', s.n)); return b; };
    const grid = k => { const g = el('div','','grid'); g.append(...k); return g; };
    const mine = all.filter(s => favs.has('r:' + s.img)).map(tile), rest = all.filter(s => !favs.has('r:' + s.img)).map(tile);
    view.replaceChildren(finder('ابحث عن قارئ', [...mine, ...rest]), ...(mine.length ? [el('h2','المفضلة'), grid(mine), el('h2','كل القراء')] : []), grid(rest));
    if (window.isDev) view.append(btn('نسخ أسماء صور القراء', () => navigator.clipboard.writeText(all.map(s => `${s.img}.jpg = ${s.n}`).join('\n')).then(() => say('تم النسخ ✓')), 'btn'));
  };
  draw();
  if (more) return;
  try {
    list ||= (await getJSON(API + 'reciters?language=ar')).reciters;
    const pinned = r => { const k = PIN.findIndex(t => norm(r.name).includes(norm(t))); return k < 0 ? PIN.length : k; };
    more = list.filter(r => !SHEIKHS.some(s => norm(r.name).includes(norm(s.key))) && r.moshaf.length).sort((a, b) => pinned(a) - pinned(b)).map(r => {
      const m = r.moshaf.find(x => x.name.includes('حفص')) || r.moshaf[0];
      return {img:String(r.id), n:'الشيخ ' + r.name, key:r.name, server:m.server, has:m.surah_list.split(',').map(Number)};
    });
    draw();
  } catch {}
}
const back = () => btn('رجوع للقراء', home, 'btn');
// تحديد مصدر الصوت: توقيتات mp3quran أولاً، ثم آية آية، ثم السورة كاملة
async function source(s) {
  if (s.ready) return;
  try {
    reads ||= await getJSON(API + 'ayat_timing/reads');
    s.timed = reads.find(r => norm(r.name).includes(norm(s.key)) && r.rewaya.includes('حفص'));
  } catch {}
  if (!s.timed && !s.ea) {
    list ||= (await getJSON(API + 'reciters?language=ar')).reciters;
    const m = list.find(r => norm(r.name).includes(norm(s.key)))?.moshaf[0];
    if (!m) throw 0;
    s.server = m.server; s.has = m.surah_list.split(',').map(Number);
  }
  s.ready = navigator.onLine;
}
const available = (s, all) => all.filter(x => navigator.onLine ? !s.has || s.has.includes(x.number) : meta(s, x.number));
async function surahs(s) {
  view.replaceChildren(el('p','جارٍ التحميل…'));
  try {
    const all = await getQuran();
    if (navigator.onLine) await source(s);
    const rows = surahRows(s, all, available(s, all), n => open(s, all, n));
    view.replaceChildren(back(), el('h2', s.n), favBtn('r:' + s.img, null, 'btn'), finder('ابحث عن سورة', rows), ...rows,
      ...(rows.length ? [] : [el('p','مفيش سور محمّلة للقارئ ده.')]));
    scrollTo(0,0);
  } catch { view.replaceChildren(back(), el('p','تعذر تحميل التلاوة، اتأكد من النت.')); }
}
const clock = t => isFinite(t) ? [t / 3600, t / 60 % 60, t % 60].map(v => pad(Math.floor(v)).slice(1)).join(':').replace(/^00:/, '') : '--:--';
async function open(s, all, n) {
  close(); const mine = token, x = all[n - 1];
  let saved = meta(s, n), times = saved?.times || null;
  if (!saved && s.timed) try {
    const t = await getJSON(`${API}ayat_timing?surah=${n}&read=${s.timed.id}`);
    if (t.filter(a => a.ayah > 0).length === x.ayahs.length) times = t;
  } catch {}
  if (mine !== token) return;
  const mode = saved?.mode || (times ? 'timed' : s.ea ? 'ayah' : 'full');
  const file = saved?.file || (mode === 'timed' ? s.timed.folder_url : s.server) + pad(n) + '.mp3';
  const urls = mode === 'ayah' ? x.ayahs.map((a, i) => EA + s.ea + '/' + pad(n) + pad(i + 1) + '.mp3') : [file];
  const [basmala] = splitBasmala(n, x.ayahs[0].text);
  const texts = x.ayahs.map((a, i) => `${i ? a.text : splitBasmala(n, a.text)[1]} ﴿${ar(a.numberInSurah)}﴾`);
  const p = el('p'), stage = el('div','','stage'), seek = el('input'), now_ = el('span'), left = el('span');
  let cur = -2, blob;
  const paint = i => {
    if (i === cur) return; cur = i;
    p.textContent = mode === 'full' ? texts.join('\n') : i < 0 ? basmala || 'أعوذ بالله من الشيطان الرجيم' : texts[i];
    p.className = mode === 'full' ? 'all long' : p.textContent.length > 220 ? 'long' : '';
    stage.scrollTop = 0; p.animate?.([{opacity:0},{opacity:1}], 350);
  };
  stage.append(p);
  const load = async url => {
    let src = url;
    try { const hit = await (await caches.open('offline-audio')).match(url); if (hit) src = URL.createObjectURL(await hit.blob()); } catch {}
    if (mine !== token) return;
    if (blob) URL.revokeObjectURL(blob);
    blob = src === url ? null : src; audio.src = src;
    if (mode !== 'timed' || cur < 0) audio.play().catch(() => {});
  };
  const start = i => times.find(a => a.ayah === i + 1);
  const go = i => {
    i = Math.max(0, Math.min(x.ayahs.length - 1, i)); paint(i);
    if (mode === 'ayah') return load(urls[i]);
    audio.currentTime = start(i).start_time / 1000; audio.play().catch(() => {});
  };
  const move = d => { const t = n + d; if (available(s, all).some(y => y.number === t)) open(s, all, t); };
  const toggle = glass('M8 5v14M16 5v14', 'تشغيل أو إيقاف', () => audio.paused ? audio.play() : audio.pause(), 'big');
  const names = ['بدون تكرار', ...(mode === 'full' ? [] : ['تكرار الآية']), 'تكرار السورة'];
  repeat %= names.length;
  const rep = btn(names[repeat], () => { repeat = (repeat + 1) % names.length; rep.textContent = names[repeat]; }, 'g');
  const dl = btn(saved ? 'محمّلة على موبايلك' : 'تنزيل السورة', async () => {
    if (meta(s, n)) return say('السورة محمّلة بالفعل.');
    dl.disabled = true;
    try {
      const c = await caches.open('offline-audio');
      for (const [k, u] of urls.entries()) {
        dl.textContent = `جارٍ التنزيل ${ar(Math.round(k / urls.length * 100))}٪`;
        const r = await fetch(u); if (!r.ok) throw 0; await c.put(u, r);
      }
      localStorage.setItem(`dl:${s.img}:${n}`, JSON.stringify({mode, times, file}));
      navigator.storage?.persist?.(); dl.textContent = 'محمّلة على موبايلك'; say('تم تنزيل السورة ✓');
    } catch { dl.textContent = 'تنزيل السورة'; say('تعذر التنزيل للقارئ ده.'); }
    dl.disabled = false;
  }, 'g');
  const line = (cls, ...k) => { const r = el('div','','row ' + cls); r.append(...k); return r; };
  const who = el('div','','who'), type = {Meccan:'مكية', Medinan:'مدنية'}[x.revelationType];
  who.append(el('b', s.n), el('small', x.name + (type ? ' • ' + type : '')));
  const sheet = el('div','','sheet'); sheet.hidden = true;
  const rows = surahRows(s, all, available(s, all), t => open(s, all, t));
  sheet.append(finder('ابحث عن سورة', rows), ...rows);
  seek.type = 'range'; seek.min = 0; seek.max = 1000; seek.value = 0; seek.setAttribute('aria-label','التقديم');
  seek.onchange = () => { if (mode === 'ayah') go(Math.round(seek.value / 1000 * (x.ayahs.length - 1))); else if (audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; };
  pl = el('div','','pl');
  pl.append(line('head', glass('M4 7h16M4 12h16M4 17h16', 'قائمة السور', () => sheet.hidden = !sheet.hidden), who, face(s), glass('M6 9l6 6 6-6', 'إغلاق', close)),
    stage, seek, line('time', now_, left),
    line('', ...(mode === 'full' ? [] : [glass('M7 6l7 6-7 6M15 6v12', 'الآية السابقة', () => go(cur - 1))]), toggle,
      ...(mode === 'full' ? [] : [glass('M17 6l-7 6 7 6M9 6v12', 'الآية التالية', () => go(cur + 1))])),
    line('', rep, dl, favBtn(`q:${n}`)), sheet);
  document.body.append(pl);
  audio.onplay = () => toggle.innerHTML = icon('M8 5v14M16 5v14');
  audio.onpause = () => toggle.innerHTML = icon('M7 5l12 7-12 7z');
  audio.onerror = () => say('تعذر تشغيل الصوت، اتأكد من النت أو جرّب قارئ تاني.');
  audio.onended = () => {
    if (mode === 'ayah' && repeat === 1) return go(cur);
    if (mode === 'ayah' && cur < x.ayahs.length - 1) return go(cur + 1);
    if (repeat === names.length - 1) return mode === 'ayah' ? go(0) : (audio.currentTime = 0, audio.play());
    move(1);
  };
  timer = setInterval(() => {
    if (mode === 'ayah') { seek.value = cur / Math.max(1, x.ayahs.length - 1) * 1000; now_.textContent = `${cur + 1} / ${x.ayahs.length}`; return; }
    now_.textContent = clock(audio.currentTime); left.textContent = '-' + clock(audio.duration - audio.currentTime);
    if (audio.duration) seek.value = audio.currentTime / audio.duration * 1000;
    if (mode !== 'timed' || audio.paused || audio.seeking) return;
    const ms = audio.currentTime * 1000, a_ = start(cur);
    if (repeat === 1 && a_ && ms >= a_.end_time - 80) { audio.currentTime = a_.start_time / 1000; return; }
    let i = -1; for (const a of times) if (a.ayah > 0 && ms >= a.start_time) i = Math.max(i, a.ayah - 1);
    paint(i);
  }, 100);
  if (mode === 'ayah') return go(0);
  paint(mode === 'full' ? 0 : -1);
  await load(file); audio.play().catch(() => {});
}
// الزرار مكان البحث، والبحث جنب القرآن
TABS[3][0] = 'listen';
const nav = document.querySelectorAll('nav button')[3];
nav.querySelector('svg').innerHTML = '<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 14h3v6H4zM17 14h3v6h-3z"/>';
(nav.querySelector('span') || nav.lastChild).textContent = 'عطر أذنك';
nav.onclick = () => { say(''); go('listen'); };
const find_ = btn('البحث', () => go('search'), 'pill text'); find_.id = 'findBtn'; find_.hidden = true; $('quranBtn').after(find_);
const before = show;
show = function (v) {
  close(); before(v); find_.hidden = $('quranBtn').hidden;
  if (v === 'listen') { $('mini').hidden = true; if (!view.childNodes.length) home(); }
};

// استمع إلى قصص الأنبياء (الشيخ نبيل العوضي - أرشيف الإنترنت)
const STORY = 'prophets_stories_Nabel-ElAwadde';
const sv = el('section','','view'); sv.id = 'v-stories'; sv.hidden = true; document.querySelector('.app').append(sv); TITLES.stories = 'قصص الأنبياء صوت';
const title = f => f.replace(/\.mp3$/i, '').replace(/^قصة\s*/, '');
async function stories() {
  sv.replaceChildren(el('p','جارٍ التحميل…'));
  try {
    let files = JSON.parse(localStorage.getItem('stories') || 'null');
    if (!files) {
      files = (await getJSON('https://archive.org/metadata/' + STORY)).files.map(f => f.name).filter(f => /\.mp3$/i.test(f));
      if (!files.length) throw 0;
      localStorage.setItem('stories', JSON.stringify(files));
    }
    const tiles = files.map(f => { const b = btn(title(f), () => story(f), favs.has('s:' + f) ? 'sq fav' : 'sq'); return b; });
    const g = el('div','','grid sqs'); g.append(...tiles);
    sv.replaceChildren(finder('ابحث عن قصة', tiles), g);
  } catch { sv.replaceChildren(el('p','تعذر تحميل القصص، اتأكد من النت.')); }
}
async function story(f) {
  close(); const mine = token, url = `https://archive.org/download/${STORY}/${encodeURIComponent(f)}`;
  let src = url;
  try { const hit = await (await caches.open('offline-audio')).match(url); if (hit) src = URL.createObjectURL(await hit.blob()); } catch {}
  if (mine !== token) return;
  const seek = el('input'), now_ = el('span'), left = el('span'), stage = el('div','','stage'), line = (c, ...k) => { const r = el('div','','row ' + c); r.append(...k); return r; };
  seek.type = 'range'; seek.max = 1000; seek.value = 0; seek.oninput = () => { if (audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; };
  stage.append(el('p', title(f)));
  const toggle = glass('M7 5l12 7-12 7z', 'تشغيل أو إيقاف', () => audio.paused ? audio.play() : audio.pause(), 'big');
  const dl = btn(src === url ? 'تنزيل القصة' : 'محمّلة على موبايلك', async () => {
    dl.disabled = true; dl.textContent = 'جارٍ التنزيل…';
    try { const r = await fetch(url); if (!r.ok) throw 0; await (await caches.open('offline-audio')).put(url, r); dl.textContent = 'محمّلة على موبايلك'; }
    catch { dl.textContent = 'تنزيل القصة'; say('تعذر التنزيل.'); dl.disabled = false; }
  }, 'g');
  pl = el('div','','pl');
  pl.append(line('head', el('div','الشيخ نبيل العوضي','who'), glass('M6 9l6 6 6-6', 'إغلاق', close)), stage, seek, line('time', now_, left),
    line('', glass('M11 7l-6 5 6 5M19 7l-6 5 6 5', 'رجوع 15 ثانية', () => audio.currentTime -= 15), toggle, glass('M13 7l6 5-6 5M5 7l6 5-6 5', 'تقديم 15 ثانية', () => audio.currentTime += 15)),
    line('', dl, favBtn('s:' + f)));
  document.body.append(pl);
  audio.onplay = () => toggle.innerHTML = icon('M8 5v14M16 5v14'); audio.onpause = () => toggle.innerHTML = icon('M7 5l12 7-12 7z');
  audio.onerror = () => say('تعذر تشغيل القصة.');
  // كلام الشيخ: يظهر لو فيه ملف stories/<اسم الملف>.vtt
  let cues = [];
  const sec = t => t.trim().replace(',', '.').split(':').reduce((s, v) => s * 60 + +v, 0);
  fetch(`stories/${encodeURIComponent(f.replace(/\.mp3$/i, ''))}.vtt`).then(r => r.ok ? r.text() : '').then(t => {
    cues = t.replace(/\r/g, '').split('\n\n').flatMap(block => { const l = block.split('\n'), i = l.findIndex(x => x.includes('-->')); if (i < 0) return []; const [a, b] = l[i].split('-->'); return [{a:sec(a), b:sec(b.trim().split(' ')[0]), text:l.slice(i + 1).join(' ')}]; });
  }).catch(() => {});
  timer = setInterval(() => { const c = cues.find(c => audio.currentTime >= c.a && audio.currentTime < c.b); if (c && stage.firstChild.textContent !== c.text) stage.firstChild.textContent = c.text; now_.textContent = clock(audio.currentTime); left.textContent = clock(audio.duration); if (audio.duration) seek.value = audio.currentTime / audio.duration * 1000; }, 300);
  audio.src = src; audio.play().catch(() => {});
}
const inner = show;
show = function (v) { inner(v); if (v === 'stories') { $('mini').hidden = true; stories(); } };
// فولدر جنب قصص الأنبياء في المكتبة
const addFolder = () => {
  const lib = $('v-lib'); if (!lib || $('storyFolder')) return;
  const old = [...lib.querySelectorAll('button, a, [role=button]')].find(e => e.textContent.includes('قصص الأنبياء'));
  const b = btn('استمع إلى قصص الأنبياء', () => go('stories'), old ? old.className : 'btn'); b.id = 'storyFolder';
  old ? old.after(b) : lib.prepend(b);
};
new MutationObserver(addFolder).observe($('v-lib'), {childList:true, subtree:true}); addFolder();
document.head.append(el('style', `
.fav{color:#c2a14d!important;border-color:#c2a14d88!important}
.sqs .sq{all:unset;box-sizing:border-box;aspect-ratio:1;display:grid;place-items:center;text-align:center;padding:8px;border-radius:20px;background:var(--card2);border:1px solid var(--edge);color:var(--text);font-size:.85rem;cursor:pointer}.sqs>[hidden]{display:none}
.pl{background:linear-gradient(#41444dee,#17181df5)!important;overflow:hidden}.pl>:not(.sheet){position:relative}
.pl:before,.pl:after{content:"";position:absolute;inset:-30%;pointer-events:none;filter:blur(30px);background:radial-gradient(30% 12% at 30% 40%,#cfd3da24,transparent 70%),radial-gradient(35% 14% at 70% 60%,#aeb3bd1f,transparent 70%),radial-gradient(25% 10% at 55% 25%,#ffffff14,transparent 70%);animation:smoke 18s ease-in-out infinite alternate}
.pl:after{animation-duration:27s;animation-direction:alternate-reverse}@keyframes smoke{from{transform:translate(-12%,3%)}to{transform:translate(12%,-5%) scale(1.15)}}`));
})();
