// Study engine: one script drives every study tool. The page embeds its Deck as JSON in #deck.
// Four views: dashboard, cards (spaced repetition), quiz, exercises (python / type / match).
// Progress lives in localStorage under `adf-study-<deck id>`. No account, no server.
import { sfx } from './sound';
import type { Deck, Card, Question, Exercise, PythonExercise, TypeExercise, MatchExercise } from '../data/study/types';


/* ---------- progress store ---------- */
type CardState = { box: number; due: number; n: number; ok: number };
type Progress = {
  cards: Record<string, CardState>;
  quiz: Record<string, { n: number; ok: number; last: boolean }>;
  ex: Record<string, { done: boolean; code?: string }>;
  days: string[]; // ISO dates with any study activity
};
const DAY = 86_400_000;
// Days until the next review for each box. Box 0 is "learning": back in 10 minutes.
const INTERVALS = [10 / 1440, 1, 3, 7, 16, 35, 80];
const MASTERED = 3; // box at which a card counts as known
const NEW_PER_SESSION = 12;

function makeStore(id: string) {
  const key = `adf-study-${id}`;
  let p: Progress = { cards: {}, quiz: {}, ex: {}, days: [] };
  try {
    const raw = localStorage.getItem(key);
    if (raw) p = { ...p, ...JSON.parse(raw) };
  } catch {}
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(p));
    } catch {}
  };
  const touch = () => {
    const d = new Date().toISOString().slice(0, 10);
    if (p.days[p.days.length - 1] !== d) p.days = [...p.days.slice(-400), d];
  };
  return {
    get: () => p,
    save() {
      touch();
      save();
    },
    reset() {
      p = { cards: {}, quiz: {}, ex: {}, days: [] };
      save();
    },
  };
}

function streak(days: string[]) {
  if (!days.length) return 0;
  const set = new Set(days);
  let n = 0;
  const d = new Date();
  // A streak survives until the end of the day after the last session
  if (!set.has(d.toISOString().slice(0, 10))) d.setTime(d.getTime() - DAY);
  while (set.has(d.toISOString().slice(0, 10))) {
    n++;
    d.setTime(d.getTime() - DAY);
  }
  return n;
}

/* ---------- tiny text formatting: escape, `code`, ```blocks```, **bold** ---------- */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
function fmt(s: string) {
  return s
    .split(/```/)
    .map((part, i) => {
      if (i % 2) return `<pre class="st-code">${esc(part.replace(/^\w*\n/, '').replace(/\n$/, ''))}</pre>`;
      return esc(part)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
        .replace(/\n/g, '<br>');
    })
    .join('');
}
const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const h = (html: string) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as HTMLElement;
};

/* ---------- app ---------- */
function init(app: HTMLElement, deck: Deck) {
  const store = makeStore(deck.id);
  const view = app.querySelector<HTMLElement>('.st-view')!;
  const tabs = [...app.querySelectorAll<HTMLButtonElement>('[data-tab]')];
  const topicSel = app.querySelector<HTMLSelectElement>('.st-topic')!;
  const topicLabel = Object.fromEntries(deck.topics.map((t) => [t.id, t.label]));
  let tab = 'dash';
  let cleanup: (() => void) | null = null;

  topicSel.innerHTML = `<option value="">All topics</option>` + deck.topics.map((t) => `<option value="${t.id}">${esc(t.label)}</option>`).join('');
  const inTopic = <T extends { topic: string }>(xs: T[]) => (topicSel.value ? xs.filter((x) => x.topic === topicSel.value) : xs);

  function show(next: string) {
    tab = next;
    tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    cleanup?.();
    cleanup = null;
    view.replaceChildren();
    view.dataset.view = tab;
    if (tab === 'dash') dashboard();
    else if (tab === 'cards') cards();
    else if (tab === 'quiz') quiz();
    else exercises();
    try {
      history.replaceState(null, '', `#${tab}`);
    } catch {}
  }
  tabs.forEach((b) => b.addEventListener('click', () => show(b.dataset.tab!)));
  topicSel.addEventListener('change', () => show(tab));
  if (!deck.exercises.length) tabs.find((b) => b.dataset.tab === 'ex')?.remove();

  /* ----- dashboard ----- */
  function dashboard() {
    const p = store.get();
    const now = Date.now();
    const rows = deck.topics.map((t) => {
      const cs = deck.cards.filter((c) => c.topic === t.id);
      const qs = deck.quiz.filter((q) => q.topic === t.id);
      const es = deck.exercises.filter((e) => e.topic === t.id);
      const known = cs.filter((c) => (p.cards[c.id]?.box ?? -1) >= MASTERED).length;
      const qn = qs.reduce((a, q) => a + (p.quiz[q.id]?.n ?? 0), 0);
      const qok = qs.reduce((a, q) => a + (p.quiz[q.id]?.ok ?? 0), 0);
      const done = es.filter((e) => p.ex[e.id]?.done).length;
      // One "readiness" number: what share of the topic's material you've shown you know
      // Readiness: average of cards known, quiz accuracy (0 until taken) and exercises solved, over the parts this topic has
      const parts = [cs.length ? known / cs.length : null, qs.length ? (qn ? qok / qn : 0) : null, es.length ? done / es.length : null].filter((x): x is number => x !== null);
      const ready = parts.length ? Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100) : 0;
      return { t, cs, qs, es, known, qn, qok, done, ready };
    });
    const due = deck.cards.filter((c) => p.cards[c.id] && p.cards[c.id].due <= now).length;
    const fresh = deck.cards.filter((c) => !p.cards[c.id]).length;
    const known = rows.reduce((a, r) => a + r.known, 0);
    const qn = rows.reduce((a, r) => a + r.qn, 0);
    const qok = rows.reduce((a, r) => a + r.qok, 0);
    const done = rows.reduce((a, r) => a + r.done, 0);
    const started = rows.filter((r) => r.qn || r.known || r.done);
    const weakest = [...(started.length ? started : rows)].sort((a, b) => a.ready - b.ready)[0];
    const weightCol = deck.topics.some((t) => t.weight);

    view.append(
      h(`<div class="st-dash">
        <div class="st-tiles">
          <div class="st-tile"><b>${streak(p.days)}</b><span>day streak</span></div>
          <div class="st-tile"><b>${due}</b><span>cards due</span><small>${fresh} new</small></div>
          <div class="st-tile"><b>${known}<i>/${deck.cards.length}</i></b><span>cards known</span></div>
          <div class="st-tile"><b>${qn ? pct(qok, qn) + '%' : '--'}</b><span>quiz accuracy</span><small>${qn} answered</small></div>
          ${deck.exercises.length ? `<div class="st-tile"><b>${done}<i>/${deck.exercises.length}</i></b><span>exercises</span></div>` : ''}
        </div>
        <div class="st-next">
          <p>&gt; ${due ? `${due} card${due > 1 ? 's' : ''} waiting. Start there.` : started.length ? `Weakest area: <b>${esc(weakest.t.label)}</b>.` : 'New here? Start with the cards, then take a quiz.'}</p>
          <div class="st-actions">
            <button class="btn primary" data-go="cards">Review cards</button>
            <button class="btn" data-go="quiz" data-topic="${started.length ? weakest.t.id : ''}">${started.length ? 'Quiz weakest topic' : 'Take a quiz'}</button>
          </div>
        </div>
        <table class="st-table">
          <thead><tr><th>Topic</th>${weightCol ? '<th>Exam</th>' : ''}<th>Cards</th><th>Quiz</th>${deck.exercises.length ? '<th>Ex.</th>' : ''}<th class="st-bar-h">Readiness</th></tr></thead>
          <tbody>${rows
            .map(
              (r) => `<tr data-topic="${r.t.id}">
                <td>${esc(r.t.label)}</td>
                ${weightCol ? `<td class="st-w">${r.t.weight ?? ''}%</td>` : ''}
                <td>${r.known}/${r.cs.length}</td>
                <td>${r.qn ? pct(r.qok, r.qn) + '%' : '--'}</td>
                ${deck.exercises.length ? `<td>${r.done}/${r.es.length}</td>` : ''}
                <td class="st-bar"><i style="--w:${r.ready}%;--c:var(${r.ready >= 75 ? '--mk-lime' : r.ready >= 40 ? '--mk-yellow' : '--mk-pink'})"></i><span>${r.ready}%</span></td>
              </tr>`,
            )
            .join('')}</tbody>
        </table>
        <p class="st-foot">Progress is saved in this browser only. <button class="st-link" data-reset>Reset progress</button></p>
      </div>`),
    );
    view.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.topic !== undefined) topicSel.value = b.dataset.topic;
        show(b.dataset.go!);
      }),
    );
    view.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach((tr) =>
      tr.addEventListener('click', () => {
        topicSel.value = tr.dataset.topic!;
        show('cards');
      }),
    );
    view.querySelector('[data-reset]')?.addEventListener('click', () => {
      if (confirm(`Reset all ${deck.title} progress in this browser?`)) {
        store.reset();
        show('dash');
      }
    });
  }

  /* ----- flashcards with spaced repetition ----- */
  function cards(cram = false) {
    const p = store.get();
    const now = Date.now();
    const pool = inTopic(deck.cards);
    let queue: Card[];
    if (cram) queue = shuffle(pool);
    else {
      const due = pool.filter((c) => p.cards[c.id] && p.cards[c.id].due <= now).sort((a, b) => p.cards[a.id].due - p.cards[b.id].due);
      const fresh = pool.filter((c) => !p.cards[c.id]).slice(0, NEW_PER_SESSION);
      queue = [...due, ...fresh];
    }
    let flipped = false;
    let reviewed = 0;
    const box = h(`<div class="st-cards"><div class="st-meta"></div><div class="st-card" tabindex="0" aria-live="polite"></div><div class="st-ctrl"></div></div>`);
    view.append(box);
    const meta = box.querySelector<HTMLElement>('.st-meta')!;
    const card = box.querySelector<HTMLElement>('.st-card')!;
    const ctrl = box.querySelector<HTMLElement>('.st-ctrl')!;

    function render() {
      const c = queue[0];
      if (!c) {
        const next = pool.map((x) => p.cards[x.id]?.due).filter((d): d is number => !!d && d > Date.now()).sort((a, b) => a - b)[0];
        const when = next ? (next - Date.now() < DAY ? `in ${Math.max(1, Math.round((next - Date.now()) / 3_600_000))} h` : new Date(next).toLocaleDateString()) : null;
        card.className = 'st-card done';
        card.innerHTML = `<p class="st-big">All caught up.</p><p>${reviewed ? `${reviewed} reviewed this session. ` : ''}${when ? `Next card is due ${when}.` : ''}</p>`;
        meta.textContent = '';
        ctrl.innerHTML = `<button class="btn" data-cram>Cram anyway</button><button class="btn" data-q>Take a quiz</button>`;
        ctrl.querySelector('[data-cram]')!.addEventListener('click', () => {
          box.remove();
          cards(true);
        });
        ctrl.querySelector('[data-q]')!.addEventListener('click', () => show('quiz'));
        return;
      }
      const st = p.cards[c.id];
      meta.innerHTML = `<span>${esc(topicLabel[c.topic] ?? '')}</span><span>${queue.length} left${cram ? ' (cram)' : ''}</span><span>${st ? `box ${st.box}` : 'new'}</span>`;
      card.className = `st-card${flipped ? ' flip' : ''}`;
      card.innerHTML = `<div class="st-front">${fmt(c.front)}</div>${flipped ? `<hr><div class="st-back">${fmt(c.back)}</div>` : ''}`;
      ctrl.innerHTML = flipped
        ? `<button class="btn st-again" data-r="0"><kbd>1</kbd> Again</button><button class="btn st-good" data-r="1"><kbd>2</kbd> Good</button><button class="btn st-easy" data-r="2"><kbd>3</kbd> Easy</button>`
        : `<button class="btn primary" data-flip><kbd>Space</kbd> Show answer</button>`;
      ctrl.querySelector('[data-flip]')?.addEventListener('click', flip);
      ctrl.querySelectorAll<HTMLButtonElement>('[data-r]').forEach((b) => b.addEventListener('click', () => rate(+b.dataset.r!)));
    }
    function flip() {
      if (!queue[0] || flipped) return;
      flipped = true;
      render();
    }
    function rate(r: number) {
      const c = queue.shift();
      if (!c) return;
      const st = p.cards[c.id] ?? { box: 0, due: 0, n: 0, ok: 0 };
      st.n++;
      if (r === 0) {
        st.box = 0;
        queue.splice(Math.min(3, queue.length), 0, c); // see it again in a few cards
      } else {
        st.ok++;
        st.box = Math.min(INTERVALS.length - 1, st.box + r);
      }
      st.due = Date.now() + INTERVALS[st.box] * DAY;
      if (!cram || r === 0 || !p.cards[c.id]) p.cards[c.id] = st;
      else p.cards[c.id] = { ...st, box: Math.max(p.cards[c.id].box, st.box) };
      store.save();
      reviewed++;
      flipped = false;
      render();
    }
    card.addEventListener('click', flip);
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('select, textarea, input')) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (!flipped) {
          e.preventDefault();
          flip();
        }
      } else if (flipped && ['1', '2', '3'].includes(e.key)) rate(+e.key - 1);
    };
    document.addEventListener('keydown', onKey);
    cleanup = () => document.removeEventListener('keydown', onKey);
    render();
  }

  /* ----- quiz ----- */
  function quiz(only?: Question[]) {
    const p = store.get();
    const pool = only ?? inTopic(deck.quiz);
    // Missed and unseen questions first, then the rest; 10 per round
    const rank = (q: Question) => (p.quiz[q.id]?.last === false ? 0 : !p.quiz[q.id] ? 1 : 2);
    const round = shuffle(pool)
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, 10);
    let i = 0;
    let right = 0;
    const missed: Question[] = [];
    let answered = false;
    const box = h(`<div class="st-quiz"><div class="st-meta"></div><div class="st-q"></div><ol class="st-choices"></ol><div class="st-explain" aria-live="polite"></div><div class="st-ctrl"></div></div>`);
    view.append(box);
    const [meta, qEl, list, ex, ctrl] = ['.st-meta', '.st-q', '.st-choices', '.st-explain', '.st-ctrl'].map((s) => box.querySelector<HTMLElement>(s)!);

    if (!round.length) {
      qEl.textContent = 'No questions for this topic yet.';
      return;
    }
    function render() {
      const q = round[i];
      answered = false;
      meta.innerHTML = `<span>${esc(topicLabel[q.topic] ?? '')}</span><span>${i + 1} / ${round.length}</span><span>${right} right</span>`;
      qEl.innerHTML = fmt(q.q);
      // Shuffle the choices but remember which one is right
      const order = shuffle(q.choices.map((_, k) => k));
      list.innerHTML = order.map((k, n) => `<li><button class="st-choice" data-k="${k}"><kbd>${n + 1}</kbd><span>${fmt(q.choices[k])}</span></button></li>`).join('');
      ex.innerHTML = '';
      ctrl.innerHTML = '';
      list.querySelectorAll<HTMLButtonElement>('.st-choice').forEach((b) => b.addEventListener('click', () => pick(+b.dataset.k!)));
    }
    function pick(k: number) {
      if (answered) return;
      answered = true;
      const q = round[i];
      const ok = k === q.answer;
      if (ok) right++;
      else missed.push(q);
      const s = p.quiz[q.id] ?? { n: 0, ok: 0, last: false };
      p.quiz[q.id] = { n: s.n + 1, ok: s.ok + (ok ? 1 : 0), last: ok };
      store.save();
      list.querySelectorAll<HTMLButtonElement>('.st-choice').forEach((b) => {
        const bk = +b.dataset.k!;
        b.disabled = true;
        if (bk === q.answer) b.classList.add('is-right');
        else if (bk === k) b.classList.add('is-wrong');
      });
      sfx(ok ? 'good' : 'bad');
      ex.innerHTML = `<b class="${ok ? 'ok' : 'bad'}">${ok ? 'Correct.' : 'Not quite.'}</b> ${fmt(q.explain)}`;
      ctrl.innerHTML = `<button class="btn primary" data-next><kbd>Enter</kbd> ${i + 1 < round.length ? 'Next' : 'Finish'}</button>`;
      ctrl.querySelector('[data-next]')!.addEventListener('click', next);
      (ctrl.querySelector('[data-next]') as HTMLElement).focus();
    }
    function next() {
      i++;
      if (i < round.length) return render();
      meta.innerHTML = '';
      list.innerHTML = '';
      qEl.innerHTML = `<p class="st-big">${right} / ${round.length}</p><p>${pct(right, round.length) >= 80 ? 'Solid. ' : ''}${missed.length ? `Missed: ${missed.map((q) => esc(topicLabel[q.topic] ?? q.topic)).filter((v, n, a) => a.indexOf(v) === n).join(', ')}.` : 'Clean round.'}</p>`;
      ex.innerHTML = '';
      ctrl.innerHTML = `${missed.length ? '<button class="btn primary" data-miss>Retry missed</button>' : ''}<button class="btn" data-again>New round</button><button class="btn" data-dash>Dashboard</button>`;
      ctrl.querySelector('[data-miss]')?.addEventListener('click', () => {
        box.remove();
        quiz(missed);
      });
      ctrl.querySelector('[data-again]')!.addEventListener('click', () => show('quiz'));
      ctrl.querySelector('[data-dash]')!.addEventListener('click', () => show('dash'));
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('select, textarea, input')) return;
      if (!answered && /^[1-9]$/.test(e.key)) {
        const b = list.querySelectorAll<HTMLButtonElement>('.st-choice')[+e.key - 1];
        b?.click();
      } else if (answered && e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') next();
    };
    document.addEventListener('keydown', onKey);
    cleanup = () => document.removeEventListener('keydown', onKey);
    render();
  }

  /* ----- exercises ----- */
  function exercises() {
    const p = store.get();
    const list = inTopic(deck.exercises);
    const box = h(`<div class="st-ex"><ol class="st-exlist"></ol><div class="st-work"></div></div>`);
    view.append(box);
    const ol = box.querySelector<HTMLElement>('.st-exlist')!;
    const work = box.querySelector<HTMLElement>('.st-work')!;
    let current = list.find((e) => !p.ex[e.id]?.done) ?? list[0];
    let stop: (() => void) | null = null;

    function renderList() {
      ol.innerHTML = list
        .map((e) => `<li><button class="st-exbtn${e === current ? ' is-on' : ''}" data-id="${e.id}"><i>${p.ex[e.id]?.done ? '&#10003;' : '&middot;'}</i>${esc(e.title)}</button></li>`)
        .join('');
      ol.querySelectorAll<HTMLButtonElement>('[data-id]').forEach((b) =>
        b.addEventListener('click', () => {
          current = list.find((e) => e.id === b.dataset.id)!;
          open();
        }),
      );
    }
    function markDone() {
      p.ex[current.id] = { ...p.ex[current.id], done: true };
      store.save();
      renderList();
    }
    function open() {
      stop?.();
      stop = null;
      renderList();
      work.replaceChildren();
      if (!current) {
        work.textContent = 'No exercises for this topic yet.';
        return;
      }
      const head = h(`<div class="st-exhead"><span class="st-meta"><span>${esc(topicLabel[current.topic] ?? '')}</span>${p.ex[current.id]?.done ? '<span class="ok">solved</span>' : ''}</span><h2>${esc(current.title)}</h2><div class="st-prompt">${fmt(current.prompt)}</div></div>`);
      work.append(head);
      if (current.kind === 'python') stop = pythonEx(work, current, p.ex[current.id]?.code, (code) => {
        p.ex[current.id] = { ...p.ex[current.id], done: p.ex[current.id]?.done ?? false, code };
        store.save();
      }, markDone);
      else if (current.kind === 'type') typeEx(work, current, markDone);
      else matchEx(work, current, markDone);
    }
    cleanup = () => stop?.();
    open();
  }

  const fromHash = () => (['dash', 'cards', 'quiz', 'ex'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'dash');
  addEventListener('hashchange', () => fromHash() !== tab && show(fromHash()));
  show(fromHash());
}

/* ---------- python exercise: editor + Pyodide in a worker ---------- */
const PYODIDE = 'https://cdn.jsdelivr.net/npm/pyodide@0.29.5/';
const WORKER_SRC = `
importScripts('${PYODIDE}pyodide.js');
let ready = loadPyodide({ indexURL: '${PYODIDE}' }).then((py) => { postMessage({ type: 'ready' }); return py; });
onmessage = async (e) => {
  const py = await ready;
  const { id, code, tests } = e.data;
  let out = '';
  py.setStdout({ batched: (s) => { out += s + '\\n'; } });
  py.setStderr({ batched: (s) => { out += s + '\\n'; } });
  const ns = py.globals.get('dict')();
  try {
    await py.runPythonAsync(code, { globals: ns, filename: 'main.py' });
    if (tests) await py.runPythonAsync(tests, { globals: ns, filename: 'tests.py' });
    postMessage({ id, ok: true, out });
  } catch (err) {
    const msg = String(err.message || err);
    const lines = msg.trim().split('\\n');
    // Keep the learner's frames, drop Pyodide's internals
    const start = lines.findIndex((l) => l.includes('File "main.py"') || l.includes('File "tests.py"'));
    const tb = start >= 0 ? lines.slice(start).join('\\n') : lines.slice(-1).join('\\n');
    postMessage({ id, ok: false, out, err: tb, assert: /AssertionError/.test(lines[lines.length - 1]) && start >= 0 && lines.slice(start).some((l) => l.includes('tests.py')), last: lines[lines.length - 1] });
  } finally {
    ns.destroy();
  }
};`;

let worker: Worker | null = null;
let workerReady: Promise<void> | null = null;
function getWorker() {
  if (!worker) {
    worker = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' })));
    workerReady = new Promise((res, rej) => {
      const w = worker!;
      const on = (e: MessageEvent) => {
        if (e.data?.type === 'ready') {
          w.removeEventListener('message', on);
          res();
        }
      };
      w.addEventListener('message', on);
      w.addEventListener('error', (e) => rej(e));
    });
  }
  return { w: worker, ready: workerReady! };
}
function killWorker() {
  worker?.terminate();
  worker = null;
  workerReady = null;
}
let runId = 0;
async function runPy(code: string, tests?: string, timeout = 8000): Promise<{ ok: boolean; out: string; err?: string; assert?: boolean; last?: string; timeout?: boolean }> {
  const { w, ready } = getWorker();
  await ready;
  const id = ++runId;
  return new Promise((res) => {
    const t = setTimeout(() => {
      w.removeEventListener('message', on);
      killWorker(); // an infinite loop can't be interrupted, so the worker is replaced
      res({ ok: false, out: '', err: `Stopped after ${timeout / 1000}s. Is there an infinite loop?`, timeout: true });
    }, timeout);
    const on = (e: MessageEvent) => {
      if (e.data?.id !== id) return;
      clearTimeout(t);
      w.removeEventListener('message', on);
      res(e.data);
    };
    w.addEventListener('message', on);
    w.postMessage({ id, code, tests });
  });
}

function pythonEx(work: HTMLElement, ex: PythonExercise, saved: string | undefined, persist: (code: string) => void, solved: () => void) {
  const ui = h(`<div class="st-py">
    <div class="st-editor"><pre class="st-lines" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code"></textarea></div>
    <div class="st-ctrl">
      <button class="btn" data-run><kbd>Ctrl+Enter</kbd> Run</button>
      <button class="btn primary" data-check>Check</button>
      ${ex.hint ? '<button class="btn sm" data-hint>Hint</button>' : ''}
      <button class="btn sm" data-sol>Solution</button>
      <button class="btn sm" data-reset>Reset</button>
    </div>
    <pre class="st-out" aria-live="polite"><span class="dim">Python loads the first time you run code (about 10 MB, cached after that).</span></pre>
  </div>`);
  work.append(ui);
  const ta = ui.querySelector('textarea')!;
  const lines = ui.querySelector<HTMLElement>('.st-lines')!;
  const out = ui.querySelector<HTMLElement>('.st-out')!;
  ta.value = saved ?? ex.starter;
  const syncLines = () => {
    lines.textContent = ta.value.split('\n').map((_, i) => i + 1).join('\n');
    lines.scrollTop = ta.scrollTop;
  };
  syncLines();
  let saveT = 0;
  ta.addEventListener('input', () => {
    syncLines();
    clearTimeout(saveT);
    saveT = window.setTimeout(() => persist(ta.value), 400);
  });
  ta.addEventListener('scroll', () => (lines.scrollTop = ta.scrollTop));
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      document.execCommand('insertText', false, '    ');
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      run(false);
    } else if (e.key === 'Enter') {
      // keep indentation, and indent after a colon
      const s = ta.selectionStart;
      const line = ta.value.slice(ta.value.lastIndexOf('\n', s - 1) + 1, s);
      const ind = line.match(/^\s*/)![0] + (/:\s*$/.test(line) ? '    ' : '');
      if (ind) {
        e.preventDefault();
        document.execCommand('insertText', false, '\n' + ind);
      }
    } else if (e.key === 'Escape') ta.blur();
  });

  let busy = false;
  async function run(check: boolean) {
    if (busy) return;
    busy = true;
    ui.classList.add('busy');
    out.innerHTML = `<span class="dim">${worker ? 'Running...' : 'Loading Python...'}</span>`;
    try {
      const r = await runPy(ta.value, check ? ex.tests : undefined);
      let html = r.out ? esc(r.out.replace(/\n$/, '')) : '';
      if (r.ok && check) {
        sfx('good');
        html += `${html ? '\n\n' : ''}<b class="ok">All tests passed. Nice.</b>`;
        solved();
      } else if (r.ok) {
        html = html || '<span class="dim">(no output)</span>';
      } else if (r.assert) {
        sfx('bad');
        const why = (r.last ?? '').replace(/^AssertionError:?\s*/, '');
        html += `${html ? '\n\n' : ''}<b class="bad">Test failed${why ? `: ${esc(why)}` : ''}</b>`;
      } else {
        html += `${html ? '\n\n' : ''}<b class="bad">${esc(r.err ?? 'Error')}</b>`;
      }
      out.innerHTML = html;
    } catch {
      out.innerHTML = '<b class="bad">Could not load Python. Check your connection and try again.</b>';
      killWorker();
    } finally {
      busy = false;
      ui.classList.remove('busy');
    }
  }
  ui.querySelector('[data-run]')!.addEventListener('click', () => run(false));
  ui.querySelector('[data-check]')!.addEventListener('click', () => run(true));
  ui.querySelector('[data-hint]')?.addEventListener('click', () => (out.innerHTML = `<span class="hint">Hint: ${fmt(ex.hint!)}</span>`));
  ui.querySelector('[data-sol]')!.addEventListener('click', () => {
    out.innerHTML = `<span class="dim">One way to solve it (yours can differ):</span>\n\n${esc(ex.solution)}`;
  });
  ui.querySelector('[data-reset]')!.addEventListener('click', () => {
    ta.value = ex.starter;
    syncLines();
    persist(ta.value);
  });
  // Warm Python up in the background so the first Run is quick
  const warm = window.setTimeout(() => getWorker().ready.catch(() => killWorker()), 600);
  return () => {
    clearTimeout(warm);
    clearTimeout(saveT);
    persist(ta.value);
  };
}

/* ---------- typed answers (e.g. Spanish conjugations) ---------- */
const norm = (s: string, loose?: boolean) => {
  let t = s.trim().toLowerCase().replace(/\s+/g, ' ');
  if (loose) t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[$,]/g, '');
  return t;
};
function typeEx(work: HTMLElement, ex: TypeExercise, solved: () => void) {
  const ui = h(`<form class="st-type">${ex.items
    .map((it, i) => `<label><span>${fmt(it.q)}</span><input name="a${i}" autocomplete="off" autocapitalize="off" spellcheck="false"><i></i></label>`)
    .join('')}<div class="st-ctrl"><button class="btn primary">Check</button><button class="btn sm" type="button" data-show>Show answers</button></div></form>`);
  work.append(ui);
  const inputs = [...ui.querySelectorAll('input')];
  ui.addEventListener('submit', (e) => {
    e.preventDefault();
    let all = true;
    inputs.forEach((inp, i) => {
      const ok = ex.items[i].a.some((a) => norm(a, ex.loose) === norm(inp.value, ex.loose));
      // Right but missing an accent: accept it, and show the accented spelling
      const exact = ex.items[i].a.some((a) => norm(a) === norm(inp.value));
      const accented = ex.items[i].a.find((a) => /[^\x00-\x7f]/.test(a));
      all &&= ok;
      inp.parentElement!.dataset.state = ok ? 'ok' : 'bad';
      const tip = inp.nextElementSibling as HTMLElement;
      tip.className = ok ? 'ok' : '';
      tip.textContent = !ok ? ex.items[i].a[0] : !exact && accented ? `✓ ${accented}` : '';
    });
    sfx(all ? 'good' : 'bad');
    if (all) solved();
  });
  ui.querySelector('[data-show]')!.addEventListener('click', () => inputs.forEach((inp, i) => {
    (inp.nextElementSibling as HTMLElement).textContent = ex.items[i].a.join(' / ');
  }));
}

/* ---------- match terms to definitions (PBQ-style) ---------- */
function matchEx(work: HTMLElement, ex: MatchExercise, solved: () => void) {
  const defs = shuffle(ex.pairs.map((p, i) => ({ text: p[1], i })));
  const ui = h(`<div class="st-match">${ex.pairs
    .map((p, i) => `<label><b>${esc(p[0])}</b><select data-i="${i}"><option value="">Choose...</option>${defs.map((d) => `<option value="${d.i}">${esc(d.text)}</option>`).join('')}</select><i></i></label>`)
    .join('')}<div class="st-ctrl"><button class="btn primary" data-check>Check</button></div></div>`);
  work.append(ui);
  ui.querySelector('[data-check]')!.addEventListener('click', () => {
    let all = true;
    ui.querySelectorAll<HTMLSelectElement>('select').forEach((s) => {
      const ok = s.value === s.dataset.i;
      all &&= ok;
      s.parentElement!.dataset.state = ok ? 'ok' : 'bad';
      (s.nextElementSibling as HTMLElement).textContent = ok ? '' : ex.pairs[+s.dataset.i!][1];
    });
    sfx(all ? 'good' : 'bad');
    if (all) solved();
  });
}

/* ---------- start (last, so every helper above is defined) ---------- */
const root = document.querySelector<HTMLElement>('.study');
const deckEl = document.getElementById('deck');
if (root && deckEl) init(root, JSON.parse(deckEl.textContent || '{}') as Deck);
