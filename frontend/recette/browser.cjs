'use strict';
const { origin, tls } = require('../../scripts/recipe-target.cjs');
const fs = require('node:fs');
const path = require('node:path');
const { X509Certificate, createHash } = require('node:crypto');
const { chromium } = require('@playwright/test');

function launch(https, headless = true) {
  const args = [];
  if (https) {
    // L’exception ne concerne que la clé du serveur de recette, dans ce navigateur temporaire.
    const cert = new X509Certificate(fs.readFileSync(path.join(tls, 'localhost.crt')));
    const key = cert.publicKey.export({ type: 'spki', format: 'der' });
    args.push('--ignore-certificate-errors-spki-list=' + createHash('sha256').update(key).digest('base64'));
  }
  return chromium.launch({channel: process.platform === 'win32' ? 'msedge' : undefined, args, headless});
}

async function open() {
  const browser = await launch(true, false);
  const page = await browser.newPage({locale:'fr-FR'});
  page.on('close', () => browser.close());
  await page.goto('https://localhost:18443/');
}

if (require.main === module) open().catch(() => { console.error('Vérifier le serveur HTTPS et le certificat.'); process.exit(1); });
module.exports = { launch };
