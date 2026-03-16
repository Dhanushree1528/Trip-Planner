import { useNavigate } from "react-router-dom";
import { auth, provider } from "../firebase/config";
import { signInWithPopup } from "firebase/auth";
import { useEffect, useState } from "react";

function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      image: "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=1600",
      title: "Your Next Adventure Awaits",
      subtitle: "Stop dreaming, start planning. Every great journey begins with a single step."
    },
    {
      image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600",
      title: "Travel Smarter, Not Harder",
      subtitle: "Organize your trips, track your budget and never miss a moment."
    },
    {
      image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1600",
      title: "Every Trip Tells a Story",
      subtitle: "Plan, explore and remember every destination you have ever visited."
    },
    {
      image: "https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=1600",
      title: "Travel Without the Stress",
      subtitle: "From packing lists to day wise itineraries — we have got you covered."
    }
  ];

  useEffect(() => {
    auth.onAuthStateChanged((u) => setUser(u));
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleGetStarted = async () => {
    if (!user) {
      await signInWithPopup(auth, provider);
    }
    navigate("/create-trip");
  };

  const stats = [
    { number: "100%", label: "Free to Use" },
    { number: "∞", label: "Trips You Can Plan" },
    { number: "24/7", label: "Access Anywhere" },
    { number: "🔒", label: "Secure & Private" }
  ];

  const features = [
    {
      icon: "🗺️",
      title: "Smart Trip Planning",
      desc: "Struggling to organize your travel? Simply enter your destination, dates and budget — and your trip is ready in seconds.",
      color: "#ff6b35"
    },
    {
      icon: "🌤️",
      title: "Live Weather Updates",
      desc: "Don't get caught in the rain! Check real time weather of your destination before and during your trip.",
      color: "#3498db"
    },
    {
      icon: "📅",
      title: "Day by Day Itinerary",
      desc: "Never waste a day not knowing what to do. Plan every single day of your trip with activities and places to visit.",
      color: "#27ae60"
    },
    {
      icon: "💰",
      title: "Budget Management",
      desc: "Overspending on trips is a thing of the past. Set your budget — Cheap, Moderate or Luxury — and stay on track.",
      color: "#f39c12"
    },
    {
      icon: "🖼️",
      title: "Destination Previews",
      desc: "See beautiful photos of your destination instantly. Get inspired and excited before you even pack your bags!",
      color: "#9b59b6"
    },
    {
      icon: "📦",
      title: "Never Forget Anything",
      desc: "How many times have you forgotten something important? Our smart packing list makes sure you never do again.",
      color: "#e74c3c"
    }
  ];

  const steps = [
    {
      step: "01",
      icon: "🔐",
      title: "Sign In",
      desc: "Login quickly with your Google account — no sign up forms, no passwords!"
    },
    {
      step: "02",
      icon: "📍",
      title: "Enter Destination",
      desc: "Tell us where you want to go, for how many days and your budget."
    },
    {
      step: "03",
      icon: "✈️",
      title: "Plan & Explore",
      desc: "Add day wise activities, check weather and manage everything in one place."
    },
    {
      step: "04",
      icon: "🎒",
      title: "Travel Stress Free",
      desc: "Your complete trip is ready! Pack your bags and enjoy your adventure!"
    }
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Travel Enthusiast",
      text: "This app completely changed how I plan my trips. Everything is so organized and easy to use!",
      avatar: "👩"
    },
    {
      name: "Rahul Verma",
      role: "Solo Traveller",
      text: "The day wise planner is a game changer. I never feel lost during my trips anymore!",
      avatar: "👨"
    },
    {
      name: "Sneha Patel",
      role: "Family Traveller",
      text: "Planning family trips used to be a nightmare. Now it takes just minutes. Absolutely love it!",
      avatar: "👩‍💼"
    }
  ];

  return (
    <div style={styles.page}>

      {/* ===== HERO SECTION ===== */}
      <div style={{
        ...styles.hero,
        backgroundImage: `url(${slides[currentSlide].image})`
      }}>
        {/* Dark Overlay */}
        <div style={styles.overlay} />

        {/* Slide Dots */}
        <div style={styles.dots}>
          {slides.map((_, i) => (
            <div
              key={i}
              onClick={() => setCurrentSlide(i)}
              style={{
                ...styles.dot,
                backgroundColor: i === currentSlide
                  ? "#ff6b35"
                  : "rgba(255,255,255,0.5)",
                width: i === currentSlide ? "24px" : "8px"
              }}
            />
          ))}
        </div>

        {/* Hero Content */}
        <div style={styles.heroContent}>
          <div style={styles.heroBadge}>
            ✈️ &nbsp; Plan • Explore • Remember
          </div>
          <h1 style={styles.heroTitle}>
            {slides[currentSlide].title}
          </h1>
          <p style={styles.heroSubtitle}>
            {slides[currentSlide].subtitle}
          </p>
          <div style={styles.heroBtns}>
            <button onClick={handleGetStarted} style={styles.primaryBtn}>
              🚀 Start Planning for Free
            </button>
            {user && (
              <button
                onClick={() => navigate("/my-trips")}
                style={styles.secondaryBtn}>
                🗺️ My Trips
              </button>
            )}
          </div>
        </div>

        {/* Scroll Down Indicator */}
        <div style={styles.scrollDown}>
          <p style={styles.scrollText}>Scroll to explore</p>
          <div style={styles.scrollArrow}>↓</div>
        </div>
      </div>

      {/* ===== STATS SECTION ===== */}
      <div style={styles.statsSection}>
        {stats.map((s, i) => (
          <div key={i} style={styles.statItem}>
            <p style={styles.statNumber}>{s.number}</p>
            <p style={styles.statLabel}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* ===== PROBLEM SECTION ===== */}
      <div style={styles.problemSection}>
        <div style={styles.problemContent}>
          <div style={styles.sectionBadge}>😩 The Problem</div>
          <h2 style={styles.sectionTitle}>
            Tired of messy travel planning?
          </h2>
          <p style={styles.sectionDesc}>
            We all know the struggle — countless browser tabs open,
            notes scattered everywhere, forgetting what to pack,
            going over budget and not knowing what to do each day.
            <strong style={{ color: "#ff6b35" }}> Sound familiar?</strong>
          </p>
          <div style={styles.problemList}>
            {[
              "❌ Forgetting important items to pack",
              "❌ Going over your travel budget",
              "❌ Not knowing what to do each day",
              "❌ Losing all your trip notes",
              "❌ Checking 10 apps just to plan one trip"
            ].map((p, i) => (
              <div key={i} style={styles.problemItem}>{p}</div>
            ))}
          </div>
        </div>
        <div style={styles.problemImage}>
          <img
            src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=500"
            alt="travel planning"
            style={styles.problemImg}
          />
        </div>
      </div>

      {/* ===== SOLUTION SECTION ===== */}
      <div style={styles.solutionSection}>
        <div style={styles.solutionImage}>
          <img
            src="https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=500"
            alt="solution"
            style={styles.solutionImg}
          />
        </div>
        <div style={styles.solutionContent}>
          <div style={{
            ...styles.sectionBadge,
            backgroundColor: "#e8f8f0",
            color: "#27ae60"
          }}>
            ✅ The Solution
          </div>
          <h2 style={styles.sectionTitle}>
            One app for your entire trip
          </h2>
          <p style={styles.sectionDesc}>
            TripPlanner brings everything together in one beautiful,
            easy to use app. Plan your trip in minutes, not hours!
          </p>
          <div style={styles.solutionList}>
            {[
              "✅ Plan complete trips in minutes",
              "✅ Day wise activity planner",
              "✅ Real time weather updates",
              "✅ Smart budget tracking",
              "✅ Beautiful destination photos",
            ].map((s, i) => (
              <div key={i} style={styles.solutionItem}>{s}</div>
            ))}
          </div>
          <button onClick={handleGetStarted} style={styles.solutionBtn}>
            🚀 Try it Now — It's Free!
          </button>
        </div>
      </div>

      {/* ===== FEATURES SECTION ===== */}
      <div style={styles.featuresSection}>
        <div style={styles.sectionBadge}>⚡ Features</div>
        <h2 style={styles.featuresSectionTitle}>
          Everything you need for a perfect trip
        </h2>
        <p style={styles.featuresSectionDesc}>
          Designed to solve every travel headache you have ever had
        </p>
        <div style={styles.featuresGrid}>
          {features.map((f, i) => (
            <div key={i} style={styles.featureCard}>
              <div style={{
                ...styles.featureIconBox,
                backgroundColor: f.color + "15"
              }}>
                <span style={styles.featureIcon}>{f.icon}</span>
              </div>
              <h3 style={styles.featureTitle}>{f.title}</h3>
              <p style={styles.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ===== HOW IT WORKS ===== */}
      <div style={styles.stepsSection}>
        <div style={styles.sectionBadge}>🔄 How It Works</div>
        <h2 style={styles.featuresSectionTitle}>
          Get started in 4 simple steps
        </h2>
        <div style={styles.stepsGrid}>
          {steps.map((s, i) => (
            <div key={i} style={styles.stepCard}>
              <div style={styles.stepNumber}>{s.step}</div>
              <div style={styles.stepIcon}>{s.icon}</div>
              <h3 style={styles.stepTitle}>{s.title}</h3>
              <p style={styles.stepDesc}>{s.desc}</p>
              {i < steps.length - 1 && (
                <div style={styles.stepArrow}>→</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ===== TESTIMONIALS ===== */}
      <div style={styles.testimonialsSection}>
        <div style={styles.sectionBadge}>💬 What Travellers Say</div>
        <h2 style={styles.featuresSectionTitle}>
          Loved by travellers everywhere
        </h2>
        <div style={styles.testimonialsGrid}>
          {testimonials.map((t, i) => (
            <div key={i} style={styles.testimonialCard}>
              <p style={styles.testimonialText}>"{t.text}"</p>
              <div style={styles.testimonialAuthor}>
                <span style={styles.testimonialAvatar}>{t.avatar}</span>
                <div>
                  <p style={styles.testimonialName}>{t.name}</p>
                  <p style={styles.testimonialRole}>{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== CTA SECTION ===== */}
      <div style={styles.ctaSection}>
        <div style={styles.ctaOverlay} />
        <div style={styles.ctaContent}>
          <h2 style={styles.ctaTitle}>
            Your next adventure is just one click away!
          </h2>
          <p style={styles.ctaSubtitle}>
            Join thousands of smart travellers who plan their trips with TripPlanner.
            100% free. No credit card needed.
          </p>
          <button onClick={handleGetStarted} style={styles.ctaBtn}>
            🚀 Start Planning Now — It's Free!
          </button>
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <div style={styles.footer}>
        <p style={styles.footerText}>
          ✈️ TripPlanner — Made with ❤️ for travellers everywhere
        </p>
      </div>

    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", backgroundColor: "#f5f7fa" },

  // Hero
  hero: {
    height: "100vh", backgroundSize: "cover",
    backgroundPosition: "center", position: "relative",
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    transition: "background-image 1s ease-in-out",
    overflow: "hidden",
    width: "100%"
  },
  overlay: {
    position: "absolute", inset: 0,
    background: "linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.65))"
  },
  dots: {
    position: "absolute", bottom: "80px",
    display: "flex", gap: "8px", zIndex: 2
  },
  dot: {
    height: "8px", borderRadius: "4px",
    cursor: "pointer", transition: "all 0.3s ease"
  },
  heroContent: {
    position: "relative", zIndex: 2,
    textAlign: "center", padding: "0 20px",
    maxWidth: "800px"
  },
  heroBadge: {
    display: "inline-block",
    backgroundColor: "rgba(255,107,53,0.9)",
    color: "#fff", padding: "8px 20px",
    borderRadius: "25px", fontSize: "13px",
    fontWeight: "600", marginBottom: "24px",
    letterSpacing: "1px"
  },
  heroTitle: {
    fontSize: "62px", fontWeight: "800",
    color: "#fff", lineHeight: "1.2",
    marginBottom: "20px",
    textShadow: "0 2px 20px rgba(0,0,0,0.3)"
  },
  heroSubtitle: {
    fontSize: "20px", color: "rgba(255,255,255,0.9)",
    lineHeight: "1.7", marginBottom: "40px"
  },
  heroBtns: { display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" },
  primaryBtn: {
    padding: "16px 36px",
    background: "linear-gradient(135deg, #ff6b35, #f7931e)",
    color: "#fff", border: "none", borderRadius: "30px",
    fontSize: "16px", fontWeight: "700",
    boxShadow: "0 8px 30px rgba(255,107,53,0.5)"
  },
  secondaryBtn: {
    padding: "16px 36px", backgroundColor: "rgba(255,255,255,0.15)",
    color: "#fff", border: "2px solid rgba(255,255,255,0.6)",
    borderRadius: "30px", fontSize: "16px", fontWeight: "700",
    backdropFilter: "blur(10px)"
  },
  scrollDown: {
    position: "absolute", bottom: "30px",
    zIndex: 2, textAlign: "center"
  },
  scrollText: { color: "rgba(255,255,255,0.7)", fontSize: "12px", marginBottom: "5px" },
  scrollArrow: { color: "#ff6b35", fontSize: "20px", animation: "bounce 1s infinite" },

  // Stats
  statsSection: {
    display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
    backgroundColor: "#fff",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
  },
  statItem: {
    padding: "30px", textAlign: "center",
    borderRight: "1px solid #f0f0f0"
  },
  statNumber: {
    fontSize: "36px", fontWeight: "800",
    color: "#ff6b35", marginBottom: "6px"
  },
  statLabel: { fontSize: "14px", color: "#888", fontWeight: "500" },

  // Problem
  problemSection: {
    display: "flex", alignItems: "center",
    gap: "60px", padding: "80px",
    maxWidth: "1200px", margin: "0 auto",
    flexWrap: "wrap"
  },
  problemContent: { flex: 1 },
  problemImage: { flex: 1 },
  problemImg: {
    width: "100%", borderRadius: "20px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.12)"
  },
  problemList: { display: "flex", flexDirection: "column", gap: "10px", marginTop: "20px" },
  problemItem: {
    backgroundColor: "#fff5f5", padding: "12px 16px",
    borderRadius: "10px", fontSize: "14px",
    color: "#555", fontWeight: "500"
  },

  // Solution
  solutionSection: {
    display: "flex", alignItems: "center",
    gap: "60px", padding: "80px",
    backgroundColor: "#fff",
    maxWidth: "1200px", margin: "0 auto",
    flexWrap: "wrap"
  },
  solutionContent: { flex: 1 },
  solutionImage: { flex: 1 },
  solutionImg: {
    width: "100%", borderRadius: "20px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.12)"
  },
  solutionList: { display: "flex", flexDirection: "column", gap: "10px", marginTop: "20px", marginBottom: "25px" },
  solutionItem: {
    backgroundColor: "#f0fff4", padding: "12px 16px",
    borderRadius: "10px", fontSize: "14px",
    color: "#27ae60", fontWeight: "600"
  },
  solutionBtn: {
    padding: "14px 30px",
    background: "linear-gradient(135deg, #ff6b35, #f7931e)",
    color: "#fff", border: "none", borderRadius: "25px",
    fontSize: "15px", fontWeight: "700",
    boxShadow: "0 8px 25px rgba(255,107,53,0.3)"
  },

  // Common Section
  sectionBadge: {
    display: "inline-block",
    backgroundColor: "#fff4f0", color: "#ff6b35",
    padding: "7px 16px", borderRadius: "25px",
    fontSize: "13px", fontWeight: "600",
    marginBottom: "16px"
  },
  sectionTitle: {
    fontSize: "36px", fontWeight: "800",
    color: "#1a1a2e", marginBottom: "16px", lineHeight: "1.3"
  },
  sectionDesc: {
    fontSize: "16px", color: "#666", lineHeight: "1.8"
  },

  // Features
  featuresSection: {
    padding: "80px", textAlign: "center",
    backgroundColor: "#f5f7fa"
  },
  featuresSectionTitle: {
    fontSize: "36px", fontWeight: "800",
    color: "#1a1a2e", marginBottom: "12px"
  },
  featuresSectionDesc: {
    fontSize: "16px", color: "#888",
    marginBottom: "50px"
  },
  featuresGrid: {
    display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
    gap: "24px", maxWidth: "1100px", margin: "0 auto"
  },
  featureCard: {
    backgroundColor: "#fff", borderRadius: "20px",
    padding: "32px", textAlign: "left",
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
    transition: "transform 0.2s"
  },
  featureIconBox: {
    width: "60px", height: "60px",
    borderRadius: "16px", display: "flex",
    alignItems: "center", justifyContent: "center",
    marginBottom: "16px"
  },
  featureIcon: { fontSize: "28px" },
  featureTitle: {
    fontSize: "17px", fontWeight: "700",
    color: "#1a1a2e", marginBottom: "10px"
  },
  featureDesc: { fontSize: "14px", color: "#777", lineHeight: "1.7" },

  // Steps
  stepsSection: {
    padding: "80px", textAlign: "center",
    backgroundColor: "#fff"
  },
  stepsGrid: {
    display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
    gap: "20px", maxWidth: "1100px",
    margin: "50px auto 0", position: "relative"
  },
  stepCard: {
    backgroundColor: "#f9f9f9", borderRadius: "20px",
    padding: "30px 20px", textAlign: "center",
    position: "relative"
  },
  stepNumber: {
    fontSize: "48px", fontWeight: "800",
    color: "#ff6b35", opacity: 0.2,
    position: "absolute", top: "10px", right: "16px"
  },
  stepIcon: { fontSize: "40px", marginBottom: "12px" },
  stepTitle: {
    fontSize: "16px", fontWeight: "700",
    color: "#1a1a2e", marginBottom: "8px"
  },
  stepDesc: { fontSize: "13px", color: "#888", lineHeight: "1.6" },
  stepArrow: {
    position: "absolute", right: "-14px", top: "50%",
    fontSize: "24px", color: "#ff6b35", fontWeight: "bold", zIndex: 1
  },

  // Testimonials
  testimonialsSection: {
    padding: "80px", textAlign: "center",
    backgroundColor: "#f5f7fa"
  },
  testimonialsGrid: {
    display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
    gap: "24px", maxWidth: "1000px",
    margin: "50px auto 0"
  },
  testimonialCard: {
    backgroundColor: "#fff", borderRadius: "20px",
    padding: "30px", textAlign: "left",
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)"
  },
  testimonialText: {
    fontSize: "15px", color: "#555",
    lineHeight: "1.7", marginBottom: "20px",
    fontStyle: "italic"
  },
  testimonialAuthor: { display: "flex", alignItems: "center", gap: "12px" },
  testimonialAvatar: { fontSize: "36px" },
  testimonialName: { fontSize: "15px", fontWeight: "700", color: "#333" },
  testimonialRole: { fontSize: "12px", color: "#888" },

  // CTA
  ctaSection: {
    position: "relative", padding: "100px 40px",
    textAlign: "center",
    backgroundImage: "url(https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=1600)",
    backgroundSize: "cover", backgroundPosition: "center"
  },
  ctaOverlay: {
    position: "absolute", inset: 0,
    background: "linear-gradient(135deg, rgba(255,107,53,0.9), rgba(247,147,30,0.9))"
  },
  ctaContent: { position: "relative", zIndex: 2 },
  ctaTitle: {
    fontSize: "40px", fontWeight: "800",
    color: "#fff", marginBottom: "16px"
  },
  ctaSubtitle: {
    fontSize: "17px", color: "rgba(255,255,255,0.9)",
    marginBottom: "35px", maxWidth: "600px", margin: "0 auto 35px"
  },
  ctaBtn: {
    padding: "18px 45px", backgroundColor: "#fff",
    color: "#ff6b35", border: "none", borderRadius: "30px",
    fontSize: "17px", fontWeight: "800",
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
  },

  // Footer
  footer: {
    backgroundColor: "#1a1a2e", padding: "24px",
    textAlign: "center"
  },
  footerText: { color: "rgba(255,255,255,0.6)", fontSize: "14px" }
};

export default Home;