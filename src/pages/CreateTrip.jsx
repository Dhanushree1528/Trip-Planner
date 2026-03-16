import { useState } from "react";
import { auth, db } from "../firebase/config";
import { ref, push } from "firebase/database";
import { useNavigate } from "react-router-dom";

const BACKGROUNDS = [
  "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=1600",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600",
  "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600",
];

function CreateTrip() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    destination: "",
    days: "",
    budget: "",
    travelWith: "",
    notes: ""
  });

  const budgetOptions = [
    { value: "Cheap", icon: "🪙", label: "Cheap", desc: "Budget friendly travel", color: "#27ae60" },
    { value: "Moderate", icon: "💵", label: "Moderate", desc: "Comfortable mid-range", color: "#f39c12" },
    { value: "Luxury", icon: "💎", label: "Luxury", desc: "Premium experience", color: "#9b59b6" }
  ];

  const travelOptions = [
    { value: "Solo", icon: "🧍", label: "Solo", desc: "Just me, myself & I" },
    { value: "Couple", icon: "👫", label: "Couple", desc: "Romantic getaway" },
    { value: "Friends", icon: "🎉", label: "Friends", desc: "Squad adventures" },
    { value: "Family", icon: "👨‍👩‍👧‍👦", label: "Family", desc: "Family memories" }
  ];

  const handleNext = () => {
    if (step === 1 && !form.destination) {
      alert("Please enter a destination!"); return;
    }
    if (step === 2 && !form.days) {
      alert("Please enter number of days!"); return;
    }
    if (step === 3 && !form.budget) {
      alert("Please select a budget!"); return;
    }
    if (step === 4 && !form.travelWith) {
      alert("Please select who you are travelling with!"); return;
    }
    setStep(step + 1);
  };

  const handleSubmit = async () => {
    const user = auth.currentUser;
    if (!user) { alert("Please login first!"); return; }
    setLoading(true);
    try {
      await push(ref(db, `trips/${user.uid}`), {
        ...form,
        userId: user.uid,
        userName: user.displayName,
        createdAt: new Date().toISOString(),
        status: "upcoming"
      });
      navigate("/my-trips");
    } catch (err) {
      alert("Error creating trip!");
    }
    setLoading(false);
  };

  const progress = (step / 5) * 100;

  return (
    <div style={styles.page}>

      {/* Left Side — Background Image */}
      <div style={{
        ...styles.leftPanel,
        backgroundImage: `url(${BACKGROUNDS[step % BACKGROUNDS.length]})`
      }}>
        <div style={styles.leftOverlay}>
          <div style={styles.leftContent}>
            <h2 style={styles.leftTitle}>
              {step === 1 && "Where to next? 🌍"}
              {step === 2 && "How long? ⏳"}
              {step === 3 && "What's your budget? 💰"}
              {step === 4 && "Who's joining? 👥"}
              {step === 5 && "Almost there! 🚀"}
            </h2>
            <p style={styles.leftSubtitle}>
              {step === 1 && "Every great adventure starts with choosing the right destination."}
              {step === 2 && "A well planned trip has the perfect balance of time and activities."}
              {step === 3 && "Your budget shapes your experience — choose what suits you best."}
              {step === 4 && "The best trips are made better by the right company."}
              {step === 5 && "Review your trip details and create your perfect adventure!"}
            </p>

            {/* Trip Summary on Left */}
            {step > 1 && (
              <div style={styles.summaryBox}>
                <p style={styles.summaryTitle}>Your Trip So Far</p>
                {form.destination && (
                  <div style={styles.summaryItem}>
                    <span>📍</span>
                    <span>{form.destination}</span>
                  </div>
                )}
                {form.days && (
                  <div style={styles.summaryItem}>
                    <span>📅</span>
                    <span>{form.days} Days</span>
                  </div>
                )}
                {form.budget && (
                  <div style={styles.summaryItem}>
                    <span>💰</span>
                    <span>{form.budget}</span>
                  </div>
                )}
                {form.travelWith && (
                  <div style={styles.summaryItem}>
                    <span>👥</span>
                    <span>{form.travelWith}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Side — Form */}
      <div style={styles.rightPanel}>

        {/* Header */}
        <div style={styles.formHeader}>
          <button
            onClick={() => navigate("/")}
            style={styles.backBtn}>
            ← Back
          </button>
          <p style={styles.stepText}>Step {step} of 5</p>
        </div>

        {/* Progress Bar */}
        <div style={styles.progressBar}>
          <div style={{
            ...styles.progressFill,
            width: `${progress}%`
          }} />
        </div>

        {/* Form Content */}
        <div style={styles.formContent}>

          {/* Step 1 — Destination */}
          {step === 1 && (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>Where do you want to go?</h2>
              <p style={styles.stepDesc}>
                Enter your dream destination and let's start planning!
              </p>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>📍</span>
                <input
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  placeholder="e.g. Paris, France"
                  style={styles.bigInput}
                  onKeyPress={(e) => e.key === "Enter" && handleNext()}
                  autoFocus
                />
              </div>

              {/* Popular Destinations */}
              <p style={styles.suggestLabel}>Popular Destinations</p>
              <div style={styles.suggestions}>
                {["Paris", "Dubai", "Tokyo", "London", "Bali", "New York"].map((d) => (
                  <button
                    key={d}
                    onClick={() => setForm({ ...form, destination: d })}
                    style={{
                      ...styles.suggestionBtn,
                      backgroundColor: form.destination === d ? "#ff6b35" : "#f5f5f5",
                      color: form.destination === d ? "#fff" : "#555"
                    }}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2 — Days */}
          {step === 2 && (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>How many days?</h2>
              <p style={styles.stepDesc}>
                Choose how long you want your trip to be.
              </p>
              <div style={styles.inputWrapper}>
                <span style={styles.inputIcon}>📅</span>
                <input
                  type="number"
                  value={form.days}
                  onChange={(e) => setForm({ ...form, days: e.target.value })}
                  placeholder="e.g. 5"
                  style={styles.bigInput}
                  min="1" max="30"
                  autoFocus
                />
              </div>

              {/* Quick Day Picks */}
              <p style={styles.suggestLabel}>Quick Select</p>
              <div style={styles.suggestions}>
                {["1", "2", "3", "5", "7", "10", "14", "30"].map((d) => (
                  <button
                    key={d}
                    onClick={() => setForm({ ...form, days: d })}
                    style={{
                      ...styles.suggestionBtn,
                      backgroundColor: form.days === d ? "#ff6b35" : "#f5f5f5",
                      color: form.days === d ? "#fff" : "#555"
                    }}>
                    {d} {d === "1" ? "Day" : "Days"}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3 — Budget */}
          {step === 3 && (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>What's your budget?</h2>
              <p style={styles.stepDesc}>
                This helps us tailor your trip to your spending comfort.
              </p>
              <div style={styles.optionsGrid}>
                {budgetOptions.map((opt) => (
                  <div
                    key={opt.value}
                    onClick={() => setForm({ ...form, budget: opt.value })}
                    style={{
                      ...styles.optionCard,
                      border: form.budget === opt.value
                        ? `2px solid ${opt.color}`
                        : "2px solid #eee",
                      backgroundColor: form.budget === opt.value
                        ? opt.color + "10" : "#fafafa"
                    }}>
                    <span style={styles.optionIcon}>{opt.icon}</span>
                    <p style={{
                      ...styles.optionLabel,
                      color: form.budget === opt.value ? opt.color : "#333"
                    }}>
                      {opt.label}
                    </p>
                    <p style={styles.optionDesc}>{opt.desc}</p>
                    {form.budget === opt.value && (
                      <div style={{
                        ...styles.selectedTick,
                        backgroundColor: opt.color
                      }}>✓</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4 — Travel With */}
          {step === 4 && (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>Who's joining you?</h2>
              <p style={styles.stepDesc}>
                Tell us who you'll be travelling with.
              </p>
              <div style={styles.optionsGrid2}>
                {travelOptions.map((opt) => (
                  <div
                    key={opt.value}
                    onClick={() => setForm({ ...form, travelWith: opt.value })}
                    style={{
                      ...styles.optionCard,
                      border: form.travelWith === opt.value
                        ? "2px solid #ff6b35"
                        : "2px solid #eee",
                      backgroundColor: form.travelWith === opt.value
                        ? "#fff4f0" : "#fafafa"
                    }}>
                    <span style={styles.optionIcon}>{opt.icon}</span>
                    <p style={{
                      ...styles.optionLabel,
                      color: form.travelWith === opt.value ? "#ff6b35" : "#333"
                    }}>
                      {opt.label}
                    </p>
                    <p style={styles.optionDesc}>{opt.desc}</p>
                    {form.travelWith === opt.value && (
                      <div style={styles.selectedTick}>✓</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 5 — Notes & Review */}
          {step === 5 && (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>Final touches! ✨</h2>
              <p style={styles.stepDesc}>
                Add any special notes and review your trip.
              </p>

              {/* Trip Summary */}
              <div style={styles.reviewBox}>
                <p style={styles.reviewTitle}>📋 Trip Summary</p>
                <div style={styles.reviewGrid}>
                  <div style={styles.reviewItem}>
                    <p style={styles.reviewLabel}>Destination</p>
                    <p style={styles.reviewValue}>📍 {form.destination}</p>
                  </div>
                  <div style={styles.reviewItem}>
                    <p style={styles.reviewLabel}>Duration</p>
                    <p style={styles.reviewValue}>📅 {form.days} Days</p>
                  </div>
                  <div style={styles.reviewItem}>
                    <p style={styles.reviewLabel}>Budget</p>
                    <p style={styles.reviewValue}>💰 {form.budget}</p>
                  </div>
                  <div style={styles.reviewItem}>
                    <p style={styles.reviewLabel}>Travelling With</p>
                    <p style={styles.reviewValue}>👥 {form.travelWith}</p>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Any special plans, must-visit places or notes... (optional)"
                style={styles.textarea}
              />
            </div>
          )}

          {/* Navigation Buttons */}
          <div style={styles.navBtns}>
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                style={styles.prevBtn}>
                ← Previous
              </button>
            )}
            {step < 5 ? (
              <button onClick={handleNext} style={styles.nextBtn}>
                Next Step →
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                style={styles.submitBtn}
                disabled={loading}>
                {loading ? "⏳ Creating..." : "🚀 Create My Trip!"}
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    display: "flex", minHeight: "100vh"
  },
  // Left Panel
  leftPanel: {
    flex: 1, backgroundSize: "cover",
    backgroundPosition: "center",
    position: "relative", display: "flex",
    alignItems: "center", justifyContent: "center",
    transition: "background-image 0.8s ease"
  },
  leftOverlay: {
    position: "absolute", inset: 0,
    background: "linear-gradient(135deg, rgba(0,0,0,0.5), rgba(255,107,53,0.4))",
    display: "flex", alignItems: "center", justifyContent: "center"
  },
  leftContent: {
    position: "relative", zIndex: 2,
    padding: "40px", maxWidth: "420px"
  },
  leftTitle: {
    fontSize: "38px", fontWeight: "800",
    color: "#fff", marginBottom: "16px", lineHeight: "1.3"
  },
  leftSubtitle: {
    fontSize: "16px", color: "rgba(255,255,255,0.85)",
    lineHeight: "1.7", marginBottom: "30px"
  },
  summaryBox: {
    backgroundColor: "rgba(255,255,255,0.15)",
    backdropFilter: "blur(10px)",
    borderRadius: "16px", padding: "20px",
    border: "1px solid rgba(255,255,255,0.2)"
  },
  summaryTitle: {
    color: "#fff", fontWeight: "700",
    fontSize: "14px", marginBottom: "12px",
    textTransform: "uppercase", letterSpacing: "1px"
  },
  summaryItem: {
    display: "flex", gap: "10px",
    color: "rgba(255,255,255,0.9)",
    fontSize: "15px", marginBottom: "8px",
    fontWeight: "500"
  },

  // Right Panel
  rightPanel: {
    flex: 1, backgroundColor: "#fff",
    display: "flex", flexDirection: "column",
    overflowY: "auto"
  },
  formHeader: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", padding: "20px 40px"
  },
  backBtn: {
    backgroundColor: "transparent", border: "none",
    color: "#888", fontWeight: "600", fontSize: "14px"
  },
  stepText: { color: "#888", fontSize: "14px", fontWeight: "600" },
  progressBar: {
    height: "4px", backgroundColor: "#f0f0f0",
    margin: "0 40px"
  },
  progressFill: {
    height: "100%",
    background: "linear-gradient(90deg, #ff6b35, #f7931e)",
    borderRadius: "2px", transition: "width 0.4s ease"
  },
  formContent: {
    flex: 1, padding: "40px",
    display: "flex", flexDirection: "column",
    justifyContent: "center"
  },
  stepContent: { maxWidth: "480px" },
  stepTitle: {
    fontSize: "30px", fontWeight: "800",
    color: "#1a1a2e", marginBottom: "10px"
  },
  stepDesc: {
    fontSize: "15px", color: "#888",
    lineHeight: "1.6", marginBottom: "30px"
  },
  inputWrapper: {
    display: "flex", alignItems: "center",
    border: "2px solid #eee", borderRadius: "14px",
    padding: "4px 16px", backgroundColor: "#fafafa",
    marginBottom: "24px"
  },
  inputIcon: { fontSize: "20px", marginRight: "10px" },
  bigInput: {
    flex: 1, padding: "14px 0",
    border: "none", backgroundColor: "transparent",
    fontSize: "18px", fontWeight: "500", outline: "none",
    color: "#333"
  },
  suggestLabel: {
    fontSize: "12px", color: "#aaa",
    fontWeight: "600", textTransform: "uppercase",
    letterSpacing: "1px", marginBottom: "12px"
  },
  suggestions: { display: "flex", flexWrap: "wrap", gap: "10px" },
  suggestionBtn: {
    padding: "8px 18px", borderRadius: "20px",
    border: "none", fontSize: "14px",
    fontWeight: "600", cursor: "pointer",
    transition: "all 0.2s"
  },
  optionsGrid: {
    display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px"
  },
  optionsGrid2: {
    display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px"
  },
  optionCard: {
    padding: "20px 16px", borderRadius: "16px",
    textAlign: "center", cursor: "pointer",
    transition: "all 0.2s", position: "relative"
  },
  optionIcon: { fontSize: "32px", marginBottom: "8px" },
  optionLabel: {
    fontSize: "15px", fontWeight: "700", marginBottom: "4px"
  },
  optionDesc: { fontSize: "12px", color: "#888" },
  selectedTick: {
    position: "absolute", top: "10px", right: "10px",
    backgroundColor: "#ff6b35", color: "#fff",
    width: "20px", height: "20px", borderRadius: "50%",
    display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: "11px", fontWeight: "700"
  },
  reviewBox: {
    backgroundColor: "#f9f9f9", borderRadius: "16px",
    padding: "20px", marginBottom: "20px"
  },
  reviewTitle: {
    fontWeight: "700", color: "#333",
    fontSize: "15px", marginBottom: "16px"
  },
  reviewGrid: {
    display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px"
  },
  reviewItem: {
    backgroundColor: "#fff", borderRadius: "10px", padding: "12px"
  },
  reviewLabel: { fontSize: "11px", color: "#aaa", marginBottom: "4px" },
  reviewValue: { fontSize: "15px", fontWeight: "700", color: "#333" },
  textarea: {
    width: "100%", padding: "14px 16px",
    borderRadius: "14px", border: "2px solid #eee",
    fontSize: "14px", resize: "vertical",
    height: "100px", backgroundColor: "#fafafa",
    outline: "none", color: "#555"
  },
  navBtns: {
    display: "flex", gap: "12px", marginTop: "35px"
  },
  prevBtn: {
    padding: "14px 28px", backgroundColor: "#f5f5f5",
    color: "#555", border: "none", borderRadius: "12px",
    fontWeight: "700", fontSize: "15px"
  },
  nextBtn: {
    flex: 1, padding: "14px",
    background: "linear-gradient(135deg, #ff6b35, #f7931e)",
    color: "#fff", border: "none", borderRadius: "12px",
    fontWeight: "700", fontSize: "15px",
    boxShadow: "0 8px 25px rgba(255,107,53,0.3)"
  },
  submitBtn: {
    flex: 1, padding: "14px",
    background: "linear-gradient(135deg, #27ae60, #2ecc71)",
    color: "#fff", border: "none", borderRadius: "12px",
    fontWeight: "700", fontSize: "15px",
    boxShadow: "0 8px 25px rgba(39,174,96,0.3)"
  }
};

export default CreateTrip;