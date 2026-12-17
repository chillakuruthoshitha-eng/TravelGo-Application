
import { useMemo, useState } from "react";

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTomorrow(dateValue) {
  if (!dateValue) return getToday();

  const date = new Date(`${dateValue}T00:00:00`);
  date.setDate(date.getDate() + 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function HotelBooking({
  initialHotel,
  onBookingConfirm,
  submitting
}) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(1);
  const [childrenAges, setChildrenAges] = useState([]);

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");

  const [error, setError] = useState("");

  const maxAdults = Number(initialHotel.maxAdults || 1);
  const maxChildren = Number(initialHotel.maxChildren || 0);
  const pricePerNight = Number(initialHotel.pricePerNight || 0);

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;

    const start = new Date(`${checkIn}T00:00:00`);
    const end = new Date(`${checkOut}T00:00:00`);

    return Math.max(
      0,
      Math.round((end - start) / (1000 * 60 * 60 * 24))
    );
  }, [checkIn, checkOut]);

  const subtotal = pricePerNight * rooms * nights;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + tax;

  function updateChildrenCount(count) {
    const safeCount = Math.max(0, Math.min(20, Number(count) || 0));

    setChildrenAges((previous) => {
      if (safeCount > previous.length) {
        return [
          ...previous,
          ...Array(safeCount - previous.length).fill("")
        ];
      }

      return previous.slice(0, safeCount);
    });
  }

  function updateChildAge(index, value) {
    setChildrenAges((previous) =>
      previous.map((age, i) => (i === index ? value : age))
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!checkIn || !checkOut || nights < 1) {
      setError("Please select valid check-in and check-out dates.");
      return;
    }

    if (checkIn < getToday()) {
      setError("Check-in date cannot be in the past.");
      return;
    }

    if (rooms < 1 || rooms > 10) {
      setError("Select between 1 and 10 rooms.");
      return;
    }

    if (adults < 1) {
      setError("At least one adult is required.");
      return;
    }

    if (adults > maxAdults * rooms) {
      setError(
        `Maximum ${maxAdults * rooms} adults allowed for ${rooms} room(s).`
      );
      return;
    }

    if (childrenAges.length > maxChildren * rooms) {
      setError(
        `Maximum ${maxChildren * rooms} children allowed for ${rooms} room(s).`
      );
      return;
    }

    for (const age of childrenAges) {
      if (age === "" || Number(age) < 0 || Number(age) > 17) {
        setError("Please enter a valid age for every child (0–17).");
        return;
      }
    }

    if (!guestName.trim()) {
      setError("Please enter the primary guest name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\+?[0-9\s-]{10,15}$/.test(guestPhone.trim())) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (total <= 0) {
      setError("Unable to calculate the booking fare.");
      return;
    }

    onBookingConfirm({
      category: "hotel",
      itemName: initialHotel.hotelName,
      hotelId: initialHotel.hotelId,
      travelId: initialHotel.hotelId,

      roomCategory: initialHotel.roomCategory,
      roomType: initialHotel.roomType,

      checkIn,
      checkOut,
      rooms: Number(rooms),
      adults: Number(adults),
      childrenAges: childrenAges.map(Number),

      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: guestPhone.trim(),

      pricePerNight,
      amount: total,

      fareBreakdown: {
        roomSubtotal: subtotal,
        taxRate: 0.05,
        tax,
        total
      }
    });
  }

  return (
    <form className="hotel-booking-form" onSubmit={handleSubmit}>
      <div className="hotel-selection-summary">
        <span className="eyebrow">YOUR ROOM SELECTION</span>

        <h2>{initialHotel.hotelName}</h2>

        <p>
          {initialHotel.city} · {initialHotel.roomCategory} Room ·{" "}
          {initialHotel.roomType}
        </p>

        <strong>
          ₹{pricePerNight.toLocaleString("en-IN")}
          <small> / room / night</small>
        </strong>
      </div>

      <div className="hotel-form-section">
        <h3>Stay Details</h3>

        <div className="hotel-form-grid">
          <label className="hotel-input-field">
            Check-in Date
            <input
              type="date"
              min={getToday()}
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value);

                if (
                  checkOut &&
                  checkOut <= e.target.value
                ) {
                  setCheckOut("");
                }
              }}
              required
            />
          </label>

          <label className="hotel-input-field">
            Check-out Date
            <input
              type="date"
              min={getTomorrow(checkIn)}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              required
            />
          </label>

          <label className="hotel-input-field">
            Number of Rooms
            <input
              type="number"
              min="1"
              max="10"
              value={rooms}
              onChange={(e) =>
                setRooms(Math.max(1, Number(e.target.value) || 1))
              }
              required
            />
          </label>

          <label className="hotel-input-field">
            Number of Adults
            <input
              type="number"
              min="1"
              max={maxAdults * rooms}
              value={adults}
              onChange={(e) =>
                setAdults(Math.max(1, Number(e.target.value) || 1))
              }
              required
            />
            <small>
              Maximum {maxAdults * rooms} adults for selected rooms
            </small>
          </label>

          <label className="hotel-input-field">
            Number of Children
            <input
              type="number"
              min="0"
              max={maxChildren * rooms}
              value={childrenAges.length}
              onChange={(e) => updateChildrenCount(e.target.value)}
            />
            <small>
              Maximum {maxChildren * rooms} children for selected rooms
            </small>
          </label>
        </div>

        {childrenAges.length > 0 && (
          <div className="children-age-section">
            <h3>Children's Ages</h3>

            <div className="hotel-form-grid">
              {childrenAges.map((age, index) => (
                <label
                  className="hotel-input-field"
                  key={index}
                >
                  Child {index + 1} Age
                  <input
                    type="number"
                    min="0"
                    max="17"
                    value={age}
                    placeholder="Age (0–17)"
                    onChange={(e) =>
                      updateChildAge(index, e.target.value)
                    }
                    required
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="hotel-form-section">
        <h3>Primary Guest Details</h3>

        <div className="hotel-form-grid">
          <label className="hotel-input-field">
            Full Name
            <input
              type="text"
              value={guestName}
              placeholder="Enter guest name"
              onChange={(e) => setGuestName(e.target.value)}
              required
            />
          </label>

          <label className="hotel-input-field">
            Email Address
            <input
              type="email"
              value={guestEmail}
              placeholder="Enter email address"
              onChange={(e) => setGuestEmail(e.target.value)}
              required
            />
          </label>

          <label className="hotel-input-field">
            Phone Number
            <input
              type="tel"
              value={guestPhone}
              placeholder="Enter phone number"
              onChange={(e) => setGuestPhone(e.target.value)}
              required
            />
          </label>
        </div>
      </div>

      <div className="hotel-form-section">
        <h3>Fare Summary</h3>

        <div className="hotel-fare-line">
          <span>Room price per night</span>
          <strong>₹{pricePerNight.toLocaleString("en-IN")}</strong>
        </div>

        <div className="hotel-fare-line">
          <span>Rooms × Nights</span>
          <strong>{rooms} × {nights}</strong>
        </div>

        <div className="hotel-fare-line">
          <span>Room Subtotal</span>
          <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
        </div>

        <div className="hotel-fare-line">
          <span>Demo GST (5%)</span>
          <strong>₹{tax.toLocaleString("en-IN")}</strong>
        </div>

        <div className="hotel-fare-total">
          <span>Total Amount</span>
          <strong>₹{total.toLocaleString("en-IN")}</strong>
        </div>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      <button
        type="submit"
        className="btn btn-wide"
        disabled={submitting}
      >
        {submitting ? "Processing..." : "Confirm Hotel Booking"}
      </button>

      <p className="notice">
        Demo booking only. No real payment will be collected.
      </p>
    </form>
  );
}
