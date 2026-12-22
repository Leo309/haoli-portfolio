import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { FIGURE_PREFIX, LAB_FIGURES } from "./LabFigures";

const isFigure = (src: unknown): src is string => typeof src === "string" && src.startsWith(FIGURE_PREFIX);

// External links open in a new tab, so a visitor never loses an AskHao conversation
// or the page they were reading. Internal links (starting with "/") stay in place.
const components: Components = {
  a: ({ href = "", children }) =>
    /^https?:\/\//.test(href) ? (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ) : (
      <a href={href}>{children}</a>
    ),
  // A wide table scrolls inside its own box, so it never pushes a phone page sideways
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
  // An image addressed "#figure-<name>" is a built-in figure (see LabFigures); its alt text
  // stays in the Markdown for AskHao and for anyone reading the file.
  img: ({ src, alt = "" }) => {
    if (isFigure(src)) {
      const Figure = LAB_FIGURES[src.slice(FIGURE_PREFIX.length)];
      return Figure ? <Figure /> : null;
    }
    // eslint-disable-next-line @next/next/no-img-element -- Markdown images have no known size
    return <img src={typeof src === "string" ? src : undefined} alt={alt} />;
  },
  // Markdown wraps a lone image in a paragraph, and a figure may not sit inside a <p>
  p: ({ node, children }) => {
    const only = node?.children.length === 1 ? node.children[0] : null;
    if (only && only.type === "element" && only.tagName === "img" && isFigure(only.properties?.src)) return <>{children}</>;
    return <p>{children}</p>;
  },
};

// remark-gfm adds tables, which plain Markdown does not have
export default function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}
