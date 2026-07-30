# seng-jelas

Javanese: *seng jelas*, the one that is clear. Say the thing, then stop.

An agent skill and a small checker for the shapes that make writing read as slop. It runs
over your own drafts before you publish them.

It does not detect AI. That is deliberate, and the reason is in
[references/evidence.md](references/evidence.md): the published detectors run at 61-69%
accuracy, near zero on mixed human-and-AI text, and they flagged **61.3%** of TOEFL essays
by non-native English writers as machine-written while passing native speakers almost
perfectly. Worse, rewriting those essays in *more* AI-flavoured English made the flags go
away. A detector built on that evidence mostly punishes people for their second language.

So `seng-jelas` judges the text and never the author. Every finding is a named pattern at a line
number with a fix, and every one of them is arguable.

## Use it

```sh
node bin/seng-jelas.mjs README.md docs/
cat draft.md | node bin/seng-jelas.mjs
node bin/seng-jelas.mjs --strict docs/     # exit 1 on any finding, for CI
```

No dependencies, no network, no model. Node 18+.

```
docs/guide.md
         6 words that cluster in machine prose
         seamless, robust, leverage, unlock, landscape, crucial
         → Replace with the plainest word that means it.
  :14    rule-of-three negation
         No config, no setup, no
         → Say the real number of things. Three is rarely the true count.
  :22    line restates the heading above it
         Performance
         → Delete it and start with the content.
```

As a skill, put this directory where your agent looks for skills and it triggers on
"remove the slop", "de-slop this", "make it sound human", or before publishing anything.
[SKILL.md](SKILL.md) is the whole instruction; it is meant to be read by a person too.

## What it looks for

Rule-of-three, negative parallelism, lines that restate their heading, em-dash density,
tailing negations, significance inflation, copula avoidance, signposting, vague
attribution, `-ing` tails, false ranges, inline-header bullets, chatbot residue, curly
quotes, heading emoji, vocabulary that clusters in machine prose, and flat sentence
rhythm. Full list with examples and fixes: [references/patterns.md](references/patterns.md).

Three things it deliberately cannot check, which matter more than anything above:

- **Information gain.** Is anything here absent from the first page of results?
- **Comprehension.** Can you explain every claim without re-reading?
- **Accountability.** Would you sign your name under it if the reader pushed back?

## Why

Merriam-Webster made *slop* its 2025 Word of the Year. The American Dialect Society
agreed in January 2026, and Macquarie picked *AI slop*. Meanwhile curl shut down its bug
bounty in January 2026 because roughly a fifth of submissions were machine-generated noise
against about 5% real findings. GitHub discussed a pull-request kill switch in February,
and Google's February and March core updates started scoring pages on information gain.

The useful framing is the MINT Lab report's: slop is **superficial competence**: fluent,
formatted, apparently informative, empty underneath. It is produced with an **asymmetry
of effort**, because generating costs almost nothing while evaluating costs what it always
did. Cory Doctorow's name for publishing it unreviewed is *nonconsensual imposition*. It
coerces a stranger into unpaid labour.

Only the first of those three is a property of the text. This tool looks for that one and
stays quiet about the rest.

One finding is worth keeping in view: by April 2026 maintainers were reporting that the
slop had got *better*, which raised review load rather than lowering it. Plausible-and-wrong
costs more to review than obviously-wrong. That is why the checks here target
rhetoric rather than competence — competence stopped being the signal.

## It checks itself

```sh
node test/self-check.mjs
```

The suite asserts that each pattern fires on a planted example, that none of them fire on
clean prose, and that the tool's own README, SKILL.md and references come back clean.
A writing tool that cannot pass its own checks has no business shipping.

## Contributing

Two kinds of change are welcome:

- A pattern that is missing, with an example of it in the wild and a proposed fix.
- A **false positive**, with the sentence it wrongly flagged. These are more valuable than
  new patterns. Every rule here is a heuristic and the honest failure mode is being too
  eager.

What will not be merged: anything that tries to infer authorship, output a probability,
or score a document out of a hundred.

## Licence

Apache-2.0. See [LICENSE](LICENSE).
