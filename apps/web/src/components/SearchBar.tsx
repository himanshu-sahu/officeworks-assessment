import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export function SearchBar() {
  const [term, setTerm] = useState("");
  const navigate = useNavigate();
  function submit(event: FormEvent) {
    event.preventDefault();
    if (term.trim()) navigate(`/search?q=${encodeURIComponent(term.trim())}`);
  }
  return (
    <form className="search-bar" role="search" onSubmit={submit}>
      <label className="visually-hidden" htmlFor="catalogue-search">Search products</label>
      <input id="catalogue-search" value={term} onChange={(event) => setTerm(event.target.value)} placeholder="What are you looking for?" />
      <button type="submit">Search</button>
    </form>
  );
}
