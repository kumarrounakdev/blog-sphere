// Escape user input so it can be used inside a RegExp safely.
function escapeRegex(text) {
  return String(text || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = escapeRegex;