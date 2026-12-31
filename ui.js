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
