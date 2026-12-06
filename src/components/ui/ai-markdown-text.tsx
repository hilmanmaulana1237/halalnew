import React from 'react';

interface AiMarkdownTextProps {
  text: string;
  className?: string;
}

function renderInlineMarkdown(line: string): React.ReactNode[] {
  // Split strictly on well-formed **bold** first so leading/stray single * never breaks ** pairs
  const boldParts = line.split(/(\*\*[^*\n]+?\*\*)/g);
  const nodes: React.ReactNode[] = [];
  let keyCounter = 0;

  for (const part of boldParts) {
    if (!part) continue;

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      nodes.push(
        <strong key={`b-${keyCounter++}`} className="font-bold text-[#1a0726]">
          {part.slice(2, -2)}
        </strong>
      );
      continue;
    }

    // Parse *italic* inside non-bold text only, avoiding orphan asterisks
    const italicParts = part.split(/(\*[^*\s][^*\n]*?\*)/g);
    for (const sub of italicParts) {
      if (!sub) continue;
      if (sub.startsWith('*') && sub.endsWith('*') && sub.length > 2) {
        nodes.push(
          <em key={`i-${keyCounter++}`} className="italic text-neutral-700">
            {sub.slice(1, -1)}
          </em>
        );
      } else {
        // Strip any stray unmatched markdown asterisks left by partial LLM output
        const cleaned = sub.replace(/\*/g, '');
        if (cleaned) {
          nodes.push(<span key={`t-${keyCounter++}`}>{cleaned}</span>);
        }
      }
    }
  }

  return nodes;
}

/**
 * Renders lightweight markdown (**bold**, *italic*, bullet/numbered lists, headings) cleanly.
 */
export const AiMarkdownText: React.FC<AiMarkdownTextProps> = ({ text, className }) => {
  const lines = text.split('\n');

  return (
    <div className={className || 'space-y-1 text-xs sm:text-[13px] leading-relaxed'}>
      {lines.map((rawLine, lineIdx) => {
        const line = rawLine.trimEnd();
        if (!line.trim()) {
          return <div key={lineIdx} className="h-1.5" />;
        }

        // Heading (e.g. ### Title)
        const headingMatch = line.match(/^\s*#{1,4}\s+(.*)$/);
        if (headingMatch) {
          return (
            <div key={lineIdx} className="font-extrabold text-[#1a0726] pt-1">
              {renderInlineMarkdown(headingMatch[1])}
            </div>
          );
        }

        // Bullet list (* item, - item, or • item) — strip leading symbol before inline parsing!
        const bulletMatch = line.match(/^\s*(?:[*-]|•)\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1 leading-relaxed">
              <span className="text-[#6B18A8] font-bold select-none mt-[1px]">•</span>
              <div className="flex-1">{renderInlineMarkdown(bulletMatch[1])}</div>
            </div>
          );
        }

        // Numbered list (1. item)
        const numMatch = line.match(/^\s*(\d+\.)\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1 leading-relaxed">
              <span className="text-[#6B18A8] font-bold shrink-0">{numMatch[1]}</span>
              <div className="flex-1">{renderInlineMarkdown(numMatch[2])}</div>
            </div>
          );
        }

        return (
          <div key={lineIdx} className="leading-relaxed">
            {renderInlineMarkdown(line)}
          </div>
        );
      })}
    </div>
  );
};
