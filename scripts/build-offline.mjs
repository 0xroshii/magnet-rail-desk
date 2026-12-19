// Build a portable copy without browser fetches, external fonts or dependencies.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = path => new URL('../' + path, import.meta.url);
const read = path => readFileSync(file(path), 'utf8');
const types = { png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' };
function data(path) {
  const mime = types[path.split('.').pop()];
  if (!mime) throw new Error('Unknown asset ' + path);
  return 'data:' + mime + ';base64,' + readFileSync(file(path)).toString('base64');
}

const styles = read('style.css').replace(/url\("([^"]+)"\)/g, (_, path) => 'url("' + data(path) + '")');
const languages = Object.fromEntries(['en', 'zh-CN'].map(lang => [lang, JSON.parse(read('i18n/' + lang + '.json'))]));
const tables = JSON.stringify(languages).replaceAll('<', '\\u003c');
const html = read('index.html')
  .replace(/<link rel="manifest".*?>/g, '')
  .replaceAll('href="icon.png"', 'href="' + data('icon.png') + '"')
  .replace('<link rel="stylesheet" href="style.css" />', () => '<style>' + styles + '</style>')
  .replace(/<script src="([^"]+)"><\/script>/g, (_, path) => {
    const source = read(path).replace(/<\/script/gi, '<\\/script');
    return '<script>\n' + (path === 'i18n.js' ? 'window.railLocales=' + tables + ';\n' : '') + source + '\n</script>';
  });
const notices = ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'assets/fonts/Fraunces-OFL.txt', 'assets/style-flat-vector/OFL.txt']
  .map(read).join('\n').replaceAll('--', '—');
const output = process.argv[2] || fileURLToPath(file('Magnet Rail Desk.html'));
writeFileSync(output, html + '\n<!--\n' + notices + '\n-->\n');
console.log('Built', output);
