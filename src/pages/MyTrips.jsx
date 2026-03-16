import { useEffect, useState } from "react";
import { auth, db } from "../firebase/config";
import { ref, onValue, remove } from "firebase/database";
import { useNavigate } from "react-router-dom";

function MyTrips() {
  const [trips, setTrips] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterBudget, setFilterBudget] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    auth.onAuthStateChanged((u) => {
      if (!u) { navigate("/"); return; }
      setUser(u);
      const tripsRef = ref(db, `trips/${u.uid}`);
      onValue(tripsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const tripList = Object.entries(data)
            .map(([id, val]) => ({ id, ...val }))
            .reverse();
          setTrips(tripList);
          setFiltered(tripList);
        } else {
          setTrips([]); setFiltered([]);
        }
        setLoading(false);
      });
    });
  }, []);

  useEffect(() => {
    let result = trips;
    if (search) result = result.filter(t =>
      t.destination.toLowerCase().includes(search.toLowerCase())
    );
    if (filterBudget !== "All") result = result.filter(t => t.budget === filterBudget);
    if (filterStatus !== "All") result = result.filter(t => t.status === filterStatus);
    setFiltered(result);
  }, [search, filterBudget, filterStatus, trips]);

  const handleDelete = async (tripId) => {
    if (window.confirm("Are you sure you want to delete this trip?")) {
      await remove(ref(db, `trips/${user.uid}/${tripId}`));
    }
  };

  const getBudgetColor = (budget) => {
    if (budget === "Cheap") return "#27ae60";
    if (budget === "Moderate") return "#f39c12";
    if (budget === "Luxury") return "#9b59b6";
    return "#333";
  };

  const getTravelIcon = (travelWith) => {
    if (travelWith === "Solo") return "🧍";
    if (travelWith === "Couple") return "👫";
    if (travelWith === "Friends") return "🎉";
    if (travelWith === "Family") return "👨‍👩‍👧‍👦";
    return "👥";
  };

  const DESTINATION_IMAGES = {
    paris: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=400",
    london: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400",
    tokyo: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400",
    dubai: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400",
    bali: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400",
    india: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400",
    default: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400"
  };

  const getImage = (destination) => {
    const key = destination?.toLowerCase().trim();
    return DESTINATION_IMAGES[key] || DESTINATION_IMAGES.default;
  };

  if (loading) return (
    <div style={styles.center}>
      <div style={styles.loadingBox}>
        <p style={styles.loadingEmoji}>✈️</p>
        <p style={styles.loadingText}>Loading your trips...</p>
      </div>
    </div>
  );

  return (
    <div style={styles.page}>

      {/* Page Header — NO duplicate button */}
      <div style={styles.pageHeader}>
        <div style={styles.headerLeft}>
          <p style={styles.headerBadge}>🗺️ Your Journeys</p>
          <h1 style={styles.pageTitle}>My Trips</h1>
          <p style={styles.pageSubtitle}>
            Manage all your trips, track progress and plan new adventures!
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: "#fff4f0" }}>🗺️</div>
          <div>
            <p style={styles.statNum}>{trips.length}</p>
            <p style={styles.statLabel}>Total Trips</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: "#e8f4fd" }}>🔵</div>
          <div>
            <p style={{ ...styles.statNum, color: "#3498db" }}>
              {trips.filter(t => t.status === "upcoming").length}
            </p>
            <p style={styles.statLabel}>Upcoming</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: "#e8f8f0" }}>✅</div>
          <div>
            <p style={{ ...styles.statNum, color: "#27ae60" }}>
              {trips.filter(t => t.status === "completed").length}
            </p>
            <p style={styles.statLabel}>Completed</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: "#fef9e7" }}>📅</div>
          <div>
            <p style={{ ...styles.statNum, color: "#f39c12" }}>
              {trips.reduce((sum, t) => sum + parseInt(t.days || 0), 0)}
            </p>
            <p style={styles.statLabel}>Total Days</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div style={styles.filterSection}>
        <div style={styles.searchBox}>
          <span style={styles.searchIcon}>🔍</span>
          <input
            placeholder="Search destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        <select
          value={filterBudget}
          onChange={(e) => setFilterBudget(e.target.value)}
          style={styles.select}>
          <option value="All">💰 All Budgets</option>
          <option value="Cheap">🪙 Cheap</option>
          <option value="Moderate">💵 Moderate</option>
          <option value="Luxury">💎 Luxury</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={styles.select}>
          <option value="All">📌 All Status</option>
          <option value="upcoming">🔵 Upcoming</option>
          <option value="completed">✅ Completed</option>
        </select>
      </div>

      {/* Results Count */}
      {(search || filterBudget !== "All" || filterStatus !== "All") && (
        <p style={styles.resultsText}>
          Showing {filtered.length} of {trips.length} trips
        </p>
      )}

      {/* Trips Grid */}
      {filtered.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyEmoji}>✈️</p>
          <h3 style={styles.emptyTitle}>No trips found!</h3>
          <p style={styles.emptyDesc}>
            {trips.length === 0
              ? "You haven't planned any trips yet. Start your first adventure!"
              : "Try changing your search or filter options."}
          </p>
          {trips.length === 0 && (
            <button
              onClick={() => navigate("/create-trip")}
              style={styles.createBtn}>
              🚀 Plan First Trip
            </button>
          )}
        </div>
      ) : (
        <div style={styles.grid}>
          {filtered.map((trip) => (
            <div key={trip.id} style={styles.card}>

              {/* Card Image */}
              <div style={styles.cardImageWrapper}>
                <img
                  src={getImage(trip.destination)}
                  alt={trip.destination}
                  style={styles.cardImage}
                  onError={(e) => {
                    e.target.src = DESTINATION_IMAGES.default;
                  }}
                />
                <div style={styles.cardImageOverlay} />
                <span style={{
                  ...styles.statusBadge,
                  background: trip.status === "completed"
                    ? "linear-gradient(135deg, #27ae60, #2ecc71)"
                    : "linear-gradient(135deg, #3498db, #2980b9)"
                }}>
                  {trip.status === "completed" ? "✅ Completed" : "🔵 Upcoming"}
                </span>
                <h3 style={styles.cardDestination}>
                  📍 {trip.destination}
                </h3>
              </div>

              {/* Card Body */}
              <div style={styles.cardBody}>
                <div style={styles.tagsRow}>
                  <span style={styles.tag}>📅 {trip.days} Days</span>
                  <span style={{
                    ...styles.tag,
                    color: getBudgetColor(trip.budget),
                    backgroundColor: getBudgetColor(trip.budget) + "15"
                  }}>
                    💰 {trip.budget}
                  </span>
                  <span style={styles.tag}>
                    {getTravelIcon(trip.travelWith)} {trip.travelWith}
                  </span>
                </div>

                {trip.notes && (
                  <p style={styles.cardNotes}>📝 {trip.notes}</p>
                )}

                <p style={styles.cardDate}>
                  🕐 {new Date(trip.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric", month: "short", year: "numeric"
                  })}
                </p>

                <div style={styles.cardBtns}>
                  <button
                    onClick={() => navigate(`/view-trip/${trip.id}`)}
                    style={styles.viewBtn}>
                    👁️ View Details
                  </button>
                  <button
                    onClick={() => handleDelete(trip.id)}
                    style={styles.deleteBtn}>
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { maxWidth: "1200px", margin: "0 auto", padding: "40px 30px", minHeight: "90vh" },
  center: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" },
  loadingBox: { textAlign: "center" },
  loadingEmoji: { fontSize: "48px", marginBottom: "12px" },
  loadingText: { fontSize: "16px", color: "#888" },
  pageHeader: { marginBottom: "30px" },
  headerLeft: {},
  headerBadge: { display: "inline-block", backgroundColor: "#fff4f0", color: "#ff6b35", padding: "5px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "600", marginBottom: "10px" },
  pageTitle: { fontSize: "36px", fontWeight: "800", color: "#1a1a2e", marginBottom: "6px" },
  pageSubtitle: { fontSize: "14px", color: "#888" },
  createBtn: { padding: "12px 24px", background: "linear-gradient(135deg, #ff6b35, #f7931e)", color: "#fff", border: "none", borderRadius: "25px", fontWeight: "700", fontSize: "14px", boxShadow: "0 4px 15px rgba(255,107,53,0.3)", cursor: "pointer" },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px", marginBottom: "30px" },
  statCard: { backgroundColor: "#fff", borderRadius: "16px", padding: "20px 24px", display: "flex", alignItems: "center", gap: "16px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
  statIcon: { width: "48px", height: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px" },
  statNum: { fontSize: "28px", fontWeight: "800", color: "#ff6b35", lineHeight: "1" },
  statLabel: { fontSize: "12px", color: "#888", marginTop: "4px" },
  filterSection: { display: "flex", gap: "12px", marginBottom: "16px", flexWrap: "wrap" },
  searchBox: { flex: 2, display: "flex", alignItems: "center", backgroundColor: "#fff", borderRadius: "12px", padding: "0 16px", border: "2px solid #eee", minWidth: "200px" },
  searchIcon: { fontSize: "16px", marginRight: "8px" },
  searchInput: { flex: 1, padding: "13px 0", border: "none", backgroundColor: "transparent", fontSize: "14px", outline: "none", color: "#333" },
  select: { flex: 1, padding: "13px 16px", borderRadius: "12px", border: "2px solid #eee", fontSize: "14px", backgroundColor: "#fff", outline: "none", minWidth: "150px", color: "#333", fontWeight: "500" },
  resultsText: { fontSize: "13px", color: "#888", marginBottom: "16px", fontWeight: "500" },
  emptyState: { textAlign: "center", padding: "80px 20px" },
  emptyEmoji: { fontSize: "60px", marginBottom: "16px" },
  emptyTitle: { fontSize: "22px", fontWeight: "700", color: "#333", marginBottom: "10px" },
  emptyDesc: { fontSize: "15px", color: "#888", marginBottom: "24px", maxWidth: "400px", margin: "0 auto 24px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px" },
  card: { backgroundColor: "#fff", borderRadius: "20px", overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,0.07)" },
  cardImageWrapper: { position: "relative", height: "180px" },
  cardImage: { width: "100%", height: "100%", objectFit: "cover" },
  cardImageOverlay: { position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.6), transparent)" },
  statusBadge: { position: "absolute", top: "12px", right: "12px", padding: "5px 12px", borderRadius: "20px", color: "#fff", fontSize: "11px", fontWeight: "700" },
  cardDestination: { position: "absolute", bottom: "12px", left: "14px", color: "#fff", fontSize: "18px", fontWeight: "700" },
  cardBody: { padding: "18px" },
  tagsRow: { display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" },
  tag: { backgroundColor: "#f5f5f5", color: "#555", padding: "5px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600" },
  cardNotes: { fontSize: "13px", color: "#777", backgroundColor: "#f9f9f9", padding: "10px 12px", borderRadius: "8px", marginBottom: "10px", lineHeight: "1.5" },
  cardDate: { fontSize: "12px", color: "#bbb", marginBottom: "14px" },
  cardBtns: { display: "flex", gap: "10px" },
  viewBtn: { flex: 1, padding: "10px", background: "linear-gradient(135deg, #ff6b35, #f7931e)", color: "#fff", border: "none", borderRadius: "10px", fontWeight: "700", fontSize: "13px", cursor: "pointer" },
  deleteBtn: { padding: "10px 14px", backgroundColor: "#fff0f0", color: "#e74c3c", border: "1px solid #ffd0d0", borderRadius: "10px", fontSize: "14px", cursor: "pointer" }
};

export default MyTrips;