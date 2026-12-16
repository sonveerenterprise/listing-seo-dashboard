"use client";
import { useEffect, useState } from "react";

/** One short fact at a time in the middle of the home page header. The same facts are in the page text. */
export default function HomeTicker({ facts }: { facts: string[] }) {
  const [fact, setFact] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setFact((i) => (i + 1) % facts.length), 3200);
    return () => clearInterval(t);
  }, [facts.length]);
  return <div className="x-ticker x-mono" aria-hidden="true"><span className="x-sq" /><span className="x-tw"><span key={fact}>{facts[fact]}</span></span></div>;
}
