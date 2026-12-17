
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

import { TravelList, HotelDetails } from "./pages/TravelPages";

import {
  Checkout,
  BookingSuccess,
  MyBookings,
  Profile
} from "./pages/BookingPages";

import MyTickets from "./pages/MyTickets";

import { useAuth } from "./context/AuthContext";

function Guard({ children }) {
  const { user } = useAuth();

  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Auth />} />
      <Route path="/register" element={<Auth mode="register" />} />

      <Route
        path="/dashboard"
        element={<Guard><Dashboard /></Guard>}
      />

      <Route path="/flights" element={<TravelList type="flights" />} />
      <Route path="/buses" element={<TravelList type="buses" />} />
      <Route path="/trains" element={<TravelList type="trains" />} />
      <Route path="/hotels" element={<TravelList type="hotels" />} />
      <Route path="/hotels/:id" element={<HotelDetails />} />

      <Route
        path="/checkout"
        element={<Guard><Checkout /></Guard>}
      />

      <Route
        path="/booking-success"
        element={<Guard><BookingSuccess /></Guard>}
      />

      <Route
        path="/bookings"
        element={<Guard><MyBookings /></Guard>}
      />

      <Route
        path="/my-tickets"
        element={<Guard><MyTickets /></Guard>}
      />

      <Route
        path="/profile"
        element={<Guard><Profile /></Guard>}
      />

      <Route
        path="*"
        element={
          <div className="not-found">
            <h1>404</h1>
            <p>Page not found.</p>
            <a href="/">Return home</a>
          </div>
        }
      />

    </Routes>
  );
}
