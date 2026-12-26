const PLANS = [
  {id:'p1',  label:'صَفْحَةٌ مِنَ القُرْآنِ',          unit:'page', n:1, hadith:false},
  {id:'p1h', label:'صَفْحَةٌ + حَدِيثٌ',             unit:'page', n:1, hadith:true},
  {id:'p2',  label:'صَفْحَتَانِ مِنَ القُرْآنِ',        unit:'page', n:2, hadith:false},
  {id:'p2h', label:'صَفْحَتَانِ + حَدِيثٌ',           unit:'page', n:2, hadith:true},
  {id:'p3',  label:'ثَلَاثُ صَفَحَاتٍ',       unit:'page', n:3, hadith:false},
  {id:'r1',  label:'رُبْعُ حِزْبٍ',       unit:'quarter', n:1, hadith:false},
  {id:'r1h', label:'رُبْعُ حِزْبٍ + حَدِيثٌ',          unit:'quarter', n:1, hadith:true},
];
const MAX = {page:604, quarter:240};
const $ = id => document.getElementById(id);
const CFG = self.WERD_CONFIG;
const CLOUD = !!CFG.firebase.apiKey;
let user = null, data = null, extra = false, timer = null;

const today = () => new Date().toLocaleDateString('en-CA');
const plan = () => PLANS.find(p => p.id === data.plan);
const show = id => ['auth','setup','home'].forEach(s => $(s).hidden = s !== id);
const say = t => { $('msg').textContent = t || ''; $('msg').hidden = !t; };
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

// ---------- التخزين ----------
let auth, db;
if (CLOUD) {
  firebase.initializeApp(CFG.firebase);
  auth = firebase.auth(); db = firebase.firestore();
}
async function load() {
  if (CLOUD) return (await db.collection('users').doc(user.uid).get()).data() || null;
  return JSON.parse(localStorage.getItem('werd:' + user.uid) || 'null');
}
async function save() {
  if (CLOUD) return db.collection('users').doc(user.uid).set(data, {merge:true});
  localStorage.setItem('werd:' + user.uid, JSON.stringify(data));
}

// ---------- المحتوى ----------
async function getJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
const quranUnit = async (unit, i) =>
  (await getJSON(`https://api.alquran.cloud/v1/${unit === 'page' ? 'page' : 'hizbQuarter'}/${i}/quran-uthmani`)).data.ayahs;

async function render() {
  show('home');
  const p = plan(), doneToday = data.lastDone === today();
  $('days').textContent = data.doneDates.length;
  $('khatmas').textContent = data.khatmas;
  $('streak').textContent = streak();
  $('bar').value = (data.pos - 1) / MAX[p.unit] * 100;
  $('gcal').href = calendarLink();
  const box = $('reading');
  if (doneToday && !extra) {
    box.replaceChildren(el('h2','تَقَبَّلَ اللهُ 🤲'), el('p','أَتْمَمْتَ وِرْدَ اليَوْمِ. نَلْقَاكَ غَدًا.'));
    const more = el('button','اقْرَأْ وِرْدًا إِضَافِيًّا','alt');
    more.onclick = () => { extra = true; render(); };
    box.append(more);
    $('done').hidden = true;
    return;
  }
  $('done').hidden = false; $('done').disabled = true;
  box.replaceChildren(el('p','جاري تحميل الورد…'));
  try {
    const parts = [];
    for (let k = 0; k < p.n && data.pos + k <= MAX[p.unit]; k++) {
      const i = data.pos + k;
      parts.push(el('h3', p.unit === 'page' ? `صفحة ${i}` : `الربع ${i} من 240`));
      let div, surah;
      for (const a of await quranUnit(p.unit, i)) {
        if (a.surah.number !== surah) {
          surah = a.surah.number;
          parts.push(el('div', a.surah.name, 'surah'));
          div = el('div', '', 'quran'); parts.push(div);
        }
        div.append(a.text + ' ', el('span', `﴿${a.numberInSurah.toLocaleString('ar-EG')}﴾ `, 'num'));
      }
    }
    if (p.hadith) {
      const n = data.hadith % 42 + 1;
      try {
        const h = await getJSON(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-nawawi/${n}.json`);
        const d = el('div','','hadith');
        d.append(el('h3', `من الأربعين النووية - حديث ${n}`), el('p', h.hadiths[0].text));
        parts.push(d);
      } catch { parts.push(el('p','تعذر تحميل الحديث، جرّب تاني بعدين.','note')); }
    }
    box.replaceChildren(...parts);
    $('done').disabled = false;
  } catch {
    box.replaceChildren(el('p','تعذر تحميل الورد. اتأكد من النت وحدّث الصفحة.'));
  }
}

function streak() {
  const set = new Set(data.doneDates), d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(d.toLocaleDateString('en-CA'))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

$('done').onclick = async () => {
  $('done').disabled = true;
  const p = plan();
  data.pos += p.n;
  if (data.pos > MAX[p.unit]) { data.pos = 1; data.khatmas++; say('مبروك ختمت القرآن! 🎉'); }
  if (p.hadith) data.hadith++;
  if (!data.doneDates.includes(today())) data.doneDates.push(today());
  data.lastDone = today(); extra = false;
  try { await save(); } catch { say('التقدم لسه ما اتحفظش، اتأكد من النت.'); }
  render(); scrollTo(0,0);
};

// ---------- الاختيارات ----------
PLANS.forEach((p, i) => {
  const l = el('label'), r = el('input');
  r.type = 'radio'; r.name = 'plan'; r.value = p.id; r.checked = i === 0;
  const ic = el('i', '', 'ico ' + ['green','blue','violet','orange','red','gold','green'][i]);
  ic.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14"/></svg>';
  l.style.setProperty('--d', i);
  l.append(ic, el('span', p.label), r); $('plans').append(l);
});

async function currentPage() {
  if (!data) return 1;
  return plan().unit === 'page' ? data.pos : (await quranUnit('quarter', data.pos))[0].page;
}
$('change').onclick = async () => {
  try {
    $('startPage').value = await currentPage();
    $('startPage').dataset.old = $('startPage').value;
    document.querySelector(`[value=${data.plan}]`).checked = true;
    $('time').value = data.time; show('setup'); say('');
  } catch { say('محتاج نت علشان تغير الورد.'); }
};
$('setupForm').onsubmit = async e => {
  e.preventDefault();
  const p = PLANS.find(x => x.id === new FormData(e.target).get('plan'));
  const page = Number($('startPage').value);
  try {
    let pos;
    if (data && plan().unit === p.unit && $('startPage').value === $('startPage').dataset.old) pos = data.pos;
    else pos = p.unit === 'page' ? page : (await quranUnit('page', page))[0].hizbQuarter;
    data = {doneDates:[], khatmas:0, hadith:0, lastDone:'', ...data,
      plan:p.id, pos, time:$('time').value, tz:Intl.DateTimeFormat().resolvedOptions().timeZone};
    await save(); say(''); render(); schedule();
  } catch { say('حصلت مشكلة في الحفظ. اتأكد من النت وجرّب تاني.'); }
};

// ---------- التذكير ----------
function calendarLink() {
  const d = today().replaceAll('-',''), [h,m] = data.time.split(':');
  const end = String(Math.min(+m + 15, 59)).padStart(2,'0');
  const q = new URLSearchParams({action:'TEMPLATE', text:'ورد يومي 📖',
    details:'وقت وردك: ' + location.href, dates:`${d}T${h}${m}00/${d}T${h}${end}00`,
    recur:'RRULE:FREQ=DAILY', ctz:data.tz});
  return 'https://calendar.google.com/calendar/render?' + q;
}
// تذكير والصفحة مفتوحة
function schedule() {
  clearInterval(timer);
  timer = setInterval(async () => {
    if (!data || Notification?.permission !== 'granted' || data.fcmToken) return;
    const now = new Date().toTimeString().slice(0,5);
    if (now === data.time && data.lastDone !== today() && localStorage.getItem('notified') !== today()) {
      localStorage.setItem('notified', today());
      const reg = await navigator.serviceWorker.ready;
      reg.showNotification('ورد يومي 📖', {body:'حان وقت وردك اليوم', icon:'icon-192.png'});
    }
  }, 20000);
}
$('notify').onclick = async () => {
  if (!('Notification' in window) || location.protocol === 'file:')
    return say('الإشعارات محتاجة الموقع يكون مرفوع على الإنترنت (https). استخدم تقويم جوجل دلوقتي.');
  if (await Notification.requestPermission() !== 'granted') return say('الإشعارات مقفولة. فعّلها من إعدادات الموقع في كروم.');
  if (CLOUD && CFG.vapidKey) {
    try {
      const reg = await navigator.serviceWorker.ready;
      data.fcmToken = await firebase.messaging().getToken({vapidKey:CFG.vapidKey, serviceWorkerRegistration:reg});
      await save(); say('تمام، الإشعارات اتفعلت ✓');
    } catch { say('تعذر تفعيل الإشعارات. راجع إعدادات Firebase.'); }
  } else say('اتفعلت، بس هتوصلك والموقع مفتوح بس. للتذكير والموقع مقفول استخدم تقويم جوجل.');
  schedule();
};

// ---------- الحساب ----------
const ERR = {
  'auth/invalid-credential':'الإيميل أو كلمة السر غلط',
  'auth/email-already-in-use':'الإيميل ده عنده حساب بالفعل',
  'auth/weak-password':'كلمة السر ضعيفة',
  'auth/invalid-email':'الإيميل مش صحيح',
};
const fail = e => say(ERR[e.code] || 'حصلت مشكلة، جرّب تاني');
async function enter(u) {
  user = u; data = null; extra = false; say('');
  if (!u) { clearInterval(timer); return show('auth'); }
  try { data = await load(); } catch { return say('تعذر تحميل حسابك. حدّث الصفحة.'); }
  if (data) { render(); schedule(); } else show('setup');
}
$('authForm').onsubmit = e => {
  e.preventDefault();
  const email = $('email').value.trim().toLowerCase();
  if (CLOUD) auth.signInWithEmailAndPassword(email, $('password').value).catch(fail);
  else { localStorage.setItem('werd:user', email); enter({uid:email}); }
};
$('signup').onclick = () => {
  if (!$('authForm').reportValidity()) return;
  if (!CLOUD) return $('authForm').requestSubmit();
  if ($('password').value.length < 6) return say('كلمة السر لازم 6 حروف على الأقل');
  auth.createUserWithEmailAndPassword($('email').value.trim(), $('password').value).catch(fail);
};
$('reset').onclick = () => {
  if (!CLOUD) return say('وضع التجربة مافيهوش كلمة سر.');
  if (!$('email').value) return say('اكتب الإيميل الأول');
  auth.sendPasswordResetEmail($('email').value).then(() => say('بعتنالك رابط على الإيميل')).catch(fail);
};
$('logout').onclick = async () => {
  if (CLOUD) {
    if (data?.fcmToken) { data.fcmToken = ''; await save().catch(()=>{}); }
    auth.signOut();
  } else { localStorage.removeItem('werd:user'); enter(null); }
};

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
$('demo').hidden = CLOUD;
if (CLOUD) auth.onAuthStateChanged(enter);
else { const u = localStorage.getItem('werd:user'); enter(u ? {uid:u} : null); }

// ---------- الوضع الليلي ----------
$('theme').onclick = () => {
  const root = document.documentElement;
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const apply = () => { root.dataset.theme = t; document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#07110f' : '#eef3ee'; };
  document.startViewTransition ? document.startViewTransition(apply) : apply();
  try { localStorage.setItem('theme', t); } catch {}
};
// احتفال بعد إتمام الورد
$('done').addEventListener('click', () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 40; i++) {
    const c = el('i', '', 'confetti');
    c.style.cssText = `--x:${(Math.random()-.5)*360}px;--y:${-Math.random()*420-80}px;background:hsl(${Math.random()*360} 85% 60%)`;
    document.body.append(c); setTimeout(() => c.remove(), 1000);
  }
});
