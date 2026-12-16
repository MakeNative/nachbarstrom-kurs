import type { ReactNode } from "react";

export type HeroPage = "nearby" | "wallbox" | "bookings" | "host" | "missing";

type HeroProps = { page: HeroPage; photo: ReactNode; top?: ReactNode; children: ReactNode };

export function Hero({ page, photo, top, children }: HeroProps) {
  return (
    <section className={`hero hero-${page}`}>
      <div className="hero-photo">{photo}</div>
      <div className="hero-shade" />
      <div className="hero-content">
        {top}
        {children}
      </div>
    </section>
  );
}
