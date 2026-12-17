import React from "react";

/**
 * Renders lightweight **bold** and `inline code` markdown spans cleanly
 * without shipping raw asterisks or backticks in clinical UI text.
 */
export function InlineRichText({ text }: { text: string }) {
  if (!text) return null;
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {tokens.map((tok, idx) => {
        if (tok.startsWith("**") && tok.endsWith("**") && tok.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-[#F2F6FA]">
              {tok.slice(2, -2)}
            </strong>
          );
        }
        if (tok.startsWith("`") && tok.endsWith("`") && tok.length > 2) {
          return (
            <code
              key={idx}
              className="px-1.5 py-0.5 mx-0.5 rounded bg-[#0E1729] border border-[#1E293B] font-mono text-[0.9em] text-[#67E3F9]"
            >
              {tok.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{tok}</React.Fragment>;
      })}
    </>
  );
}
