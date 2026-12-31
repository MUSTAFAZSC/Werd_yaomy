// الليميت اليومي، أدوات المطور، تشغيل الآيات
const CAP = 150, stampNow = () => firebase.firestore.FieldValue.serverTimestamp();
const ref = (c, id) => db.collection(c).doc(id);
const rawScore = score;
let mod = {}, unsub;
score = function () {
  const s = rawScore();
  if (!pro.ready) return s;
  const d = today(), l = data.lim || {day:d, raw:s.pts, total:s.pts, today:0};
  if (l.day !== d) { l.day = d; l.today = 0; }
  let diff = s.pts - l.raw;
  if (diff > 0) { diff = Math.min(diff, CAP - l.today); l.today += diff; if (l.today >= CAP && diff) say('وصلت لحد النقاط اليومي (150) 👏'); }
  l.total = Math.max(0, l.total + diff); l.raw = s.pts; data.lim = l;
  return {...s, pts:Math.max(0, l.total + (mod.adj || 0))};
};
// base = نقاط بداية اليوم، وقواعد Firestore بتتأكد منها
const dayOf = ms => new Date(ms + 7200000).toISOString().slice(0, 10);
async function baseOf(uid) {
  const o = (await ref('board', uid).get({source:'server'})).data();
  if (!o) return 0;
  return o.at && dayOf(o.at.toMillis()) === dayOf(Date.now()) ? o.base : (o.pts ?? o.base ?? 0);
}
const pro = window.pro = {
  ready:false,
  empty: async () => ({base:await baseOf(user.uid), at:stampNow()}),
  async stamp(e) {
    if (!pro.ready) throw new Error('wait');
    return e.name ? {...e, base:await baseOf(user.uid), at:stampNow()} : pro.empty();
  },
  tap(c, r) { if (window.isDev) { c.style.cursor = 'pointer'; c.onclick = () => openUser(r.id); } },
  ayah(one, base, num, count) {
    const url = n => `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${base + n}.mp3`;
    const play = (n, more) => {
      player.src = url(n); const mine = player.src;
      player.onended = () => { if (more && n < count && player.src === mine) play(n + 1, true); };
      player.play().catch(() => say('تعذر تشغيل الصوت.'));
    };
    $('toEnd')?.remove();
    one.hidden = false; one.textContent = `▶ الآية ${ar(num)} بس`; one.onclick = () => play(num, false);
    const all = btn(`⏩ من ${ar(num)} للآخر`, () => play(num, true), 'btn'); all.id = 'toEnd'; one.after(all);
  }
};
const done = async f => { try { await f(); say('تم ✓'); } catch { say('تعذر التنفيذ، راجع النت والقواعد.'); } };
async function setBlock(id, block, msg = '') {
  await ref('mod', id).set({block, msg}, {merge:true});
  await setBan(block ? [...new Set([...(cfg.banned || []), id])] : (cfg.banned || []).filter(x => x !== id));
}
// صفحة التحكم في شخص (للمطور فقط، والقواعد بتمنع غيره)
async function openUser(id) {
  if (!window.isDev) return;
  const [b, u, m] = (await Promise.all(['board','users','mod'].map(c => ref(c, id).get()))).map(x => x.data() || {});
  const num = field('number','عدد النقاط'), name = field('text','اسم جديد'), msg = field('text','رسالة الحظر');
  msg.value = m.msg || '';
  const points = sign => done(async () => {
    const pts = Math.max(0, (b.pts || 0) + sign * Math.abs(Math.trunc(+num.value))), diff = pts - (b.pts || 0);
    const batch = db.batch();
    batch.set(ref('board', id), {pts, base:pts, at:stampNow()}, {merge:true});
    batch.set(ref('mod', id), {adj:firebase.firestore.FieldValue.increment(diff)}, {merge:true});
    await batch.commit(); if (id === user.uid) mod.adj = (mod.adj || 0) + diff; b.pts = pts; head.textContent = title();
  });
  const title = () => `${b.name || u.profile?.name || 'بدون اسم'} - ${ar(b.pts || 0)} نقطة`;
  const head = el('h2', title());
  const v = veilBox(head,
    el('p', `الموبايل: ${u.profile?.phone || '-'} | ورود: ${ar(u.wirds || 0)} | ختمات: ${ar(u.khatmas || 0)}`, 'muted'),
    num, btn('➕ زود', () => points(1)), btn('➖ قلل', () => points(-1)),
    name, btn('غيّر الاسم', () => done(() => ref('users', id).set({nick:name.value.trim()}, {merge:true}).then(() => ref('board', id).set({name:name.value.trim()}, {merge:true})))),
    btn('امسح الصورة', () => done(() => Promise.all([ref('users', id).set({photo:''}, {merge:true}), ref('board', id).set({photo:''}, {merge:true})]))),
    msg, btn('⛔ احظر وابعت الرسالة', () => { if (id !== user.uid && confirm('متأكد من الحظر؟')) done(() => setBlock(id, true, msg.value.trim())); }),
    btn('✅ فك الحظر', () => done(() => setBlock(id, false))),
    btn('امسح من التصنيف', () => { if (confirm('متأكد؟')) done(() => ref('board', id).delete()); }),
    btn('⬅ رجوع', () => v.remove(), 'btn link'));
}
// لوحة المطور على هيئة صفحات
const box = $('devBox'), alerts = el('div');
const page = (name, ...kids) => { const d = el('details'); d.append(el('summary', name), ...kids); return d; };
const tools = [...box.children].filter(c => c.tagName === 'BUTTON' && c.id !== 'devSave' && c.id !== 'devList' || c === up);
form.prepend(page('🚨 التنبيهات', alerts), page('👥 المشاركين', $('devList'), people), page('🧰 النسخ والأدوات', ...tools));
find.remove(); box.querySelectorAll(':scope > small').forEach(x => x.remove());
box.querySelector('h2').textContent = 'لوحة المطور';
const back = btn('⬅ رجوع للأقسام', () => openPage(null), 'btn link'); box.prepend(back);
function openPage(d) {
  for (const x of form.children) { x.open = x === d; x.hidden = !!d && x !== d; }
  back.hidden = !d; $('devSave').hidden = !d; scrollTo(0,0);
}
form.addEventListener('click', e => {
  const s = e.target.closest('summary'); if (!s) return;
  e.preventDefault(); openPage(s.parentElement);
  if (s.parentElement.contains(alerts)) loadAlerts();
});
openPage(null);
async function loadAlerts() {
  alerts.replaceChildren(el('p','جارٍ التحميل…'));
  try {
    const [rows, mods] = await Promise.all([boardDocs(), db.collection('mod').get()]);
    const m = Object.fromEntries(mods.docs.map(d => [d.id, d.data()]));
    const bad = rows.filter(d => { const r = d.data(); return r.pts - (r.base ?? r.pts) > CAP && !(m[d.id]?.ignored >= r.pts) && !m[d.id]?.block; });
    const card = (text, ...acts) => { const c = el('div','','card'); c.append(el('p', text), ...acts); return c; };
    alerts.replaceChildren(
      ...bad.map(d => { const r = d.data(); return card(`⚠️ ${r.name} زاد ${ar(r.pts - r.base)} نقطة فوق بداية يومه (الإجمالي ${ar(r.pts)}). احتمال تلاعب.`,
        btn('احظر / تحكم', () => openUser(d.id)),
        btn('تجاهل', () => done(async () => { await ref('mod', d.id).set({ignored:r.pts}, {merge:true}); loadAlerts(); }), 'btn link')); }),
      ...mods.docs.filter(d => d.data().block).map(d => card(`محظور: ${rows.find(x => x.id === d.id)?.data().name || d.id}`, btn('تحكم', () => openUser(d.id)))));
    if (!alerts.childNodes.length) alerts.append(el('p','مفيش تنبيهات ✓'));
  } catch { alerts.replaceChildren(el('p','تعذر التحميل. اتأكد إنك نشرت القواعد الجديدة.')); }
}
const prevExtras = loadExtras;
loadExtras = async function () {
  pro.ready = false; mod = {}; unsub?.(); unsub = null; $('blocked')?.remove(); openPage(null);
  await prevExtras();
  if (!user || !CLOUD) return;
  try { mod = (await ref('mod', user.uid).get()).data() || {}; } catch { return; }
  if (mod.block) {
    const v = veilBox(el('h2','⛔ تم حظر حسابك'), el('p', mod.msg || ''), btn('تسجيل الخروج', () => auth.signOut()));
    v.id = 'blocked'; v.style.cssText = 'background:var(--bg);z-index:90'; return;
  }
  pro.ready = true; unsub = ref('mod', user.uid).onSnapshot(x => mod = x.data() || {}, () => {});
  if (data) { save().catch(() => {}); if (tab === 'rank') showRank(); }
};
