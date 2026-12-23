{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

/* ---------- Content you may want to edit ---------- */
const SKILLS = {
  'Development': ['Apex', 'Lightning Web Components', 'SOQL', 'Salesforce Flows', 'Git'],
  'Clouds': ['Sales Cloud', 'Service Cloud', 'Marketing Cloud', 'Experience Cloud', 'Nonprofit Cloud'],
  'Integration': ['REST APIs', 'Named Credentials', 'Platform Events', 'Batch Apex'],
  'Product': ['AppExchange packaging', 'System design', 'Workflow automation']
};
const CSV = [ // sample rows: contact, account name in the file, matched record id
  ['Nadia Rahman', 'Meghna Traders', '001Ab00000K3xQz'],
  ['Tom Ellis', 'Northfield Co-op', '001Ab00000K3yRt'],
  ['Sara Lind', 'Harbour Foods', '001Ab00000K40Wm'],
  ['James Okafor', 'Riverbend Ltd', null]
];
const FOLLOW = {
  Great: ['What helped most?', ['The examples', 'The trainer'], 'Highlight'],
  Okay: ['What was missing?', ['More practice', 'More time'], 'Improvement'],
  Poor: ['Should someone call you?', ['Yes, please', 'No, thanks'], 'Case: call back']
};

/* ---------- Navigation ---------- */
const nav = () => $('nav').classList.toggle('solid', scrollY > 40);
addEventListener('scroll', nav, { passive: true });
nav();

/* ---------- Name: letters widen near the pointer ---------- */
const letters = [];
document.querySelectorAll('#name span').forEach(word => {
  const chars = [...word.textContent];
  word.textContent = '';
  word.ariaHidden = 'true';
  chars.forEach(c => { const i = el('i', c); word.append(i); letters.push(i); });
});
const rest = () => letters.forEach(l => l.style.setProperty('--w', '90%'));
if (!calm) {
  letters.forEach((l, i) => {
    l.style.setProperty('--w', '50%');
    setTimeout(() => l.style.setProperty('--w', '90%'), 150 + i * 45);
  });
  $('name').addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const boxes = letters.map(l => l.getBoundingClientRect());
    letters.forEach((l, i) => {
      const b = boxes[i];
      const d = Math.hypot(e.clientX - b.x - b.width / 2, (e.clientY - b.y - b.height / 2) * 1.6);
      l.style.setProperty('--w', Math.round(70 + 70 * Math.max(0, 1 - d / 190)) + '%');
    });
  });
  $('name').addEventListener('pointerleave', rest);
}

/* ---------- The cloud of data blocks ---------- */
{
  const TOP = [255, 255, 255], LOW = [178, 208, 216], SHADE = [38, 98, 116], HOT = [255, 129, 96];
  const cv = $('cloud'), g = cv.getContext('2d'), hero = $('top');
  const puffs = [[-9.5, 2.8, 0, 3.9], [-3.2, 7.2, -.5, 5.7], [4.6, 5.4, 0, 4.7], [10.4, 2.4, 0, 3.4], [0, 2.4, 1.6, 4.2], [-5, 2, 1.8, 3.7], [5.6, 2, 1.8, 3.6]];
  const solid = (x, y, z) => y >= 0 && puffs.some(p => (x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2 < p[3] ** 2);
  const cubes = [];
  for (let x = -14; x <= 14; x++) for (let y = 0; y <= 13; y++) for (let z = -6; z <= 7; z++) {
    if (!solid(x, y, z)) continue;
    if (solid(x + 1, y, z) && solid(x - 1, y, z) && solid(x, y + 1, z) && solid(x, y, z + 1) && solid(x, y, z - 1)) continue;
    cubes.push({ x, y, z, ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, hot: 0, hold: 0, d: 0 });
  }
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = c => `rgb(${c.map(Math.round)})`;
  const rnd = n => (Math.random() - .5) * n;
  let w, h, s, cx, cy, yaw = -.3, aim = -.3, ptr = null, visible = true, frame = 0, lift = 0, last = 0;

  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 2), wide = innerWidth > 860;
    w = hero.clientWidth; h = hero.clientHeight;
    cv.width = w * r; cv.height = h * r;
    g.setTransform(r, 0, 0, r, 0, 0);
    if (wide) {
      s = Math.min(w * .52 / 28, h * .62 / 17); cx = w * .7; cy = h * .68;
    } else { // small screens: fill the space left under the text
      const text = hero.querySelector('.intro'), top = text.offsetTop + text.offsetHeight + 16;
      s = Math.min(w * .88 / 28, Math.max(100, h - top) / 20); cx = w * .5; cy = top + s * 13;
    }
  };
  const scatter = f => cubes.forEach(c => {
    c.vx += rnd(2.6) * f; c.vy += (Math.random() * 1.7 - .3) * f; c.vz += rnd(2.6) * f;
    c.hold = Math.random() * 26;
  });

  const draw = now => {
    const step = Math.min(2, (now - last) / 16.7 || 1);
    last = now;
    yaw += (aim + (calm ? 0 : Math.sin(now / 4200) * .16) - yaw) * .05 * step;
    const ca = Math.cos(yaw), sa = Math.sin(yaw), P = .4, cp = Math.cos(P), sp = Math.sin(P);
    const bob = calm ? 0 : Math.sin(now / 1500) * .25;

    if (!calm && now > lift) { // now and then a record is picked up and updated
      const c = cubes[Math.random() * cubes.length | 0];
      if (c.y > 2) { c.vy += .62; c.hot = 1; lift = now + 260; }
    }
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#072b35';
    g.beginPath(); g.ellipse(cx + s, cy + s * 4.6, s * 12, s * 2.6, 0, 0, 7); g.fill();

    for (const c of cubes) {
      if (c.hold > 0) c.hold -= step;
      const k = c.hold > 0 ? .002 : .028, drag = Math.pow(.86 + (c.hold > 0 ? .08 : 0), step);
      c.vx = (c.vx - c.ox * k * step) * drag; c.vy = (c.vy - c.oy * k * step) * drag; c.vz = (c.vz - c.oz * k * step) * drag;
      c.ox += c.vx * step; c.oy += c.vy * step; c.oz += c.vz * step;
      c.hot = Math.max(0, c.hot - .008 * step);
      const x = c.x + c.ox, y = c.y + c.oy + bob, z = c.z + c.oz;
      const rx = x * ca + z * sa, rz = -x * sa + z * ca;
      c.sx = cx + rx * s; c.sy = cy - y * s * cp + rz * s * sp; c.d = rz * cp + y * sp;
      if (ptr) {
        const dx = c.sx - ptr.x, dy = c.sy - ptr.y, d = Math.hypot(dx, dy), R = s * 4.2;
        if (d < R) {
          const f = (1 - d / R) * .3 * step, ux = dx / (d || 1);
          c.vx += ux * f * ca - f * .5 * sa; c.vz += ux * f * sa + f * .5 * ca; c.vy -= dy / (d || 1) * f;
          c.hot = Math.max(c.hot, .75);
        }
      }
    }
    cubes.sort((a, b) => a.d - b.d);

    // a cube seen from above always shows its top and two sides
    const H = .5 * s, pt = (x, y, z) => [(x * ca + z * sa) * H, -y * H * cp + (-x * sa + z * ca) * H * sp];
    const nx = -sa > 0 ? 1 : -1, nz = ca > 0 ? 1 : -1;
    const faces = [
      [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]],
      [[nx, 1, -1], [nx, 1, 1], [nx, -1, 1], [nx, -1, -1]],
      [[-1, 1, nz], [1, 1, nz], [1, -1, nz], [-1, -1, nz]]
    ].map(f => f.map(p => pt(...p)));
    const lit = [0, .6, .22];
    const ink = {};
    g.lineWidth = 1; g.lineJoin = 'round';
    for (const c of cubes) {
      const heat = Math.round(Math.min(1, c.hot * 1.6) * 12), key = c.y * 20 + heat;
      const tone = ink[key] ||= lit.map(l => {
        const base = mix(mix(LOW, TOP, Math.min(1, c.y / 8)), HOT, heat / 12);
        return [css(mix(base, SHADE, l)), css(mix(base, SHADE, Math.min(1, l + .16)))];
      });
      for (let i = 0; i < 3; i++) {
        const f = faces[i];
        g.fillStyle = tone[i][0];
        g.strokeStyle = tone[i][1];
        g.beginPath();
        for (const p of f) g.lineTo(c.sx + p[0], c.sy + p[1]);
        g.closePath(); g.fill(); g.stroke();
      }
    }
    frame = visible && !calm ? requestAnimationFrame(draw) : 0;
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(t => { last = t; draw(t); }); };

  size();
  if (calm) { yaw = aim; $('scatter').hidden = true; }
  else cubes.forEach(c => { c.ox = rnd(34); c.oy = 6 + Math.random() * 16; c.oz = rnd(20); c.hold = Math.random() * 24; });
  wake();
  const fit = new ResizeObserver(() => { size(); wake(); });
  fit.observe(hero);
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
  seen.observe(hero);
  hero.addEventListener('pointermove', e => {
    const b = cv.getBoundingClientRect();
    ptr = { x: e.clientX - b.x, y: e.clientY - b.y };
    aim = -.3 + (ptr.x / w - .5) * .5;
  });
  for (const t of ['pointerleave', 'pointercancel']) hero.addEventListener(t, () => { ptr = null; });
  cv.addEventListener('click', () => { if (!calm) scatter(.7); });
  $('scatter').addEventListener('click', () => scatter(1.3));
}

/* ---------- Demo 1: CSV lookup ---------- */
const tags = CSV.map(([who, acct, id]) => {
  const row = el('div', '', 'line-item'), tag = el('span', id || 'No match found', 'tag ' + (id ? 'ok' : 'bad'));
  row.append(el('b', who), el('span', acct), tag);
  $('rows').append(row);
  return tag;
});
const runImport = async () => {
  if ($('run').disabled) return;
  $('run').disabled = true;
  $('result').textContent = 'Looking up accounts';
  tags.forEach(t => { t.className = 'tag'; t.textContent = 'Waiting'; });
  for (let i = 0; i < CSV.length; i++) {
    tags[i].className = 'tag wait'; tags[i].textContent = 'Searching';
    await sleep(620);
    const id = CSV[i][2];
    tags[i].className = 'tag pop ' + (id ? 'ok' : 'bad');
    tags[i].textContent = id || 'No match found';
  }
  const good = CSV.filter(r => r[2]).length;
  $('result').textContent = `${good} rows upserted, ${CSV.length - good} needs attention`;
  $('run').disabled = false;
};
$('run').addEventListener('click', runImport);
if (!calm) {
  const once = new IntersectionObserver(([e]) => { if (e.isIntersecting) { once.disconnect(); runImport(); } }, { threshold: .7 });
  once.observe($('loader'));
}

/* ---------- Demo 2: form to record ---------- */
const addLead = (name, topic, fresh) => {
  document.querySelectorAll('.lead.new').forEach(l => l.classList.remove('new'));
  const card = el('div', '', 'lead' + (fresh ? ' new' : ''));
  card.append(el('strong', name), el('span', topic));
  $('leads').prepend(card);
  while ($('leads').children.length > 3) $('leads').lastChild.remove();
};
addLead('Nadia Rahman', 'Automation');
$('gform').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('fname').value.trim();
  if (name) addLead(name, $('ftopic').value, true);
});

/* ---------- Demo 3: conditional survey ---------- */
const answer = { rate: 'Okay', follow: 'More practice' };
const options = (box, list, key) => {
  $(box).replaceChildren(...list.map(o => {
    const b = el('button', o);
    b.type = 'button';
    b.ariaPressed = String(answer[key] === o);
    b.addEventListener('click', () => {
      answer[key] = o;
      [...$(box).children].forEach(x => { x.ariaPressed = String(x === b); });
      if (key === 'rate') { answer.follow = ''; ask(true); }
      save();
    });
    return b;
  }));
};
const ask = moved => {
  const [q, list] = FOLLOW[answer.rate];
  $('q2').textContent = q;
  options('follow', list, 'follow');
  if (moved) { $('follow').classList.remove('in'); void $('follow').offsetWidth; $('follow').classList.add('in'); }
};
const save = () => $('saved').replaceChildren(...[
  ['Rating', answer.rate], [FOLLOW[answer.rate][2], answer.follow || 'Waiting for an answer']
].map(([k, v]) => { const d = el('div'); d.append(el('dt', k), el('dd', v)); return d; }));
options('rate', Object.keys(FOLLOW), 'rate');
ask();
save();

/* ---------- Skills ---------- */
for (const [name, list] of Object.entries(SKILLS)) {
  const box = el('div', '', 'group'), ul = el('ul');
  list.forEach(s => ul.append(el('li', s)));
  box.append(el('h3', name), ul);
  $('wall').append(box);
}

/* ---------- Copy email ---------- */
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('himeldasop@gmail.com'); $('copy').textContent = 'Copied'; }
  catch { $('copy').textContent = 'Select the address above to copy it'; }
  setTimeout(() => { $('copy').textContent = 'Copy email address'; }, 2200);
});
}
