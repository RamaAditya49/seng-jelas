#!/usr/bin/env node
/* seng-jelas — report the shapes that make writing read as slop.
 *
 * This is not a detector. It never decides whether a machine wrote something,
 * because that question cannot be answered from the text: the published tools
 * score 61-69% and near 0% on mixed human/AI writing, and they misclassify
 * 61.3% of non-native English as machine-written. Guessing at authorship
 * punishes people for their accent.
 *
 * What it does instead is name patterns, at a line, with the fix. Every finding
 * is something you can look at and agree or disagree with. A human decides.
 *
 * No dependencies, no network, no model. stdin or paths; text or markdown.
 */

import { readFileSync, statSync, readdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const TEXT = new Set(['.md', '.markdown', '.txt', '.mdx', '.rst', '.adoc', '']);

/* ---------------------------------------------------------------- patterns */

/* Each rule gets a line-level regex, a name, and the fix. `why` cites the
   source in references/evidence.md. Order is display order. */
const RULES = [
  {
    id: 'rule-of-three',
    re: /\b(?:no|not)\b[^.!?;]{2,40},\s*(?:no|not)\b[^.!?;]{2,40},\s*(?:and\s+)?(?:no|not)\b/i,
    say: 'rule-of-three negation',
    fix: 'Say the real number of things. Three is rarely the true count.',
  },
  {
    id: 'rule-of-three-adj',
    re: /\b(\w+ly)\s*,\s*(\w+ly)\s*,\s*and\s+(\w+ly)\b/i,
    say: 'three adverbs in a row',
    fix: 'Keep the one that carries meaning.',
  },
  {
    id: 'negative-parallelism',
    re: /\b(?:not|isn't|isn’t)\s+(?:just|merely|only|simply|about)\b[^.!?]{3,70}?[,;—–-]\s*(?:it|that|they|this|but)\b/i,
    say: 'negative parallelism ("not just X, it\'s Y")',
    fix: 'State the positive claim once.',
  },
  {
    id: 'not-a-but',
    re: /\bis not (?:a|an|the)\b[^.!?—–]{3,50}[—–-]\s*it is\b/i,
    say: 'negative parallelism ("is not a X — it is a Y")',
    fix: 'Say what it is.',
  },
  {
    id: 'copula-avoidance',
    re: /\b(?:serves|stands|functions|acts|works)\s+as\s+(?:a|an|the)\b/i,
    say: 'copula avoidance',
    fix: 'Use "is".',
  },
  {
    id: 'boasts',
    re: /\b(?:boasts|showcases|exemplifies|underscores|highlights)\s+(?:a|an|the|its)\b/i,
    say: 'promotional verb',
    fix: 'Use a plain verb, or delete the sentence.',
  },
  {
    id: 'signposting',
    re: /\b(?:let(?:'|’)?s (?:dive|explore|break|take a look|get started)|dive into|without further ado|here(?:'|’)?s what you need to know|in this (?:section|article|guide),? we(?:'|’)?ll)\b/i,
    say: 'signposting',
    fix: 'Do the thing instead of announcing it.',
  },
  {
    id: 'chat-artifact',
    re: /^\s*(?:great question|certainly|of course|absolutely|i hope this helps|let me know if|feel free to (?:ask|reach out))\b/i,
    say: 'chatbot correspondence left in the text',
    fix: 'Delete the line.',
  },
  {
    id: 'significance-inflation',
    re: /\b(?:testament to|pivotal (?:moment|role)|marks? a (?:shift|turning point)|underscor\w+ (?:its|the) (?:importance|significance)|evolving landscape|indelible mark|cements? its)\b/i,
    say: 'significance inflation',
    fix: 'Delete. The reader decides what is significant.',
  },
  {
    id: 'authority-trope',
    re: /\b(?:at its core|the real question is|what really matters|the heart of the matter|fundamentally,|the deeper issue)\b/i,
    say: 'authority trope',
    fix: 'Drop the preamble and make the claim.',
  },
  {
    id: 'filler',
    re: /\b(?:in order to|it (?:is|'s) (?:important|worth) (?:to note|noting)|due to the fact that|at this point in time|in the event that|has the ability to|needless to say)\b/i,
    say: 'filler',
    fix: 'Cut to the verb: "to", "because", "now", "if", "can".',
  },
  {
    id: 'hedge-stack',
    re: /\b(?:could potentially|may possibly|might perhaps|it could be argued that|somewhat of a|arguably one of the)\b/i,
    say: 'stacked hedging',
    fix: 'Pick one hedge, or commit to the claim.',
  },
  {
    id: 'vague-attribution',
    re: /\b(?:experts (?:say|argue|believe)|industry (?:reports|observers)|observers have (?:cited|noted)|studies (?:show|suggest)|it is (?:widely )?(?:believed|considered))\b/i,
    say: 'vague attribution',
    fix: 'Name the source, or drop the claim.',
  },
  {
    id: 'tailing-negation',
    re: /[—–]\s*(?:no|never|not|without)\s+[a-z][^.!?]{0,40}[.!?]\s*$/i,
    say: 'tailing negation',
    fix: 'Fold it into the sentence as a clause, or cut it.',
  },
  {
    id: 'ing-tail',
    re: /,\s*(?:highlighting|underscoring|emphasizing|showcasing|reflecting|symbolizing|ensuring|fostering|cultivating|contributing to)\b/i,
    say: '-ing tail adding fake depth',
    fix: 'Cut the clause, or make it a real sentence with a subject.',
  },
  {
    id: 'false-range',
    re: /\bfrom\s+[^.,;]{4,40}\s+to\s+[^.,;]{4,40},\s*from\s+/i,
    say: 'false range ("from X to Y, from A to B")',
    fix: 'List the actual things.',
  },
  {
    id: 'inline-header-list',
    // Only when the row carries almost nothing after the bold run. A term followed by
    // a real explanation is a glossary entry, which is a legitimate shape.
    re: /^\s*[-*+]\s+\*\*[^*]{2,40}?:\*\*\s*\S[^\n]{0,55}$|^\s*[-*+]\s+\*\*[^*]{2,40}?\*\*:\s*\S[^\n]{0,55}$/,
    say: 'inline-header bullet',
    fix: 'Write the sentence, or use a real table.',
  },
  {
    id: 'heading-emoji',
    re: /^#{1,6}\s.*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u,
    say: 'emoji in a heading',
    fix: 'Remove it.',
  },
  {
    id: 'curly-quote',
    re: /[“”]/,
    say: 'curly quotation marks',
    fix: 'Use straight quotes, or set them deliberately everywhere.',
  },
];

/* Words that cluster in machine-written prose. One is nothing. A pile is a smell. */
const TELLS = [
  'delve', 'tapestry', 'testament', 'underscore', 'pivotal', 'intricate', 'multifaceted',
  'seamless', 'seamlessly', 'robust', 'leverage', 'leveraging', 'unlock', 'unlocking',
  'realm', 'landscape', 'navigate', 'navigating', 'foster', 'fostering', 'garner',
  'showcase', 'showcasing', 'vibrant', 'crucial', 'vital', 'myriad', 'plethora',
  'paradigm', 'holistic', 'synergy', 'cutting-edge', 'game-changer', 'game-changing',
  'transformative', 'groundbreaking', 'best-in-class', 'state-of-the-art', 'empower',
  'empowering', 'streamline', 'streamlining', 'elevate', 'harness', 'harnessing',
];

/* ------------------------------------------------------------------ helpers */

/* Fenced code, inline code and link targets are not prose. */
function stripCode(text) {
  return text
    .replace(/^\s*>.*$/gm, (m) => ' '.repeat(m.length))
    .replace(/^```[\s\S]*?^```/gm, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/^~~~[\s\S]*?^~~~/gm, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/`[^`\n]*`/g, (m) => ' '.repeat(m.length))
    .replace(/\]\([^)\s]*\)/g, (m) => ' '.repeat(m.length))
    .replace(/^\s{4,}\S.*$/gm, (m) => ' '.repeat(m.length));
}

function isHeading(line) {
  return /^#{1,6}\s/.test(line);
}

function sentences(text) {
  return text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z"'“])/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length > 2);
}

/* ------------------------------------------------------------------- report */

function scan(path, raw) {
  const findings = [];
  const add = (line, id, say, fix, detail) =>
    findings.push({ path, line, id, say, fix, detail });

  // A file whose subject is bad writing will be full of bad writing.
  if (/<!--\s*seng-jelas:\s*ignore-file\b[^>]*-->/.test(raw)) return [];

  const prose = stripCode(raw);
  const lines = prose.split('\n');

  lines.forEach((line, i) => {
    if (!line.trim()) return;
    for (const rule of RULES) {
      const m = line.match(rule.re);
      if (m) add(i + 1, rule.id, rule.say, rule.fix, m[0].trim().slice(0, 60));
    }
  });

  /* A heading whose next line of prose just says it again. */
  for (let i = 0; i < lines.length; i++) {
    if (!isHeading(lines[i])) continue;
    if (/^#\s/.test(lines[i])) continue; // an H1 is a title; a tagline under it is fine
    const head = lines[i].replace(/^#+\s*/, '');
    let j = i + 1;
    while (j < lines.length && !lines[j].trim()) j++;
    if (j >= lines.length || isHeading(lines[j]) || /^[<|\-*>]/.test(lines[j].trim())) continue;
    const h = new Set((head.toLowerCase().match(/[a-z]{4,}/g) ?? []));
    // One-word headings still count when the word is long enough to be the topic.
    if (h.size === 0 || (h.size === 1 && [...h][0].length < 6)) continue;
    const n = new Set((lines[j].toLowerCase().match(/[a-z]{4,}/g) ?? []));
    const shared = [...h].filter((w) => n.has(w)).length;
    // A restatement is short because it has nothing to add. "Badges are flat, compact
    // and monospace" repeats the heading word but defines the term, so it stays.
    const brief = lines[j].trim().split(/\s+/).length <= 10;
    if (shared / h.size >= 0.6 && brief) {
      add(j + 1, 'heading-restated', 'line restates the heading above it', 'Delete it and start with the content.', head);
    }
  }

  /* Body text only: headings legitimately use "Term — gloss". */
  const body = lines.filter((l) => !isHeading(l)).join('\n');
  const words = body.split(/\s+/).filter(Boolean).length;
  const dashes = (body.match(/[—–]/g) ?? []).length;
  if (words > 200 && dashes / words > 0.006) {
    add(0, 'em-dash-density', `${dashes} em dashes in ${words} words`,
      'Most become a comma or a full stop. Keep the ones that genuinely interrupt.',
      `${(1000 * dashes / words).toFixed(1)} per 1000 words`);
  }

  /* Vocabulary that clusters in machine prose. */
  const lower = body.toLowerCase();
  const hits = TELLS.filter((w) => new RegExp(`\\b${w.replace('-', '[- ]')}\\b`).test(lower));
  if (hits.length >= 3) {
    add(0, 'tell-vocabulary', `${hits.length} words that cluster in machine prose`,
      'Replace with the plainest word that means it.', hits.slice(0, 8).join(', '));
  }

  /* Uniform sentence length reads as machine rhythm. Humans vary. */
  const lens = sentences(body).map((s) => s.split(/\s+/).length);
  if (lens.length >= 8) {
    const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
    const sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) ** 2, 0) / lens.length);
    if (mean > 12 && sd / mean < 0.42) {
      add(0, 'flat-rhythm', `${lens.length} sentences, all about ${Math.round(mean)} words`,
        'Vary it. Put a short one in. Then let one run longer than it strictly needs to.',
        `spread ${(sd / mean).toFixed(2)} of the mean`);
    }
  }

  return findings;
}

/* --------------------------------------------------------------------- cli */

function collect(target) {
  const out = [];
  const walk = (p) => {
    const st = statSync(p);
    if (st.isDirectory()) {
      for (const e of readdirSync(p)) {
        if (e === 'node_modules' || e === '.git' || e.startsWith('.')) continue;
        walk(join(p, e));
      }
    } else if (TEXT.has(extname(p))) {
      out.push(p);
    }
  };
  walk(target);
  return out;
}

async function readStdin() {
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  return Buffer.concat(chunks).toString('utf8');
}

const args = process.argv.slice(2);
const quiet = args.includes('--quiet');
const strict = args.includes('--strict');
const paths = args.filter((a) => !a.startsWith('--'));

const jobs = [];
if (paths.length === 0) {
  if (process.stdin.isTTY) {
    console.error('usage: seng-jelas [--strict] [--quiet] <file|dir>...  (or pipe text on stdin)');
    process.exit(2);
  }
  jobs.push(['<stdin>', await readStdin()]);
} else {
  for (const p of paths) for (const f of collect(p)) jobs.push([f, readFileSync(f, 'utf8')]);
}

const all = jobs.flatMap(([p, raw]) => scan(p, raw));

if (!quiet) {
  const byFile = new Map();
  for (const f of all) {
    if (!byFile.has(f.path)) byFile.set(f.path, []);
    byFile.get(f.path).push(f);
  }
  for (const [path, list] of byFile) {
    console.log(`\n${path}`);
    for (const f of list.sort((a, b) => a.line - b.line)) {
      const where = f.line ? `:${f.line}` : '';
      console.log(`  ${where.padEnd(6)} ${f.say}`);
      if (f.detail) console.log(`         ${f.detail}`);
      console.log(`         → ${f.fix}`);
    }
  }
}

const files = jobs.length;
console.log(
  `\n${all.length} finding${all.length === 1 ? '' : 's'} in ${files} file${files === 1 ? '' : 's'}.` +
    (all.length ? ' Each one is a suggestion; you decide.' : ' Nothing to flag.'),
);

process.exit(strict && all.length ? 1 : 0);
