// Turn a title like "Hello World!" into "hello-world".
function slugify(text) {
  let slug = String(text || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  slug = slug.replace(/[^a-z0-9]+/g, '-');
  slug = slug.replace(/^-+|-+$/g, '');
  slug = slug.slice(0, 120);

  return slug || 'post';
}

// Try "hello-world", then "hello-world-2", "-3" and so on until one is free.
async function buildUniqueSlug(Model, text, excludeId) {
  const base = slugify(text);
  const filter = excludeId ? { _id: { $ne: excludeId } } : {};
  let slug = base;
  let number = 2;

  while (await Model.exists({ ...filter, slug })) {
    slug = `${base}-${number}`;
    number += 1;
  }

  return slug;
}

module.exports = { slugify, buildUniqueSlug };