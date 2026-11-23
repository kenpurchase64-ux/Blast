// TEMP: convert docs/*.md to print-ready docs/print/*.html (no dependencies).
const fs = require('fs');
const path = require('path');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(s) {
  s = esc(s);
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
  return s;
}

const isBlockStart = (l) =>
  /^#{1,4}\s/.test(l) || /^\s*[-*]\s+/.test(l) || /^\s*\d+\.\s+/.test(l) ||
  /^\|/.test(l) || /^```/.test(l) || /^-{3,}\s*$/.test(l);

function mdToHtml(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    if (/^```/.test(line)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`);
      continue;
    }

    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const lvl = h[1].length;
      out.push(`<h${lvl}>${inline(h[2])}</h${lvl}>`);
      i++;
      continue;
    }

    if (/^-{3,}\s*$/.test(line.trim())) { out.push('<hr>'); i++; continue; }

    if (/^\|/.test(line)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) { rows.push(lines[i]); i++; }
      const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(2);
      let t = '<table><thead><tr>' + head.map((c) => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>';
      for (const r of body) t += '<tr>' + cells(r).map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>';
      out.push(t + '</tbody></table>');
      continue;
    }

    const list = (pattern, tag) => {
      const items = [];
      while (i < lines.length && pattern.test(lines[i])) {
        let text = lines[i].replace(pattern, '');
        i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !pattern.test(lines[i])) {
          text += ' ' + lines[i].trim();
          i++;
        }
        items.push(text);
      }
      out.push(`<${tag}>` + items.map((t) => `<li>${inline(t)}</li>`).join('') + `</${tag}>`);
    };

    if (/^\s*[-*]\s+/.test(line)) { list(/^\s*[-*]\s+/, 'ul'); continue; }
    if (/^\s*\d+\.\s+/.test(line)) { list(/^\s*\d+\.\s+/, 'ol'); continue; }

    const para = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      para.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}

const CSS = `
  body { font-family: Georgia, 'Times New Roman', serif; line-height: 1.55; color: #1a1a1a;
         max-width: 800px; margin: 0 auto; padding: 32px 20px; }
  h1 { font-size: 1.9em; border-bottom: 2px solid #1a1a1a; padding-bottom: 6px; }
  h2 { font-size: 1.35em; margin-top: 1.6em; page-break-after: avoid; }
  code { font-family: Consolas, monospace; background: #f2f2f2; padding: 1px 5px; border-radius: 3px; }
  pre { background: #f5f5f5; border: 1px solid #ddd; padding: 12px; overflow-wrap: anywhere; white-space: pre-wrap; }
  pre code { background: none; padding: 0; }
  table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 0.92em; }
  th, td { border: 1px solid #bbb; padding: 6px 9px; text-align: left; vertical-align: top; }
  th { background: #efefef; }
  tr { page-break-inside: avoid; }
  a { color: #1a5276; text-decoration: none; }
  hr { border: none; border-top: 1px solid #ccc; margin: 24px 0; }
  @page { margin: 18mm; }
  @media print { body { max-width: none; padding: 0; } }
`;

const docs = fs.readdirSync('docs').filter((f) => f.endsWith('.md'));
fs.mkdirSync(path.join('docs', 'print'), { recursive: true });
for (const doc of docs) {
  const md = fs.readFileSync(path.join('docs', doc), 'utf8').replace(/^\uFEFF/, '');
  const title = (md.match(/^#\s+(.+)$/m) || [null, doc])[1];
  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head>
<body>
${mdToHtml(md)}
</body></html>`;
  const dest = path.join('docs', 'print', doc.replace(/\.md$/, '.html'));
  fs.writeFileSync(dest, html, 'utf8');
  console.log('written:', dest, `(${html.length} bytes)`);
}


