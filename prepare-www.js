// يجهّز مجلد www للتطبيق: ينسخ index.html، ويضع مكتبة Supabase والخط Cairo محلياً
// ليعمل التطبيق بدون إنترنت. شغّله بعد npm install.
const fs = require('fs'), path = require('path');
const root = __dirname, www = path.join(root, 'www');

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(path.join(www, 'vendor'), { recursive: true });
fs.mkdirSync(path.join(www, 'fonts'), { recursive: true });

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// 1) مكتبة Supabase محلياً
const sup = path.join(root, 'node_modules/@supabase/supabase-js/dist/umd/supabase.js');
if (!fs.existsSync(sup)) { console.error('الملف غير موجود. شغّل: npm install'); process.exit(1); }
fs.copyFileSync(sup, path.join(www, 'vendor/supabase.js'));
html = html.replace(/<script src="https:\/\/cdn\.jsdelivr\.net[^"]*supabase[^"]*"><\/script>/,
                    '<script src="vendor/supabase.js"></script>');

// 2) خط Cairo محلياً (عربي + لاتيني)
const fd = path.join(root, 'node_modules/@fontsource/cairo/files');
const ranges = {
  arabic: 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122'
};
let css = '', found = 0;
for (const w of [400, 600, 700, 800]) for (const sub of ['arabic', 'latin']) {
  const f = `cairo-${sub}-${w}-normal.woff2`;
  if (!fs.existsSync(path.join(fd, f))) continue;
  fs.copyFileSync(path.join(fd, f), path.join(www, 'fonts', f)); found++;
  css += `@font-face{font-family:Cairo;font-weight:${w};font-display:swap;src:url(fonts/${f}) format('woff2');unicode-range:${ranges[sub]}}\n`;
}
if (!found) console.warn('تنبيه: لم تُوجد ملفات الخط Cairo، سيُستخدم خط النظام.');
fs.writeFileSync(path.join(www, 'fonts.css'), css);
html = html.replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link href="fonts.css" rel="stylesheet">');

fs.writeFileSync(path.join(www, 'index.html'), html);
for (const e of ['woff2','woff']) { const f = path.join(root, 'font.' + e); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(www, 'font.' + e)); }
console.log('تم تجهيز مجلد www');
