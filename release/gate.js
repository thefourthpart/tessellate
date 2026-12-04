/* The password gate of the public release: decrypts the ceremony data (data.enc.json, made by
   tools/build_release.py) with the password, runs it, then starts the app. The password is kept for
   the rest of the browser session so a reload doesn't ask again. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEEP = 'tessellate-pass';
  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  let payload;

  async function unlock(password) {
    payload = payload || await fetch('data.enc.json', { cache: 'no-cache' }).then((r) => r.json());
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(payload.salt), iterations: payload.iter },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    // Fails (throws) if the password is wrong.
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(payload.iv) }, key, bytes(payload.data));
    return new TextDecoder().decode(plain);
  }

  function start(code) {
    const data = document.createElement('script');
    data.textContent = code;
    document.body.appendChild(data);
    const app = document.createElement('script');
    app.src = 'js/app.js';
    app.onload = () => document.body.classList.remove('locked');
    document.body.appendChild(app);
  }

  async function attempt(password, quiet) {
    // Browsers only allow the decryption on a secure page (and in a frame, only if every page around
    // it is secure too), so say so and offer the secure address rather than failing vaguely.
    if (!window.isSecureContext || !(window.crypto && crypto.subtle)) {
      const err = $('gateError');
      err.textContent = "Your browser won't unlock the floorwork on this page because it isn't secure. ";
      const a = document.createElement('a');
      a.href = location.href.replace(/^http:/, 'https:');
      a.target = '_top';
      a.textContent = 'Open Tessellate securely';
      err.appendChild(a);
      err.hidden = false;
      return;
    }
    $('gateBtn').disabled = true;
    $('gateError').hidden = true;
    try {
      const code = await unlock(password);
      sessionStorage.setItem(KEEP, password);
      start(code);
    } catch (e) {
      sessionStorage.removeItem(KEEP);
      if (!quiet) {
        $('gateError').textContent = e instanceof DOMException || e.name === 'OperationError'
          ? "That isn't the password." : 'Could not load the floorwork; please try again.';
        $('gateError').hidden = false;
        $('gatePass').select();
      }
      $('gateBtn').disabled = false;
    }
  }

  $('gateForm').addEventListener('submit', (e) => { e.preventDefault(); attempt($('gatePass').value); });
  const kept = sessionStorage.getItem(KEEP);
  if (kept) attempt(kept, true);
})();
