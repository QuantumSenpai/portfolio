const sharp = require('sharp');
const fs = require('fs');

const visor = require('../lib/visor.json');

function icon(radius) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
  <rect width="160" height="160" rx="${radius}" fill="#205aff"/>
  <path transform="translate(20 30)" fill="#fff" fill-rule="evenodd" d="${visor.path}"/>
</svg>`);
}

async function gen() {
  const tile = icon(35);
  fs.writeFileSync('public/kyzenn.svg', tile);
  await sharp(tile).resize(16, 16).png().toFile('public/favicon-16x16.png');
  await sharp(tile).resize(32, 32).png().toFile('public/favicon-32x32.png');
  const favicon = await sharp(tile).resize(48, 48).png().toBuffer();
  fs.writeFileSync('public/favicon-48x48.png', favicon);
  await sharp(icon(0)).resize(180, 180).png().toFile('public/apple-touch-icon.png');
  await sharp(tile).resize(192, 192).png().toFile('public/icon-192.png');
  await sharp(tile).resize(512, 512).png().toFile('public/icon-512.png');
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // ICO type
  header.writeUInt16LE(1, 4); // One image
  header[6] = 48;
  header[7] = 48;
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(favicon.length, 14);
  header.writeUInt32LE(header.length, 18);
  fs.writeFileSync('public/favicon.ico', Buffer.concat([header, favicon]));
  console.log('Favicons generated successfully');
}

gen().catch(error => { console.error(error); process.exitCode = 1; });
