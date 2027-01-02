#!/usr/bin/env node
/* إرسال دعوة الساعة لكل المشتركين — بيشتغل من GitHub Actions أو من أي مكان
   المفاتيح: VAPID_PUBLIC / VAPID_PRIVATE من متغيرات البيئة (GitHub Secrets)
   الاشتراكات: subs.json في الريبو + صندوق الاشتراكات الجديدة */
const fs = require('fs');
const path = require('path');
const webpush = require('web-push');

const INBOX = 'https://ntfy.sh/daawati-subs-omda9x4k26dec';
const ROOT = path.resolve(__dirname, '..');
const SUBS = path.join(ROOT, 'subs.json');
const DUAS = path.join(ROOT, 'data', 'dua-rotate.json');

const PUB = process.env.VAPID_PUBLIC;
const PRIV = process.env.VAPID_PRIVATE;
if (!PUB || !PRIV) { console.error('missing VAPID keys'); process.exit(1); }
webpush.setVapidDetails('mailto:noreply@alomdamedia.github.io', PUB, PRIV);

function readSubs() {
  try { return JSON.parse(fs.readFileSync(SUBS, 'utf8')); } catch (e) { return []; }
}
function keyOf(s) { return (s && (s.endpoint || s.sub && s.sub.endpoint)) || ''; }

async function pullInbox() {
  const out = [];
  try {
    const r = await fetch(INBOX + '/json?poll=1&since=all');
    if (!r.ok) return out;
    const text = await r.text();
    for (const line of text.split('\n')) {
      if (!line.trim()) continue;
      let m;
      try { m = JSON.parse(line); } catch (e) { continue; }
      if (m.event !== 'message' || !m.message) continue;
      let d;
      try { d = JSON.parse(m.message); } catch (e) { continue; }
      if (d.sub && d.sub.endpoint) out.push({ type: 'add', sub: d.sub });
      else if (d.unsub) out.push({ type: 'del', endpoint: d.unsub });
    }
  } catch (e) { console.error('inbox read failed', e.message); }
  return out;
}

function pickDua() {
  const list = JSON.parse(fs.readFileSync(DUAS, 'utf8')).duas || [];
  if (!list.length) return null;
  const slot = Math.floor(Date.now() / (30 * 60000));
  return list[Math.abs((slot * 2654435761) % list.length)];
}

(async () => {
  let subs = readSubs().filter(s => keyOf(s));
  const inbox = await pullInbox();
  let added = 0, removed = 0;
  for (const it of inbox) {
    if (it.type === 'add') {
      if (!subs.some(s => keyOf(s) === it.sub.endpoint)) { subs.push(it.sub); added++; }
    } else if (it.type === 'del') {
      const before = subs.length;
      subs = subs.filter(s => keyOf(s) !== it.endpoint);
      if (subs.length < before) removed++;
    }
  }

  const dua = pickDua();
  if (!dua) { console.error('no duas'); process.exit(1); }
  const payload = JSON.stringify({
    title: 'دعوة الساعة 🤲',
    body: dua.t.length > 180 ? dua.t.slice(0, 177) + '…' : dua.t,
    src: dua.s,
    url: './'
  });

  let sent = 0, dead = 0, failed = 0;
  const alive = [];
  for (const s of subs) {
    try {
      await webpush.sendNotification(s, payload, { TTL: 3600 });
      sent++; alive.push(s);
    } catch (e) {
      const code = e && e.statusCode;
      if (code === 404 || code === 410) { dead++; }
      else { failed++; alive.push(s); console.error('push failed', code, (e.body || e.message || '').slice(0, 120)); }
    }
  }

  fs.writeFileSync(SUBS, JSON.stringify(alive, null, 0) + '\n');
  console.log(JSON.stringify({ inbox_msgs: inbox.length, added, removed, sent, dead_removed: dead, failed, kept: alive.length }));
})();
