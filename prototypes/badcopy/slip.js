// The one way anything gets copied: writes to the clipboard and shows the
// result on a slip, so the visitor can compare it with what they meant.

const slip = document.querySelector('.slip');
const slipText = slip.querySelector('.slip-text');
const slipNote = slip.querySelector('.slip-note');

slip.querySelector('.slip-close').addEventListener('click', hideSlip);

export async function copyText(text, note = '') {
  const reached = await writeClipboard(text);
  slipText.textContent = text;
  const outcome = reached ? 'Copied to your clipboard.' : 'The browser blocked the clipboard, so the text is only on this slip.';
  slipNote.textContent = note ? `${note} ${outcome}` : outcome;
  slip.hidden = false;
  requestAnimationFrame(() => slip.classList.add('is-open'));
  return reached;
}

export function hideSlip() {
  slip.classList.remove('is-open');
  slip.hidden = true;
}

async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return legacyCopy(text);
  }
}

// Some browsers and embedded views refuse the Clipboard API but still allow
// the older copy command from a text field.
function legacyCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.className = 'visually-hidden';
  document.body.append(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  area.remove();
  return ok;
}
