import type { ReactNode } from "react";
import { AlertIcon, CalendarIcon, PersonIcon, PinIcon } from "./Icons";

export type NoticeKind = "loading" | "error" | "empty" | "role" | "unknown" | "nobookings";

type NoticeProps = { kind: NoticeKind; children: ReactNode; icon?: ReactNode; action?: ReactNode; sample?: boolean };

const ICONS: Record<Exclude<NoticeKind, "loading">, ReactNode> = {
  error: <AlertIcon size={24} />,
  empty: <PinIcon size={24} />,
  role: <PersonIcon size={24} />,
  unknown: <PinIcon size={24} />,
  nobookings: <CalendarIcon size={24} />,
};

export function Notice({ kind, children, icon, action, sample = kind !== "error" && kind !== "role" }: NoticeProps) {
  if (kind === "loading") {
    return (
      <div className="notice notice-loading">
        <div className="notice-skeleton" aria-hidden="true">
          <div className="skeleton-photo" />
          <div className="skeleton-lines">
            <div />
            <div />
            <div />
          </div>
        </div>
        <p className="notice-loading-text">{children}</p>
      </div>
    );
  }
  return (
    <div className={`notice notice-${kind}`}>
      {sample && <SampleCard />}
      <span className="notice-icon" aria-hidden="true">
        {icon ?? ICONS[kind]}
      </span>
      {kind === "unknown" ? (
        <h1 className="notice-title">{children}</h1>
      ) : (
        <p className={kind === "nobookings" ? "notice-title" : "notice-text"} role={kind === "error" ? "alert" : undefined}>
          {children}
        </p>
      )}
      {action}
    </div>
  );
}

function SampleCard() {
  return (
    <div className="sample-card" aria-hidden="true">
      <div className="sample-photo" />
      <div className="sample-lines">
        <div />
        <div />
        <div className="sample-price" />
      </div>
    </div>
  );
}
