/* Client assessments: one guided questionnaire behind each door.
   Responses go to Supabase (insert-only for the public key; nobody can read them back from the site).
   While PREVIEW is true the "Begin your assessment" buttons stay hidden until the easter egg is found:
   visit uptoncuration.com/#atelier (or click the signature in the founder note three times). #atelier-off hides them again. */
{
const PREVIEW = false;
const SUPABASE_URL = 'https://qiolzqdjcktqhihozjfd.supabase.co';
const SUPABASE_KEY = 'sb_publishable_aQbW8xiR5x8_1P3TQTccrw_iFTPPFwc';
const FLAG = 'uc-atelier';

const DOORS = {
  realm: {
    n: 'Realm', sub: 'Public Spaces, Culture & Storytelling', img: 'realm-natural-history',
    invite: 'Every place has a story waiting to be told. Tell us about yours.',
    qs: [
      { id: 'who', q: 'Which best describes you?', t: 'single', o: ['Museum or historical society', 'City or public agency', 'Business or hospitality', 'Nonprofit or community group', 'Developer', 'Other'] },
      { id: 'org', q: 'What is the name of your organization?', t: 'text', opt: true },
      { id: 'kind', q: 'What kind of project are you imagining?', h: 'Choose any that apply.', t: 'multi', o: ['Exhibit', 'Interpretive signage', 'Mural or public art', 'Placemaking or wraps', 'Historic photo walls', 'Lobby or hospitality storytelling', 'Something else'] },
      { id: 'place', q: 'Tell us about the place, and the story you want it to tell.', t: 'long' },
      { id: 'where', q: 'Where is the place?', h: 'City and state is plenty.', t: 'text' },
      { id: 'audience', q: 'Who will experience it?', h: 'Visitors, residents, guests, students...', t: 'text' },
      { id: 'sources', q: 'Do you have archives, photographs or artifacts to draw from?', t: 'single', o: ['Yes, a great deal', 'Some', 'Not yet; we will need research'] },
      { id: 'date', q: 'Is there a date it needs to open or be unveiled by?', t: 'text', opt: true, h: 'An event, a season, an anniversary...' },
      { id: 'budget', q: 'What budget range are you working within?', t: 'single', o: ['Under $10k', '$10k to $25k', '$25k to $75k', '$75k+', 'Grant-dependent or not yet known'] },
      { id: 'funding', q: 'Is the funding secured?', t: 'single', o: ['Yes', 'In progress', 'We are seeking grants'] },
      { id: 'decide', q: 'Who else is part of the decision?', h: 'A board, council or committee, for example.', t: 'text', opt: true }
    ]
  },
  residence: {
    n: 'Residence', sub: 'Residential Interiors & Design', img: 'res-lake',
    invite: 'A home should feel as though it has always belonged to you. Let us begin.',
    qs: [
      { id: 'want', q: 'What are you looking for?', t: 'single', o: ['Full interior design', 'A single room', 'Furnishing and styling', 'The Edit: Staging, Styling & Property Refinement', 'Not sure yet'] },
      { id: 'property', q: 'What kind of property is it?', t: 'single', o: ['Primary home', 'Second or vacation home', 'Historic home', 'New build', 'Property for sale or rental'] },
      { id: 'where', q: 'Where is the home?', h: 'City and state is plenty.', t: 'text' },
      { id: 'rooms', q: 'Which rooms or spaces are in scope?', t: 'text' },
      { id: 'build', q: 'Is any construction or renovation involved?', t: 'single', o: ['None', 'A light refresh', 'Renovation', 'New construction'] },
      { id: 'listdate', q: 'When does the property list, or need to be ready?', t: 'text', when: a => /Edit|sale/.test((a.want || '') + (a.property || '')) },
      { id: 'feel', q: 'Describe how you want the home to feel.', h: 'A few words, a place you love or a memory is perfect.', t: 'long' },
      { id: 'keep', q: 'Are there pieces you own and love that must stay?', h: 'Art, antiques, family heirlooms...', t: 'long', opt: true },
      { id: 'leaning', q: 'Which feels closer to you?', t: 'single', o: ['Collected and layered', 'Quiet and restrained', 'Bold and full of character', 'I would love to discover it together'] },
      { id: 'timeline', q: 'What is your ideal timeline?', t: 'single', o: ['Within 3 months', '3 to 6 months', '6 to 12 months', 'Flexible'] },
      { id: 'budget', q: 'What investment range do you have in mind for design and furnishings?', t: 'single', o: ['Under $25k', '$25k to $75k', '$75k to $150k', '$150k+', 'Not yet sure'] },
      { id: 'inspo', q: 'Share a link to inspiration, if you have one.', h: 'A Pinterest board, Instagram post or listing.', t: 'text', opt: true }
    ]
  },
  heirloom: {
    n: 'Heirloom', sub: 'Curated Art, Antiques & Objects of Distinction', img: 'heirloom-gems-door',
    invite: 'Some objects carry more than beauty. Tell us what you are seeking, or what you hold.',
    qs: [
      { id: 'help', q: 'How can we help?', t: 'single', o: ['Find a specific piece', 'Build or refine a collection', 'Place a piece I own', 'Style a space with art and objects', 'Advice, or an appraisal referral'] },
      { id: 'drawn', q: 'What are you drawn to?', h: 'Choose any that apply.', t: 'multi', o: ['Fine art', 'Western art', 'Antique furniture', 'Jewelry and gems', 'Silver and decorative objects', 'Textiles and rugs', 'Books and ephemera', 'Something else'] },
      { id: 'piece', q: 'Describe the piece, or the kind of piece you have in mind.', t: 'long' },
      { id: 'history', q: 'What do you know of its history or provenance?', t: 'long', opt: true, when: a => /own/.test(a.help || '') },
      { id: 'periods', q: 'Are there periods or styles you love?', t: 'text', opt: true },
      { id: 'for', q: 'Is this for a particular space or occasion?', h: 'A room, a gift, an estate, an investment...', t: 'text', opt: true },
      { id: 'where', q: 'Where are you located?', h: 'City and state is plenty.', t: 'text' },
      { id: 'budget', q: 'What range are you considering?', t: 'single', o: ['Under $5k', '$5k to $25k', '$25k to $100k', '$100k+', 'Open'], when: a => !/own|Advice/.test(a.help || '') },
      { id: 'timeline', q: 'What is your timeline?', t: 'single', o: ['No rush; the right piece is worth waiting for', 'Within a few months', 'By a specific date'] },
      { id: 'photos', q: 'Share a link to photos of the piece or the space, if you have one.', t: 'text', opt: true }
    ]
  },
  archive: {
    n: 'Archive', sub: 'Historical Research, Provenance & Discovery', img: 'archive-ledgers',
    invite: 'Every object, house and family leaves a trail. Tell us what you want to discover.',
    qs: [
      { id: 'subject', q: 'What would you like researched?', t: 'single', o: ['A house or building', 'A family or person', "An object or artwork's provenance", 'A place or community', 'A business or institution', 'Something else'] },
      { id: 'describe', q: 'Describe the subject.', h: 'Names, addresses, dates or object details all help.', t: 'long' },
      { id: 'known', q: 'What do you already know, and which sources have you checked?', t: 'long', opt: true },
      { id: 'why', q: 'What is the research for?', t: 'single', o: ['Personal discovery', 'A gift or legacy', 'Historic designation or nomination', 'Sale, insurance or authentication', 'An exhibit or publication', 'Legal or title questions'] },
      { id: 'receive', q: 'What would you like to receive?', h: 'Choose any that apply.', t: 'multi', o: ['A written report', 'An illustrated history book', 'A provenance file', 'Exhibit or display content', 'A conversation about the findings'] },
      { id: 'materials', q: 'Do you have documents, photographs or objects to share?', t: 'single', o: ['Yes', 'A few', 'Not yet'] },
      { id: 'where', q: 'Where are you located?', h: 'City and state is plenty.', t: 'text' },
      { id: 'deadline', q: 'Is there a deadline?', t: 'text', opt: true, h: 'A reunion, a hearing, a sale date...' },
      { id: 'budget', q: 'What budget range do you have in mind?', t: 'single', o: ['Under $1k', '$1k to $5k', '$5k to $15k', '$15k+', 'Not yet sure'] }
    ]
  }
};

const CLOSING = [
  { id: 'heard', q: 'How did you hear about Upton Curation?', t: 'single', o: ['A referral', 'Instagram', 'I saw the work in person', 'A search', 'Something else'] },
  { id: 'else', q: 'Is there anything else you would like us to know?', t: 'long', opt: true },
  { id: 'contact', q: 'Where shall Heather reach you?', t: 'contact' }
];

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = n => `<span class="the">The</span>${n}`;

/* ---------- easter egg ---------- */
const on = () => !PREVIEW || localStorage.getItem(FLAG) === '1';
function reveal(show) {
  document.documentElement.classList.toggle('atelier', show);
}
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'as-toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('in'), 20);
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 600); }, 3200);
}
function setFlag(v) {
  if (v) localStorage.setItem(FLAG, '1'); else localStorage.removeItem(FLAG);
  reveal(on());
  toast(v ? 'The assessments are revealed behind each door.' : 'The assessments are hidden again.');
}

/* ---------- buttons on each door ---------- */
function addButtons() {
  Object.keys(DOORS).forEach(k => {
    const host = document.querySelector(`.practice[data-view="${k}"] .p-text`);
    if (!host || host.querySelector('.as-begin')) return;
    const a = document.createElement('a');
    a.className = 'as-begin'; a.href = `#assess-${k}`;
    a.innerHTML = `<span>Begin your assessment</span><small>A few questions, about three minutes</small>`;
    host.appendChild(a);
  });
}

/* ---------- the questionnaire ---------- */
let S = null; // { k, i, a, done }
const root = document.createElement('div');
root.className = 'as'; root.hidden = true;
root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Client assessment');
document.body.appendChild(root);

const steps = () => {
  const d = DOORS[S.k];
  return d.qs.concat(CLOSING).filter(q => !q.when || q.when(S.a));
};
const save = () => { try { sessionStorage.setItem('uc-as-' + S.k, JSON.stringify(S)); } catch (e) {} };

function open(k) {
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem('uc-as-' + k)); } catch (e) {}
  S = saved && !saved.done ? saved : { k, i: -1, a: {} };
  root.className = `as v-${k}`;
  root.hidden = false;
  document.documentElement.classList.add('as-open');
  render();
}
function close() {
  root.hidden = true;
  document.documentElement.classList.remove('as-open');
  if (S && !S.done) save();
  const k = S && S.k; S = null;
  if (location.hash.startsWith('#assess-')) location.replace('#' + (k || 'home'));
  const btn = k && document.querySelector(`.practice[data-view="${k}"] .as-begin`);
  if (btn) btn.focus();
}

function render(dir = 1) {
  const d = DOORS[S.k];
  const list = steps();
  const total = list.length;
  let body;
  if (S.done) {
    body = `<div class="as-q as-thanks"><p class="script">with gratitude</p><h2>Thank you${S.a.contact && S.a.contact.name ? ', ' + esc(S.a.contact.name.split(' ')[0]) : ''}.</h2>
      <p class="as-lede">Your story has been received. Heather reads every one personally and will be in touch within a few days.</p>
      <button class="as-next" data-act="close">Return to ${T(d.n)}</button></div>`;
  } else if (S.i < 0) {
    body = `<div class="as-q as-intro"><p class="script">an assessment for</p><h2>${T(d.n)}</h2><p class="as-sub">${esc(d.sub)}</p>
      <p class="as-lede">${esc(d.invite)}</p>
      <p class="as-meta">${total} short questions &middot; about three minutes &middot; nothing is shared beyond Upton Curation</p>
      <button class="as-next" data-act="next">Begin</button></div>`;
  } else {
    const q = list[S.i];
    const v = S.a[q.id];
    let field = '';
    if (q.t === 'single' || q.t === 'multi') {
      const sel = q.t === 'multi' ? (v || []) : [v];
      field = `<div class="as-opts${q.o.length > 5 ? ' two' : ''}" role="${q.t === 'multi' ? 'group' : 'radiogroup'}" aria-labelledby="as-qt">${q.o.map((o, j) => {
        const is = sel.includes(o);
        return `<button type="button" class="as-opt" role="${q.t === 'multi' ? 'checkbox' : 'radio'}" aria-checked="${is}" data-o="${esc(o)}"><span class="as-key">${String.fromCharCode(65 + j)}</span><span>${esc(o)}</span></button>`;
      }).join('')}</div>`;
    } else if (q.t === 'long') {
      field = `<textarea class="as-in" id="as-in" rows="4" aria-labelledby="as-qt" placeholder="Type your answer here">${esc(v || '')}</textarea>`;
    } else if (q.t === 'text') {
      field = `<input class="as-in" id="as-in" aria-labelledby="as-qt" placeholder="Type your answer here" value="${esc(v || '')}">`;
    } else if (q.t === 'contact') {
      const c = v || {};
      field = `<div class="as-contact">
        <label>Name<input class="as-in" id="as-name" autocomplete="name" value="${esc(c.name || '')}"></label>
        <label>Email<input class="as-in" id="as-email" type="email" autocomplete="email" value="${esc(c.email || '')}"></label>
        <label>Phone <em>optional</em><input class="as-in" id="as-phone" type="tel" autocomplete="tel" value="${esc(c.phone || '')}"></label>
        <label>Best way to reach you<select class="as-in" id="as-pref">${['Email', 'Phone', 'Text'].map(o => `<option${c.pref === o ? ' selected' : ''}>${o}</option>`).join('')}</select></label>
        <label class="as-hp" aria-hidden="true">Leave this empty<input id="as-hp" tabindex="-1" autocomplete="off"></label>
      </div>`;
    }
    const auto = q.t === 'single';
    const last = S.i === total - 1;
    body = `<div class="as-q"><p class="as-count">${S.i + 1} <span>of ${total}</span></p>
      <h2 id="as-qt" tabindex="-1">${esc(q.q)}</h2>${q.h ? `<p class="as-hint">${esc(q.h)}</p>` : ''}
      ${field}
      <p class="as-err" id="as-err" role="alert"></p>
      <div class="as-actions">${auto && !last ? '' : `<button class="as-next" data-act="next">${last ? 'Send to Heather' : 'Continue'}</button>`}
      ${q.opt ? `<button class="as-skip" data-act="skip">Skip</button>` : ''}
      ${(q.t === 'text' || q.t === 'long') ? `<span class="as-tip">press <b>Enter${q.t === 'long' ? ' &#8984;' : ''}</b></span>` : ''}</div></div>`;
  }
  const pct = S.done ? 100 : S.i < 0 ? 0 : Math.round((S.i / total) * 100);
  root.innerHTML = `<div class="as-bar"><i style="width:${pct}%"></i></div>
    <div class="as-frame">
      <figure class="as-pic"><img src="img/${d.img}.jpg" alt=""><figcaption>${T(d.n)}</figcaption></figure>
      <div class="as-main">
        <div class="as-head">${S.i >= 0 && !S.done ? `<button class="as-back" data-act="back" aria-label="Previous question">&larr; Back</button>` : '<span></span>'}
          <button class="as-x" data-act="close" aria-label="Close the assessment">Close</button></div>
        <div class="as-stage ${dir > 0 ? 'fwd' : 'rev'}">${body}</div>
      </div>
    </div>`;
  const f = root.querySelector('#as-in, #as-name, #as-qt, .as-next');
  if (f) setTimeout(() => f.focus({ preventScroll: true }), 60);
}

function read(q) {
  if (q.t === 'text' || q.t === 'long') return root.querySelector('#as-in').value.trim();
  if (q.t === 'contact') {
    const g = id => root.querySelector(id).value.trim();
    return { name: g('#as-name'), email: g('#as-email'), phone: g('#as-phone'), pref: g('#as-pref') };
  }
  return S.a[q.id];
}
function err(m) { const e = root.querySelector('#as-err'); if (e) e.textContent = m; }

async function next(skip) {
  if (S.i < 0) { S.i = 0; save(); return render(1); }
  const list = steps();
  const q = list[S.i];
  if (!skip) {
    const v = read(q);
    if (q.t === 'contact') {
      if (!v.name) return err('Please share your name.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return err('Please check your email address.');
    } else if (!q.opt && (!v || (Array.isArray(v) && !v.length))) {
      return err(q.t === 'multi' ? 'Choose at least one.' : q.t === 'single' ? 'Choose one to continue.' : 'A few words will do.');
    }
    S.a[q.id] = v;
  } else {
    delete S.a[q.id];
  }
  if (S.i < steps().length - 1) { S.i++; save(); return render(1); }
  return submit();
}

async function submit() {
  if (root.querySelector('#as-hp') && root.querySelector('#as-hp').value) { S.done = true; return render(1); }
  const btn = root.querySelector('.as-next');
  btn.disabled = true; btn.textContent = 'Sending...';
  const d = DOORS[S.k];
  const answers = {};
  steps().forEach(q => { if (q.t !== 'contact' && S.a[q.id] !== undefined) answers[q.q] = S.a[q.id]; });
  const c = S.a.contact;
  const row = { door: S.k, name: c.name, email: c.email, phone: c.phone || null, preferred_contact: c.pref, answers, preview: PREVIEW };
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/assessments`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row)
    });
    if (!r.ok) throw new Error(r.status);
    S.done = true;
    try { sessionStorage.removeItem('uc-as-' + S.k); } catch (e) {}
    render(1);
  } catch (e) {
    btn.disabled = false; btn.textContent = 'Send to Heather';
    err(`That did not go through. Please try again, or write to uptoncuration@gmail.com.`);
  }
}

root.addEventListener('click', e => {
  const opt = e.target.closest('.as-opt');
  if (opt) {
    const q = steps()[S.i], o = opt.dataset.o;
    err('');
    if (q.t === 'multi') {
      const cur = S.a[q.id] || [];
      S.a[q.id] = cur.includes(o) ? cur.filter(x => x !== o) : cur.concat(o);
      opt.setAttribute('aria-checked', S.a[q.id].includes(o));
      save();
    } else {
      S.a[q.id] = o;
      root.querySelectorAll('.as-opt').forEach(b => b.setAttribute('aria-checked', b === opt));
      save();
      if (S.i < steps().length - 1) setTimeout(() => next(), 320);
    }
    return;
  }
  const act = e.target.closest('[data-act]');
  if (!act) return;
  const a = act.dataset.act;
  if (a === 'close') close();
  else if (a === 'next') next();
  else if (a === 'skip') next(true);
  else if (a === 'back') { S.i = Math.max(-1, S.i - 1); save(); render(-1); }
});
root.addEventListener('keydown', e => {
  if (e.key === 'Escape') return close();
  if (!S || S.done || S.i < 0) return;
  const q = steps()[S.i];
  const inField = e.target.matches('input, textarea, select');
  if (e.key === 'Enter' && e.target.matches('input') && q.t !== 'contact') { e.preventDefault(); next(); }
  else if (e.key === 'Enter' && e.target.matches('textarea') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); next(); }
  else if (!inField && (q.t === 'single' || q.t === 'multi') && /^[a-h]$/i.test(e.key) && !e.metaKey && !e.ctrlKey) {
    const b = root.querySelectorAll('.as-opt')[e.key.toLowerCase().charCodeAt(0) - 97];
    if (b) { b.click(); b.focus(); }
  }
});

/* ---------- routing ---------- */
function onHash() {
  const h = location.hash.slice(1);
  if (h === 'atelier') { setFlag(true); history.replaceState(null, '', '#realm'); window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
  if (h === 'atelier-off') { setFlag(false); history.replaceState(null, '', '#home'); window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
  const m = h.match(/^assess-(realm|residence|heirloom|archive)$/);
  if (m) { if (!S || S.k !== m[1]) open(m[1]); }
  else if (S) { root.hidden = true; document.documentElement.classList.remove('as-open'); save(); S = null; }
}

addButtons();
reveal(on());
// the signature in the founder note: three clicks toggles the assessments
let clicks = 0, timer;
document.addEventListener('click', e => {
  if (!e.target.closest('.sig')) return;
  clicks++; clearTimeout(timer);
  timer = setTimeout(() => { clicks = 0; }, 700);
  if (clicks === 3) { clicks = 0; setFlag(!on()); }
});
window.addEventListener('hashchange', onHash);
onHash();
}
