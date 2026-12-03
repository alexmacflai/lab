/* What a click does, one of three, chosen under the bolt.
   strike: hold and it winds up; let go and it discharges, the box flashing to its opposite colours for a moment. A plain
           click is the short version: the flash and a fast turn. Either way it then fades to hover speed, or winds down
           to face you if the pointer has left.
   theme:  the same, and when the flash clears the whole page has changed between light and dark.
   flip:   a click throws the spin the other way at once and harder than it was going, with a shorter flash; sparks fly
           from where it was hit, the way that part of the bolt was moving. The extra speed fades to hover speed. */
// The words fit how the screen is used: a pointer that hovers, or a finger.
const TOUCH = matchMedia('(hover: none)').matches;
document.getElementById('how').textContent = TOUCH ? 'Touch to spin. Swipe across to slap.' : 'Hover to spin. Flick across to slap.';
const MODES = [['strike', 'Strike', TOUCH ? 'Tap to strike. Hold to charge.' : 'Click to strike. Hold to charge.'], ['theme', 'Flip theme', 'A strike switches light and dark.'], ['flip', 'Reverse', TOUCH ? 'Tap to reverse the spin.' : 'Click to reverse the spin.']];
export let mode = 'strike'; try { mode = localStorage.getItem('bolt-click') || mode; } catch {}
if (!MODES.some((m) => m[0] === mode)) mode = 'strike';
export const box = document.querySelector('.box');
export function flash(ms, then) { box.classList.add('flash'); clearTimeout(flash.t); flash.t = setTimeout(() => { box.classList.remove('flash'); then?.(); }, ms); }
const modesEl = document.getElementById('modes'), notesEl = document.getElementById('notes'), thumb = document.createElement('span');
thumb.className = 'thumb'; thumb.setAttribute('aria-hidden', 'true'); modesEl.append(thumb);
const ghost = document.createElement('span'); ghost.className = 'ghost'; thumb.append(ghost);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
for (const [key, label, text] of MODES) {
  const b = document.createElement('button'); b.textContent = label; b.addEventListener('click', () => pickMode(key)); modesEl.append(b);
  const n = document.createElement('span'); n.innerHTML = text.split(/(?<= )/).map((w, i) => `<span class="word" style="--i:${i}">${w}</span>`).join(''); notesEl.append(n);
}
const chips = () => [...modesEl.querySelectorAll('button')], rectOf = (b) => ({ left: b.offsetLeft, top: b.offsetTop, width: b.offsetWidth, height: b.offsetHeight });
const px = (r) => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
function placeThumb(from) {
  const to = rectOf(chips()[MODES.findIndex((m) => m[0] === mode)]);
  // The pill's copy of the words stays over the real ones: it is moved back by exactly as far as the pill has moved.
  const back = (r) => ({ left: -r.left + 'px', top: -r.top + 'px' });
  ghost.innerHTML = chips().map((b) => { const r = rectOf(b); return `<span style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px">${b.textContent}</span>`; }).join('');
  for (const el of [thumb, ghost]) el.getAnimations().forEach((a) => a.cancel());
  Object.assign(thumb.style, px(to)); Object.assign(ghost.style, back(to));
  if (!from || calm) return;
  // On one row it stretches from where it was to where it is going, then lets go of where it was. Across rows it
  // simply moves.
  const row = Math.abs(from.top - to.top) < 2, left = Math.min(from.left, to.left), reach = Math.max(from.left + from.width, to.left + to.width) - left;
  const frames = row ? [px(from), { ...px(to), left: left + 'px', width: reach + 'px', offset: .42, easing: 'cubic-bezier(.3, 1.5, .5, 1)' }, px(to)] : [px(from), px(to)];
  frames[0].easing = row ? 'cubic-bezier(.5, 0, .7, .4)' : 'cubic-bezier(.3, 1.3, .5, 1)';
  thumb.animate(frames, { duration: row ? 460 : 380 });
  ghost.animate(frames.map((f) => ({ left: -parseFloat(f.left) + 'px', top: -parseFloat(f.top) + 'px', ...(f.offset != null && { offset: f.offset }), ...(f.easing && { easing: f.easing }) })), { duration: row ? 460 : 380 });
}
export function pickMode(key, still) {
  const was = MODES.findIndex((m) => m[0] === mode), now = MODES.findIndex((m) => m[0] === key), live = thumb.style.width ? thumb.getBoundingClientRect() : null, base = modesEl.getBoundingClientRect();
  const from = live && !still && was !== now ? { left: live.left - base.left, top: live.top - base.top, width: live.width, height: live.height } : null;
  mode = key; try { localStorage.setItem('bolt-click', key); } catch {}
  chips().forEach((b, i) => b.setAttribute('aria-pressed', i === now));
  placeThumb(from);
  // The old line leaves the way the pill travels; the new one is first put, unseen, on the side it comes from.
  const side = now >= was ? 1 : -1, lines = [...notesEl.children];
  notesEl.classList.toggle('still', !!still);
  lines.forEach((n, i) => {
    n.setAttribute('aria-hidden', i !== now);
    if (i === now) { if (!n.classList.contains('on')) { n.style.setProperty('--side', side); n.classList.add('still'); void n.offsetWidth; n.classList.remove('still'); n.classList.add('on'); } }
    else { n.style.setProperty('--side', -side); n.classList.remove('on'); }
  });
  if (still) requestAnimationFrame(() => notesEl.classList.remove('still'));
}
pickMode(mode, true);
new ResizeObserver(() => placeThumb()).observe(modesEl);
document.fonts?.ready.then(() => placeThumb());
