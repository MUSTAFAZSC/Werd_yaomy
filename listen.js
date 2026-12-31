// عطر أذنك: الاستماع للقرآن مع متابعة الآيات
(() => {
const EA = 'https://everyayah.com/data/';
// ea: ملف لكل آية. mp3: ملف للسورة كاملة من mp3quran
const SHEIKHS = [
  {n:'مشاري راشد العفاسي', ea:'Alafasy_128kbps'}, {n:'محمود خليل الحصري', ea:'Husary_128kbps'},
  {n:'محمد صديق المنشاوي', ea:'Minshawy_Murattal_128kbps'}, {n:'عبد الباسط عبد الصمد', ea:'Abdul_Basit_Murattal_192kbps'},
  {n:'ماهر المعيقلي', ea:'MaherAlMuaiqly128kbps'}, {n:'ياسر الدوسري', ea:'Yasser_Ad-Dussary_128kbps'},
  {n:'أبو بكر الشاطري', ea:'Abu_Bakr_Ash-Shaatree_128kbps'}, {n:'خالد القحطاني', ea:'Khaalid_Abdullaah_al-Qahtaanee_192kbps'},
  {n:'عبد الرحمن العوسي', mp3:'العوسي'}, {n:'إدريس أبكر', mp3:'أبكر'}, {n:'محمد اللحيدان', mp3:'اللحيدان'}
];
document.head.append(el('style', `
#v-listen{padding-bottom:20px}
.ls{display:flex;align-items:center;gap:14px;width:100%;text-align:right;margin:0 0 10px;padding:14px;border:1px solid #d4af3755;border-radius:18px;background:linear-gradient(120deg,#0d3b32,#0a1f2b);color:#f7efd8;font:1.15rem Amiri,serif;cursor:pointer}
.star{position:relative;width:46px;height:46px;flex:none;display:grid;place-items:center;color:#10261f;font-weight:700;isolation:isolate}
.star:before,.star:after{content:"";position:absolute;inset:6px;background:#d4af37;z-index:-1}.star:after{transform:rotate(45deg)}
.pl{position:fixed;inset:0;z-index:15;display:flex;flex-direction:column;gap:10px;padding:calc(14px + env(safe-area-inset-top)) 16px calc(14px + env(safe-area-inset-bottom));color:#f7efd8;text-align:center;
background:radial-gradient(circle at 50% -10%,#1f7a63aa,transparent 55%),repeating-conic-gradient(from 22.5deg,#d4af3710 0 45deg,transparent 0 90deg) 0 0/72px 72px,linear-gradient(#0b2a26,#06111c)}
.pl .txt{flex:1;overflow:auto;border-block:1px solid #d4af3766;font:var(--qsize,1.6rem)/2.3 'Amiri Quran',Amiri,serif;padding:30vh 4px}
.pl .txt p{margin:0 0 14px;opacity:.35;cursor:pointer;transition:opacity .3s}.pl .txt p.on{opacity:1;color:#ffe9a8}.pl .txt.full p{opacity:1}
.pl .row{display:flex;justify-content:center;align-items:center;gap:10px}
.pl button{width:auto;margin:0;min-height:44px;border:1px solid #d4af3766;border-radius:30px;background:#ffffff12;color:inherit;font:1rem Amiri,serif;padding:8px 14px;cursor:pointer}
.pl button.big{width:68px;height:68px;font-size:1.6rem;background:#d4af37;color:#10261f}.pl input{width:100%;accent-color:#d4af37}
`));
const view = el('section','','view'); view.id = 'v-listen'; view.hidden = true;
document.querySelector('.app').append(view); TITLES.listen = 'عطر أذنك';
const audio = new Audio(); let pl, st;
const pad = n => String(n).padStart(3, '0');
const close = () => { audio.pause(); audio.removeAttribute('src'); pl?.remove(); pl = null; };
const row = (mark, text, fn) => { const b = btn('', fn, 'ls'); b.append(el('span', mark, 'star'), el('span', text)); return b; };
const home = () => view.replaceChildren(el('p','اختار القارئ اللي تحب تسمعه','muted'), ...SHEIKHS.map(s => row(s.n[0], s.n, () => surahs(s))));
let list;
async function surahs(s) {
  view.replaceChildren(el('p','جارٍ التحميل…'));
  try {
    const all = await getQuran();
    if (s.mp3 && !s.server) {
      list ||= (await getJSON('https://mp3quran.net/api/v3/reciters?language=ar')).reciters;
      const m = list.find(r => r.name.includes(s.mp3))?.moshaf[0];
      if (!m) throw 0;
      s.server = m.server; s.has = m.surah_list.split(',').map(Number);
    }
    view.replaceChildren(btn('⬅ القراء', home, 'btn link'), el('h2', s.n),
      ...all.filter(x => !s.has || s.has.includes(x.number)).map(x => row(ar(x.number), x.name, () => open(s, all, x.number))));
    scrollTo(0,0);
  } catch { view.replaceChildren(btn('⬅ القراء', home, 'btn link'), el('p','تعذر تحميل تلاوات القارئ ده، اتأكد من النت وجرّب تاني.')); }
}
function open(s, all, n) {
  close();
  const x = all[n - 1], txt = el('div','', s.ea ? 'txt' : 'txt full'), seek = el('input'), info = el('small');
  st = {s, all, n, i:0, rep:st?.rep || 0, rate:st?.rate || 1};
  const lines = x.ayahs.map((a, i) => {
    const p = el('p', `${i ? a.text : splitBasmala(n, a.text)[1]} ﴿${ar(a.numberInSurah)}﴾`);
    if (s.ea) p.onclick = () => play(i);
    return p;
  });
  const head = splitBasmala(n, x.ayahs[0].text)[0];
  txt.append(...(head ? [el('div', head)] : []), ...lines);
  seek.type = 'range'; seek.min = 0; seek.max = s.ea ? x.ayahs.length - 1 : 1000; seek.value = 0; seek.setAttribute('aria-label','التقديم');
  seek.onchange = () => { if (s.ea) play(+seek.value); else if (audio.duration) audio.currentTime = seek.value / 1000 * audio.duration; };
  const toggle = btn('⏸', () => audio.paused ? audio.play() : audio.pause(), 'big');
  const step = d => s.ea ? play(Math.max(0, Math.min(x.ayahs.length - 1, st.i + d))) : audio.currentTime += d * 10;
  const go_ = d => { const t = n + d; if (t >= 1 && t <= 114 && (!s.has || s.has.includes(t))) open(s, all, t); };
  const REPS = s.ea ? ['🔁 بدون تكرار','🔂 تكرار الآية','🔁 تكرار السورة'] : ['🔁 بدون تكرار','🔁 تكرار السورة'];
  st.rep %= REPS.length;
  const rep = btn(REPS[st.rep], () => { st.rep = (st.rep + 1) % REPS.length; rep.textContent = REPS[st.rep]; });
  const speed = btn(`${st.rate}×`, () => { st.rate = {1:1.25, 1.25:1.5, 1.5:0.75, 0.75:1}[st.rate]; audio.playbackRate = st.rate; speed.textContent = `${st.rate}×`; });
  const line = (...k) => { const r = el('div','','row'); r.append(...k); return r; };
  pl = el('div','','pl');
  pl.append(line(btn('✕ السور', close), el('b', `${x.name} | ${s.n}`)), txt, info, seek,
    line(btn(s.ea ? 'الآية اللي قبلها' : '‏-10 ث', () => step(-1)), toggle, btn(s.ea ? 'الآية اللي بعدها' : '‏+10 ث', () => step(1))),
    line(btn('السورة السابقة', () => go_(-1)), rep, speed, btn('السورة التالية', () => go_(1))));
  document.body.append(pl);
  audio.onplay = () => toggle.textContent = '⏸'; audio.onpause = () => toggle.textContent = '▶';
  audio.onerror = () => say('تعذر تشغيل الصوت، جرّب قارئ تاني أو اتأكد من النت.');
  audio.ontimeupdate = () => { if (!s.ea && audio.duration) seek.value = audio.currentTime / audio.duration * 1000; };
  audio.onended = () => {
    if (s.ea && st.rep === 1) return play(st.i);
    if (s.ea && st.i < x.ayahs.length - 1) return play(st.i + 1);
    if (st.rep === REPS.length - 1) return play(0);
    go_(1);
  };
  function play(i) {
    st.i = i;
    if (s.ea) {
      lines.forEach((p, k) => p.classList.toggle('on', k === i)); lines[i].scrollIntoView({block:'center', behavior:'smooth'});
      seek.value = i; info.textContent = `الآية ${ar(i + 1)} من ${ar(x.ayahs.length)}`;
      audio.src = EA + s.ea + '/' + pad(n) + pad(i + 1) + '.mp3';
    } else { info.textContent = 'تلاوة السورة كاملة (من غير تظليل للآيات)'; audio.src = s.server + pad(n) + '.mp3'; }
    audio.playbackRate = st.rate; audio.play().catch(() => {});
  }
  play(0);
}
// الزرار الجديد مكان البحث، والبحث جنب القرآن
TABS[3][0] = 'listen';
const nav = document.querySelectorAll('nav button')[3];
nav.querySelector('svg').innerHTML = '<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 14h3v6H4zM17 14h3v6h-3z"/>';
(nav.querySelector('span') || nav.lastChild).textContent = 'عطر أذنك';
nav.onclick = () => { say(''); go('listen'); };
const find_ = btn('🔍 البحث', () => go('search'), 'pill text'); find_.id = 'findBtn'; find_.hidden = true; $('quranBtn').after(find_);
const before = show;
show = function (v) {
  close(); before(v); find_.hidden = $('quranBtn').hidden;
  if (v === 'listen') { $('mini').hidden = true; if (!view.childNodes.length) home(); }
};
})();
