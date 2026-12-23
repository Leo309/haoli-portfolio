# haoli.ai

Personal site of Hao Li: **I rewire businesses for AI.** Electricity changed everything that was plugged into it. AI is doing that again. I build the tools and automations that get your business switched over.

The site shows client results, products and AI experiments. It has two calls to action: "Work with me" (email hi@haoli.ai) for clients, and a resume link for recruiters. It also hosts **AskHao**, an agent that answers questions about Hao's work and cites its sources.

## Tech stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4, Geist / Geist Mono, Framer Motion
- **AI:** Claude Haiku 5.5 via `@anthropic-ai/sdk` (long context, prompt caching, citations, tool use)
- **Email:** Cloudflare Email Routing forwards hi@haoli.ai to Hao's inbox, so the site runs no email service of its own
- **Content:** Markdown with front matter (`gray-matter`, `react-markdown`)
- **Tests:** Vitest + Testing Library
- **Hosting:** Vercel, with Web Analytics

## Structure

```
data/                     AskHao knowledge base, one Markdown file per topic
content/work/*.md         Case studies, rendered at /work/[slug] and also read by AskHao
content/lab/*.md          Lab write-ups, rendered at /lab/[slug] and also read by AskHao
src/lib/site.ts           Typed home-page data: profile, products, lab, experience
src/lib/films.ts          Films data: snapshot loader, helpers and the hand-written bets
scripts/films/            Builds the films snapshot from the channel's post log
src/lib/content.ts        Loads and validates case and lab Markdown
src/lib/knowledge.ts      Turns data + content into cited, cached document blocks
src/app/page.tsx          Home: sticky identity column + sections
src/app/api/ask           AskHao endpoint
src/components/           UI, including the shared <dialog> panel for AskHao and the contact details
```

Pages and AskHao read the same Markdown, so there is one source of truth. `npm test` includes a content guard that fails if shipped content contains unfinished markers, phone numbers, pure black, or a client name. The client-name list lives in a gitignored local file, so the guard never publishes the names it protects.

## Films page

`/films` is the public dashboard for the haoli.ai video channel (TikTok, Instagram Reels, YouTube Shorts). Its numbers update on their own; its words do not.

- **Numbers (automatic):** the channel's daily stats job fills in a Markdown post log on Hao's machine. `node scripts/films/build-stats.mjs` turns that log and the film folders into `src/lib/films-snapshot.json` and copies each new poster to `public/films/`. It refuses to write when the result looks like a misread (total plays fall, jump 50×, or films disappear). `--check` parses and prints without writing.
- **Publishing:** `scripts/films/publish.sh` runs the builder in its own clone and pushes the new snapshot to `main`, which redeploys the site. The channel's daily stats job calls it once a day.
- **Front-page clip (manual):** `public/films/hero-loop.mp4` is a 9-second silent montage cut by hand with ffmpeg (360×640, about 140 KB). It plays only for visitors who have not asked for reduced motion.
- **Words (manual):** the bets and their verdicts live in `src/lib/films.ts` and are edited by hand after the weekly review.
- **Matching films:** `scripts/films/film-map.json` maps a log title to a film folder. A new film needs no entry when its log cell starts with the folder name in backticks.
- **Serving:** the page and the home-page card read the bundled snapshot. If `FILMS_STATS_URL` is set, they fetch that JSON instead (cached for an hour) and fall back to the bundled one when the fetch fails.
- **Style:** `/films` is the one place the site leaves its light theme: it wears the channel's lime and near-black (`film-*` tokens in `globals.css`), with fonts loaded only for that route.

## AskHao

Every question sends Claude the whole knowledge base as `document` blocks with citations enabled. A single `cache_control` breakpoint sits after the last document, so the ~13K-token prefix (instructions + documents) is read from the prompt cache after the first request. Each answer comes back with the documents it cites, and the UI shows them as source chips. A hand-written agentic loop keeps one tool, `get_contact_info`, which returns public contact channels only.

Guards:

- 500-character questions
- the client-sent history is sanitized to 10 alternating text turns
- 20 questions per IP per hour (in-memory, a cost guard)

Measured cost: about $0.0002–0.0005 per cached question, and about $0.002 when the cache is cold.

## Architecture evolution

**v1 (RAG).**

1. Profile chunks were embedded with OpenAI `text-embedding-3-small` and stored in Supabase pgvector.
2. Each question was embedded the same way and matched with a `match_documents` RPC (similarity threshold lowered to 0.3).
3. A hand-written Claude tool-use loop, with no LangChain, decided when to call `search_background`.

**Why it changed.**

- The free Supabase project paused after a week without traffic, which took the agent down.
- Short questions missed the right chunks.
- The ingest script had to be re-run after every edit and had its own ID-collision bug.

**v2 (long context).** The whole knowledge base is ~3,300 words, tiny next to Haiku 5.5's 1M-token context. Giving the model everything removed two services (embeddings and the vector DB) and the ingest step, and ended retrieval misses. Prompt caching keeps it cheap, and citations make every answer checkable.

**When RAG would come back.** When the corpus outgrows the context window, changes constantly, or needs per-user access control.

The full write-up is at [/lab/why-i-removed-rag](https://haoli.ai/lab/why-i-removed-rag).

## Environment variables

| Name | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | AskHao |


## Scripts

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Vitest
npm run typecheck
npm run lint
npm run build
```
