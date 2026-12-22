import type { ReactNode } from "react";

// Figures for lab posts. A post places one with a Markdown image whose address is "#figure-<name>".
// They are built from HTML boxes, not one wide picture, so the text keeps its size on a phone.
// The site has a light theme only, so the colours are the site tokens and do not change in dark mode.

function Box({ title, children, main = false }: { title: string; children?: ReactNode; main?: boolean }) {
  return (
    <div className={`rounded-lg border px-3.5 py-2.5 ${main ? "border-2 border-accent bg-accent-soft" : "border-line-2 bg-card"}`}>
      <p className="text-[14px] leading-snug font-semibold text-ink">{title}</p>
      {children && <p className={`mt-0.5 text-[13px] leading-snug ${main ? "text-ink" : "text-ink-2"}`}>{children}</p>}
    </div>
  );
}

function Arrow() {
  return (
    <div aria-hidden className="flex justify-center py-1 text-muted">
      <svg width="12" height="18" viewBox="0 0 12 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 1v15M1.5 11.5 6 16l4.5-4.5" />
      </svg>
    </div>
  );
}

function Frame({ title, caption, children }: { title: string; caption: string; children: ReactNode }) {
  return (
    <figure className="not-prose my-8">
      <div className="rounded-xl border border-line bg-canvas p-4 sm:p-5">
        <p className="mb-4 text-[15px] leading-snug font-semibold text-ink">{title}</p>
        {children}
      </div>
      <figcaption className="mt-2 font-mono text-[12px] text-muted">{caption}</figcaption>
    </figure>
  );
}

function AnswerPath() {
  return (
    <Frame title="Two AI judges cleared these answers. Running them still found problems." caption="The path of one answer · 4 steps">
      <div className="mx-auto max-w-[480px]">
        <Box title="1. A model writes a fix">It sees the bug report and the code. It does not see the tests.</Box>
        <Arrow />
        <Box title="2. The hidden tests run">They fail, so the benchmark scores the answer as wrong.</Box>
        <Arrow />
        <Box title="3. Two AI judges read the fix">Both say the fix is correct and the test is too strict. Nothing is run.</Box>
        <Arrow />
        <Box title="4. The fix is actually run" main>
          Of 73 such fixes, 24 broke something that worked before.
        </Box>
      </div>
    </Frame>
  );
}

function SplitOf73() {
  return (
    <Frame title="Of 73 answers both judges accepted, 12 are worse than the reference answer" caption="How the 73 tested answers split">
      <div className="mx-auto w-fit rounded-lg border border-line-2 bg-card px-5 py-2 text-[14px] font-semibold text-ink">73 fixes run</div>
      <Arrow />
      <div className="grid grid-cols-2 gap-3">
        <Box title="49: no problem found">Not proof that there is none.</Box>
        <Box title="24: broke something">The strictest count, 33% of 73.</Box>
      </div>
      {/* The second split hangs under the right-hand box, the 24 */}
      <div className="grid grid-cols-2 gap-3">
        <div />
        <Arrow />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:ml-[20%]">
        <Box title="12: flaw is shared">The reference answer breaks the same thing.</Box>
        <Box title="12: flaw is the fix's own" main>
          Worse than the reference answer. The fairer count, 16%.
        </Box>
      </div>
    </Frame>
  );
}

// The film that goes with the post. preload="none" plus a poster means the page loads one small
// picture and fetches the video only when the visitor presses play. Subtitles are in the picture.
function RunItVideo() {
  return (
    <figure className="not-prose my-8">
      <video
        controls
        playsInline
        preload="none"
        poster="/lab/two-ai-judges-agreed/run-it-poster.jpg"
        width={1920}
        height={1080}
        className="aspect-video h-auto w-full rounded-xl border border-line bg-film-ink"
        aria-label="Video: I ran 73 answers that two AI models both called correct"
      >
        <source src="/lab/two-ai-judges-agreed/run-it.mp4" type="video/mp4" />
      </video>
      <figcaption className="mt-2 font-mono text-[12px] text-muted">The same story as a film · 1 min 37 s · AI narration, subtitles on screen</figcaption>
    </figure>
  );
}

export const LAB_FIGURES: Record<string, () => ReactNode> = {
  "answer-path": AnswerPath,
  "split-of-73": SplitOf73,
  "run-it-video": RunItVideo,
};

export const FIGURE_PREFIX = "#figure-";
