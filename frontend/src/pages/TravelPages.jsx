
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../services/api";
import DashboardLayout from "../components/DashboardLayout";
import TravelSearch from "../components/TravelSearch";
import ResultCard from "../components/ResultCard";

const config = {
  flights: {
    title: "Find your perfect flight",
    endpoint: "/flights",
    category: "flight"
  },
  buses: {
    title: "Comfortable bus journeys",
    endpoint: "/buses",
    category: "bus"
  },
  trains: {
    title: "Travel across India",
    endpoint: "/trains",
    category: "train"
  },
  hotels: {
    title: "Find your perfect stay",
    endpoint: "/hotels",
    category: "hotel"
  }
};

export function TravelList({ type }) {
  const cfg = config[type];

  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  async function search(params = {}) {
    setLoading(true);
    setError("");

    try {
      const query =
        type === "hotels"
          ? { city: params.city }
          : {
              from: params.from,
              to: params.to
            };

      const { data } = await api.get(cfg.endpoint, {
        params: query
      });

      setItems(data.results || []);
    } catch (e) {
      setError(
        "Could not load results. Make sure the Flask backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    search();
  }, []);

  function select(item) {
    if (type === "hotels") {
      navigate(`/hotels/${item.id}`);
      return;
    }

    const fare = Number(
      item.price ??
      item.fare ??
      item.basePrice ??
      item.amount ??
      0
    );

    const itemName =
      item.airline ||
      item.operator ||
      item.trainName ||
      item.name ||
      item.itemName ||
      "Selected Travel";

    navigate("/checkout", {
      state: {
        ...item,
        category: cfg.category,
        travelId: item.id || item.travelId,
        itemName,
        amount: fare,
        price: fare
      }
    });
  }

  return (
    <DashboardLayout>
      <div className="page-heading">
        <span className="eyebrow">TRAVELGO DISCOVERY</span>

        <h1>{cfg.title}</h1>

        <p>
          Compare options and choose what works for you.
        </p>
      </div>

      <TravelSearch
        hotel={type === "hotels"}
        onSearch={search}
      />

      <div className="results-heading">
        <h2>
          {type === "hotels"
            ? "Popular stays"
            : "Available options"}
        </h2>

        <span>{items.length} options</span>
      </div>

      {loading ? (
        <p className="notice">Loading options…</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : items.length ? (
        <div className="results-list">
          {items.map((item) => (
            <ResultCard
              key={item.id}
              item={item}
              category={cfg.category}
              onSelect={select}
            />
          ))}
        </div>
      ) : (
        <p className="notice">
          No options found. Try another search.
        </p>
      )}
    </DashboardLayout>
  );
}

export function HotelDetails() {
  const { id } = useParams();

  const [hotel, setHotel] = useState(null);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    api
      .get(`/hotels/${id}`)
      .then((r) => setHotel(r.data.hotel))
      .catch(() => setError("Hotel not found."));
  }, [id]);

  function bookRoom(room, roomType, price) {
    navigate("/checkout", {
      state: {
        category: "hotel",
        itemName: hotel.name,
        travelId: hotel.id,
        hotelId: hotel.id,
        hotelName: hotel.name,
        city: hotel.city,

        roomCategory: room.category,
        roomType,
        pricePerNight: Number(price),
        amount: Number(price),
        price: Number(price),

        maxAdults: room.max_adults,
        maxChildren: room.max_children
      }
    });
  }

  if (error) {
    return (
      <DashboardLayout>
        <p className="error-message">{error}</p>
      </DashboardLayout>
    );
  }

  if (!hotel) {
    return (
      <DashboardLayout>
        <p className="notice">Loading hotel…</p>
      </DashboardLayout>
    );
  }

  const roomOptions = hotel.room_options || [];

  return (
    <DashboardLayout>
      <div className="page-heading">
        <span className="eyebrow">HOTEL DETAILS</span>

        <h1>{hotel.name}</h1>

        <p>
          {hotel.city} · {hotel.rating} ★ guest rating
        </p>
      </div>

      {/* Hotel information */}
      <div className="hotel-detail">
        <div className="hotel-photo"></div>

        <div>
          <h2>Make yourself at home</h2>

          <p>{hotel.description}</p>

          <h3>Amenities</h3>

          <div className="amenities">
            {(hotel.amenities || []).map((a) => (
              <span key={a}>{a}</span>
            ))}
          </div>

          <div className="hotel-book-row">
            <strong>
              ₹{Number(hotel.price).toLocaleString("en-IN")}
              <small> / night starting price</small>
            </strong>
          </div>
        </div>
      </div>

      {/* Room selection */}
      <section className="hotel-rooms">
        <div className="page-heading">
          <span className="eyebrow">CHOOSE YOUR STAY</span>

          <h1>Select Your Room</h1>

          <p>
            Choose your preferred room category and AC or Non-AC
            accommodation.
          </p>
        </div>

        {roomOptions.length > 0 ? (
          <div className="hotel-room-grid">
            {roomOptions.map((room) => (
              <article
                className="hotel-room-card"
                key={room.category}
              >
                <h3>{room.category} Room</h3>

                <p>
                  Maximum {room.max_adults} adults
                  {" · "}
                  Maximum {room.max_children} children
                </p>

                <div className="room-prices">
                  <div className="room-price-option">
                    <small>AC ROOM</small>

                    <strong>
                      ₹{Number(room.ac_price).toLocaleString("en-IN")}
                    </strong>

                    <span>Per room / night</span>
                  </div>

                  <div className="room-price-option">
                    <small>NON-AC ROOM</small>

                    <strong>
                      ₹{Number(room.non_ac_price).toLocaleString("en-IN")}
                    </strong>

                    <span>Per room / night</span>
                  </div>
                </div>

                <div className="room-book-actions">
                  <button
                    className="btn"
                    onClick={() =>
                      bookRoom(room, "AC", room.ac_price)
                    }
                  >
                    Book AC
                  </button>

                  <button
                    className="btn btn-ghost"
                    onClick={() =>
                      bookRoom(room, "Non-AC", room.non_ac_price)
                    }
                  >
                    Book Non-AC
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="notice">
            Room options are currently unavailable for this hotel.
          </p>
        )}
      </section>
    </DashboardLayout>
  );
}
