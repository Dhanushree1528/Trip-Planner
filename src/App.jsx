import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CreateTrip from "./pages/CreateTrip";
import MyTrips from "./pages/MyTrips";
import ViewTrip from "./pages/ViewTrip";
import Navbar from "./components/Navbar";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create-trip" element={<CreateTrip />} />
        <Route path="/my-trips" element={<MyTrips />} />
        <Route path="/view-trip/:id" element={<ViewTrip />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;