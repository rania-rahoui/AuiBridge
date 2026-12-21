// Turns a CSS string like "font-size: 14px; color: red" into a React style object (cached).
const cache = new Map();

export function css(text) {
  let obj = cache.get(text);
  if (obj) return obj;
  obj = {};
  for (const decl of text.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    const value = decl.slice(i + 1).trim();
    if (!prop) continue;
    const key = prop.startsWith('--') ? prop : prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    obj[key] = value;
  }
  if (cache.size > 5000) cache.clear();
  cache.set(text, obj);
  return obj;
}
