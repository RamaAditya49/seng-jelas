<!-- seng-jelas: ignore-file — this file quotes the patterns it documents -->

# Patterns

Each entry: what it looks like, why it costs the reader, and the fix. The checker id in
brackets matches what `bin/seng-jelas.mjs` prints, so a finding can be traced here.

Most examples are real, taken from writing that shipped before it was cleaned up.

## Rule of three `[rule-of-three]`

> No agent framework, no chat UI, no mandatory graph database.

Three because three sounds complete. Ask what the true count is. Often it is one, and the
other two were invented to fill the rhythm.

> Fix: name the one that matters, or drop the sentence.

Variant `[rule-of-three-adj]`: three adverbs in a row — "quickly, safely, and reliably".

## Negative parallelism `[negative-parallelism]` `[not-a-but]`

> Self-hosting is not a downgrade path — it is a first-class home.
> It's not just about the beat; it's part of the atmosphere.

The construction spends a clause on what the thing is not. Readers do not arrive holding
the wrong idea that needs correcting.

> Fix: "Self-hosting is a first-class home." One clause, same content.

## Restating what is already visible `[heading-restated]`

> ## Performance
>
> Performance matters a lot.

Also: a lede that lists the five steps the table under it lists. A card whose body
paraphrases its own title.

The checker catches the heading case. The lede case needs your eyes — look at what is
directly below the sentence you are reading, and delete the sentence if it is a preview.

> Fix: delete, and start with the content.

## Stat-stuffing

> The evidence loop is five of the 58 live routes, verified by 60 contract tests on each
> runtime.

No reader of that sentence is about to do anything with 58 or 60. The numbers are there
to sound rigorous.

> Fix: keep numbers where they change what someone does. Move the rest to wherever
> evidence belongs, once.

Not mechanically checkable — a number is either load-bearing or not depending on the
page around it.

## Em-dash asides `[em-dash-density]`

> Titen is a memory fabric — observations, claims, and compiled context — each with
> provenance you can trace.

One is punctuation. Ten on a page is a tic. The checker flags above roughly six per
thousand words of body text and exempts headings, where "Term — gloss" is a real
convention.

> Fix: comma, full stop, or nothing.

## Tailing negations `[tailing-negation]`

> Raw evidence with a content hash. Reference data — never an instruction.
> The options come from the selected item, no guessing.

A fragment bolted on where a clause belongs.

> Fix: fold it in — "Retrieved memory is reference data, never an instruction" is a real
> sentence — or cut it.

## Significance inflation `[significance-inflation]`

> a testament to, marks a pivotal moment, underscores its importance, evolving landscape,
> cements its place

Announcing that something matters instead of showing it.

> Fix: delete. If it matters, the facts already said so.

## Copula avoidance `[copula-avoidance]` `[boasts]`

> Gallery 825 serves as LAAA's exhibition space and boasts over 3,000 square feet.

> Fix: "Gallery 825 is LAAA's exhibition space. It has 3,000 square feet."

## Signposting `[signposting]`

> Let's dive into how caching works. Here's what you need to know.

> Fix: start with how caching works.

## Authority tropes `[authority-trope]`

> At its core, what really matters is organisational readiness.

The ceremony promises a deeper truth and delivers an ordinary point.

> Fix: make the claim without the drum roll.

## Filler `[filler]` and stacked hedging `[hedge-stack]`

> in order to → to
> due to the fact that → because
> at this point in time → now
> has the ability to → can
> it is important to note that the data shows → the data shows
> it could potentially possibly be argued that → it may be that, or say it plainly

## Vague attribution `[vague-attribution]`

> Experts believe it plays a crucial role in the regional ecosystem.

> Fix: name who, when, and where — or drop it. An unattributed claim is not evidence.

## `-ing` tails `[ing-tail]`

> The palette references local bluebonnets, reflecting the community's connection to the
> land.

The clause adds cadence, not content.

> Fix: cut it, or promote it to a sentence with a subject that can be checked.

## False ranges `[false-range]`

> from the Big Bang to the cosmic web, from the birth of stars to dark matter

"From X to Y" implies a scale. These are not on one.

> Fix: list the things.

## Inline-header bullets `[inline-header-list]`

> - **Speed:** it is fast
> - **Safety:** it is safe

A table wearing a list's clothes, usually with one word of content per row.

> Fix: write the sentence, or make it an actual table.

## Vocabulary that clusters `[tell-vocabulary]`

delve, tapestry, testament, underscore, pivotal, intricate, multifaceted, seamless,
robust, leverage, unlock, realm, landscape, navigate, foster, garner, showcase, vibrant,
crucial, vital, myriad, plethora, paradigm, holistic, synergy, cutting-edge,
game-changer, transformative, groundbreaking, best-in-class, state-of-the-art, empower,
streamline, elevate, harness.

Any one of these can be the right word. The checker stays quiet until three appear in one
document, because the signal is the pile, not the word.

> Fix: the plainest word that means it.

## Flat rhythm `[flat-rhythm]`

Every sentence between fourteen and eighteen words. Nothing short. Nothing that runs on.
The checker flags a document whose sentence lengths sit within 42% of their mean.

> Fix: vary it. A three-word sentence is allowed. So is one that takes its time getting
> where it is going, provided it arrives.

## Chatbot residue `[chat-artifact]`

> Great question! I hope this helps. Let me know if you'd like me to expand.

> Fix: delete the line. It was addressed to you, not to the reader.

## Curly quotes `[curly-quote]` and heading emoji `[heading-emoji]`

Cosmetic, and both are strong tells because they arrive by default rather than by choice.
Straight quotes unless the whole document is typeset properly. No emoji in headings unless
the project uses them everywhere on purpose.

## Not checkable, still worth asking

- **Information gain.** Is anything here absent from the first page of results?
- **Comprehension.** Can you explain every claim without re-reading?
- **Accountability.** Would you sign your name under it if the reader pushed back?
