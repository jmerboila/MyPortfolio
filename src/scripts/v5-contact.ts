/* v5 contact rows (2026-12-10): decode the scrambled email into its real link and text; the phone stays
   hidden until "Show number" is pressed, then becomes a tel: link and takes focus. Without JS the email
   links to LinkedIn and the phone reads "On request". */
import { unconceal } from '../lib/conceal';

for (const a of document.querySelectorAll<HTMLAnchorElement>('a[data-v5-email]')) {
  a.href = unconceal(a.dataset.v5Email!);
  a.removeAttribute('target');
  a.removeAttribute('rel');
  a.querySelector('[data-v5-newtab]')?.remove();
  const text = a.querySelector('[data-v5-email-label]');
  if (text && a.dataset.v5EmailText) text.textContent = unconceal(a.dataset.v5EmailText);
}

for (const btn of document.querySelectorAll<HTMLButtonElement>('button[data-v5-phone]')) {
  btn.parentElement?.querySelector('[data-v5-nojs]')?.remove();
  btn.hidden = false;
  btn.addEventListener('click', () => {
    const number = unconceal(btn.dataset.v5Phone!);
    const a = document.createElement('a');
    a.href = `tel:${number.replace(/\s/g, '')}`;
    a.dataset.contact = 'call';
    /* Keep the row's scoped styles: Astro marks its elements with data-astro-cid-*. */
    for (const { name, value } of btn.attributes) if (name.startsWith('data-astro-cid') || name === 'data-role') a.setAttribute(name, value);
    a.append(number, ...[...btn.children].map((c) => c.cloneNode(true)));
    btn.replaceWith(a);
    a.focus();
  });
}
