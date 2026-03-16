import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/config";
import { ref, onValue, update } from "firebase/database";

const WEATHER_API_KEY = "c15f60525f848c2690d7f0961945587b";

const DESTINATION_IMAGES = {
  paris: [
    "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=400",
    "https://images.unsplash.com/photo-1431274172761-fca41d930114?w=400",
    "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400",
  ],
  london: [
    "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400",
    "https://images.unsplash.com/photo-1529655683826-aba9b3e77383?w=400",
    "https://images.unsplash.com/photo-1486299267070-83823f5448dd?w=400",
  ],
  tokyo: [
    "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400",
    "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=400",
    "https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=400",
  ],
  dubai: [
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400",
    "https://images.unsplash.com/photo-1518684079-3c830dcef090?w=400",
    "https://images.unsplash.com/photo-1539635278303-d4002c07eae3?w=400",
  ],
  bali: [
    "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400",
    "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?w=400",
    "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400",
  ],
  india: [
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400",
    "https://images.unsplash.com/photo-1532664189809-02133fee698d?w=400",
    "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=400",
  ],
  default: [
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400",
    "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400",
    "https://images.unsplash.com/photo-1488085061387-422e29b40080?w=400",
  ]
};

const PACKING_SUGGESTIONS = {
  beach: ["👙 Swimwear", "🕶️ Sunglasses", "🧴 Sunscreen", "🩴 Flip flops"],
  default: [
    "🪪 Passport / ID", "💊 Medicines", "🔌 Charger",
    "👕 Clothes", "🧦 Socks", "👟 Shoes",
    "🪥 Toothbrush", "💰 Cash / Card", "📱 Phone",
    "🎒 Backpack", "📸 Camera", "🧴 Toiletries"
  ]
};

function ViewTrip() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [activities, setActivities] = useState({});
  const [newActivity, setNewActivity] = useState("");
  const [selectedDay, setSelectedDay] = useState(1);
  const [countdown, setCountdown] = useState(null);

  // Packing List
  const [packingItems, setPackingItems] = useState([]);
  const [newPackItem, setNewPackItem] = useState("");

  // Budget Calculator
  const [totalBudget, setTotalBudget] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [newExpense, setNewExpense] = useState({ name: "", amount: "" });
  const [expenseCategory, setExpenseCategory] = useState("🍔 Food");

  // Active Tab
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    auth.onAuthStateChanged((user) => {
      if (!user) { navigate("/"); return; }
      const tripsRef = ref(db, `trips/${user.uid}`);
      onValue(tripsRef, (snapshot) => {
        const data = snapshot.val();
        if (data && data[id]) {
          const tripData = { id, ...data[id] };
          setTrip(tripData);
          setActivities(tripData.activities || {});
          setPackingItems(tripData.packingItems || []);
          setExpenses(tripData.expenses || []);
          setTotalBudget(tripData.totalBudget || "");
          fetchWeather(tripData.destination);
          if (tripData.tripDate) {
            calculateCountdown(tripData.tripDate);
          }
        }
        setLoading(false);
      });
    });
  }, [id]);

  const calculateCountdown = (tripDate) => {
    const today = new Date();
    const trip = new Date(tripDate);
    const diff = Math.ceil((trip - today) / (1000 * 60 * 60 * 24));
    setCountdown(diff);
  };

  const fetchWeather = async (destination) => {
    setWeatherLoading(true);
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${destination}&appid=${WEATHER_API_KEY}&units=metric`
      );
      const data = await res.json();
      if (data.cod === 200) setWeather(data);
    } catch (err) { console.error(err); }
    setWeatherLoading(false);
  };

  const getDestinationImages = (destination) => {
    const key = destination?.toLowerCase().trim();
    return DESTINATION_IMAGES[key] || DESTINATION_IMAGES.default;
  };

  const getWeatherEmoji = (main) => {
    const map = { Clear: "☀️", Clouds: "☁️", Rain: "🌧️", Drizzle: "🌦️", Thunderstorm: "⛈️", Snow: "❄️", Mist: "🌫️" };
    return map[main] || "🌤️";
  };

  // Activities
  const addActivity = async () => {
    if (!newActivity.trim()) return;
    const user = auth.currentUser;
    const dayKey = `day${selectedDay}`;
    const existing = activities[dayKey] || [];
    const updated = { ...activities, [dayKey]: [...existing, newActivity] };
    setActivities(updated);
    await update(ref(db, `trips/${user.uid}/${id}`), { activities: updated });
    setNewActivity("");
  };

  const removeActivity = async (dayKey, index) => {
    const user = auth.currentUser;
    const updated = { ...activities };
    updated[dayKey] = updated[dayKey].filter((_, i) => i !== index);
    setActivities(updated);
    await update(ref(db, `trips/${user.uid}/${id}`), { activities: updated });
  };

  // Packing List
  const addPackingItem = async (item) => {
    const text = item || newPackItem.trim();
    if (!text) return;
    const user = auth.currentUser;
    const updated = [...packingItems, { text, checked: false }];
    setPackingItems(updated);
    await update(ref(db, `trips/${user.uid}/${id}`), { packingItems: updated });
    setNewPackItem("");
  };

  const togglePackingItem = async (index) => {
    const user = auth.currentUser;
    const updated = packingItems.map((item, i) =>
      i === index ? { ...item, checked: !item.checked } : item
    );
    setPackingItems(updated);
    await update(ref(db, `trips/${user.uid}/${id}`), { packingItems: updated });
  };

  const removePackingItem = async (index) => {
    const user = auth.currentUser;
    const updated = packingItems.filter((_, i) => i !== index);
    setPackingItems(updated);
    await update(ref(db, `trips/${user.uid}/${id}`), { packingItems: updated });
  };

  // Budget
  const saveTotalBudget = async () => {
    const user = auth.currentUser;
    await update(ref(db, `trips/${user.uid}/${id}`), { totalBudget });
  };

  const addExpense = async () => {
    if (!newExpense.name || !newExpense.amount) return;
    const user = auth.currentUser;
    const updated = [...expenses, {
      ...newExpense,
      category: expenseCategory,
      amount: parseFloat(newExpense.amount)
    }];
    setExpenses(updated);
    await update(ref(db, `trips/${user.uid}/${id}`), { expenses: updated });
    setNewExpense({ name: "", amount: "" });
  };

  const removeExpense = async (index) => {
    const user = auth.currentUser;
    const updated = expenses.filter((_, i) => i !== index);
    setExpenses(updated);
    await update(ref(db, `trips/${user.uid}/${id}`), { expenses: updated });
  };

  const saveTripDate = async (date) => {
    const user = auth.currentUser;
    await update(ref(db, `trips/${user.uid}/${id}`), { tripDate: date });
    calculateCountdown(date);
  };

  const markComplete = async () => {
    const user = auth.currentUser;
    await update(ref(db, `trips/${user.uid}/${id}`), { status: "completed" });
    alert("✅ Trip marked as completed!");
  };

  const totalSpent = expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
  const remaining = parseFloat(totalBudget || 0) - totalSpent;
  const budgetPercent = totalBudget ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;
  const packedCount = packingItems.filter(i => i.checked).length;

  const tabs = [
    { id: "overview", label: "📋 Overview" },
    { id: "planner", label: "📅 Day Planner" },
    { id: "packing", label: "📦 Packing List" },
    { id: "budget", label: "💸 Budget" },
  ];

  if (loading) return (
    <div style={styles.center}>
      <p style={{ fontSize: "18px", color: "#888" }}>⏳ Loading trip...</p>
    </div>
  );

  if (!trip) return (
    <div style={styles.center}>
      <p style={{ fontSize: "18px", color: "#888" }}>❌ Trip not found!</p>
    </div>
  );

  const destinationImages = getDestinationImages(trip.destination);

  return (
    <div style={styles.container}>

      {/* Back Button */}
      <button onClick={() => navigate("/my-trips")} style={styles.backBtn}>
        ← Back to My Trips
      </button>

      {/* Hero Cover */}
      <div style={styles.heroCard}>
        <div style={{
          ...styles.heroBg,
          backgroundImage: `url(${destinationImages[0]})`
        }}>
          <div style={styles.heroOverlay}>
            <div style={styles.heroLeft}>
              <h1 style={styles.heroTitle}>📍 {trip.destination}</h1>
              <p style={styles.heroSub}>
                Created {new Date(trip.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric", month: "long", year: "numeric"
                })}
              </p>
              <span style={{
                ...styles.statusBadge,
                background: trip.status === "completed"
                  ? "linear-gradient(135deg,#27ae60,#2ecc71)"
                  : "linear-gradient(135deg,#3498db,#2980b9)"
              }}>
                {trip.status === "completed" ? "✅ Completed" : "🔵 Upcoming"}
              </span>
            </div>

            {/* Countdown */}
            <div style={styles.countdownBox}>
              {countdown !== null ? (
                <>
                  <p style={styles.countdownNum}>
                    {countdown > 0 ? countdown : countdown === 0 ? "🎉" : "✅"}
                  </p>
                  <p style={styles.countdownLabel}>
                    {countdown > 0 ? "Days to go!" : countdown === 0 ? "Today!" : "Trip done!"}
                  </p>
                </>
              ) : (
                <>
                  <p style={styles.countdownLabel}>Set Trip Date</p>
                  <input
                    type="date"
                    onChange={(e) => saveTripDate(e.target.value)}
                    style={styles.dateInput}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </>
              )}
              {countdown !== null && (
                <input
                  type="date"
                  onChange={(e) => saveTripDate(e.target.value)}
                  style={{ ...styles.dateInput, marginTop: "8px" }}
                  defaultValue={trip.tripDate}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div style={styles.quickStats}>
        <div style={styles.quickStat}>
          <span style={styles.quickStatIcon}>📅</span>
          <div>
            <p style={styles.quickStatVal}>{trip.days} Days</p>
            <p style={styles.quickStatLabel}>Duration</p>
          </div>
        </div>
        <div style={styles.quickStat}>
          <span style={styles.quickStatIcon}>💰</span>
          <div>
            <p style={styles.quickStatVal}>{trip.budget}</p>
            <p style={styles.quickStatLabel}>Budget</p>
          </div>
        </div>
        <div style={styles.quickStat}>
          <span style={styles.quickStatIcon}>👥</span>
          <div>
            <p style={styles.quickStatVal}>{trip.travelWith}</p>
            <p style={styles.quickStatLabel}>Travelling With</p>
          </div>
        </div>
        <div style={styles.quickStat}>
          <span style={styles.quickStatIcon}>📦</span>
          <div>
            <p style={styles.quickStatVal}>{packedCount}/{packingItems.length}</p>
            <p style={styles.quickStatLabel}>Items Packed</p>
          </div>
        </div>
        <div style={styles.quickStat}>
          <span style={styles.quickStatIcon}>💸</span>
          <div>
            <p style={styles.quickStatVal}>
              ₹{totalSpent.toLocaleString()}
            </p>
            <p style={styles.quickStatLabel}>Spent</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...styles.tab,
              borderBottom: activeTab === tab.id ? "3px solid #ff6b35" : "3px solid transparent",
              color: activeTab === tab.id ? "#ff6b35" : "#888",
              fontWeight: activeTab === tab.id ? "700" : "500"
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ===== OVERVIEW TAB ===== */}
      {activeTab === "overview" && (
        <div>
          {/* Destination Photos */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>🖼️ Famous Places in {trip.destination}</h3>
            <div style={styles.photosGrid}>
              {destinationImages.map((url, i) => (
                <div key={i} style={styles.photoWrapper}>
                  <img
                    src={url}
                    alt={`${trip.destination} ${i + 1}`}
                    style={styles.photo}
                    onError={(e) => {
                      e.target.src = DESTINATION_IMAGES.default[0];
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Weather */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>🌤️ Current Weather — {trip.destination}</h3>
            {weatherLoading ? (
              <p style={{ color: "#888" }}>⏳ Fetching weather...</p>
            ) : weather ? (
              <div style={styles.weatherBox}>
                <div style={styles.weatherMain}>
                  <span style={styles.weatherEmoji}>
                    {getWeatherEmoji(weather.weather[0].main)}
                  </span>
                  <div>
                    <p style={styles.weatherTemp}>{Math.round(weather.main.temp)}°C</p>
                    <p style={styles.weatherDesc}>{weather.weather[0].description}</p>
                  </div>
                </div>
                <div style={styles.weatherGrid}>
                  {[
                    { label: "Feels Like", val: `${Math.round(weather.main.feels_like)}°C` },
                    { label: "Humidity", val: `${weather.main.humidity}%` },
                    { label: "Wind", val: `${weather.wind.speed} m/s` },
                    { label: "Condition", val: weather.weather[0].main }
                  ].map((w, i) => (
                    <div key={i} style={styles.weatherDetail}>
                      <p style={styles.weatherDetailLabel}>{w.label}</p>
                      <p style={styles.weatherDetailVal}>{w.val}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p style={{ color: "#aaa" }}>❌ Weather unavailable</p>
            )}
          </div>

          {/* Notes */}
          {trip.notes && (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>📝 Notes</h3>
              <p style={styles.notesText}>{trip.notes}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div style={styles.actionBtns}>
            {trip.status !== "completed" && (
              <button onClick={markComplete} style={styles.completeBtn}>
                ✅ Mark as Completed
              </button>
            )}
            <button onClick={() => navigate("/create-trip")} style={styles.newTripBtn}>
              ➕ Plan New Trip
            </button>
          </div>
        </div>
      )}

      {/* ===== DAY PLANNER TAB ===== */}
      {activeTab === "planner" && (
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>📅 Day wise Activity Planner</h3>
          <p style={styles.cardSubtitle}>Plan your activities for each day of the trip</p>

          {/* Day Selector */}
          <div style={styles.daySelector}>
            {Array.from({ length: parseInt(trip.days) }, (_, i) => i + 1).map(day => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                style={{
                  ...styles.dayBtn,
                  background: selectedDay === day
                    ? "linear-gradient(135deg, #ff6b35, #f7931e)"
                    : "#f0f0f0",
                  color: selectedDay === day ? "#fff" : "#555"
                }}>
                Day {day}
                {activities[`day${day}`]?.length > 0 && (
                  <span style={styles.dayBadge}>
                    {activities[`day${day}`].length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Add Activity */}
          <div style={styles.addRow}>
            <input
              value={newActivity}
              onChange={(e) => setNewActivity(e.target.value)}
              placeholder={`Add activity for Day ${selectedDay}...`}
              style={styles.addInput}
              onKeyPress={(e) => e.key === "Enter" && addActivity()}
            />
            <button onClick={addActivity} style={styles.addBtn}>
              ➕ Add
            </button>
          </div>

          {/* Activities */}
          <div style={styles.listContainer}>
            {(activities[`day${selectedDay}`] || []).length === 0 ? (
              <div style={styles.emptyList}>
                <p style={{ fontSize: "30px" }}>📝</p>
                <p>No activities for Day {selectedDay} yet!</p>
              </div>
            ) : (
              (activities[`day${selectedDay}`] || []).map((activity, i) => (
                <div key={i} style={styles.listItem}>
                  <span style={styles.listIcon}>🎯</span>
                  <span style={styles.listText}>{activity}</span>
                  <button
                    onClick={() => removeActivity(`day${selectedDay}`, i)}
                    style={styles.removeBtn}>✕
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ===== PACKING LIST TAB ===== */}
      {activeTab === "packing" && (
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>📦 Packing List</h3>

          {/* Progress */}
          <div style={styles.progressSection}>
            <div style={styles.progressHeader}>
              <p style={styles.progressText}>
                {packedCount} of {packingItems.length} items packed
              </p>
              <p style={styles.progressPercent}>
                {packingItems.length > 0
                  ? Math.round((packedCount / packingItems.length) * 100)
                  : 0}%
              </p>
            </div>
            <div style={styles.progressBar}>
              <div style={{
                ...styles.progressFill,
                width: `${packingItems.length > 0
                  ? (packedCount / packingItems.length) * 100 : 0}%`,
                background: packedCount === packingItems.length && packingItems.length > 0
                  ? "linear-gradient(90deg, #27ae60, #2ecc71)"
                  : "linear-gradient(90deg, #ff6b35, #f7931e)"
              }} />
            </div>
          </div>

          {/* Add Item */}
          <div style={styles.addRow}>
            <input
              value={newPackItem}
              onChange={(e) => setNewPackItem(e.target.value)}
              placeholder="Add item to pack..."
              style={styles.addInput}
              onKeyPress={(e) => e.key === "Enter" && addPackingItem()}
            />
            <button onClick={() => addPackingItem()} style={styles.addBtn}>
              ➕ Add
            </button>
          </div>

          {/* Suggestions */}
          <p style={styles.suggestLabel}>💡 Quick Add Suggestions</p>
          <div style={styles.suggestions}>
            {PACKING_SUGGESTIONS.default
              .filter(s => !packingItems.find(p => p.text === s))
              .slice(0, 6)
              .map((s, i) => (
                <button
                  key={i}
                  onClick={() => addPackingItem(s)}
                  style={styles.suggestionChip}>
                  {s}
                </button>
              ))}
          </div>

          {/* Packing Items */}
          <div style={styles.listContainer}>
            {packingItems.length === 0 ? (
              <div style={styles.emptyList}>
                <p style={{ fontSize: "30px" }}>📦</p>
                <p>No items added yet! Start adding things to pack.</p>
              </div>
            ) : (
              packingItems.map((item, i) => (
                <div key={i} style={{
                  ...styles.listItem,
                  backgroundColor: item.checked ? "#f0fff4" : "#fafafa",
                  opacity: item.checked ? 0.8 : 1
                }}>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => togglePackingItem(i)}
                    style={styles.checkbox}
                  />
                  <span style={{
                    ...styles.listText,
                    textDecoration: item.checked ? "line-through" : "none",
                    color: item.checked ? "#aaa" : "#333"
                  }}>
                    {item.text}
                  </span>
                  <button
                    onClick={() => removePackingItem(i)}
                    style={styles.removeBtn}>✕
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ===== BUDGET TAB ===== */}
      {activeTab === "budget" && (
        <div>
          {/* Budget Overview */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>💸 Budget Calculator</h3>

            {/* Set Budget */}
            <div style={styles.budgetSetRow}>
              <div style={styles.budgetInputWrapper}>
                <span style={styles.budgetCurrency}>₹</span>
                <input
                  type="number"
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(e.target.value)}
                  placeholder="Set total budget..."
                  style={styles.budgetInput}
                />
              </div>
              <button onClick={saveTotalBudget} style={styles.saveBtn}>
                💾 Save Budget
              </button>
            </div>

            {/* Budget Stats */}
            {totalBudget && (
              <div style={styles.budgetStats}>
                <div style={styles.budgetStat}>
                  <p style={styles.budgetStatLabel}>Total Budget</p>
                  <p style={{ ...styles.budgetStatVal, color: "#3498db" }}>
                    ₹{parseFloat(totalBudget).toLocaleString()}
                  </p>
                </div>
                <div style={styles.budgetStat}>
                  <p style={styles.budgetStatLabel}>Total Spent</p>
                  <p style={{ ...styles.budgetStatVal, color: "#e74c3c" }}>
                    ₹{totalSpent.toLocaleString()}
                  </p>
                </div>
                <div style={styles.budgetStat}>
                  <p style={styles.budgetStatLabel}>Remaining</p>
                  <p style={{
                    ...styles.budgetStatVal,
                    color: remaining >= 0 ? "#27ae60" : "#e74c3c"
                  }}>
                    ₹{Math.abs(remaining).toLocaleString()}
                    {remaining < 0 ? " over!" : " left"}
                  </p>
                </div>
              </div>
            )}

            {/* Progress Bar */}
            {totalBudget && (
              <div style={{ marginBottom: "20px" }}>
                <div style={styles.progressBar}>
                  <div style={{
                    ...styles.progressFill,
                    width: `${budgetPercent}%`,
                    background: budgetPercent > 90
                      ? "linear-gradient(90deg, #e74c3c, #c0392b)"
                      : budgetPercent > 70
                        ? "linear-gradient(90deg, #f39c12, #e67e22)"
                        : "linear-gradient(90deg, #27ae60, #2ecc71)"
                  }} />
                </div>
                <p style={{ fontSize: "12px", color: "#aaa", marginTop: "6px" }}>
                  {budgetPercent.toFixed(1)}% of budget used
                  {budgetPercent > 90 && " ⚠️ Almost over budget!"}
                </p>
              </div>
            )}

            {/* Add Expense */}
            <h4 style={{ fontWeight: "700", color: "#333", marginBottom: "12px" }}>
              ➕ Add Expense
            </h4>
            <div style={styles.expenseRow}>
              <select
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
                style={styles.categorySelect}>
                {["🍔 Food", "🏨 Hotel", "🚗 Transport", "🎭 Activities", "🛍️ Shopping", "💊 Medical", "📱 Other"].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                value={newExpense.name}
                onChange={(e) => setNewExpense({ ...newExpense, name: e.target.value })}
                placeholder="Expense name..."
                style={styles.expenseNameInput}
              />
              <div style={styles.amountWrapper}>
                <span style={styles.budgetCurrency}>₹</span>
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                  placeholder="Amount"
                  style={styles.amountInput}
                />
              </div>
              <button onClick={addExpense} style={styles.addBtn}>
                ➕ Add
              </button>
            </div>

            {/* Expenses List */}
            <div style={styles.listContainer}>
              {expenses.length === 0 ? (
                <div style={styles.emptyList}>
                  <p style={{ fontSize: "30px" }}>💸</p>
                  <p>No expenses added yet!</p>
                </div>
              ) : (
                expenses.map((expense, i) => (
                  <div key={i} style={styles.expenseItem}>
                    <span style={styles.expenseCat}>{expense.category}</span>
                    <span style={styles.expenseName}>{expense.name}</span>
                    <span style={styles.expenseAmount}>
                      ₹{parseFloat(expense.amount).toLocaleString()}
                    </span>
                    <button
                      onClick={() => removeExpense(i)}
                      style={styles.removeBtn}>✕
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Total */}
            {expenses.length > 0 && (
              <div style={styles.totalRow}>
                <span style={styles.totalLabel}>Total Spent</span>
                <span style={styles.totalAmount}>
                  ₹{totalSpent.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

const styles = {
  container: { maxWidth: "850px", margin: "0 auto", padding: "30px 20px" },
  center: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" },
  backBtn: { backgroundColor: "transparent", border: "none", color: "#ff6b35", fontWeight: "700", fontSize: "14px", marginBottom: "20px", cursor: "pointer" },

  // Hero
  heroCard: { borderRadius: "20px", overflow: "hidden", marginBottom: "20px", boxShadow: "0 8px 30px rgba(0,0,0,0.12)" },
  heroBg: { height: "220px", backgroundSize: "cover", backgroundPosition: "center", position: "relative" },
  heroOverlay: { position: "absolute", inset: 0, background: "linear-gradient(135deg,rgba(0,0,0,0.5),rgba(255,107,53,0.3))", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "30px" },
  heroLeft: {},
  heroTitle: { fontSize: "32px", fontWeight: "800", color: "#fff", marginBottom: "6px" },
  heroSub: { color: "rgba(255,255,255,0.8)", fontSize: "13px", marginBottom: "12px" },
  statusBadge: { padding: "6px 16px", borderRadius: "20px", color: "#fff", fontSize: "12px", fontWeight: "700" },

  // Countdown
  countdownBox: { backgroundColor: "rgba(255,255,255,0.15)", backdropFilter: "blur(10px)", borderRadius: "16px", padding: "20px", textAlign: "center", border: "1px solid rgba(255,255,255,0.3)", minWidth: "140px" },
  countdownNum: { fontSize: "42px", fontWeight: "800", color: "#fff", lineHeight: "1" },
  countdownLabel: { color: "rgba(255,255,255,0.9)", fontSize: "13px", fontWeight: "600", marginTop: "4px", marginBottom: "8px" },
  dateInput: { width: "100%", padding: "6px 10px", borderRadius: "8px", border: "none", fontSize: "12px", backgroundColor: "rgba(255,255,255,0.2)", color: "#fff", outline: "none" },

  // Quick Stats
  quickStats: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "12px", marginBottom: "20px" },
  quickStat: { backgroundColor: "#fff", borderRadius: "14px", padding: "16px 12px", display: "flex", alignItems: "center", gap: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" },
  quickStatIcon: { fontSize: "22px" },
  quickStatVal: { fontSize: "15px", fontWeight: "700", color: "#ff6b35" },
  quickStatLabel: { fontSize: "11px", color: "#aaa", marginTop: "2px" },

  // Tabs
  tabs: { display: "flex", gap: "0", marginBottom: "20px", backgroundColor: "#fff", borderRadius: "12px", overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" },
  tab: { flex: 1, padding: "14px 10px", border: "none", backgroundColor: "transparent", fontSize: "13px", cursor: "pointer", transition: "all 0.2s" },

  // Cards
  card: { backgroundColor: "#fff", borderRadius: "16px", padding: "24px", marginBottom: "16px", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" },
  cardTitle: { fontSize: "17px", fontWeight: "700", color: "#1a1a2e", marginBottom: "6px" },
  cardSubtitle: { fontSize: "13px", color: "#aaa", marginBottom: "16px" },

  // Photos
  photosGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" },
  photoWrapper: { borderRadius: "12px", overflow: "hidden", height: "150px" },
  photo: { width: "100%", height: "100%", objectFit: "cover" },

  // Weather
  weatherBox: { display: "flex", flexDirection: "column", gap: "16px" },
  weatherMain: { display: "flex", alignItems: "center", gap: "16px" },
  weatherEmoji: { fontSize: "48px" },
  weatherTemp: { fontSize: "34px", fontWeight: "800", color: "#333" },
  weatherDesc: { color: "#888", fontSize: "14px", textTransform: "capitalize" },
  weatherGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" },
  weatherDetail: { backgroundColor: "#f8f8f8", borderRadius: "10px", padding: "12px", textAlign: "center" },
  weatherDetailLabel: { fontSize: "11px", color: "#aaa", marginBottom: "4px" },
  weatherDetailVal: { fontSize: "14px", fontWeight: "700", color: "#333" },

  // Notes
  notesText: { color: "#555", lineHeight: "1.7", fontSize: "15px", backgroundColor: "#f9f9f9", padding: "14px", borderRadius: "10px" },

  // Action Buttons
  actionBtns: { display: "flex", gap: "12px", marginBottom: "20px" },
  completeBtn: { flex: 1, padding: "13px", background: "linear-gradient(135deg,#27ae60,#2ecc71)", color: "#fff", border: "none", borderRadius: "12px", fontWeight: "700", fontSize: "14px", cursor: "pointer" },
  newTripBtn: { flex: 1, padding: "13px", background: "linear-gradient(135deg,#ff6b35,#f7931e)", color: "#fff", border: "none", borderRadius: "12px", fontWeight: "700", fontSize: "14px", cursor: "pointer" },

  // Day Planner
  daySelector: { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" },
  dayBtn: { padding: "8px 16px", borderRadius: "20px", border: "none", fontWeight: "600", fontSize: "13px", cursor: "pointer", position: "relative" },
  dayBadge: { position: "absolute", top: "-6px", right: "-6px", backgroundColor: "#ff6b35", color: "#fff", borderRadius: "50%", width: "18px", height: "18px", fontSize: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700" },

  // Add Row
  addRow: { display: "flex", gap: "10px", marginBottom: "16px" },
  addInput: { flex: 1, padding: "11px 14px", borderRadius: "10px", border: "2px solid #eee", fontSize: "14px", outline: "none" },
  addBtn: { padding: "11px 18px", background: "linear-gradient(135deg,#ff6b35,#f7931e)", color: "#fff", border: "none", borderRadius: "10px", fontWeight: "700", cursor: "pointer" },

  // List
  listContainer: { display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" },
  listItem: { display: "flex", alignItems: "center", gap: "10px", backgroundColor: "#fafafa", padding: "12px 14px", borderRadius: "10px" },
  listIcon: { fontSize: "16px" },
  listText: { flex: 1, fontSize: "14px", color: "#333" },
  removeBtn: { backgroundColor: "#fff0f0", color: "#e74c3c", border: "none", borderRadius: "6px", padding: "4px 8px", cursor: "pointer", fontSize: "12px", fontWeight: "700" },
  emptyList: { textAlign: "center", padding: "30px", color: "#aaa", fontSize: "14px" },

  // Packing
  progressSection: { marginBottom: "16px" },
  progressHeader: { display: "flex", justifyContent: "space-between", marginBottom: "8px" },
  progressText: { fontSize: "13px", color: "#555", fontWeight: "600" },
  progressPercent: { fontSize: "13px", color: "#ff6b35", fontWeight: "700" },
  progressBar: { height: "8px", backgroundColor: "#f0f0f0", borderRadius: "4px", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: "4px", transition: "width 0.4s ease" },
  suggestLabel: { fontSize: "12px", color: "#aaa", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "10px" },
  suggestions: { display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" },
  suggestionChip: { padding: "6px 14px", backgroundColor: "#fff4f0", color: "#ff6b35", border: "1px solid #ffd4c2", borderRadius: "20px", fontSize: "12px", fontWeight: "600", cursor: "pointer" },
  checkbox: { width: "18px", height: "18px", accentColor: "#ff6b35", cursor: "pointer" },

  // Budget
  budgetSetRow: { display: "flex", gap: "12px", marginBottom: "20px" },
  budgetInputWrapper: { flex: 1, display: "flex", alignItems: "center", border: "2px solid #eee", borderRadius: "10px", padding: "0 12px", backgroundColor: "#fafafa" },
  budgetCurrency: { fontSize: "16px", color: "#888", marginRight: "6px" },
  budgetInput: { flex: 1, padding: "11px 0", border: "none", backgroundColor: "transparent", fontSize: "15px", outline: "none" },
  saveBtn: { padding: "11px 18px", backgroundColor: "#3498db", color: "#fff", border: "none", borderRadius: "10px", fontWeight: "700", cursor: "pointer" },
  budgetStats: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "16px" },
  budgetStat: { backgroundColor: "#f9f9f9", borderRadius: "12px", padding: "16px", textAlign: "center" },
  budgetStatLabel: { fontSize: "12px", color: "#aaa", marginBottom: "6px" },
  budgetStatVal: { fontSize: "20px", fontWeight: "800" },
  expenseRow: { display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" },
  categorySelect: { padding: "11px 12px", borderRadius: "10px", border: "2px solid #eee", fontSize: "13px", outline: "none", backgroundColor: "#fafafa" },
  expenseNameInput: { flex: 1, padding: "11px 14px", borderRadius: "10px", border: "2px solid #eee", fontSize: "14px", outline: "none", minWidth: "120px" },
  amountWrapper: { display: "flex", alignItems: "center", border: "2px solid #eee", borderRadius: "10px", padding: "0 10px", backgroundColor: "#fafafa" },
  amountInput: { width: "90px", padding: "11px 0", border: "none", backgroundColor: "transparent", fontSize: "14px", outline: "none" },
  expenseItem: { display: "flex", alignItems: "center", gap: "10px", backgroundColor: "#fafafa", padding: "12px 14px", borderRadius: "10px" },
  expenseCat: { fontSize: "13px", backgroundColor: "#fff4f0", color: "#ff6b35", padding: "3px 10px", borderRadius: "12px", fontWeight: "600" },
  expenseName: { flex: 1, fontSize: "14px", color: "#333" },
  expenseAmount: { fontSize: "15px", fontWeight: "700", color: "#e74c3c" },
  totalRow: { display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "2px solid #f0f0f0", paddingTop: "14px", marginTop: "8px" },
  totalLabel: { fontSize: "15px", fontWeight: "700", color: "#333" },
  totalAmount: { fontSize: "20px", fontWeight: "800", color: "#e74c3c" }
};

export default ViewTrip;