import { type ReactNode, useId } from "react";
import { Link, useMatch } from "react-router";
import type { Person } from "../api";
import { CalendarIcon, ChevronIcon, HouseIcon, HouseMark, PinIcon } from "./Icons";
import { Initials } from "./Initials";

type HeaderProps = {
  people?: Person[];
  personId?: number;
  onPersonChange(id: number): void;
};

export function Header({ people, personId, onPersonChange }: HeaderProps) {
  const selectId = useId();
  const person = people?.find((candidate) => candidate.id === personId);
  return (
    <header className="site-header">
      <div className="bar">
        <Link to="/" className="brand">
          <HouseMark />
          <span className="brand-name">nachbarstrom</span>
        </Link>
        <nav className="main-nav">
          <PageLink to="/" icon={<PinIcon />}>
            In der Nähe
          </PageLink>
          <PageLink to="/bookings" icon={<CalendarIcon />}>
            Meine Buchungen
          </PageLink>
          <PageLink to="/host" icon={<HouseIcon />}>
            Gastgeber-Bereich
          </PageLink>
        </nav>
        {people && person && (
          <div className="person">
            <Initials name={person.name} size={34} tone="yellow" />
            <span className="person-text" aria-hidden="true">
              <span className="person-label">Ich bin</span>
              <span className="person-name-full">{person.name}</span>
              <span className="person-name-first">{person.name.split(" ")[0]}</span>
            </span>
            <span className="person-chevron" aria-hidden="true">
              <ChevronIcon />
            </span>
            <label htmlFor={selectId} className="visually-hidden">
              Ich bin
            </label>
            <select id={selectId} value={person.id} onChange={(event) => onPersonChange(Number(event.target.value))}>
              <optgroup label="Gastgeber">{optionsOf(people, "host")}</optgroup>
              <optgroup label="Fahrer">{optionsOf(people, "driver")}</optgroup>
            </select>
          </div>
        )}
      </div>
    </header>
  );
}

function PageLink({ to, icon, children }: { to: string; icon: ReactNode; children: string }) {
  const routeIsOpen = useMatch(to) !== null;
  return (
    <Link to={to} aria-current={routeIsOpen ? "page" : undefined}>
      {icon}
      <span>{children}</span>
    </Link>
  );
}

function optionsOf(people: Person[], role: Person["role"]) {
  return people
    .filter((person) => person.role === role)
    .map((person) => (
      <option key={person.id} value={person.id}>
        {person.name}
      </option>
    ));
}
