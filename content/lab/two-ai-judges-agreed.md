---
title: "I ran 73 answers that two AI models both called correct"
date: "2026-12"
summary: "AI coding benchmarks sometimes mark a correct answer as wrong, and people ask AI models to judge those cases. I had 73 answers that two models both called correct actually run. 24 broke something that worked before, or 12 by a fairer count."
---

AI coding benchmarks sometimes mark a correct answer as wrong. A common way to catch that is to ask an AI model to read the answer and judge it. I took 73 answers that two AI models had both judged correct, and had each one actually run. By the strictest count, 24 of them (33%) broke something that worked before. By a fairer count it is 12 (16%).

This is the record of one test, not a new discovery. The lesson is already known and I list the earlier work below. What follows is what was done, what came out, and how far the result can be trusted.

![Video, 1 min 37 s, with AI narration and subtitles on screen. It tells the same story as this post: how a benchmark grades a fix, the Prometheus task, the 73 fixes that two AI judges accepted, and the Jekyll fix that broke when it was run.](#figure-run-it-video)

![The path of one answer, in 4 steps. 1: a model writes a fix; it sees the bug report and the code, not the tests. 2: the hidden tests run and fail, so the benchmark scores the answer as wrong. 3: two AI judges read the fix; both say it is correct and the test is too strict, and nothing is run. 4: the fix is actually run; of 73 such fixes, 24 broke something that worked before.](#figure-answer-path)

## How a coding benchmark grades an answer

A coding benchmark is an exam for AI models. The one I used, SWE-bench, is built from real bug reports in open-source projects.

- **The question** is a bug report, plus the project’s code as it was before the fix.
- **The answer** is the code change the model writes. I will call it a fix.
- **The grading** is automatic. The project’s own maintainers wrote tests when they fixed the bug. The benchmark hides those tests from the model, applies the model’s fix, and runs them. If they pass, the answer is correct. If not, it is wrong.
- **The reference answer** is the maintainers’ own fix. It always passes.

No person reads the answers. That is what makes it possible to grade hundreds of tasks for every new model.

## Why a correct answer can fail

The tests were written by one maintainer to check one particular fix: their own. They can end up checking details that the bug report never asked for.

One task from the Prometheus project shows how far this can go. Its hidden test compares the program’s output with a data file, and that file ships only inside the reference answer. When the reference answer was run without that one file, it failed its own test. A fix that did not happen to add that same file could not pass, however good it was.

This problem is well known. Cleaned-up versions of the benchmark exist because of it. The open question is how to find the tasks that are still unfair.

## The shortcut: ask an AI to judge

Checking hundreds of tasks by hand is expensive, so people now ask AI models to do it. The model reads the bug report, the rejected fix and the test, and says whether the rejection was fair.

The important word is *reads*. A judge of this kind does not run anything. It forms an opinion from the text, the way a colleague does in a code review.

I wanted to know how much that opinion is worth. Here is who did what:

| Role | Who | What they could see | Did they run code? |
| --- | --- | --- | --- |
| Wrote the fixes | About a dozen models on the public leaderboard | The bug report and the code, not the tests | While working, yes, but never the hidden tests |
| Judged the rejected fixes | Two Claude models, Opus 5.6 and Sonnet 5.6, each working alone | The bug report, the fix and the test | No, reading only |
| Checked the judges | A Claude model, in a separate session | Everything, including the fix | Yes |
| Outside opinion | Astra 6.3 from OpenAI, on 30 of the fixes | Same as the judges | No, reading only |

The judges did not write the fixes, and neither judge saw the other’s verdict.

## What I did

I took two benchmarks, SWE-bench Multilingual and a sample of SWE-bench Verified, and the fixes that models had already submitted to the public leaderboard. The two judges went through the rejected ones. On 78 tasks both said: this fix really solves the bug, the test is too strict.

For 73 of those tasks, one such fix was then run. Before each run, a list was written of what the program should still do afterwards. Then the fix was applied and the list was checked. The reference answer was put through the same checks, for comparison.

## What came out

| Result of running the fix | Fixes |
| --- | --- |
| No problem found | 49 |
| Breaks something, and the reference answer breaks the same thing | 12 |
| Breaks something the reference answer does not | 12 |
| **Tested** | **73** |

![How the 73 tested answers split. 73 fixes were run. 49: no problem found, which is not proof that there is none. 24: broke something, the strictest count, 33% of 73. Those 24 split in two. 12: the flaw is shared, the reference answer breaks the same thing. 12: the flaw is the fix's own, worse than the reference answer, the fairer count, 16%.](#figure-split-of-73)

So there are two honest ways to count. Strictly, 24 of 73 broke something. But in 12 of those the reference answer has the same flaw, so only the other 12 are worse than the official fix.

It shrinks further. The 73 were tested in two batches, 25 first and 48 later. For the later 48:

- 14 fixes had any problem.
- Take away the ones where the reference answer has the same problem, and 7 are left.
- Take away the ones the AI model marked as weak, meaning an unusual input or a change the project made on purpose, and 1 is left.

The model marked “weak” after seeing the results, not before. So the step from 7 to 1 is a judgment call, and the step from 14 to 7 is the firmer one.

In the 49 fixes with no problem found, that is all it means: nothing was caught.

## The one that is left

Jekyll is a tool that builds websites from text files. It warns you when two pages would be written to the same file, because one would silently overwrite the other. The bug report said this warning sometimes appears when there is no real clash: one file was simply read twice.

A model on the leaderboard wrote a fix. The hidden test rejected it. Both judges read the bug report, the fix and the test, and both said the fix was correct and the rejection unfair.

Then the fix was run. The false warning was gone. So was the real one: when two different generated pages had the same file name, Jekyll no longer said anything. The reference answer keeps that warning.

Both judges read the code and missed it. Running was not the only way to find it, though. Another AI model, told only to hunt for flaws in this fix, had already written this one down from reading and rated it minor. The check was written with those notes at hand, and the run confirmed it.

## Does a third judge from another company help?

Some. I asked Astra 6.3, a model from OpenAI, to judge 30 of the fixes without knowing what the others had said. It agreed on 20. Of the other 10, it called 5 plainly wrong, and when those 5 were run, all 5 did break something.

But three judges agreeing was not safe either. Of the 20 fixes all three accepted, running found a problem in 5. In 4 of those the reference answer has the same problem.

## So is running the final word?

No, and this is the part I found hardest to get straight.

- **A failed run is strong evidence.** If a specific input makes the fix misbehave, anyone can repeat it and see the same thing.
- **A clean run is weak evidence.** It only means the checks that were written did not catch anything. It cannot prove a fix correct.
- **The checks have an author too.** Here they were written by a Claude model, after it had read the fix. A check written by someone who has already seen the answer can lean toward that answer’s weak spots or away from them, and I cannot tell which way it leaned.
- **“Correct” is not a yes or no.** In 12 cases the reference answer had the same flaw. A flawed fix does not make the test that rejected it fair, and I did not check whether the hidden test caught each flaw.

There is no final judge in this chain. Tests can be wrong, AI readers can be wrong, and checks written by AI can be wrong. What works is to use several kinds of checker that fail in different ways, and to trust “here is an input that breaks it” more than “it looks right to me”.

## This is a known lesson

That agreeing AI judges can be wrong together is established. These are the closest studies I found.

- [Fixing, Breaking, or Faking It?](https://www.mdpi.com/2624-800x/6/5/153) (September 2026) had two AI judges rate security patches and then ran the patches. On whether a patch keeps the program working, the judges agreed with each other at 0.75 and with the run results at 0.26 and 0.19, on a scale where 1 is full agreement.
- [Frozen Judges, Moving Agents](https://arxiv.org/abs/2609.34198) (September 2026) studies AI judges that accept SWE-bench answers the tests rejected. It uses the test result as the reference and says human review of the patches is still pending.
- [judge-blindspots](https://github.com/AgrimPandey-1901/judge-blindspots) had seven small open models review 480 SWE-bench Verified patches, using the benchmark’s own tests as the truth. When one judge accepted a patch that fails those tests, a judge from a different model family accepted it too 65% of the time, against a base rate of 50%, and a majority of three judges did no better than the best single judge. So “judges from different families approve the same bad patches” is already measured there, on more patches than I ran.
- The general point is older: [Correlated Errors in Large Language Models](https://arxiv.org/abs/2506.07962) (June 2025) found that on one dataset two models give the same wrong answer 60% of the time when both are wrong, and [Agreement Overstates Evidence](https://arxiv.org/abs/2609.22512) (September 2026) found that ten AI judges carry about as much information as 3.5 independent ones.

What I add is narrower. Those studies trust the benchmark’s tests and ask how often judges disagree with them. I took the opposite cases, answers the tests rejected and two AI judges both accepted, where the open question is whether the tests or the judges are wrong, and ran new checks on them. I did not find that step in the work I read, and I have not read everything.

## What this does not show

| I do not claim that | Why not |
| --- | --- |
| A third of AI-approved answers are wrong | That is the strictest count. The fairer count is 12 of 73, and in the later batch only 1 of 48 is both worse than the reference answer and not marked weak. |
| The 49 clean answers are correct | Nothing was caught. That is all a clean run says. |
| A person verified any of this | No person checked the patches. Every judgment came from an AI model or from running code. I directed the work and asked the questions, and I cannot review these patches myself. |
| The checks are neutral | One Claude model wrote what each answer should keep doing, and the scripts that check it, after it had read the answer. Astra has not reviewed 48 of the 73. |
| The numbers generalise | One answer per task, 73 tasks, two benchmarks. |

## How I got here

I did not start with this question. I started by looking for unfair tests in a benchmark, believing nobody had done it on that one. Somebody had. I then tried to measure how reliable AI audits of benchmarks are, and found that two groups had published that weeks earlier. What was left was the thing I had been leaning on the whole time without testing it: labels that two models agreed on. None of these corrections was started by the main AI model on its own. Each came from a question I asked, from another company’s model, from a test run, or from another search.

## Appendix

### Evidence

The per-answer evidence for the 73 runs (what each answer was expected to keep doing, the check scripts and their output) is in [the audit repository](https://github.com/Leo309/swebench-pro-v2-audit/tree/main/swebench-multilingual/astra_blind). Nine output files over 1 MB each are left out and listed there.

I reported five tasks from the earlier audit to the SWE-bench maintainers in [issue #755](https://github.com/SWE-bench/SWE-bench/issues/755). No reply yet as of December 22, 2026.

### A side result: checking one published audit

[Auto Benchmark Audit](https://arxiv.org/abs/2605.26079) (ABA) is a published AI audit that covers SWE-bench Multilingual. I compared its flags with my tested list of unfairly graded tasks, 29 to 32 tasks depending on how three untested ones are counted.

| Auditor | Tasks it flagged | Flags that held up | Share of the unfair tasks it found |
| --- | --- | --- | --- |
| ABA | 36 | 11 to 13 | 38% to 41% |
| Claude Sonnet 5.6, reading the bug report, tests and reference answer | 56 | 24 to 27 | 83% to 84% |

Two cautions. This is not “reading misses a lot”: Sonnet 5.6 found most of them by reading alone, so the low share is specific to ABA. And the comparison is unfair to ABA in two ways. ABA also looks for other kinds of defect, which my list counts as misses. And Sonnet 5.6 was one of the two judges that built my list.

What both rows share is the middle column: about half or more of the flags did not hold up.

### Related work on AI auditors of benchmarks

- [RSI-Audit](https://arxiv.org/abs/2612.22670) (14 December 2026) tested 26 models on finding unfair tests in 40 software environments, each unfair test backed by a real valid solution it rejects. The best model scored 57.5%.
- [Envil](https://www.patronus.ai/benchmarks/envil) (4 December 2026) had models audit environments with read-only tools. Recall reached 91.4% and precision stayed between 21.7% and 34.6%.
- [Task Verification Bench](https://posttrain.dev/task-verification-bench-paper.pdf) (May 2026) measured agents against defects that maintainers later fixed: 62% recall and 73% precision on SWE-bench.
- [Spec-Test Coverage Gap](https://arxiv.org/abs/2611.31839) (November 2026) points the other way: two AI judges that only read found 89% of over-strict tests on clear-cut cases, with 4% false alarms.
- [Are “Solved Issues” in SWE-bench Really Solved Correctly?](https://arxiv.org/abs/2503.15223) looks at the opposite error: answers that pass the tests and are still wrong.

I read the papers above through a summarising tool, not word for word. I could not search X or Chinese-language sources well, so “I did not find” means exactly that.

### What it cost

About 1.03 billion tokens across six Claude models over three days, measured from the session usage counters. 93% were cache reads, meaning the same bug reports, tests and logs read again by different roles. Under 1% was output. At public API prices that is about $634. I ran it on a flat-rate subscription. Two runs with Astra 6.3 added about 44 million tokens. The coordinating chat and two sessions on my laptop are not counted.
