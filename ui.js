// ترتيب أزرار الرئيسية
(() => {
const svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
document.head.append(el('style', `
.bar{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.bar>[hidden]{display:none!important}
.bar>.pill{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:100%;height:64px;min-width:0;padding:2px;box-sizing:border-box;font-size:.76rem;line-height:1.3;text-align:center}
.bar>[hidden].pill{display:none}.bar>.pill svg{width:22px;height:22px;margin:0;fill:none;stroke:#9a9aa2;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.bar #theme path{fill:#9a9aa2}`));
const bar = el('div','','bar'), top_ = $('quranBtn').parentElement, unused = 0;
$('rankBtn').parentElement.parentElement.style.minHeight = '72px';
top_.before(bar);
const put = (b, col, line, icon, label) => {
  if (!b) return;
  if (label) b.textContent = label;
  if (icon) b.insertAdjacentHTML('afterbegin', svg(icon));
  b.style.cssText = `grid-column:${col};grid-row:${line}`; bar.append(b);
};
put($('statsBtn'), 1, 1, 'M8 4h8v5a4 4 0 01-8 0zM8 6H5c0 3 1 4 3 4M16 6h3c0 3-1 4-3 4M12 13v4M8 20h8');
put($('quranBtn'), 2, 1, 'M12 6c-2-1.500-5-2-8-1v13c3-1 6-.5 8 1 2-1.500 5-2 8-1V5c-3-1-6-.5-8 1zM12 6v13');
put($('findBtn'), 3, 1, 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l4 4');
put($('theme'), 4, 1);
put($('contactBtn'), 1, 2, 'M4 5h16v11H9l-5 4zM9 9h6M9 12h4');
put($('shareBtn'), 2, 2);
put([...document.querySelectorAll('button.pill')].find(b => b.textContent === 'المطور'), 3, 2, 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4');
put($('rankBtn'), 4, 2);
put($('installBtn'), 4, 3);
$('shareBtn')?.append('شارك التطبيق'); $('rankBtn').append('التصنيف'); $('installBtn')?.append('تثبيت');
const mode = document.createTextNode(''); $('theme').append(mode);
const sync = () => mode.textContent = document.documentElement.dataset.theme === 'light' ? 'مظهر داكن' : 'مظهر فاتح';
new MutationObserver(sync).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']}); sync();
top_.hidden = true; top_.style.display = 'none';
})();
// الأزرار الزجاجية وشكل الإعدادات
(() => {
const ic = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
document.head.append(el('style', `
:is(.btn,.pill,.ls,.pl .g,button.btn.link){background:linear-gradient(160deg,#ffffff26,#ffffff05 55%),var(--glass)!important;color:var(--text)!important;border:1px solid var(--edge)!important;box-shadow:inset 0 1px 1px #ffffff40,0 8px 20px #0005!important;backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);text-decoration:none}
:is(.btn,.pill,.ls,.pl .g):active{transform:scale(.96)}
#v-settings details{margin:0;border-radius:0;border-bottom:1px solid var(--edge)}#v-settings details.first{border-radius:24px 24px 0 0}#v-settings details.last{border-radius:0 0 24px 24px;border:0;margin-bottom:6px}#v-settings details.first.last{border-radius:24px}
#v-settings summary{justify-content:flex-start;align-items:center;gap:14px;padding:18px 0}#v-settings summary:after{margin-inline-start:auto}
#v-settings summary svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.sec{color:var(--muted);margin:22px 8px 10px}.me{display:flex;align-items:center;gap:14px;width:100%;box-sizing:border-box;padding:18px;border:0;border-radius:26px;background:#fff;color:#111;font-family:inherit;text-align:right;cursor:pointer}.me small{display:block;color:#666}.me svg{width:44px;height:44px;fill:none;stroke:#111;stroke-width:1.6}`));
const view = $('v-settings'), all = [...view.querySelectorAll(':scope > details')];
const ICONS = [['حساب','M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c1-4 4-5 7-5s6 1 7 5'], ['كلمة السر','M6 11h12v9H6zM9 11V8a3 3 0 016 0v3'], ['الإيميل','M4 6h16v12H4zM4 7l8 6 8-6'],
  ['المظهر','M12 3a9 9 0 100 18 9 9 0 000-18zM12 3v18'], ['التذكير','M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4'], ['الخصوصية','M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'], ['الخروج','M10 4H5v16h5M14 8l4 4-4 4M18 12H9']];
const used = new Set();
for (const [title, keys] of [['الحساب', ['حساب','كلمة السر','الإيميل']], ['التطبيق', ['المظهر','التذكير']], ['الأمان والخصوصية', ['الخصوصية','الخروج']], ['المزيد', null]]) {
  const found = keys ? keys.map(k => all.find(d => !used.has(d) && d.firstElementChild.textContent.includes(k))).filter(Boolean) : all.filter(d => !used.has(d));
  if (!found.length) continue;
  view.append(el('p', title, 'sec'), ...found);
  found[0].classList.add('first'); found.at(-1).classList.add('last');
  for (const d of found) {
    used.add(d); const s = d.firstElementChild;
    const text = s.textContent.replace(/^[^\u0600-\u06FF]+/, ''), path = ICONS.find(i => text.includes(i[0]))?.[1] || 'M5 12h14M12 5v14';
    s.textContent = text; s.insertAdjacentHTML('afterbegin', ic(path));
  }
}
const me = btn('', () => { const d = all[0]; if (d) { d.open = true; d.scrollIntoView({behavior:'smooth'}); } }, 'me'), who = el('span');
who.append(el('b','حسابي'), el('small','عدّل اسمك وصورتك وبياناتك'));
me.insertAdjacentHTML('afterbegin', ic(ICONS[0][1])); me.append(who);
view.querySelector('.sec')?.before(me);
})();
// القايمة الجانبية وزرار القرآن الكبير
(() => {
const ic = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
document.head.append(el('style', `
.burger{display:flex;margin-bottom:10px}.burger .pill{width:52px;height:52px;padding:0}.burger svg,.drawer svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
.shade{position:fixed;inset:0;z-index:40;background:#0006}.shade[hidden]{display:none}
.drawer{position:absolute;top:12px;bottom:12px;right:10px;width:min(72vw,290px);overflow:auto;display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:30px;background:rgba(60,62,72,.45);border:1px solid var(--edge);box-shadow:0 20px 50px #000a;backdrop-filter:blur(26px) saturate(180%);-webkit-backdrop-filter:blur(26px) saturate(180%)}
.drawer>.pill{display:flex;align-items:center;justify-content:flex-start;gap:12px;width:100%;min-height:52px;flex:none;box-sizing:border-box;padding:0 16px;position:static}.drawer>[hidden]{display:none!important}.drawer #theme path:last-child{fill:currentColor}
#quranBtn.big{display:flex;align-items:center;justify-content:center;gap:10px;width:72%;height:68px;margin:0 auto 12px;font-size:1.25rem}#quranBtn.big svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.7}#quranBtn.big[hidden]{display:none}`));
const bar = document.querySelector('.bar'), quran = $('quranBtn'), drawer = el('div','','drawer'), shade = el('div','','shade'), burger = el('div','','burger');
shade.hidden = true; shade.onclick = e => { if (e.target === shade || e.target.closest('button')) shade.hidden = true; };
const item = (label, icon, fn) => { const b = btn(label, fn, 'pill'); b.insertAdjacentHTML('afterbegin', ic(icon)); return b; };
const open_ = () => { go('settings'); const d = $('v-settings').querySelector('details'); if (d) d.open = true; };
const items = [...bar.children].filter(b => b !== quran);
for (const b of items) b.style.cssText = '';
drawer.append(item('معلومات وتعديل الحساب','M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c1-4 4-5 7-5s6 1 7 5', open_), ...items,
  item('الإعدادات','M12 9a3 3 0 100 6 3 3 0 000-6zM12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2', () => go('settings')));
shade.append(drawer); document.body.append(shade);
burger.append(item('', 'M4 7h16M4 12h16M4 17h16', () => shade.hidden = false));
quran.style.cssText = ''; quran.classList.add('big'); bar.replaceWith(burger, quran);
const home = TABS[0][0], prev = show;
show = function (v) {
  prev(v); shade.hidden = true; burger.hidden = quran.hidden = v !== home;
  // قسم الخطط اتشال من الرئيسية، وزراره لسه تحت
  const rail = $('rail'); if (rail) { rail.hidden = true; rail.previousElementSibling.hidden = true; }
};
})();
