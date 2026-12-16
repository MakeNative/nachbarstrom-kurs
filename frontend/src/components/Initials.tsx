import { initials } from "../format";

type InitialsProps = { name: string; size: 32 | 34 | 40 | 44; tone: "yellow" | "soft" };

export function Initials({ name, size, tone }: InitialsProps) {
  return (
    <span className={`initials initials-${tone} initials-${size}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
