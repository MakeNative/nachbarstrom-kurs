import type { AmountParts } from "../format";

export function Amount({ parts, className = "" }: { parts: AmountParts; className?: string }) {
  const { lead, amount, trail, isSentence } = parts;
  return (
    <p className={`amount ${isSentence ? "amount-sentence" : ""} ${className}`}>
      {lead && (
        <>
          <span className="amount-lead">{lead}</span>{" "}
        </>
      )}
      <span className="amount-figure">{amount}</span>
      {trail && (
        <>
          {" "}
          <span className="amount-trail">{trail}</span>
        </>
      )}
    </p>
  );
}
