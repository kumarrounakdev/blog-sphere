import DOMPurify from 'dompurify';

const ALLOWED_TAGS = ['a', 'strong', 'em', 'b', 'i', 'code', 'br', 'u', 's'];
const ALLOWED_ATTR = ['href', 'title', 'target', 'rel'];

// Make links safe: external links open in a new tab, odd protocols get removed.
function hardenLinks(html) {
  if (!html) return html;

  let doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
  let links = doc.querySelectorAll('a');
  for (let i = 0; i < links.length; i++) {
    let a = links[i];
    let href = a.getAttribute('href') || '';
    let isExternal = /^https?:\/\//i.test(href);
    if (isExternal) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    } else if (!/^(mailto:|\/|#)/i.test(href)) {
      a.removeAttribute('href');
    }
  }

  if (doc.body.firstChild) {
    return doc.body.firstChild.innerHTML;
  }
  return '';
}

export function sanitizeHtml(html) {
  if (html === undefined || html === null) html = '';

  let clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ALLOWED_TAGS,
    ALLOWED_ATTR: ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input'],
    FORBID_ATTR: ['style', 'onerror', 'onload', 'onclick'],
    KEEP_CONTENT: true,
  });

  return hardenLinks(clean);
}

export function escapeHtml(text) {
  if (text === undefined || text === null) text = '';

  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
