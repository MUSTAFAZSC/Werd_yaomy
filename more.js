// الضيف، ربط الحساب، الأزرار الحمرا، السبحة، خلفية المشغل
(() => {
document.head.append(el('style', `
#logout,#del,#delYes{background:linear-gradient(160deg,#ff8a8a55,#0000 55%),#b3261e!important;color:#fff!important;border-color:#ff8a8a88!important;text-decoration:none}
.pl{background:radial-gradient(70% 22% at 25% 30%,#8a93a52e,transparent 70%),radial-gradient(80% 25% at 80% 62%,#6f788a2b,transparent 70%),linear-gradient(#1b1e26,#07080b)!important}
.pl .sheet{background:#14161cf7!important}
.count-big{width:min(62vw,230px);aspect-ratio:1;border-radius:50%!important;font-size:3.2rem!important;display:block;margin:16px auto}`));
// ---------- الدخول كضيف ----------
if (CLOUD) {
  const guest = btn('الدخول كضيف', () => auth.signInAnonymously().catch(fail), 'btn soft');
  $('google').after(guest);
  const out = $('logout').onclick;
  $('logout').onclick = () => { if (!user?.isAnonymous || confirm('انت داخل كضيف: لو خرجت هيضيع تقدمك. اربط الحساب الأول. تخرج برضه؟')) return out(); };
  // ربط حساب الضيف
  const id = el('input'), pw = el('input'), box = el('details');
  id.type = 'text'; id.placeholder = 'البريد الإلكتروني أو رقم الهاتف'; pw.type = 'password'; pw.placeholder = 'كلمة السر (6 أحرف على الأقل)';
  const linked = () => { box.hidden = true; say('تم ربط الحساب وتقدمك محفوظ ✓'); };
  const bad = e => e.code === 'auth/credential-already-in-use' ? say('الحساب ده مستخدم قبل كده، اختار حساب تاني.') : fail(e);
  box.append(el('summary','ربط حساب الضيف'), id, pw,
    btn('ربط بالبريد أو الرقم', () => {
      const v = id.value.trim().toLowerCase(), n = latin(v).replace(/[\s-]/g,'').replace(/^\+?20(?=1)/,'0');
      const mail = /^01\d{9}$/.test(n) ? n + PHONE_DOMAIN : v;
      if (pw.value.length < 6) return say('يجب ألا تقل كلمة السر عن 6 أحرف');
      auth.currentUser.linkWithCredential(firebase.auth.EmailAuthProvider.credential(mail, pw.value))
        .then(({user:u}) => { linked(); if (!phoneOf(mail)) u.sendEmailVerification().catch(() => {}); }).catch(bad);
    }),
    btn('ربط بحساب جوجل', () => auth.currentUser.linkWithPopup(new firebase.auth.GoogleAuthProvider()).then(linked).catch(bad), 'btn soft'));
  $('v-settings').prepend(box);
  const prev = show;
  show = function (v) { prev(v); box.hidden = !user?.isAnonymous; };
  // مسح حساب الضيف من غير إعادة تسجيل دخول
  const yes = $('delYes').onclick;
  $('delYes').onclick = async () => {
    if (!user?.isAnonymous) return yes();
    try {
      await db.collection('board').doc(user.uid).set(await pro.empty());
      await db.collection('users').doc(user.uid).delete(); await user.delete(); say('تم مسح الحساب.');
    } catch (e) { fail(e); }
  };
}
// ---------- السبحة ----------
const DHIKR = ['سبحان الله','الحمد لله','لا إله إلا الله','الله أكبر'];
const view = el('section','','view'); view.id = 'v-tasbih'; view.hidden = true; document.querySelector('.app').append(view); TITLES.tasbih = 'السبحة';
let pick = 0, count = 0;
function draw() {
  const total = data?.sebha || {};
  const chips = DHIKR.map((d, i) => btn(d, () => { if (count && !confirm('العد الحالي مش محفوظ. تغيّر الذكر؟')) return; pick = i; count = 0; draw(); }, i === pick ? 'btn' : 'btn soft'));
  const tap = btn(ar(count), () => { count++; tap.textContent = ar(count); navigator.vibrate?.(count % 33 ? 20 : 300); if (count === 33) say('كملت ٣٣ 👏'); }, 'btn count-big');
  const store = btn('حفظ', () => {
    if (!count) return say('سبّح الأول.');
    data.sebha = {...total, [pick]:(total[pick] || 0) + count}; count = 0; save().catch(() => say('تعذر الحفظ.')); draw();
  });
  view.replaceChildren(...chips, el('h2', `${DHIKR[pick]} (٣٣ مرة)`), tap, store,
    btn('ابدأ من الأول', () => { count = 0; draw(); }, 'btn soft'), el('h2','إجمالي تسبيحاتك'),
    ...DHIKR.map((d, i) => el('p', `${d}: ${ar(total[i] || 0)}`, 'card')));
}
const inner = show;
show = function (v) { inner(v); if (v === 'tasbih') { $('mini').hidden = true; draw(); } };
const add = () => {
  const home = [...$('lib').children].find(b => b.textContent.includes('أذكار') || b.textContent.includes('قصص الأنبياء'));
  if (!home || $('sebhaFolder')) return;
  const b = btn('السبحة', () => go('tasbih'), home.className); b.id = 'sebhaFolder'; $('lib').append(b);
};
new MutationObserver(add).observe($('lib'), {childList:true}); add();
})();
