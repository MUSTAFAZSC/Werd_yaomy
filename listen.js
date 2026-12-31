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
.ls{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;text-align:right;margin:0 0 10px;padding:12px 14px;border:1px solid var(--edge);border-radius:20px;background:var(--card2);color:var(--text);font:700 1.05rem inherit;font-family:inherit;cursor:pointer}
.face{width:58px;height:58px;flex:none;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#6a6a72;color:#fff}
.face img{width:100%;height:100%;object-fit:cover}.face svg,.pl svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pl{position:fixed;inset:0;z-index:15;display:flex;flex-direction:column;gap:14px;padding:calc(14px + env(safe-area-inset-top)) 16px calc(18px + env(safe-area-inset-bottom));color:var(--text);text-align:center;background:linear-gradient(var(--top),var(--bg) 70%)}
.pl .row{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:10px}
.pl .g{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-width:52px;min-height:46px;padding:4px 16px;border-radius:30px;background:var(--glass);border:1px solid var(--edge);box-shadow:inset 0 1px 1px var(--edge),0 8px 20px #0004;backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%)}
.pl button.g{cursor:pointer}.pl button.g:active{transform:scale(.94)}.pl button.big{width:76px;height:76px;border-radius:50%;padding:0}
.pl .stage{flex:1;min-height:0;overflow:auto;display:flex}.pl .stage p{margin:auto;padding:8px;font:1.9rem/2.3 'Amiri Quran',Amiri,serif}
.pl .stage p.long{font-size:1.45rem}.pl .stage p.all{white-space:pre-line}.pl input{width:100%;accent-color:#9a9aa2}`));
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
const row = (first, text, fn) => { const b = btn('', fn, 'ls'); b.append(first, el('span', text)); return b; };
const home = () => view.replaceChildren(...SHEIKHS.map(s => row(face(s), s.n, () => surahs(s))));
const back = () => btn('رجوع للقراء', home, 'btn link');
// تحديد مصدر الصوت: توقيتات mp3quran أولاً، ثم آية آية، ثم السورة كاملة
async function source(s) {
  if (s.ready) return;
  try {
    reads ||= await getJSON(API + 'ayat_timing/reads');
    const t = reads.find(r => norm(r.name).includes(norm(s.key)) && r.rewaya.includes('حفص'));
    if (t) s.timed = t;
  } catch {}
  if (!s.timed && !s.ea) {
    list ||= (await getJSON(API + 'reciters?language=ar')).reciters;
    const m = list.find(r => norm(r.name).includes(norm(s.key)))?.moshaf[0];
    if (!m) throw 0;
    s.server = m.server; s.has = m.surah_list.split(',').map(Number);
  }
  s.ready = true;
}
async function surahs(s) {
  view.replaceChildren(el('p','جارٍ التحميل…'));
  try {
    const [all] = await Promise.all([getQuran(), source(s)]);
    view.replaceChildren(back(), el('h2', s.n), ...all.filter(x => !s.has || s.has.includes(x.number))
      .map(x => row(el('span', ar(x.number), 'face'), x.name, () => open(s, all, x.number))));
    scrollTo(0,0);
  } catch { view.replaceChildren(back(), el('p','تعذر تحميل التلاوة، اتأكد من النت.')); }
}
async function open(s, all, n) {
  close(); const mine = token, x = all[n - 1];
  let times = null;
  if (s.timed) try {
    const t = await getJSON(`${API}ayat_timing?surah=${n}&read=${s.timed.id}`);
    if (t.filter(a => a.ayah > 0).length === x.ayahs.length) times = t;
  } catch {}
  if (mine !== token) return;
  const mode = times ? 'timed' : s.ea ? 'ayah' : 'full';
  const [basmala] = splitBasmala(n, x.ayahs[0].text);
  const texts = x.ayahs.map((a, i) => `${i ? a.text : splitBasmala(n, a.text)[1]} ﴿${ar(a.numberInSurah)}﴾`);
  const p = el('p'), stage = el('div','','stage'), info = el('small'), seek = el('input');
  let cur = -2;
  const paint = i => {
    if (i === cur) return; cur = i;
    p.textContent = mode === 'full' ? texts.join('\n') : i < 0 ? basmala || 'أعوذ بالله من الشيطان الرجيم' : texts[i];
    p.className = mode === 'full' ? 'all long' : p.textContent.length > 220 ? 'long' : '';
    stage.scrollTop = 0; p.animate?.([{opacity:0},{opacity:1}], 350);
    info.textContent = mode === 'full' ? 'السورة كاملة' : i < 0 ? '' : `الآية ${ar(i + 1)} من ${ar(x.ayahs.length)}`;
  };
  stage.append(p);
  const start = i => times.find(a => a.ayah === i + 1);
  const go = i => {
    i = Math.max(0, Math.min(x.ayahs.length - 1, i)); paint(i);
    if (mode === 'timed') audio.currentTime = start(i).start_time / 1000;
    else audio.src = EA + s.ea + '/' + pad(n) + pad(i + 1) + '.mp3';
    audio.play().catch(() => {});
  };
  const move = d => { const t = n + d; if (t >= 1 && t <= 114 && (!s.has || s.has.includes(t))) open(s, all, t); };
  const toggle = glass('M8 5v14M16 5v14', 'تشغيل أو إيقاف', () => audio.paused ? audio.play() : audio.pause(), 'big');
  const names = mode === 'full' ? ['بدون تكرار','تكرار السورة'] : ['بدون تكرار','تكرار الآية','تكرار السورة'];
  repeat %= names.length;
  const rep = btn(names[repeat], () => { repeat = (repeat + 1) % names.length; rep.textContent = names[repeat]; }, 'g');
  const line = (...k) => { const r = el('div','','row'); r.append(...k); return r; };
  const type = {Meccan:'مكية', Medinan:'مدنية'}[x.revelationType];
  seek.type = 'range'; seek.min = 0; seek.max = 1000; seek.value = 0; seek.setAttribute('aria-label','التقديم');
  seek.onchange = () => { if (mode === 'ayah') go(Math.round(seek.value / 1000 * (x.ayahs.length - 1))); else if (audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; };
  pl = el('div','','pl');
  pl.append(line(glass('M6 6l12 12M18 6L6 18', 'إغلاق', close)),
    line(el('span', s.n, 'g'), el('span', x.name, 'g'), ...(type ? [el('span', type, 'g')] : [])),
    stage, info, seek,
    // الترتيب من اليمين: السابق ثم التشغيل ثم التالي
    line(glass('M18 6l-7 6 7 6M11 6l-7 6 7 6', 'السورة السابقة', () => move(-1)),
      ...(mode === 'full' ? [] : [glass('M9 6l7 6-7 6', 'الآية السابقة', () => go(cur - 1))]), toggle,
      ...(mode === 'full' ? [] : [glass('M15 6l-7 6 7 6', 'الآية التالية', () => go(cur + 1))]),
      glass('M6 6l7 6-7 6M13 6l7 6-7 6', 'السورة التالية', () => move(1))),
    line(rep));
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
    if (mode === 'ayah') { seek.value = cur / Math.max(1, x.ayahs.length - 1) * 1000; return; }
    if (audio.duration) seek.value = audio.currentTime / audio.duration * 1000;
    if (mode !== 'timed' || audio.paused || audio.seeking) return;
    const ms = audio.currentTime * 1000, now = start(cur);
    if (repeat === 1 && now && ms >= now.end_time - 80) { audio.currentTime = now.start_time / 1000; return; }
    let i = -1; for (const a of times) if (a.ayah > 0 && ms >= a.start_time) i = Math.max(i, a.ayah - 1);
    paint(i);
  }, 100);
  if (mode === 'ayah') return go(0);
  paint(mode === 'full' ? 0 : -1);
  audio.src = (mode === 'timed' ? s.timed.folder_url : s.server) + pad(n) + '.mp3';
  audio.play().catch(() => {});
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
})();
