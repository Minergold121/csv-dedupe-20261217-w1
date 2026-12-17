// Writes the entry text: one short Node program, main.mjs (also shipped
// in this repo), that deduplicates CSV rows. 942 characters, under the
// 1000-character gate.
import {mkdirSync,writeFileSync} from 'node:fs';
mkdirSync('/output',{recursive:true});
writeFileSync('/output/entry.txt',String.raw`// One read, one scan, one Set probe/row, one write. Whole-line rows:
// quoted commas/quotes untouched; latin1 is byte-exact, no UTF-8 pass.
import {readFileSync as read,readdirSync as ls,writeFileSync as write} from 'node:fs';
for (const f of ls('/input')) {
  if (!f.endsWith('.in')) continue;
  const csv = read('/input/'+f,'latin1'), seen = new Set(), kept = [];
  let pos = 0;
  while (pos < csv.length) {
    let end = csv.indexOf('\n',pos); if (end<0) end = csv.length;
    // CRLF '\r' is terminator; final '\n' makes no phantom empty row.
    const row = csv.slice(pos,csv[end-1]==='\r'?end-1:end);
    // Set grows only on first occurrence; header (pos 0) is seeded
    // and always kept, printing once unchanged. Copies drop, order kept.
    const n = seen.size;
    if (seen.add(row).size > n || !pos) kept.push(row);
    pos = end+1;
  }
  write('/output/'+f.slice(0,-3)+'.out',kept.length?kept.join('\n')+'\n':'','latin1');
}
`);
