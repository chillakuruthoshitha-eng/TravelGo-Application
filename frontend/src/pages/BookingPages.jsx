
import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  CheckCircle2,
  Ticket,
  UserCircle
} from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

import FlightBooking from "../components/booking/FlightBooking";
import BusBooking from "../components/booking/BusBooking";
import TrainBooking from "../components/booking/TrainBooking";
import HotelBooking from "../components/booking/HotelBooking";


// CHECKOUT PAGE

export function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const categoryMap = {
    flights: "flight",
    buses: "bus",
    trains: "train",
    hotels: "hotel"
  };

  const category =
    categoryMap[state?.category?.toLowerCase()] ||
    state?.category?.toLowerCase();

  async function confirmBooking(bookingDetails) {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      const { data } = await api.post("/bookings", bookingDetails);

      navigate("/booking-success", {
        state: {
          booking: data.booking
        }
      });

    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Please sign in before booking."
      );
    } finally {
      setBusy(false);
    }
  }

  if (!state) {
    return (
      <DashboardLayout>
        <div className="page-heading">
          <span className="eyebrow">SECURE CHECKOUT</span>
          <h1>Booking summary</h1>
        </div>

        <div className="empty-state">
          No selected trip. Choose a travel option first.
        </div>
      </DashboardLayout>
    );
  }

  const supportedTypes = [
    "flight",
    "bus",
    "train",
    "hotel"
  ];

  const selectedTrain = {
    ...state,
    id: state.id || state.travelId
  };

  return (
    <DashboardLayout>

      <div className="page-heading">
        <span className="eyebrow">SECURE CHECKOUT</span>
        <h1>Complete your booking</h1>
        <p>
          Select your travel details, enter the required information
          and confirm your booking.
        </p>
      </div>

      <div className="checkout-card">

        <div>
          <span className="eyebrow">YOUR SELECTION</span>

          <h2>{state.itemName}</h2>

          <p className="muted">
            {category?.toUpperCase()} booking
          </p>
        </div>

        {error && (
          <p className="error-message">{error}</p>
        )}

        {category === "flight" && (
          <FlightBooking
            initialTravel={state}
            onBookingConfirm={confirmBooking}
            submitting={busy}
          />
        )}

        {category === "bus" && (
          <BusBooking
            initialTravel={state}
            onBookingConfirm={confirmBooking}
            submitting={busy}
          />
        )}

        {category === "train" && (
          <TrainBooking
            train={selectedTrain}
            onBookingConfirm={confirmBooking}
            submitting={busy}
          />
        )}

        {category === "hotel" && (
          <HotelBooking
            initialHotel={state}
            onBookingConfirm={confirmBooking}
            submitting={busy}
          />
        )}

        {!supportedTypes.includes(category) && (
          <div className="empty-state">
            This booking category is not supported here.
          </div>
        )}

        <p className="notice">
          Demo checkout only. No real payment will be collected
          and no external reservation will be made.
        </p>

      </div>

    </DashboardLayout>
  );
}


// BOOKING SUCCESS PAGE

export function BookingSuccess() {
  const { state } = useLocation();
  const booking = state?.booking;

  return (
    <DashboardLayout>

      <div className="success-card">

        <CheckCircle2 size={64} />

        <span className="eyebrow">
          DEMO BOOKING CREATED
        </span>

        <h1>Booking successful!</h1>

        <p>Your demo booking has been recorded.</p>

        {booking && (
          <div className="booking-reference">

            <small>BOOKING REFERENCE</small>

            <strong>{booking.bookingId}</strong>

            <span>{booking.itemName}</span>

            <p>
              Amount: ₹
              {Number(booking.amount).toLocaleString("en-IN")}
            </p>

            <p>Status: {booking.status}</p>

            {booking.seats?.length > 0 && (
              <p>Seats: {booking.seats.join(", ")}</p>
            )}

            {booking.travelClass && (
              <p>Class: {booking.travelClass}</p>
            )}

            {booking.berthPreference && (
              <p>Berth: {booking.berthPreference}</p>
            )}

            {booking.passengers?.map((passenger, index) => (
              <p key={index}>
                Passenger {index + 1}: {passenger.name}
              </p>
            ))}

            {booking.hotel_details && (
              <>
                <p>
                  Room: {booking.hotel_details.roomCategory} -{" "}
                  {booking.hotel_details.roomType}
                </p>

                <p>
                  Check-in: {booking.hotel_details.checkIn}
                </p>

                <p>
                  Check-out: {booking.hotel_details.checkOut}
                </p>
              </>
            )}

          </div>
        )}

        <p className="notice">
          This is a demonstration only, not a real travel
          reservation or payment.
        </p>

        <div className="success-actions">
          <Link className="btn" to="/my-tickets">
            View My Tickets
          </Link>

          <Link className="btn btn-ghost" to="/bookings">
            View My Bookings
          </Link>
        </div>

      </div>

    </DashboardLayout>
  );
}


// MY BOOKINGS PAGE

export function MyBookings() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);

      const { data } = await api.get("/bookings/my");

      setItems(data.results || []);
      setError("");

    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Please sign in to view your bookings."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function cancel(id) {
    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      await api.patch(`/bookings/${id}/cancel`);
      await load();

    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Unable to cancel booking."
      );
    }
  }

  return (
    <DashboardLayout>

      <div className="page-heading">
        <span className="eyebrow">YOUR TRAVEL HISTORY</span>
        <h1>My bookings</h1>
        <p>Keep track of your travel plans.</p>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {loading ? (
        <div className="empty-state">Loading bookings...</div>
      ) : (
        <>
          <div className="results-list">

            {items.map(booking => (
              <article className="result-card" key={booking.id}>

                <div className="result-main">

                  <div className="result-avatar">
                    <Ticket />
                  </div>

                  <div>
                    <h3>{booking.itemName}</h3>

                    <p>
                      {booking.category} · {booking.bookingId}
                    </p>

                    <small>
                      {booking.createdAt
                        ? new Date(booking.createdAt).toLocaleString("en-IN")
                        : "Date unavailable"}
                    </small>
                  </div>

                </div>

                <div className="result-price">

                  <strong>
                    ₹{Number(booking.amount).toLocaleString("en-IN")}
                  </strong>

                  <small>{booking.status}</small>

                  <Link
                    className="btn btn-small"
                    to="/my-tickets"
                  >
                    View Ticket
                  </Link>

                  {booking.status !== "CANCELLED" && (
                    <button
                      className="btn btn-small btn-danger"
                      onClick={() => cancel(booking.id)}
                    >
                      Cancel
                    </button>
                  )}

                </div>

              </article>
            ))}

          </div>

          {!items.length && !error && (
            <div className="empty-state">
              No bookings yet. Your next adventure is waiting.
            </div>
          )}
        </>
      )}

    </DashboardLayout>
  );
}


// PROFILE PAGE

export function Profile() {
  const { user, logout } = useAuth();

  return (
    <DashboardLayout>

      <div className="page-heading">
        <span className="eyebrow">ACCOUNT SETTINGS</span>
        <h1>My profile</h1>
        <p>Manage your TravelGo account.</p>
      </div>

      <div className="profile-card">

        <UserCircle size={48} />

        <div>
          <h2>{user?.name || "Traveller"}</h2>

          <p>
            {user?.email || "Sign in to view your account details"}
          </p>
        </div>

        <button
          className="btn btn-ghost"
          onClick={logout}
        >
          Logout
        </button>

      </div>

    </DashboardLayout>
  );
}

export default Checkout;
