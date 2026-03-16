import { auth, provider } from "../firebase/config";
import { signInWithPopup, signOut } from "firebase/auth";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

function Navbar() {
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    auth.onAuthStateChanged((u) => setUser(u));
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const login = async () => await signInWithPopup(auth, provider);
  const logout = async () => await signOut(auth);
  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      ...styles.nav,
      boxShadow: scrolled ? "0 4px 20px rgba(0,0,0,0.1)" : "0 2px 8px rgba(0,0,0,0.06)"
    }}>
      {/* Logo */}
      <Link to="/" style={styles.logo}>
        <span style={styles.logoIcon}>✈️</span>
        <span style={styles.logoText}>
          Trip<span style={styles.logoAccent}>Planner</span>
        </span>
      </Link>

      {/* Nav Links */}
      <div style={styles.navLinks}>
        <Link to="/" style={{
          ...styles.navLink,
          color: isActive("/") ? "#ff6b35" : "#555",
          borderBottom: isActive("/") ? "2px solid #ff6b35" : "2px solid transparent"
        }}>
          🏠 Home
        </Link>
        {user && (
          <Link to="/my-trips" style={{
            ...styles.navLink,
            color: isActive("/my-trips") ? "#ff6b35" : "#555",
            borderBottom: isActive("/my-trips") ? "2px solid #ff6b35" : "2px solid transparent"
          }}>
            🗺️ My Trips
          </Link>
        )}
      </div>

      {/* Right Side */}
      <div style={styles.right}>
        {user ? (
          <>
            <Link to="/create-trip" style={styles.createBtn}>
              ✈️ New Trip
            </Link>
            <div style={styles.userChip}>
              <img
                src={user.photoURL}
                alt="user"
                style={styles.avatar}
                referrerPolicy="no-referrer"
              />
              <span style={styles.userName}>
                {user.displayName?.split(" ")[0]}
              </span>
            </div>
            <button onClick={logout} style={styles.logoutBtn}>
              Logout
            </button>
          </>
        ) : (
          <button onClick={login} style={styles.loginBtn}>
            🔐 Login with Google
          </button>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", padding: "14px 50px",
    backgroundColor: "rgba(255,255,255,0.97)",
    backdropFilter: "blur(10px)",
    position: "sticky", top: 0, zIndex: 100,
    transition: "box-shadow 0.3s ease"
  },
  logo: { display: "flex", alignItems: "center", gap: "8px" },
  logoIcon: { fontSize: "24px" },
  logoText: { fontSize: "22px", fontWeight: "800", color: "#333" },
  logoAccent: { color: "#ff6b35" },
  navLinks: { display: "flex", alignItems: "center", gap: "30px" },
  navLink: {
    fontWeight: "600", fontSize: "14px",
    paddingBottom: "4px", transition: "all 0.2s"
  },
  right: { display: "flex", alignItems: "center", gap: "16px" },
  createBtn: {
    padding: "9px 22px",
    background: "linear-gradient(135deg, #ff6b35, #f7931e)",
    color: "#fff", border: "none", borderRadius: "25px",
    fontWeight: "700", fontSize: "13px",
    boxShadow: "0 4px 15px rgba(255,107,53,0.3)"
  },
  userChip: {
    display: "flex", alignItems: "center", gap: "8px",
    backgroundColor: "#f8f8f8", padding: "6px 14px",
    borderRadius: "25px", border: "1px solid #eee"
  },
  avatar: {
    width: "30px", height: "30px", borderRadius: "50%",
    objectFit: "cover", border: "2px solid #ff6b35"
  },
  userName: { fontWeight: "600", color: "#333", fontSize: "13px" },
  loginBtn: {
    padding: "10px 22px",
    background: "linear-gradient(135deg, #ff6b35, #f7931e)",
    color: "#fff", border: "none", borderRadius: "25px",
    fontWeight: "700", fontSize: "14px",
    boxShadow: "0 4px 15px rgba(255,107,53,0.3)"
  },
  logoutBtn: {
    padding: "8px 16px", backgroundColor: "#f5f5f5",
    color: "#666", border: "none", borderRadius: "20px",
    fontWeight: "600", fontSize: "13px"
  }
};

export default Navbar;