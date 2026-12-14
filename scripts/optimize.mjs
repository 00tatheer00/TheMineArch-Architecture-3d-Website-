import sharp from 'sharp';
import fs from 'node:fs';
const [src, out] = process.argv.slice(2);
for (const f of fs.readdirSync(src)) {
  const p = `${src}/${f}`;
  if (f.endsWith('.png')) { fs.copyFileSync(p, `${out}/${f}`); continue; }
  await sharp(p).jpeg({ quality: 82, progressive: true, mozjpeg: true }).toFile(`${out}/${f}`);
}
