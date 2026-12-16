import { sanitizeHtml, escapeHtml } from './sanitize';

export function formatDate(value) {
  if (!value) return '';
  let d = new Date(value);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(value) {
  if (!value) return '';

  let seconds = Math.floor((Date.now() - new Date(value)) / 1000);
  let units = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];

  for (let i = 0; i < units.length; i++) {
    let unit = units[i][0];
    let secs = units[i][1];
    let n = Math.floor(seconds / secs);
    if (n >= 1) {
      if (n > 1) {
        return n + ' ' + unit + 's ago';
      }
      return n + ' ' + unit + ' ago';
    }
  }

  return 'just now';
}

export function readingTime(content) {
  if (content === undefined || content === null) content = '';

  let words = content.trim().split(/\s+/).length;
  let minutes = Math.round(words / 200);
  if (minutes < 1) {
    minutes = 1;
  }
  return minutes;
}

export function initials(name) {
  if (!name) name = '';

  let parts = name.split(' ');
  let letters = [];
  for (let i = 0; i < parts.length; i++) {
    if (i >= 2) break;
    letters.push(parts[i][0]);
  }
  return letters.join('').toUpperCase();
}

export function avatarUrl(user) {
  if (!user) user = {};

  let stored = '';
  if (typeof user.avatar === 'string') {
    stored = user.avatar.trim();
  }
  if (!stored) return null;

  // A strange seed avatar like ".../name=" should fall back to initials.
  if (/name=$/.test(stored)) return null;
  return stored;
}

export function truncate(text, max) {
  if (text === undefined || text === null) text = '';
  if (max === undefined) max = 150;

  if (text.length > max) {
    return text.slice(0, max).trimEnd() + '…';
  }
  return text;
}

const INLINE_RULES = [
  [/\*\*(.+?)\*\*/g, '<strong>$1</strong>'],
  [/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>'],
  [/`([^`]+)`/g, '<code>$1</code>'],
  [/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>'],
];

function inline(text) {
  let html = escapeHtml(text);
  for (let i = 0; i < INLINE_RULES.length; i++) {
    let pattern = INLINE_RULES[i][0];
    let replacement = INLINE_RULES[i][1];
    html = html.replace(pattern, replacement);
  }
  return sanitizeHtml(html);
}

export function renderContent(content) {
  if (content === undefined || content === null) content = '';

  let blocks = content.split(/\n{2,}/);
  return blocks.map(function (block, i) {
    let trimmed = block.trim();
    if (!trimmed) return null;

    if (trimmed.startsWith('## ')) {
      return <h2 key={i} dangerouslySetInnerHTML={{ __html: inline(trimmed.slice(3)) }} />;
    }

    let lines = trimmed.split('\n');
    let isList = true;
    for (let j = 0; j < lines.length; j++) {
      if (!/^[-*\d]/.test(lines[j].trim())) {
        isList = false;
        break;
      }
    }

    if (isList) {
      let items = lines.map(function (l) {
        return l.replace(/^[-*]\s*/, '').replace(/^\d+\.\s*/, '');
      });
      return (
        <ul key={i}>
          {items.map((it, j) => (
            <li key={j} dangerouslySetInnerHTML={{ __html: inline(it) }} />
          ))}
        </ul>
      );
    }

    return <p key={i} dangerouslySetInnerHTML={{ __html: inline(trimmed.replace(/\n/g, ' ')) }} />;
  });
}
