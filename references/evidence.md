# Why this tool works the way it does

Every design decision below is downstream of something someone measured. Where the
evidence is thin, this file says so.

Last checked: 30 July 2026.

## Slop is now a named thing, not a vibe

Merriam-Webster made *slop* its 2025 Word of the Year, defining it as "digital content
of low quality that is produced usually in quantity by means of artificial
intelligence." The American Dialect Society voted the same way in January 2026, and
Australia's Macquarie Dictionary picked *AI slop* for both Committee's and People's
Choice. Three dictionaries converging on one word inside twelve months is unusual.

## The definition this tool uses

The MINT Lab report on AI slop deliberately refuses necessary-and-sufficient
conditions and instead names three prototypical properties, after Kommers et al.:

1. **Superficial competence.** Fluent, well formatted, apparently informative, and
   empty underneath.
2. **Asymmetry of effort.** Generating costs almost nothing. Evaluating costs as much
   as it ever did.
3. **Mass producibility.** Cheap output meets distribution channels optimised for
   engagement.

Two consequences for a tool:

- Property 1 is a property **of the text**. It can be looked for.
- Properties 2 and 3 are properties of the **situation**. No amount of reading the text
  reveals them.

So this tool looks for the first and stays quiet about the others. It has no opinion on
who wrote anything.

The report also separates slop from spam (unsolicited *email* vs unsolicited *content*),
from deepfakes (which aim at realism, where slop often does not care), and from ordinary
human mediocrity, which is "eternal" but lacks the zero marginal cost that produces
systemic effects.

## Why this is not a detector

Detection is the obvious product and it is the wrong one.

- A 2026 Sultan Qaboos University evaluation put two leading detectors at **69% and 61%**
  overall accuracy, dropping to **near zero** on hybrid human-and-AI text, which is
  most real writing now.
- Liang et al. tested seven detectors against TOEFL essays by non-native English
  writers: **61.3% were flagged as machine-written**, and **97.8% were flagged by at
  least one tool**, while native-speaker essays passed almost perfectly.
- The same study found the false-positive rate fell from 61.3% to 11.6% when the essays
  were rewritten with more elaborate, AI-flavoured vocabulary. The tools were rewarding
  the register they claimed to detect.
- A 2025 paper in *English Teaching: Practice & Critique* concluded that AI writing
  detectors are "ineffective, unreliable and harmful."

A detector built on this evidence would mostly punish people for writing in a second
language. `seng-jelas` therefore never outputs a probability, a score, or a verdict on
authorship. It names a pattern, points at a line, and proposes a fix. Every finding is
arguable, and arguing with it is the intended use.

## What the harm actually is

The MINT report's strongest framing is **epistemic pollution**: the damage is not any
one bad page, it is the aggregate restructuring of attention: noise up, trust signals eroded, good work
crowded out. Four mechanisms it distinguishes:

- **Knowledge collapse** (Peterson). Central-tendency bias amplifies the common and
  erodes the specialised.
- **Automation bias** (Cummings; Danry et al.). People systematically over-defer to
  fluent output.
- **Illegitimate reason-giving** (Enoch). The text presents as testimony while having no
  epistemic standing behind it.
- **Nonconsensual imposition** (Doctorow). Publishing unreviewed output "coerces a
  stranger into unpaid labour."

That last one is the design centre of this tool. The cost of slop lands on the reader,
the reviewer, the maintainer. The fix is for the producer to pay it first.

## Software specifically

The empirical study of developer discourse (Baltes, Cheong and Treude, 2026) coded 1,154
Reddit and Hacker News posts that used the phrase "AI slop", producing 1,603 codings
across 15 codes in three clusters:

- **Review friction.** ai-content-detection, reviewer-burden,
  trust-erosion-in-collaboration, developer-accountability, slop-mitigations
- **Quality degradation.** ai-limitations, codebase-degradation,
  knowledge-ecosystem-degradation, producer-comprehension-gap, skill-atrophy
- **Forces and consequences.** structural-drivers, mandated-ai-adoption, craft-erosion,
  workforce-disruption

The three most frequent codes, structural-drivers (26.2%), ai-limitations and
slop-mitigations, account for 44.2% of all codings. The authors are explicit that a
discourse analysis measures the range of perceptions, not their prevalence.

What developers reported doing about it, and what this tool borrows: pull-request size
caps, **mandatory self-review before peer review**, walkthroughs where the author
explains their choices, and accountability policies of the form "it is not AI's code, it
is my code."

The reported comprehension gap is the sharpest observation in the paper. One reviewer
asked contributors whether they knew what their own code did. They did not.

## The commons is already paying

- **curl** ended its bug bounty in January 2026. Around 20% of submissions were
  machine-generated noise against roughly 5% genuine findings, and the maintainers
  removed the incentive rather than keep triaging. Every invalid report still costs a
  reproduction attempt, a discussion and a polite close.
- **GitHub** discussed a pull-request kill switch in February 2026.
- **Node.js** raised its HackerOne signal requirements.
- The OpenSSF vulnerability-disclosures working group opened an issue to write best
  current practice for maintainers facing this.

Worth holding alongside that: by April 2026 *The Register* reported the slop had got
*better*, which raised review load rather than lowering it. Plausible-and-wrong is more
expensive to review than obviously-wrong. A tool that only caught crude output would
already be obsolete, which is why the checks here target rhetoric rather than
competence.

## Search stopped rewarding it

Google's February 2026 core update, and the March follow-up, weighted **information gain**. A page that restates what the current top results already say scores nothing.
Sites publishing at scale reported losing 50-80% of organic traffic within two weeks.

That is also the one question this tool cannot answer for you. Does this page contain
anything that is not already on the first page of results?

## The training-data argument

Model collapse research is often cited loosely, so precisely: recursive training on
generated output causes early collapse, where distributional error accumulates, then
late collapse, where low-frequency events disappear for good. Rice's work names the
condition Model Autophagy Disorder.

The mitigations matter more than the doom. Keeping a fraction of real data above roughly
5% per generation bounds the divergence; a purely synthetic loop diverges without bound.
So the risk is not that generated text exists. It is that generated text becomes the
*whole* diet.

## Costs, with a caveat

A January 2026 *Harvard Business Review* estimate put "workslop" at roughly **$9M a year
for a 10,000-person company**. Submissions to *Organization Science* rose 42% after
ChatGPT, and the machine-assisted manuscripts were harder to read, more jargon-laden and
more likely to be rejected.

Treat both numbers as indicative. The first is a model, not a measurement, and the second
measures submissions rather than published work.

## Sources

- Merriam-Webster, Word of the Year 2025, *slop*
- Macquarie Dictionary, Word of the Year 2025, *AI slop*
- [MINT Lab, *AI Slop: Definitions and Normative Status*](https://mintresearch.org/reports/ai-slop/)
- [Baltes, Cheong, Treude, *"An Endless Stream of AI Slop": How Developers Discuss the Burden of AI-Assisted Software Development*](https://arxiv.org/html/2603.27249v3)
- [*AI Slop and the Software Commons*](https://arxiv.org/html/2604.16754)
- [Columbia SIPA IGP, *AI Slop and the Information Ecosystem*](https://igp.sipa.columbia.edu/sites/igp/files/2026-06/AI%20Slop%20and%20the%20Information%20Ecosystem_IGP%20Report.pdf)
- Liang et al., *GPT detectors are biased against non-native English writers*
- [*AI writing detectors are ineffective, unreliable and harmful*, English Teaching: Practice & Critique](https://www.emerald.com/etpc/article/doi/10.1108/ETPC-07-2025-0155/1353142/AI-writing-detectors-are-ineffective-unreliable)
- [The Register, *Curl shutters bug bounty program to stop AI slop*](https://www.theregister.com/security/2026/01/21/curl-shutters-bug-bounty-program-to-stop-ai-slop/5063039)
- [The Register, *AI slop got better, so now maintainers have more work*](https://www.theregister.com/2026/04/06/ai_coding_tools_more_work/)
- [The Register, *GitHub ponders kill switch for pull requests*](https://www.theregister.com/software/2026/02/03/github-ponders-kill-switch-for-pull-requests-to-stop-ai-slop/4334869)
- [OpenSSF, *AI-SLOP: Develop best current practises for Open Source maintainers*](https://github.com/ossf/wg-vulnerability-disclosures/issues/178)
- [Forbes, *AI Slop Is Flooding Academic Journals*](https://www.forbes.com/sites/johndrake/2026/04/30/ai-slop-is-flooding-academic-journals-a-top-journal-measured-it/)
- [Rice DSP, *Self-Consuming AI Resources*](https://dsp.rice.edu/ai-loops/)
- [Wikipedia, *Signs of AI writing*, WikiProject AI Cleanup](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing)
