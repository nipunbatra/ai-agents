export function search(files, query) {
  if (!query) throw Error('Use /find followed by text to search for.');
  const lines = [];
  const term = query.toLowerCase();
  for (const [path, content] of Object.entries(files)) {
    for (const [i, line] of content.split('\n').entries()) {
      const index = line.toLowerCase().indexOf(term);
      if (index < 0) continue;
      lines.push(path + ':' + (i + 1) + '  ' + line.slice(Math.max(0, index - 50), index + 120).trim());
      if (lines.length === 30) return lines;
    }
  }
  return lines;
}
export function readRange(files, arg) {
  const [, path, from, to] = arg.match(/^(.+?)(?:\s+(\d+)(?:[-:](\d+))?)?$/) || [];
  if (!Object.hasOwn(files, path)) throw Error('Use /read filename 1-10 with a file from this project.');
  const lines = files[path].split('\n');
  const first = Number(from ?? 1),
    last = Number(to ?? Math.min(lines.length, first + 19));
  if (first < 1 || first > lines.length || last < first || last - first >= 60)
    throw Error('Choose up to 60 lines within the file.');
  return lines
    .slice(first - 1, last)
    .map((line, i) => String(i + first).padStart(3) + '  ' + line)
    .join('\n')
    .slice(0, 5000);
}
export function cssContext(source, goal) {
  const selectors = [
    ...new Set(
      source
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split('{')
        .map((s) => s.split('}').at(-1).trim())
        .filter((s) => s && s.length < 70 && !s.startsWith('@')),
    ),
  ];
  const terms = goal.toLowerCase().match(/[a-z][\w-]+/g) || [];
  const score = (s) =>
    terms.filter((t) => t.length > 2 && s.toLowerCase().includes(t.replace(/s$/, ''))).length;
  const names = selectors.sort((a, b) => score(b) - score(a)).slice(0, 14);
  const focus =
    names.find((s) => s.length > 2 && goal.includes(s) && /^[.#]?[\w-]+::(?:before|after)$/.test(s)) ||
    names.find((s) => score(s) > 0 && /^[.#]?[a-zA-Z][\w-]*$/.test(s));
  return { names: names.join(', ').slice(0, 240), focus };
}
export function checkedCSS(input) {
  const text = input.trim();
  if (
    !text.endsWith('}') ||
    /<\/?style|@import|url\s*\(|<script/i.test(text) ||
    text.split('{').length !== text.split('}').length
  )
    throw Error('Expected a complete CSS rule without external resources.');
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  if (!sheet.cssRules.length || ![...sheet.cssRules].some((r) => r.style?.length || r.cssRules?.length))
    throw Error('No usable CSS rules. Try naming a specific selector and property.');
  return text;
}
