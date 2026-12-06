import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";

const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function MyLoans() {
  const [loans, setLoans] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const res = await client.get("/loans/mine");
      setLoans(res.data.loans || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "We could not load your loans. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleReturn(id) {
    setError(""); setNotice("");
    try {
      await client.put(`/loans/${id}/return`);
      setNotice("Book returned. Thank you!");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "We could not return this book. Please try again.");
    }
  }

  const current = loans.filter((l) => !l.returnedAt);
  const past = loans.filter((l) => l.returnedAt);

  const Card = ({ loan }) => (
    <article className="loan-card">
      <div>
        <span className={`loan-status ${loan.returnedAt ? "returned" : ""}`}>{loan.returnedAt ? "RETURNED" : "BORROWED"}</span>
        <h3>{loan.book?.title || "This book is no longer in the catalogue"}</h3>
        {loan.book?.author && <p>{loan.book.author}</p>}
        <div className="loan-dates">
          Borrowed {fmt(loan.borrowedAt)}{loan.returnedAt && ` · Returned ${fmt(loan.returnedAt)}`}
        </div>
      </div>
      {!loan.returnedAt && <button onClick={() => handleReturn(loan._id)}>Return book</button>}
    </article>
  );

  return (
    <div>
      <div className="catalog-topline">
        <span>LIBRA / MY LOANS</span>
        <span>{current.length} CURRENTLY BORROWED</span>
      </div>

      <div className="loans-heading">
        <p className="eyebrow"><span className="eyebrow-line" /> YOUR READING</p>
        <h1>My <em>loans.</em></h1>
        <p>Books you have borrowed. Return them here when you are finished.</p>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p className="notice-message" role="status">{notice}</p>}

      {loading && <div className="loan-list">{[0, 1, 2].map((n) => <div key={n} className="loans-skeleton" />)}</div>}

      {!loading && loans.length === 0 && !error && (
        <div className="empty-state">You have not borrowed anything yet. <Link to="/catalog">Browse the catalogue</Link> to find your first book.</div>
      )}

      {!loading && current.length > 0 && (
        <>
          <h2 className="loans-section-title">CURRENTLY BORROWED</h2>
          <div className="loan-list">{current.map((l) => <Card key={l._id} loan={l} />)}</div>
        </>
      )}
      {!loading && past.length > 0 && (
        <>
          <h2 className="loans-section-title">PREVIOUSLY RETURNED</h2>
          <div className="loan-list">{past.map((l) => <Card key={l._id} loan={l} />)}</div>
        </>
      )}
    </div>
  );
}
