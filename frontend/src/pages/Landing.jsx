import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

const books=[{title:"The Creative Act",author:"Rick Rubin",genre:"CREATIVITY",image:"/images/book-cover.svg"},{title:"A Little Life",author:"Hanya Yanagihara",genre:"FICTION",image:"/images/book-cover.svg"},{title:"The Design of Everyday Things",author:"Don Norman",genre:"DESIGN",image:"/images/book-cover.svg"},{title:"Sapiens",author:"Yuval Noah Harari",genre:"HISTORY",image:"/images/book-cover.svg"}];
function Reveal({children,className=""}){const ref=useRef(null);const [visible,setVisible]=useState(false);useEffect(()=>{const n=ref.current;if(!n)return;const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){setVisible(true);o.unobserve(n)}},{threshold:.14});o.observe(n);return()=>o.disconnect()},[]);return <div ref={ref} className={`reveal ${visible?"is-visible":""} ${className}`}>{children}</div>}
export default function Landing() {
  const { user } = useAuth();
  const [menu, setMenu] = useState(false);
  const start = user ? "/catalog" : "/register";
  const closeMenu = () => setMenu(false);

  const steps = [
    ["01", "Search", "Find any book by its title or author."],
    ["02", "Borrow", "Check availability and borrow in one click."],
    ["03", "Read", "Enjoy it at your own pace."],
    ["04", "Return", "Return it online so the next reader can enjoy it."],
  ];

  return (
    <div className="landing">
      <header className="site-nav">
        <Link to="/" className="brand"><span className="brand-symbol">L</span><span>libra<span className="brand-dot">.</span></span></Link>
        <button className="mobile-menu" onClick={() => setMenu(!menu)} aria-label="Toggle menu">☰</button>
        <nav className={menu ? "site-links open" : "site-links"}>
          <a href="#story" onClick={closeMenu}>Why Libra</a>
          <a href="#collection" onClick={closeMenu}>Collection</a>
          <a href="#about" onClick={closeMenu}>How it works</a>
        </nav>
        <div className="site-actions">
          {user ? (
            <Link className="nav-cta" to="/catalog">Open library <span>↗</span></Link>
          ) : (
            <>
              <Link className="nav-login" to="/login">Sign in</Link>
              <Link className="nav-cta" to="/register">Join the library <span>↗</span></Link>
            </>
          )}
        </div>
      </header>

      <section className="hero">
        <div className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-meta"><span>YOUR LIBRARY, ONLINE</span><span>BROWSE · BORROW · RETURN</span></div>
        <div className="hero-content">
          <p className="eyebrow light-eyebrow"><span className="eyebrow-line" /> ONLINE LIBRARY</p>
          <h1>Find your next<br /><em>great read.</em></h1>
          <p className="hero-copy">Browse the full collection, borrow books in a few clicks, and keep track of everything you are reading, all in one place.</p>
          <div className="hero-buttons">
            <Link to={start} className="button-light">Browse books <span>↗</span></Link>
            <a href="#about" className="hero-discover">See how it works <span>↓</span></a>
          </div>
        </div>
        <div className="hero-bottom"><span>01 / 04</span><span className="scroll-cue"><i /> SCROLL TO EXPLORE</span><span>FOR READERS AND LIBRARIANS</span></div>
        <div className="hero-vertical">LIBRA LIBRARY</div>
      </section>

      <section className="intro-section" id="story">
        <div className="section-kicker"><span>01</span><span>WHY LIBRA</span></div>
        <Reveal className="intro-grid">
          <h2>A simpler way to<br />find, borrow and <em>read.</em></h2>
          <div className="intro-aside">
            <span className="small-star">✳</span>
            <p>Libra brings the whole library online. Search the catalogue, see which copies are available right now, and borrow in seconds. Members and librarians each get a dashboard made for them.</p>
            <a href="#collection" className="underlined-link">Browse the collection <span>↘</span></a>
          </div>
        </Reveal>
        <Reveal className="story-image-wrap">
          <img src="/images/reading-room.svg" alt="A bright library reading room" />
          <div className="image-caption"><span>A QUIET PLACE TO READ</span><span>THE READING ROOM</span></div>
        </Reveal>
      </section>

      <section className="manifesto">
        <div className="manifesto-bg" />
        <Reveal className="manifesto-inner">
          <p className="eyebrow light-eyebrow"><span className="eyebrow-line" /> OUR APPROACH</p>
          <h2>Less searching.<br /><em>More reading.</em></h2>
          <p className="manifesto-copy">Every title shows live availability, so you always know what you can borrow today. No queues and no paperwork.</p>
        </Reveal>
        <span className="manifesto-note">BUILT FOR READERS AND LIBRARIANS</span>
      </section>

      <section className="collection-section" id="collection">
        <div className="section-kicker"><span>02</span><span>THE COLLECTION</span></div>
        <Reveal className="collection-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" /> FEATURED TITLES</p>
            <h2>Popular books,<br /><em>ready to borrow.</em></h2>
          </div>
          <p className="collection-description">A small selection from our catalogue. Create an account to see every title and its live availability.</p>
        </Reveal>
        <div className="book-showcase">
          {books.map((b, i) => (
            <Reveal className={`showcase-card card-${i + 1}`} key={b.title}>
              <div className="showcase-image">
                <img src={b.image} alt={b.title} />
                <span className="book-index">0{i + 1}</span>
                <span className="image-arrow">↗</span>
              </div>
              <div className="showcase-info"><span>{b.genre}</span><h3>{b.title}</h3><p>{b.author}</p></div>
            </Reveal>
          ))}
        </div>
        <div className="collection-footer">
          <span>SIGN IN TO BORROW ANY TITLE</span>
          <Link to={start} className="button-dark">View full catalogue <span>↗</span></Link>
        </div>
      </section>

      <section className="journey-section" id="about">
        <div className="journey-image"><img src="/images/reading-room.svg" alt="A reader enjoying a book" /></div>
        <div className="journey-content">
          <div className="section-kicker"><span>03</span><span>HOW IT WORKS</span></div>
          <Reveal>
            <p className="eyebrow"><span className="eyebrow-line" /> FOUR SIMPLE STEPS</p>
            <h2>From search<br />to <em>return.</em></h2>
            <div className="journey-steps">
              {steps.map(([n, title, text]) => (
                <div key={n}><span>{n}</span><p><b>{title}</b><small>{text}</small></p><span>↗</span></div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="closing-section">
        <div className="closing-image" /><div className="closing-overlay" />
        <Reveal className="closing-content">
          <p className="eyebrow light-eyebrow"><span className="eyebrow-line" /> GET STARTED</p>
          <h2>Start reading<br /><em>today.</em></h2>
          <Link to={start} className="button-light">{user ? "Open the library" : "Create your account"} <span>↗</span></Link>
        </Reveal>
      </section>

      <footer className="site-footer">
        <Link to="/" className="brand"><span className="brand-symbol">L</span><span>libra<span className="brand-dot">.</span></span></Link>
        <p>Your library, online.</p>
        <div><a href="#story">Why Libra</a><a href="#collection">Collection</a><Link to="/login">Sign in</Link></div>
        <span className="copyright">© 2026 LIBRA LIBRARY. ALL RIGHTS RESERVED.</span>
      </footer>
    </div>
  );
}
