// Law, from zero. Plain script, no build step.
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* theme and menu */
$('#th').addEventListener('click', () => {
  const light = document.documentElement.dataset.theme !== 'light';
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  store.set('look', light ? 'light' : 'dark');
});
const nav = $('#nav'), mb = $('#mb');
mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
addEventListener('keydown', e => { if (e.key === 'Escape') { nav.classList.remove('open'); mb.setAttribute('aria-expanded', false); const m = $('.more[open]'); if (m) m.open = false; } });
nav.addEventListener('click', e => {
  if (e.target.closest('a[href="#contents"]')) { e.preventDefault(); e.stopPropagation(); const m = $('#contents'); m.open = true; m.scrollIntoView({ block: 'start' }); } if (e.target.closest('a')) { nav.classList.remove('open'); mb.setAttribute('aria-expanded', false); } });
document.addEventListener('click', e => { const m = $('.more[open]'); if (!m) return; if (!m.contains(e.target) || e.target.closest('.more a')) m.open = false; });

/* hero: one student's line, dyed by the agency that holds the file */
const AG = { e3: 'ICE and SEVP, via the DSO', e1: 'State Department', e2: 'CBP', e4: 'USCIS', e5: 'Department of Labor', e6: 'Nobody: the queue' };
const LINE = [
  { a: 0, b: 0.35, c: 'e3', t: 'I-20', n: 'Admission and the I-20', d: 'A SEVP-certified school admits you and the DSO issues Form I-20. No I-20, no visa.' },
  { a: 0.2, b: 0.35, c: 'e3', t: 'I-901', n: 'SEVIS fee', d: 'The I-901 fee, paid to ICE. Keep the receipt forever.' },
  { a: 0.3, b: 0.55, c: 'e1', t: 'DS-160', n: 'Visa interview', d: 'DS-160, interview, visa stamp at the consulate. Social media must be public since June 2025.' },
  { a: 0.55, b: 0.62, c: 'e2', t: 'I-94', n: 'Port of entry', d: 'CBP admits you for D/S, duration of status, and issues the I-94. A visa lets you ask; CBP answers.' },
  { a: 0.6, b: 2.6, c: 'e3', t: 'F-1 study', n: 'Study, full course load', d: 'On-campus work allowed, CPT if the job is part of the curriculum. Drop below full-time without DSO approval and SEVIS terminates.' },
  { a: 2.6, b: 3.6, c: 'e4', t: 'OPT', n: 'OPT, 12 months', d: 'Form I-765 to USCIS, up to 90 days before graduation. 90 unemployment days allowed. A $70,000 fee was proposed in Oct 2026, not in force.' },
  { a: 3.6, b: 5.6, c: 'e4', t: 'STEM OPT', n: 'STEM OPT, 24 more months', d: 'STEM degree, an E-Verify employer and a training plan on Form I-983. 150 unemployment days.' },
  { a: 4.1, b: 18.8, c: 'e4', t: 'H-1B', n: 'H-1B', d: 'Picked in the March lottery, 85,000 a year, weighted by wage since Feb 2026. Cap-gap bridges you from OPT. Extensions past six years run on the approved I-140.' },
  { a: 5.0, b: 5.9, c: 'e5', t: 'PERM, I-140', n: 'PERM, then I-140', d: 'The employer proves no US worker was available (DOL), then petitions USCIS. Your priority date is set here.' },
  { a: 5.9, b: 18.8, c: 'e6', t: 'The wait, EB-2 India', n: 'The wait', d: 'India, EB-2: the Nov 2026 bulletin sat at Nov 2013. Thirteen years in the queue. This one number shapes every Indian client\'s strategy.' },
  { a: 18.8, b: 19.6, c: 'e4', t: 'I-485', n: 'Green card', d: 'Your date is current. Form I-485, adjustment of status. You are a permanent resident.' },
  { a: 24.6, b: 25, c: 'e4', t: 'N-400', n: 'Citizenship', d: 'Five years after the green card: Form N-400, the interview, the oath. A US passport.' },
];
const SPAN = 25;
// the axis is squeezed: the first six years, where most stations are, take half the width
const X = y => y <= 6 ? y / 6 * 50 : 50 + (y - 6) / (SPAN - 6) * 50;
const Y = p => p <= 50 ? p / 50 * 6 : 6 + (p - 50) / 50 * (SPAN - 6); // X undone: slider position back to years
let T = 0;
const rows = $('#rows'), hand = $('#hand'), scrub = $('#scrub'), loom = $('#loom');
const fmt = y => String(+y.toFixed(1));
const bars = LINE.map((s, i) => {
  const r = el('div', 'row');
  const b = el('button', 'bar ' + s.c);
  b.style.left = X(s.a) + '%';
  b.style.width = (X(s.b) - X(s.a)) + '%';
  if (X(s.b) > 62) b.classList.add('r');
  b.setAttribute('aria-label', `${s.n}, year ${fmt(s.a)} to ${fmt(s.b)}`);
  b.addEventListener('click', () => { stop(); setT(s.a + 0.001); show([i], true); });
  b.addEventListener('mouseenter', () => { if (!playing) show([i]); });
  r.append(b, el('span', 'lb' + (b.classList.contains('r') ? ' r' : ''), s.t));
  r.lastChild.addEventListener('click', () => b.click());
  r.lastChild.style.setProperty('--x', (b.classList.contains('r') ? X(s.a) : X(s.b)) + '%');
  r.lastChild.style.setProperty('--xa', X(s.a) + '%');
  rows.append(r);
  return b;
});
const axis = $('#axis');
[0, 2, 4, 6, 10, 15, 20, 25].forEach(y => {
  const s = el('span', null, y === 0 ? 'Year 0' : String(y)); s.style.left = X(y) + '%';
  if (y === SPAN) s.style.transform = 'translateX(-100%)';
  axis.append(s);
  const g = el('i', 'grid'); g.style.left = X(y) + '%'; loom.prepend(g);
});
['e3', 'e1', 'e2', 'e4', 'e5', 'e6'].forEach(c => $('#keys').append(el('span', c, `<i></i>${AG[c]}`)));

function show(ids, sel) {
  const ss = ids.map(i => LINE[i]);
  $('#nst').textContent = ss.length > 1 ? ss.map(s => s.n).join(' + ') : `${ss[0].n} · ${AG[ss[0].c]}`;
  $('#nev').textContent = ss[ss.length - 1].d;
  bars.forEach((b, j) => b.classList.toggle('sel', !!sel && ids.includes(j)));
}
function setT(t) {
  t = T = Math.max(0, Math.min(SPAN, t));
  scrub.value = Math.round(X(t) * 10);
  hand.hidden = false;
  hand.style.left = X(t) + '%';
  hand.firstElementChild.style.transform = X(t) > 88 ? 'translateX(-100%)' : X(t) < 6 ? 'none' : 'translateX(-50%)';
  const yr = Math.floor(t);
  $('#handyr').textContent = 'Year ' + yr;
  $('#nyr').textContent = 'Year ' + yr;
  rows.classList.add('on');
  const live = [];
  bars.forEach((b, j) => {
    const s = LINE[j], on = t >= s.a && t <= s.b;
    b.classList.toggle('live', on); b.classList.toggle('done', t > s.b);
    b.parentElement.classList.toggle('live', on);
    if (on) live.push(j);
  });
  if (live.length) show(live);
  else if (t > 19.6) { $('#nst').textContent = 'Permanent resident'; $('#nev').textContent = 'Five years as a permanent resident before you can apply for citizenship.'; }
}
let playing = false, raf = 0, last = 0;
const play = $('#play');
function tick(now) {
  if (!playing) return;
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  let t = T;
  const speed = t > 6 && t < 18.6 ? 2.6 : t > 19.7 && t < 24.5 ? 3 : 0.5; // years per second; the long waits go quicker
  t += dt * speed;
  if (t >= SPAN) { setT(SPAN); stop(); return; }
  setT(t);
  raf = requestAnimationFrame(tick);
}
function start() {
  if (T >= SPAN) T = 0;
  playing = true; play.classList.add('on'); play.classList.remove('hint'); play.setAttribute('aria-label', 'Pause');
  bars.forEach(b => b.classList.remove('sel'));
  last = performance.now(); raf = requestAnimationFrame(tick);
}
function stop() { playing = false; play.classList.remove('on'); play.setAttribute('aria-label', 'Play the 25 years'); cancelAnimationFrame(raf); }
play.addEventListener('click', () => playing ? stop() : start());
scrub.addEventListener('input', () => { stop(); setT(Y(+scrub.value / 10)); });

/* where am I: a progress line under the bar, and the part name on small screens */
const topbar = $('.top'), here = $('#here');
const onScroll = () => { const h = document.documentElement; topbar.style.setProperty('--p', (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'); };
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const parts = [...document.querySelectorAll('[data-part]')];
const upd = () => { const y = scrollY + 80; let c = parts[0]; for (const p of parts) if (p.offsetTop <= y) c = p; if (here.textContent !== c.dataset.part) here.textContent = c.dataset.part; };
addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();

/* cases */
const CASES = [
  { y: 1886, n: 'Yick Wo v. Hopkins', c: 'e3', g: 'Rights of the person', h: 'Equal protection covers non-citizens. A neutral law enforced only against Chinese laundries was unconstitutional.' },
  { y: 1889, n: 'Chae Chan Ping v. United States', c: 'e2', g: 'Power to exclude', h: 'The Chinese Exclusion Case. Congress has plenary power to exclude. The doctrine\'s birth certificate.' },
  { y: 1898, n: 'United States v. Wong Kim Ark', c: 'e3', g: 'Rights of the person', h: 'A child born in the US to Chinese parents is a citizen under the 14th Amendment.' },
  { y: 1972, n: 'Kleindienst v. Mandel', c: 'e2', g: 'Power to exclude', h: 'A visa denial stands if the reason is "facially legitimate and bona fide." Courts stop there.' },
  { y: 1976, n: 'Mathews v. Diaz', c: 'e2', g: 'Power to exclude', h: 'Congress may treat citizens and non-citizens differently in federal benefits.' },
  { y: 1982, n: 'Plyler v. Doe', c: 'e1', g: 'Federal against state', h: 'States cannot deny free school education to undocumented children. The case behind AB 540 thinking.' },
  { y: 1982.9, n: 'Landon v. Plasencia', c: 'e3', g: 'Rights of the person', h: 'A returning permanent resident gets due process at the border.', yl: 1982 },
  { y: 1983.8, n: 'INS v. Chadha', c: 'e1', g: 'Separation of powers', h: 'Congress\'s one-house veto over deportation decisions was unconstitutional. A separation of powers case that lives in immigration.', yl: 1983 },
  { y: 2001, n: 'Zadvydas v. Davis', c: 'e3', g: 'Rights of the person', h: 'Detention after a removal order has to be reasonable. Six months is the presumptive limit.' },
  { y: 2010, n: 'Padilla v. Kentucky', c: 'e3', g: 'Rights of the person', h: 'A criminal defence lawyer must warn a client that a guilty plea can mean deportation. The case that made every criminal lawyer an immigration lawyer.' },
  { y: 2012, n: 'Arizona v. United States', c: 'e1', g: 'Federal against state', h: 'Federal law preempts three of four parts of Arizona\'s SB 1070. The modern preemption map.' },
  { y: 2018, n: 'Trump v. Hawaii', c: 'e2', g: 'Power to exclude', h: 'The travel ban proclamation upheld under INA 212(f). Plenary power in its 21st-century form.' },
  { y: 2020, n: 'DHS v. Regents of the University of California', c: 'e1', g: 'Agencies and the APA', h: 'The DACA rescission was arbitrary and capricious under the Administrative Procedure Act. The win was procedural, not constitutional.' },
  { y: 2024.6, n: 'Trump v. CASA', c: 'e4', g: 'Since 2025', h: 'Federal courts may not issue "universal" injunctions. Changed how every immigration challenge is now litigated. Did not decide birthright citizenship.', yl: '27 Jun 2025' },
  { y: 2025.6, n: 'Noem v. Vasquez Perdomo', c: 'e4', g: 'Since 2025', h: 'The Court lifted a Los Angeles order that had limited roving immigration stops. A stay, not a final merits ruling.', yl: '8 Sep 2025' },
  { y: 2026.6, n: 'Trump v. Barbara', c: 'e4', g: 'Since 2025', h: '6 to 3. The executive order ending birthright citizenship violates the 14th Amendment. Wong Kim Ark, reaffirmed 128 years later.', yl: '30 Jun 2026' },
];
// the axis is squeezed: 1880 to 1970 takes the first fifth, so the modern cluster can breathe
const cx = y => y < 1970 ? (y - 1880) / 90 * 20 : 20 + (y - 1970) / 57 * 80;
const cstrip = $('#cstrip'), cview = $('#cview');
let cidx = 15;
const cbtn = CASES.map((k, i) => {
  const b = el('button', k.c); b.style.left = cx(k.y) + '%';
  b.setAttribute('aria-label', `${k.n}, ${k.yl || k.y}`); b.title = k.n; b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => pickCase(i));
  cstrip.append(b); return b;
});
[1880, 1970, 1990, 2010, 2026].forEach((y, i, a) => { const s = el('span', 'yr', y); s.style.left = cx(y) + '%'; if (i === 0) s.style.transform = 'none'; if (i === a.length - 1) s.style.transform = 'translateX(-100%)'; cstrip.append(s); });
function pickCase(i) {
  cidx = i; const k = CASES[i];
  cbtn.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  cview.className = 'cview ' + k.c;
  const vis = cbtn.map((b, j) => j).filter(j => !cbtn[j].hidden);
  $('#ccount').textContent = `${vis.indexOf(i) + 1} of ${vis.length}`;
  $('#cprev').disabled = vis[0] === i; $('#cnext').disabled = vis[vis.length - 1] === i;
  cview.innerHTML = `<div><time>${k.yl || k.y}</time><h3>${k.n}</h3></div><div><span class="tag">${k.g}</span><p>${k.h}</p></div>`;
}
$('#ctabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const f = b.dataset.f, ok = k => f === 'all' || k.c === f;
  $('#ctabs').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  CASES.forEach((k, i) => { cbtn[i].hidden = !ok(k); });
  pickCase(ok(CASES[cidx]) ? cidx : CASES.findIndex(ok));
  lanes();
});
pickCase(cidx);
// dots that sit closer than a fingertip are stacked into lanes, so every case can be tapped
function lanes() {
  const w = cstrip.clientWidth, ends = [];
  let top = 0;
  cbtn.forEach((b, i) => {
    if (b.hidden) return;
    const x = cx(CASES[i].y) / 100 * w;
    let l = ends.findIndex(e => x - e >= 30);
    if (l < 0) { l = ends.length; ends.push(x); } else ends[l] = x;
    b.style.bottom = (-9 + l * 30) + 'px'; top = Math.max(top, l);
  });
  cstrip.style.height = (40 + top * 30) + 'px';
}
lanes(); addEventListener('resize', lanes);
const step = d => { const vis = cbtn.map((b, j) => j).filter(j => !cbtn[j].hidden); const k = vis.indexOf(cidx) + d; if (k >= 0 && k < vis.length) pickCase(vis[k]); };
$('#cprev').addEventListener('click', () => step(-1)); $('#cnext').addEventListener('click', () => step(1));

/* what moved: dated rows */
const EV = [
  { x: '2025-03-15', d: 'Mar 2025', w: 'About 4,700 SEVIS records terminated, many over minor police contact.', s: 'Restored after lawsuits, 25 Apr 2025', c: 'e2' },
  { x: '2025-06-18', d: '18 Jun 2025', w: 'F, M and J visa applicants must set social media to public; online presence is vetted.', s: 'In force', c: 'e3' },
  { x: '2025-07-20', d: 'Jun 2025, 16 Dec 2025', w: 'Travel ban. 39 countries from 1 Jan 2026; F, M and J visas suspended for nationals of the fully banned ones.', s: 'In force', c: 'e3' },
  { x: '2025-09-19', d: '19 Sep 2025', w: 'Proclamation: a $100,000 fee on new H-1B petitions. Upheld in DC, vacated in Massachusetts (8 Jun 2026), blocked in California (30 Sep 2026).', s: 'Not enforced, appeals pending', c: 'e6' },
  { x: '2026-02-27', d: '27 Feb 2026', w: 'H-1B weighted selection by wage level. Used for the March 2026 lottery.', s: 'In force', c: 'e3' },
  { x: '2026-07-17', d: '17 Jul 2026, 15 Sep 2026', w: 'D/S replaced by a fixed four-year admission. Vacated by the District of Massachusetts on 16 Nov 2026.', s: 'Struck down', c: 'e2' },
  { x: '2026-10-08', d: '8 Oct 2026', w: 'Proposed OPT fee: $70,000 initial, $30,000 for STEM OPT, paid by the school. Comments closed 9 Nov 2026.', s: 'Proposed', c: 'e4' },
];
const t0 = Date.parse('2025-01-01'), t1 = Date.parse('2026-12-31');
const ex = s => (Date.parse(s) - t0) / (t1 - t0) * 100;
const ev = $('#ev'), tb = $('#evt tbody');
const evb = EV.map((r, i) => {
  const b = el('button', r.c, i + 1); b.style.left = ex(r.x) + '%';
  b.setAttribute('aria-label', `${r.d}: ${r.s}`); b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => pickEv(i, true));
  ev.append(b);
  const tr = el('tr', r.c, `<td><span class="no">${i + 1}</span>${r.d}</td><td>${r.w}</td><td><span class="st ${r.c}">${r.s}</span></td>`);
  tr.addEventListener('click', () => pickEv(i));
  tb.append(tr); return [b, tr];
});
[['2025-01-01', 'Jan 2025'], ['2026-01-01', 'Jan 2026'], ['2026-12-31', 'Dec 2026']].forEach(([d, l], i) => { const s = el('span', 'yr', l); s.style.left = ex(d) + '%'; if (i === 0) s.style.transform = 'none'; if (i === 2) s.style.transform = 'translateX(-100%)'; ev.append(s); });
// bars closer than their own width are pushed right, keeping their order
function spread() {
  const w = ev.clientWidth; let prev = -1e9;
  evb.forEach(([b], i) => { const x = Math.max(ex(EV[i].x) / 100 * w, prev + 30); b.style.left = x + 'px'; prev = x; });
}
spread(); addEventListener('resize', spread);
function pickEv(i, scroll) {
  evb.forEach(([b, tr], j) => { b.setAttribute('aria-pressed', j === i); tr.classList.toggle('sel', j === i); });
  if (scroll) evb[i][1].scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
}

/* twelve weeks */
const PLAN = [
  ['The Constitution, plain text', 'Read the whole thing twice. Draw the layer map from memory on Sunday. Start Penn\'s "Introduction to American Law" on Coursera.'],
  ['The six clauses', 'Constitution Annotated essays on each. Finish the Penn course. One Oyez argument: Arizona v. United States.'],
  ['Cases, first half', 'Yick Wo, Chae Chan Ping, Wong Kim Ark, Mandel, Diaz, Plyler. One a day. Write the holding in one line each.'],
  ['Cases, second half', 'Plasencia, Chadha, Zadvydas, Padilla, Arizona, Hawaii, Regents. Then CASA and Barbara through the CRS briefs.'],
  ['The INA', 'Open 8 USC. Read sections 1101 (definitions), 1182 (inadmissibility) and 1227 (deportability). Learn the INA to USC conversion table.'],
  ['The agencies', 'USCIS Policy Manual volume 1. The EOIR site. Redraw "who touches a file". Start the Immigration Review podcast, one episode a week from here on.'],
  ['Students, the rules', 'Study in the States, the whole Students section. Then 8 CFR 214.2(f) alongside it.'],
  ['Students, the work', 'OPT, STEM OPT, cap-gap and H-1B pages at USCIS. Read this month\'s Visa Bulletin and explain the India line to someone.'],
  ['Students, 2025 to 2026', 'Take the dated table in part 3. For each row find the primary source and read it. Note anything that changed since 30 Nov 2026.'],
  ['California', 'On leginfo, read AB 540, SB 54 and SB 98 as enacted. Read In re Garcia in full. Watch one ILRC webinar.'],
  ['The bar, and the doors', 'Read the calbar education pages and Rule 4.30. Decide which door, on paper, with costs. Email one clinic about volunteering.'],
  ['Teach it back', 'Explain the F-1 line to me on a call, without notes, from the I-20 to the green card. Where you stumble is the next twelve weeks.'],
];
let done = [];
try { done = JSON.parse(store.get('weeks') || '[]'); } catch (e) {}
const plist = $('#plist');
PLAN.forEach(([h, p], i) => {
  const li = el('li', null, `<label><input type="checkbox" ${done.includes(i) ? 'checked' : ''}><span class="wk">Week<b>${i + 1}</b><span class="tick"><svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5"/></svg></span></span><div><h4>${h}</h4><p>${p}</p></div></label>`);
  li.querySelector('input').addEventListener('change', e => {
    done = done.filter(x => x !== i); if (e.target.checked) done.push(i);
    store.set('weeks', JSON.stringify(done)); prog();
  });
  plist.append(li);
});
function prog() { const n = done.length; $('#pbar').style.width = (n / 12 * 100) + '%'; $('#ptxt').textContent = n === 12 ? 'All twelve done. Now call me.' : `${n} of 12 weeks done`; }
prog();

/* glossary */
const GL = [
  ['I-20', 'Certificate of eligibility for F-1 status, issued by the school.'],
  ['DS-2019', 'The J-1 equivalent of the I-20.'],
  ['SEVIS, SEVP', 'The database of student records, and the ICE unit that runs it.'],
  ['DSO', 'Designated School Official. The person at the college who updates SEVIS.'],
  ['I-901', 'The SEVIS fee.'],
  ['DS-160', 'The online nonimmigrant visa application.'],
  ['I-94', 'Arrival record. Shows the class of admission, and "D/S" for students.'],
  ['D/S', 'Duration of status. Admitted for as long as you are a student in good standing, plus a 60-day grace period at the end.'],
  ['CPT, OPT, STEM OPT', 'Curricular practical training, optional practical training, and the 24-month STEM extension.'],
  ['I-765', 'Application for an employment authorisation document (the OPT card).'],
  ['I-983', 'STEM OPT training plan.'],
  ['I-129', 'Employer petition for a nonimmigrant worker, including H-1B.'],
  ['LCA', 'Labor Condition Application, filed with DOL, part of the H-1B.'],
  ['PERM', 'Labor certification for most employment green cards.'],
  ['I-140, I-485', 'Immigrant petition for a worker, and adjustment of status to permanent resident.'],
  ['EB-1, EB-2, EB-3', 'Employment-based preference categories. India\'s queues are longest in 2 and 3.'],
  ['NIW', 'National Interest Waiver. EB-2 without an employer.'],
  ['N-400', 'Application for naturalisation.'],
  ['NTA', 'Notice to Appear. The charging document that starts removal proceedings.'],
  ['BIA, EOIR', 'Board of Immigration Appeals, and the office in DOJ that runs the immigration courts.'],
];
const gl = $('#gl');
const gitems = GL.map(([t, d]) => { const n = el('div', null, `<b>${t}</b><p>${d}</p>`); n.dataset.k = (t + ' ' + d).toLowerCase().replace(/-/g, ''); gl.append(n); return n; });
$('#gq').addEventListener('input', e => {
  const q = e.target.value.toLowerCase().replace(/-/g, '').trim(); let any = false;
  gitems.forEach(n => { const on = !q || n.dataset.k.includes(q); n.hidden = !on; any = any || on; });
  $('#gnone').hidden = any;
});

/* video carousel position on phones */
const vids = $('.vids'), vcount = $('#vcount');
vids.addEventListener('scroll', () => { const f = vids.querySelector('figure'); vcount.textContent = `${Math.round(vids.scrollLeft / (f.offsetWidth + 18)) + 1} of 3, swipe for more`; }, { passive: true });
