// Renders a book's body as one span per character, so every method can work
// with exact character positions. Paragraphs are joined by "\n" in `text`;
// those positions have no span.

export function renderBody(body, book) {
  body.textContent = '';
  const heading = document.createElement('header');
  heading.className = 'chapter';
  heading.innerHTML = `<p class="chapter-number"></p><h1 class="chapter-title"></h1>`;
  heading.querySelector('.chapter-number').textContent = book.chapter;
  heading.querySelector('.chapter-title').textContent = book.chapterTitle;
  body.append(heading);

  const spans = [];
  let text = '';
  book.paragraphs.forEach((para, p) => {
    if (p > 0) { text += '\n'; spans.push(null); }
    const el = document.createElement('p');
    el.setAttribute('aria-hidden', 'true');
    for (const ch of para) {
      const span = document.createElement('span');
      span.className = 'ch';
      span.textContent = ch;
      span.dataset.i = String(spans.length);
      el.append(span);
      spans.push(span);
      text += ch;
    }
    body.append(el);
  });

  const reader = document.createElement('div');
  reader.className = 'visually-hidden';
  reader.textContent = book.paragraphs.join('\n\n');
  body.append(reader);

  return { body, spans, text, visibleEnd: text.length };
}

// Finds how much of the text fits on the spread. Text flows in order, so the
// visible characters are always a prefix: the first one outside ends it.
export function measure(spread) {
  const box = spread.body.getBoundingClientRect();
  const fits = (i) => {
    const span = spread.spans[i];
    if (!span) return true;
    const r = span.getBoundingClientRect();
    return r.right <= box.right + 1 && r.bottom <= box.bottom + 1 && r.left >= box.left - 1;
  };
  let lo = 0;
  let hi = spread.text.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (fits(mid)) lo = mid + 1; else hi = mid;
  }
  spread.visibleEnd = lo;
  return lo;
}

export function indexOf(el) {
  const span = el?.closest?.('.ch');
  return span ? Number(span.dataset.i) : -1;
}

// The character under a point, or the nearest one on that line when the
// point falls in the gap between lines or beside a paragraph's indent.
export function indexAtPoint(x, y) {
  const direct = indexOf(document.elementFromPoint(x, y));
  if (direct >= 0) return direct;
  const range = document.caretRangeFromPoint?.(x, y);
  const pos = document.caretPositionFromPoint?.(x, y);
  const node = range?.startContainer ?? pos?.offsetNode;
  const el = node?.nodeType === 3 ? node.parentElement : node;
  return el?.closest?.('.body') ? indexOf(el) : -1;
}

export function indexAtEvent(e) {
  return indexAtPoint(e.clientX, e.clientY);
}

export function centre(span) {
  const r = span.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
}

// Joins the kept characters in reading order, tidying the gaps that
// removed text leaves behind.
export function joinKept(spread, keep) {
  let out = '';
  for (let i = 0; i < spread.visibleEnd; i++) {
    if (keep(i)) out += spread.text[i];
  }
  return tidy(out);
}

export function tidy(str) {
  return str
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

export function wordBounds(text, i) {
  let a = i;
  let b = i;
  while (a > 0 && !/\s/.test(text[a - 1])) a--;
  while (b < text.length - 1 && !/\s/.test(text[b + 1])) b++;
  return [a, b];
}

export function markRange(spread, a, b, cls, on = true) {
  for (let i = Math.min(a, b); i <= Math.max(a, b); i++) {
    spread.spans[i]?.classList.toggle(cls, on);
  }
}

export function clearMarks(spread, cls) {
  spread.body.querySelectorAll(`.${cls}`).forEach((el) => el.classList.remove(cls));
}
