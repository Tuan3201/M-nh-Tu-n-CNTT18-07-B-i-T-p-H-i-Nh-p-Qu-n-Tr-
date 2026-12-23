// Sao chép danh sách tài nguyên tĩnh cho bản demo. Không chuyển dữ liệu máy chủ.
const fs = require('node:fs'),
  path = require('node:path');
const dir = path.resolve(__dirname, 'docs');
const get = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8'),
  put = (f, s) => fs.writeFileSync(path.join(dir, f), s);
fs.mkdirSync(path.join(dir, 'vendor'), { recursive: true });
const portal = get('portal.html'),
  garage = get('index.html');
const assets = [...new Set([...(portal + garage).matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]))];
for (const f of [...assets, 'vendor/font.txt', 'vendor/lucide.txt', 'vendor/three-license.txt']) {
  if (!/^(vendor\/)?[\w.-]+\.(js|css|txt)$/.test(f)) throw Error(f);
  fs.copyFileSync(path.join(__dirname, f), path.join(dir, f));
}
const preview = '<script src="preview.js"></script>';
put(
  'preview.js',
  'window.DEMO_ROOMS=' + JSON.stringify(require('./data.js').departments) + ';\n' + get('preview.js'),
);
const home = garage.replace('<script src="access.js">', preview + '<script src="access.js">');
put('index.html', home);
put('garage.html', home);
put('.nojekyll', '');
console.log('REVORA · Đã dựng docs/ cho GitHub Pages.');
