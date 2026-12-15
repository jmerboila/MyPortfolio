/* Contact bot protection (Jayson, 2026-12-10; docs/research/2026-12-10-contact-bot-protection.md).
   The page HTML holds only this scrambled form (reversed, then base64); scripts/v5-contact.ts turns it
   back in the browser. Most harvesters read the HTML and never run JavaScript. Not encryption. */
export const conceal = (s: string) => btoa([...s].reverse().join(''));
export const unconceal = (code: string) => [...atob(code)].reverse().join('');
