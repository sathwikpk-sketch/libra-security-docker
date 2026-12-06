import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Books from "./pages/Books.jsx";
import MyLoans from "./pages/MyLoans.jsx";
import Landing from "./pages/Landing.jsx";
function Private({ children }) { const { user, loading } = useAuth(); if (loading) return <div className="page-loader"><span className="loader-mark">L</span><p>Loading your library…</p></div>; return user ? children : <Navigate to="/login" replace />; }
function Shell({ children }) { const { user, logout } = useAuth(); const location = useLocation(); const active = p => location.pathname === p ? "active" : ""; return <div className="app-shell"><header className="app-nav"><Link className="brand" to="/"><span className="brand-symbol">L</span><span>libra<span className="brand-dot">.</span></span></Link><nav className="app-links"><Link className={active("/catalog")} to="/catalog">Catalogue</Link><Link className={active("/my-loans")} to="/my-loans">My loans</Link></nav><div className="nav-actions"><span className="user-greeting">{user?.name}</span>{user?.role === "admin" && <span className="role-pill">ADMIN</span>}<button className="text-button" onClick={logout}>Sign out</button></div></header><main className="app-content">{children}</main></div>; }
export default function App() { return <Routes><Route path="/" element={<Landing/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/catalog" element={<Private><Shell><Books/></Shell></Private>}/><Route path="/my-loans" element={<Private><Shell><MyLoans/></Shell></Private>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>; }
