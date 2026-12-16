import { useState } from "react";
import { Route, Routes } from "react-router";
import { type Person, getPeople } from "./api";
import { Header } from "./components/Header";
import { Notice } from "./components/Notice";
import { BookingsPage } from "./pages/BookingsPage";
import { HostPage } from "./pages/HostPage";
import { NearbyPage } from "./pages/NearbyPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { WallboxPage } from "./pages/WallboxPage";
import { LOADING, LOAD_ERROR } from "./texts";
import { useLoad } from "./use-load";

const PERSON_KEY = "nachbarstrom.personId";

function storedPersonId(): number {
  return Number(localStorage.getItem(PERSON_KEY));
}

function chosenPerson(people: Person[], personId: number): Person | undefined {
  return people.find((person) => person.id === personId) ?? people.find((person) => person.role === "driver");
}

export function App() {
  const people = useLoad(getPeople, []);
  const [personId, setPersonId] = useState(storedPersonId);
  const person = people.data && chosenPerson(people.data, personId);

  function changePerson(id: number) {
    localStorage.setItem(PERSON_KEY, String(id));
    setPersonId(id);
  }

  return (
    <>
      <Header people={people.data} personId={person?.id} onPersonChange={changePerson} />
      <main>
        {person ? (
          <Routes>
            <Route path="/" element={<NearbyPage />} />
            <Route path="/wallboxes/:id" element={<WallboxPage person={person} />} />
            <Route path="/bookings" element={<BookingsPage person={person} />} />
            <Route path="/host" element={<HostPage person={person} />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        ) : people.error ? (
          <div className="page-body page-notice">
            <Notice kind="error">{LOAD_ERROR}</Notice>
          </div>
        ) : (
          <div className="page-body page-notice">
            <Notice kind="loading">{LOADING}</Notice>
          </div>
        )}
      </main>
    </>
  );
}
