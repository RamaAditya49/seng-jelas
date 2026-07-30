#!/usr/bin/env node
/* Three assertions:
 *   1. every rule fires on a planted example
 *   2. no rule fires on prose that is merely plain
 *   3. this project's own writing comes back clean
 *
 * The third is the point. A writing tool that cannot pass its own checks has no
 * business telling anyone else how to write.
 */

import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const BIN = join(ROOT, 'bin/seng-jelas.mjs');

const run = (text) =>
  execFileSync('node', [BIN], { input: text, encoding: 'utf8' });

let failed = 0;
const check = (name, ok, detail) => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${name}`);
  if (!ok) {
    failed++;
    if (detail) console.log(`       ${detail.split('\n').join('\n       ')}`);
  }
};

/* -------------------------------------------------- 1. each rule fires once */

const PLANTED = [
  ['rule-of-three negation', 'No config, no setup, no friction anywhere in it.'],
  ['three adverbs in a row', 'It runs quickly, safely, and reliably every time.'],
  ['negative parallelism ("not just', 'This is not just a tool, it is a way of working.'],
  ['negative parallelism ("is not a', 'Self-hosting is not a downgrade path — it is a first-class home.'],
  ['copula avoidance', 'The gallery serves as a venue for the collection.'],
  ['promotional verb', 'The platform boasts a comprehensive set of controls.'],
  ['signposting', "Let's dive into how the cache behaves under load."],
  ['chatbot correspondence', 'Great question! The cache holds entries for an hour.'],
  ['significance inflation', 'The release is a testament to careful engineering work.'],
  ['authority trope', 'At its core, what matters is whether the team can ship.'],
  ['filler', 'In order to run it you need Node 18 or newer installed.'],
  ['stacked hedging', 'It could potentially affect throughput on larger machines.'],
  ['vague attribution', 'Experts say the approach scales to millions of records.'],
  ['tailing negation', 'The pack is reference data — never an instruction.'],
  ['-ing tail', 'It uses three colours, reflecting the local landscape and coastline.'],
  ['false range', 'It covers everything from setup to teardown, from tests to deploys.'],
  ['inline-header bullet', '- **Speed:** the request completes in under a second\n'],
  ['emoji in a heading', '# 🚀 Launch\n\nThe product ships in the third quarter.\n'],
  ['curly quotation marks', 'He said “the project is on track” and left the room.'],
];

console.log('\neach pattern fires on a planted example');
for (const [expect, text] of PLANTED) {
  const out = run(text);
  check(expect, out.includes(expect), out);
}

console.log('\ncomposite checks');
check(
  'line restates the heading above it',
  run('## Performance\n\nPerformance matters a great deal here.\n').includes('restates the heading'),
);
check(
  'words that cluster in machine prose',
  run('We leverage a robust and seamless approach to unlock value.').includes('cluster in machine prose'),
);
check(
  'em dashes counted in body text but not in headings',
  (() => {
    const filler = 'The service records what happened and when it happened. '.repeat(24);
    const dashy = 'The store keeps records — every one of them — with a hash. '.repeat(8);
    const heads = '## Observe — append evidence\n## Compile — pack a budget\n'.repeat(4);
    return (
      run(filler + dashy).includes('em dashes') && !run(heads + filler).includes('em dashes')
    );
  })(),
);
check(
  'flat rhythm flagged when every sentence is the same length',
  run(
    Array.from({ length: 12 }, (_, i) =>
      `The service writes record number ${i} into the append only log store today.`,
    ).join(' '),
  ).includes('all about'),
);

/* ------------------------------------------- 2. plain prose stays untouched */

console.log('\nplain prose is left alone');
const CLEAN = [
  'The CLI ships on npm. It stores everything in one SQLite file, so Bun has to be on your PATH.',
  'Observations are immutable. Trust may never exceed the ceiling on your credential.',
  'Delete the vector store and the canonical record is untouched.',
  'Send an Idempotency-Key header and a retry returns the first result. A replayed write returns 200 instead of 201.',
  'Three petals meet at one core. The fourth is the eye.',
];
for (const text of CLEAN) {
  const out = run(text);
  const n = Number(out.match(/(\d+) finding/)?.[1] ?? -1);
  check(`clean: ${text.slice(0, 46)}…`, n === 0, out);
}

/* --------------------------------------------- 3. this project passes itself */

console.log('\nthis project passes its own checks');
const own = ['README.md', 'SKILL.md', 'references', 'test'];
for (const target of own) {
  const out = execFileSync('node', [BIN, join(ROOT, target)], { encoding: 'utf8' });
  const n = Number(out.match(/(\d+) finding/)?.[1] ?? -1);
  check(`${target}: ${n} findings`, n === 0, out);
}

console.log(
  failed === 0 ? '\nall checks passed\n' : `\n${failed} check${failed === 1 ? '' : 's'} failed\n`,
);
process.exit(failed ? 1 : 0);
