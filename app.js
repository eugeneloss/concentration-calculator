'use strict';
const $ = id => document.getElementById(id);
const defaults = { capacity: '3000', current: '12', volume: '750', added: '0' };
const fields = Object.keys(defaults);
const key = 'liquid-concentration-v1';
const fmt = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 });
const num = s => /^\d+(?:[.,]\d*)?$|^[.,]\d+$/.test(s.trim()) ? Number(s.trim().replace(',', '.')) : NaN;
const display = n => fmt.format(Math.abs(n) < 0.0000001 ? 0 : n);
const pct = n => `${display(n)}%`;
const litres = n => `${display(n)} L`;
const volumeMax = c => Math.max(0, Math.ceil(c * 100 - 1e-8) / 100 - 0.01);
function read() { return Object.fromEntries(fields.map(id => [id, num($(id).value)])); }
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && fields.every(id => typeof saved[id] === 'string')) {
      const p = fields.map(id => num(saved[id]));
      Concentration.calculate(...p);
      if (p[0] >= .01) return saved;
    }
  } catch (_) { /* Storage may be unavailable; the calculator still works. */ }
  return defaults;
}
function load(values) { fields.forEach(id => { $(id).value = values[id]; }); }
function syncSlider(id, value, maximum) {
  const slider = $(id + '-range');
  if (id === 'volume') { slider.max = maximum > 0 ? maximum : 1; slider.disabled = !(maximum > 0); }
  const upper = Number(slider.max);
  const v = Number.isFinite(value) ? Math.max(0, Math.min(upper, value)) : 0;
  slider.value = v;
  slider.style.setProperty('--fill', `${upper > 0 ? 100 * v / upper : 0}%`);
}
function render() {
  const {capacity, current, volume, added} = read();
  const capOK = Number.isFinite(capacity) && capacity >= .01 && capacity <= 1e12;
  const cOK = Number.isFinite(current) && current >= 0 && current <= 100;
  const aOK = Number.isFinite(added) && added >= 0 && added <= 100;
  const vOK = Number.isFinite(volume) && volume >= 0 && capOK && volume < capacity;
  [capOK,cOK,vOK,aOK].forEach((ok,i) => $(fields[i]).setAttribute('aria-invalid', String(!ok)));
  const max = capOK ? volumeMax(capacity) : 0;
  syncSlider('current',current,100); syncSlider('added',added,100); syncSlider('volume',volume,max);
  $('volume-mid').textContent = capOK ? litres(max / 2) : '—';
  $('volume-max').textContent = capOK ? litres(max) : '—';
  let error = '';
  if (!capOK) error = 'Enter a tank capacity from 0.01 to 1 trillion litres.';
  else if (!cOK || !aOK) error = 'Enter concentrations from 0 to 100%.';
  else if (!vOK) error = 'Added volume must be 0 or more, and less than tank capacity.';
  $('error').hidden = !error; $('error').textContent = error;
  if (error) {
    ['result','change','fill-share','existing-volume','added-volume','minimum','maximum'].forEach(id => $(id).textContent = '—');
    $('existing-bar').style.width = $('added-bar').style.width = '0%';
    $('tank').setAttribute('aria-label','Invalid input'); $('interval').hidden = true;
    return;
  }
  const r = Concentration.calculate(capacity,current,volume,added);
  $('result').textContent = pct(r.final);
  $('change').textContent = `${r.change > .0000001 ? '+' : ''}${display(r.change)} percentage points`;
  $('fill-share').textContent = `${pct(r.fraction*100)} added`;
  $('existing-bar').style.width = `${100*(1-r.fraction)}%`; $('added-bar').style.width = `${100*r.fraction}%`;
  $('existing-volume').textContent = litres(r.existing); $('added-volume').textContent = litres(volume);
  $('tank').setAttribute('aria-label', `${litres(r.existing)} existing (inferred), ${litres(volume)} added`);
  $('minimum').textContent = pct(r.minimum); $('maximum').textContent = pct(r.maximum);
  $('interval').hidden = false; $('interval-fill').style.left = `${r.minimum}%`; $('interval-fill').style.width = `${r.maximum-r.minimum}%`; $('interval-marker').style.left = `${r.final}%`;
  try { localStorage.setItem(key, JSON.stringify(Object.fromEntries(fields.map(id => [id,$(id).value])))); } catch (_) {}
}
load(restore());
fields.forEach(id => $(id).addEventListener('input', render));
for (const id of ['current','volume','added']) {
  $(id+'-range').addEventListener('input', e => {
    let value = Number(e.target.value);
    if (id === 'volume') {
      const c = num($('capacity').value), max = volumeMax(c);
      const step = c >= 100 ? 1 : c >= 10 ? .1 : .01;
      value = Math.min(max, Math.round(value / step) * step);
      if (Number(e.target.value) >= max) value = max;
      value = Number(value.toFixed(2));
    } else { value = Math.round(value * 10) / 10; }
    $(id).value = String(value); render();
  });
}
$('reset').addEventListener('click', () => { load(defaults); render(); });
render();
async function offline() {
  const status = $('offline-status');
  if (!('serviceWorker' in navigator) || !window.isSecureContext) { status.textContent = 'Offline installation requires HTTPS or localhost.'; return; }
  const setReady = () => { status.textContent = navigator.onLine ? 'Ready for offline use' : 'Offline · calculator ready'; };
  try {
    await navigator.serviceWorker.register('./service-worker.js');
    await navigator.serviceWorker.ready;
    setReady(); window.addEventListener('online',setReady); window.addEventListener('offline',setReady);
  } catch (_) { status.textContent = 'Offline setup failed. Reload while online to retry.'; }
}
offline();
