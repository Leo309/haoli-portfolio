# AI agent lab

These are Hao's experiments with AI, newest first. Dates are year and month.

## Running 73 answers that two AI models both called correct (2026-12)

Write-up: haoli.ai/lab/two-ai-judges-agreed

This is the record of one test, not a new discovery. Hao had two AI models separately judge coding-benchmark answers (SWE-bench Multilingual and a sample of SWE-bench Verified) that the benchmark's tests had rejected, and kept the answers both models called correct. One such answer was then run for each of 73 tasks. By the strictest count 24 broke something that worked before; in 12 of those the official reference answer breaks the same thing, so by the fairer count it is 12. In the other 49 no problem was found, which is not proof that there is none. That agreeing AI judges can be wrong together is already established by others. Every judgment in the project came from an AI model or from running code; no person reviewed the patches. For details and limits, point people to the write-up.

## AskHao: an agent that answers questions about Hao (v1 2026-03, v2 2026-10)

AskHao is the agent on haoli.ai.

**v1 (RAG)**:

- Questions were embedded with OpenAI `text-embedding-3-small` and matched against Hao's profile in Supabase pgvector.
- A hand-written Claude tool-use loop decided when to search. No LangChain was involved.

**v2 (long context)**:

- The whole knowledge base is about 3,300 words (roughly 13,000 tokens with instructions), small enough to give the model in full. Hao removed the retrieval layer.
- Measured cost: about $0.0002–0.0005 per question when the knowledge base is cached, and about $0.002 for the first question after the cache expires.
- AskHao now runs on Claude Haiku 5.5 with the full profile as documents, prompt caching and citations.
- Every answer shows its sources.
- The change removed two services (OpenAI embeddings and the vector database) and ended the retrieval misses.

**When RAG would come back**: if the knowledge base outgrows the context window, changes constantly, or needs per-user access control.

## haoli.ai Films (2026-09, ongoing)

Dashboard: haoli.ai/films

haoli.ai Films is Hao's short-video channel on TikTok, Instagram Reels and YouTube Shorts. Every film is made in code:

- Claude Code researches and sources the facts, designs the film and writes the animation and the sound as code.
- No video models or stock footage are used. Narration is a synthetic voice.
- Hao reviews every film on his phone before it is posted. Nothing is posted without his approval.

The channel runs as a daily loop of scheduled agents: one ranks topics by what people are searching for, one reads the play counts from the three platforms each morning, and a weekly review turns the numbers into one change to test.

The play counts are public. The page at haoli.ai/films shows the current totals, every film and the bets Hao has made about what works, including the ones that turned out wrong. For current numbers, point people to that page rather than quoting a figure.

The project started in September 2026 as Claude Prompt Films (github.com/Leo309/claude-prompt-films), a series of 90-second sports films where one prompt became a finished film.

## TikTok → ad video pipeline (2026-03)

An n8n workflow that captures trending TikTok content through the TikTok API, turns it into storyboards and generates ad videos. It was built for DTC brand clients.

## Why I removed RAG from my own agent (2026-10)

This is a write-up of the AskHao v1 → v2 decision: when long context beats retrieval, what changed, and what it cost.
