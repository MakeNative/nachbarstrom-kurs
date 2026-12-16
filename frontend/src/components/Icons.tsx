import type { ReactNode } from "react";

type IconProps = { size?: number };

function StrokeIcon({ size = 20, strokeWidth = 2, children }: { size?: number; strokeWidth?: number; children: ReactNode }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function HouseMark({ size = 34 }: IconProps) {
  return (
    <svg className="house-mark" width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="17" fill="#ffd23f" />
      <path d="M9 16.2 17 9.5l8 6.7V25h-5.2v-5.4h-5.6V25H9z" fill="#1b1d1a" />
      <path d="M17.9 13.2l-3 4.2h2.2l-.8 3.4 3-4.2h-2.2z" fill="#ffd23f" />
    </svg>
  );
}

export function PinIcon({ size }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </StrokeIcon>
  );
}

export function CalendarIcon({ size }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <rect x="3.5" y="5" width="17" height="15" rx="3" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </StrokeIcon>
  );
}

export function HouseIcon({ size }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z" />
    </StrokeIcon>
  );
}

export function BoltIcon({ size }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" />
    </StrokeIcon>
  );
}

export function PlugIcon({ size }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4" />
    </StrokeIcon>
  );
}

export function ClockIcon({ size }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </StrokeIcon>
  );
}

export function ArrowIcon({ size = 18 }: IconProps) {
  return (
    <StrokeIcon size={size} strokeWidth={2.2}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </StrokeIcon>
  );
}

export function ChevronIcon({ size = 18 }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <path d="m6 9 6 6 6-6" />
    </StrokeIcon>
  );
}

export function CheckIcon({ size = 14 }: IconProps) {
  return (
    <StrokeIcon size={size} strokeWidth={3}>
      <path className="check-path" d="m5 12.5 4.5 4.5L19 7.5" />
    </StrokeIcon>
  );
}

export function PersonIcon({ size }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </StrokeIcon>
  );
}

export function MoonIcon({ size }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    </StrokeIcon>
  );
}

export function AlertIcon({ size }: IconProps) {
  return (
    <StrokeIcon size={size} strokeWidth={2.4}>
      <path d="M12 7v6M12 17h.01" />
    </StrokeIcon>
  );
}
