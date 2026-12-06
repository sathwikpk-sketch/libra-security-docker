import { useEffect, useState } from "react";
import client from "../api/client";
import { useAuth } from "../AuthContext.jsx";

const blank = { title: "", author: "", isbn: "", genre: "", copiesTotal: 1 };

export default function Books() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadBooks() {
    try {
      const r = await client.get("/books", { params: search ? { search } : {} });
      setBooks(r.data.books || []);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "We could not load the catalogue. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(loadBooks, 220);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function startEdit(b) {
    setEditing(b._id);
    setForm({ title: b.title || "", author: b.author || "", isbn: b.isbn || "", genre: b.genre || "", copiesTotal: b.copiesTotal ?? 1 });
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() { setEditing(null); setForm(blank); }

  async function save(e) {
    e.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      const payload = { ...form, copiesTotal: Number(form.copiesTotal) };
      if (editing) {
        await client.put(`/books/${editing}`, payload);
        setNotice("Book details updated.");
      } else {
        await client.post("/books", payload);
        setNotice("Book added to the catalogue.");
      }
      reset();
      await loadBooks();
    } catch (err) {
      const first = err.response?.data?.errors?.[0]?.msg;
      setError(first || err.response?.data?.message || "We could not save this book. Please check the details and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this book from the catalogue? This cannot be undone.")) return;
    setError(""); setNotice("");
    try {
      await client.delete(`/books/${id}`);
      setNotice("Book deleted.");
      await loadBooks();
    } catch (e) {
      setError(e.response?.data?.message || "We could not delete this book.");
    }
  }

  async function borrow(id) {
    setError(""); setNotice("");
    try {
      await client.post("/loans/borrow", { bookId: id });
      setNotice("Borrowed successfully. You can return it any time from My loans.");
      await loadBooks();
    } catch (e) {
      setError(e.response?.data?.message || "We could not borrow this book. Please try again.");
    }
  }

  const isAdmin = user?.role === "admin";

  return (
    <div className="catalog-page">
      <div className="catalog-topline">
        <span>LIBRA / CATALOGUE</span>
        <span>{books.length} {books.length === 1 ? "BOOK" : "BOOKS"}</span>
      </div>

      <div className="catalog-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-line" /> THE CATALOGUE</p>
          <h1>Browse the <em>collection.</em></h1>
          <p>Search by title or author, check availability, and borrow with one click.</p>
        </div>
        <div className="catalog-search">
          <span>⌕</span>
          <input aria-label="Search books" placeholder="Search by title or author" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p className="notice-message" role="status">{notice}</p>}

      {isAdmin && (
        <section className="admin-form-panel">
          <div>
            <p className="eyebrow">LIBRARIAN TOOLS</p>
            <h2>{editing ? "Edit book details" : "Add a new book"}</h2>
            <p>Add, update or remove titles. Changes appear in the catalogue straight away.</p>
          </div>
          <form onSubmit={save} className="book-admin-form">
            <div className="form-grid">
              <input placeholder="Title" aria-label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              <input placeholder="Author" aria-label="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required />
              <input placeholder="ISBN (10 to 20 characters)" aria-label="ISBN" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} required />
              <input placeholder="Genre (optional)" aria-label="Genre" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
              <input type="number" min="1" placeholder="Number of copies" aria-label="Number of copies" value={form.copiesTotal} onChange={(e) => setForm({ ...form, copiesTotal: e.target.value })} required />
            </div>
            <div className="admin-form-actions">
              <button disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add book"}</button>
              {editing && <button type="button" className="cancel-button" onClick={reset}>Cancel</button>}
            </div>
          </form>
        </section>
      )}

      {loading && <div className="catalog-grid">{[0, 1, 2].map((n) => <div key={n} className="loans-skeleton catalog-skeleton" />)}</div>}

      {!loading && (
        <div className="catalog-grid">
          {books.map((b, i) => (
            <article className="catalog-book" key={b._id}>
              <div className={`catalog-cover cover-${i % 6}`}>
                <span className="cover-number">{String(i + 1).padStart(2, "0")}</span>
                <div className="cover-title">{b.title}</div>
                <span className="cover-author">{b.author}</span>
                <span className="cover-mark">L.</span>
              </div>
              <div className="catalog-book-info">
                <div>
                  <span className="book-genre">{(b.genre || "General").toUpperCase()}</span>
                  <h3>{b.title}</h3>
                  <p>{b.author}</p>
                </div>
                <div className="book-stock">
                  <span>{b.copiesAvailable} of {b.copiesTotal} {b.copiesTotal === 1 ? "copy" : "copies"} available</span>
                  <i className={b.copiesAvailable > 0 ? "in-stock" : "out-stock"} />
                </div>
                <div className="book-actions">
                  <button onClick={() => borrow(b._id)} disabled={b.copiesAvailable < 1}>
                    {b.copiesAvailable > 0 ? "Borrow this book" : "Currently unavailable"}
                  </button>
                  {isAdmin && (
                    <>
                      <button className="edit-book" onClick={() => startEdit(b)}>Edit</button>
                      <button className="delete-book" onClick={() => remove(b._id)}>Delete</button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !books.length && !error && (
        <div className="empty-state">
          {search ? "No books match your search. Try a different title or author." : "The catalogue is empty for now. Please check back soon."}
        </div>
      )}
    </div>
  );
}
