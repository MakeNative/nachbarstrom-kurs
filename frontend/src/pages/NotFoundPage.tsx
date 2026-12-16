import { Link } from "react-router";
import { Hero } from "../components/Hero";
import { ArrowIcon } from "../components/Icons";

export function NotFoundPage() {
  return (
    <Hero page="missing" photo={<img src="/photos/scheune.jpg" alt="" />}>
      <span className="missing-code" aria-hidden="true">
        404
      </span>
      <h1>Diese Seite gibt es nicht.</h1>
      <Link to="/" className="button yellow">
        Zur Startseite
        <ArrowIcon />
      </Link>
    </Hero>
  );
}
