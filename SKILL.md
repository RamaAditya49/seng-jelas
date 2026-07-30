---
name: seng-jelas
description: Use before publishing, committing, or handing over any writing — docs, README, PR description, commit message, changelog, blog post, marketing copy, release notes. Also use when asked to remove AI slop, de-slop, clean up generated text, make writing sound human, or check whether prose is padded. Reviews the writing for the shapes that make text read as machine-generated and cuts what carries no information. Never guesses at authorship.
---

# seng-jelas

Javanese: *seng jelas* — the one that is clear. Say the thing, then stop.

## What this is for

You are about to hand writing to someone. A reader, a reviewer, a maintainer. Their time
costs the same whether you spent an hour on the text or four seconds. That gap is the
whole problem: generating is cheap now and evaluating never got cheaper, so unreviewed
output moves the cost onto a stranger.

This skill makes you pay it first.

## The one rule that outranks the rest

**Never claim something was written by a machine.** Not in output, not in a review
comment, not as a probability.

The published detectors run at 61-69% accuracy and near zero on mixed human-and-AI text.
Against essays by non-native English writers they flagged 61.3% as machine-written while
passing native speakers almost perfectly, and the false-positive rate dropped when the
essays were rewritten in *more* AI-flavoured English. A tool that guesses at authorship
mostly punishes people for their second language.

So: judge the text, never the author. Everything below is a property of writing, and
applies exactly as much to a human who padded a paragraph.

## Do this

Work sentence by sentence. Not paragraph by paragraph, and not by find-and-replace.

For each sentence, take the first rung that applies:

1. **Does it need to exist at all?** If deleting it loses no information, delete it.
   This is the most common answer. Most slop is not badly written — it is *extra*.
2. **Does the page already say this?** A lede that lists what the table below lists is
   redundant. A line under a heading that restates the heading is redundant.
3. **Is anything in it not already on the first page of search results?** Google's 2026
   updates weight information gain, and readers were weighting it long before that. If
   the paragraph adds nothing, it is decoration.
4. **Can it be shorter?** Cut it down. Prefer `is` over `serves as`.
5. Otherwise leave it alone.

Then run the checker over the result:

```sh
node bin/seng-jelas.mjs README.md docs/
cat draft.md | node bin/seng-jelas.mjs
node bin/seng-jelas.mjs --strict docs/     # exit 1 on any finding, for CI
```

It reports patterns with a line number and a fix. It has no model, no network and no
dependencies. Findings are suggestions; some will be wrong, and disagreeing with them is
the intended use.

## The shapes to cut

Ordered by how much they cost the reader. Full pattern list with examples in
[references/patterns.md](references/patterns.md); the research behind each one is in
[references/evidence.md](references/evidence.md).

- **Rule of three.** `No config, no setup, no friction.` Three items because three sounds
  complete, not because there are three. Say the real number.
- **Negative parallelism.** `Not just a tool — a testament to engineering.`
  `It is not a downgrade path, it is a first-class home.` Say the positive thing once.
- **Restating what is already visible.** The commonest and least visible kind. A lede
  that previews the list under it. A sentence after a heading that repeats the heading.
- **Stat-stuffing.** Numbers dropped for credibility rather than because the reader needs
  them here.
- **Em-dash asides.** Most become a comma or a full stop. Keep the ones that genuinely
  interrupt. Headings are exempt: `Observe — append evidence` is a convention.
- **Tailing negations.** `— never an instruction.` `— no guessing.` Fold it into the sentence or cut it.
- **Significance inflation.** `a testament to`, `marks a pivotal moment`, `underscores its importance`. The reader decides what is significant.
- **Copula avoidance.** `serves as`, `functions as`, `stands as`. Use `is`.
- **Signposting.** `Let's dive in.` `Here's what you need to know.` Do it instead.
- **Vocabulary that clusters.** `delve`, `tapestry`, `seamless`, `robust`, `leverage`, `unlock`,
  `landscape`, `crucial`, `myriad`, `cutting-edge`. One is nothing. Six is a smell.
- **Flat rhythm.** Every sentence the same length. Vary it. Put a short one in.
- **Vague attribution.** `Experts say`, `studies show`. Name the source or drop the claim.
- **Chatbot residue.** `Great question!`, `I hope this helps`, `Let me know if`.

## Do not

- **Do not strip every em dash and every three-item list.** Three real things are three
  real things. This is judgement, not a linter you obey.
- **Do not delete facts.** Numbers, names, paths, flags, error codes, version numbers,
  safety warnings and what-does-not-work-yet statements all survive. When a sentence has
  one fact wrapped in forty words of ceremony, keep the fact and throw away the ceremony.
  Losing a fact is a worse failure than leaving a cliché in.
- **Do not flatten the writing into neutral mush.** Voiceless prose is as recognisable as
  padded prose. Opinions, mixed feelings, an admission that something does not work yet —
  those are the parts worth keeping. You are removing what never earned its place, not
  sanding off the personality.
- **Do not rewrite quotations, captured output, code, or code comments.**
- **Do not add words.** If a cut leaves a gap, the gap was the point.

## When you are the one who wrote it

Two questions before you hand anything over, from what maintainers actually report
asking:

- Can you explain every choice in it without re-reading?
- Would you sign your name under each claim if the reader pushed back?

If either answer is no, that part is not ready, and sending it moves your unfinished work
onto someone else's desk.
