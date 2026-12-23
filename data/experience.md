# Experience

## Vancity Community Foundation: Data Analysis and Research Officer, Reaching Home (June 2026 – present)

Hao works full-time as Data Analysis and Research Officer for the Reaching Home program at Vancity Community Foundation in Vancouver, BC. Reaching Home is Canada's community-based homelessness strategy, a federal program that funds communities to prevent and reduce homelessness.

## Skynex Digital: Founder (February 2025 – present)

Hao founded Skynex Digital (skynexdigital.com), his one-person company, and runs it alongside his full-time role. It builds AI products and delivers AI, automation, data and growth work for clients. Its products include GeoGrade, Paper Rich and CrushWatch. See the Products document for details.

### AI systems Hao built and runs

- **haoli.ai Films, a video channel run by scheduled agents** (September 2026 – present):
  - More than 45 short films published across TikTok, Instagram Reels and YouTube Shorts, with over 500,000 plays in total as of December 2026. One film passed 430,000 plays on its own.
  - Claude writes every film as code, both the animation and the sound. No video model is used, and the narration is a synthetic voice.
  - Three agents run every day on a schedule (read the play counts, rank topics by what people are searching for, check for breaking stories), and a fourth runs a weekly review that turns the numbers into one change to test.
  - The morning agent publishes the numbers to haoli.ai/films by itself. A guard refuses the update if total plays fall by more than 2% or jump 50 times, so a misread never reaches the site.
  - Hao approves every film before it is posted. For current totals, see haoli.ai/films.
- **AskHao, the agent on haoli.ai**:
  - Costs about $0.0002–0.0005 per question with the knowledge base cached, and about $0.002 for the first question after the cache expires.
  - Hao rebuilt it from a RAG system to long context with prompt caching and citations. That removed two services (an embeddings API and a vector database) and ended the retrieval misses.
  - Each visitor is limited to 20 questions an hour, so a public endpoint cannot run up a bill.
- **The GeoGrade audit agent**:
  - A coordinator agent on Claude Managed Agents runs a five-step audit and writes a 1,500–2,200-word report.
  - Hao wrote the MCP server that gives it 11 tools.
  - Paid reports pass a server-side approval gate the agent cannot bypass (in testing it tried), and per-IP and global daily cost ceilings cap spend.
  - GeoGrade is being rebuilt as of December 2026.
- **CrushWatch, a paid Claude skill** ($29.99, paid once): it runs on the buyer's own machine, so no credentials leave it. Stripe Checkout triggers a Cloudflare Worker, which emails a signed download link.

### Client work: data platform strategy for a knitwear manufacturer with over $100M in revenue (ongoing)

- **Discovery**: Hao interviewed stakeholders across more than 5 departments to define requirements for centralized analytics. This gave management cross-departmental insight for the first time and removed manual data reconciliation between departments.
- **Data readiness**: he assessed the source systems and found documentation and governance gaps that would otherwise have caused downstream reporting failures.
- **Roadmap**: he evaluated solution providers and designed a technical roadmap with department heads and vendors. Leadership adopted it.

### Client work: outbound growth automation for DTC brands

Hao designed targeted cold-email sequences with automated follow-up workflows for DTC brand clients. They reached an 80% open rate and a 25% reply rate, which generated high-intent leads and grew the client pipeline.

### Client work: custom CRM replacing spreadsheets (0 → 1)

DTC brand owners were tracking influencer partnerships in Excel. Hao built a full-stack CRM (Next.js + PostgreSQL) to replace it:

- It manages metadata for influencers with more than 10M total followers.
- It saves each client more than 10 hours a month of manual work.
- Excel import/export and bulk operations made onboarding fast.

### Automation: AI ad-creative pipeline

Hao built n8n pipelines that call TikTok APIs to capture trending content, design storyboards and generate ad videos. This let clients scale ad creative production at a controlled cost.

### Analytics: content performance

Hao analyzed TikTok and Shopify performance data to find the content formats that performed best. This let clients base creative decisions on data and spend their ad budgets more efficiently.

### Client builds (delivered)

- **Shopify store for a DTC brand**: a storefront built with a Liquid theme.

## University of Victoria: SQL / Data Visualization Developer (January 2024 – December 2024)

Hao worked on a full-time contract and led the department's data initiatives.

- **Tableau to Power BI migration**: he migrated more than 20 Tableau dashboards to Power BI when the Tableau license ended, rebuilding the SQL logic in Microsoft Fabric. This removed Tableau licensing costs.
- **Database refactor**: as primary implementer, he redesigned the schema and moved the data layer into Microsoft Fabric. Queries ran 40% faster, timeouts stopped and daily refreshes became reliable.
- **KPI dashboards**: he built department-wide KPI dashboards used by about 200 staff. Together with training and SOPs, they cut ad-hoc data requests by 80%.
