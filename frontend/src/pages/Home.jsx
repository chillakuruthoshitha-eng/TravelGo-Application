
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Plane,
  Bus,
  Train,
  Hotel,
  ShieldCheck,
  Headphones,
  BadgeCheck,
  ArrowRightLeft,
  Search,
  CalendarDays,
  Users,
  MapPin
} from "lucide-react";
import Navbar from "../components/Navbar";

const travelOptions = [
  { name: "Flights", icon: Plane, path: "/flights", description: "Book flights across India" },
  { name: "Buses", icon: Bus, path: "/buses", description: "Comfortable bus journeys" },
  { name: "Trains", icon: Train, path: "/trains", description: "Explore railway routes" }
];

export default function Home() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Flights");
  const [from, setFrom] = useState("Hyderabad");
  const [to, setTo] = useState("Bengaluru");
  const [departure, setDeparture] = useState("");
  const [travellers, setTravellers] = useState(1);

  const today = new Date().toISOString().split("T")[0];

  const swapCities = () => {
    setFrom(to);
    setTo(from);
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (!from.trim() || !to.trim()) {
      alert("Please enter both departure and destination cities.");
      return;
    }

    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      alert("Departure and destination cities cannot be the same.");
      return;
    }

    const selectedOption = travelOptions.find(
      (option) => option.name === activeTab
    );

    navigate(selectedOption.path, {
      state: {
        from: from.trim(),
        to: to.trim(),
        departure,
        travellers: Number(travellers)
      }
    });
  };

  return (
    <div className="home-page">
      <Navbar />

      {/* HERO SECTION */}
      <section className="travel-hero">
        <div className="travel-hero-overlay" />

        <div className="travel-hero-content">
          <span className="eyebrow">
            YOUR JOURNEY, OUR PRIORITY
          </span>

          <h1>
            Explore the world.
            <br />
            <span>Travel your way.</span>
          </h1>

          <p>
            Flights, buses and trains — discover your next destination
            and book your journey with TravelGo.
          </p>

          <a href="#travel-search" className="hero-explore-btn">
            Start your journey <ArrowRightLeft size={17} />
          </a>
        </div>

        <div className="hero-bottom-note">
          <span className="pulse-dot" />
          Your next adventure begins here
        </div>
      </section>

      {/* COMBINED SEARCH SECTION */}
      <section className="travel-search-section" id="travel-search">

        <div className="travel-search-heading">
          <span className="eyebrow">PLAN YOUR JOURNEY</span>
          <h2>Where would you like to go?</h2>
          <p>Choose your travel mode and find your perfect journey.</p>
        </div>

        <div className="travel-search-card">

          {/* TRAVEL TABS */}
          <div className="travel-tabs">
            {travelOptions.map((option) => {
              const Icon = option.icon;

              return (
                <button
                  type="button"
                  key={option.name}
                  className={`travel-tab ${
                    activeTab === option.name ? "active" : ""
                  }`}
                  onClick={() => setActiveTab(option.name)}
                >
                  <Icon size={21} />
                  <span>{option.name}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSearch} className="travel-search-form">

            {/* FROM AND TO */}
            <div className="travel-route-fields">

              <div className="travel-input-group">
                <label>
                  <MapPin size={15} /> FROM
                </label>

                <input
                  type="text"
                  placeholder="Departure city"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  required
                />
                <small>Starting point</small>
              </div>

              <button
                type="button"
                className="swap-cities-btn"
                onClick={swapCities}
                title="Swap cities"
              >
                <ArrowRightLeft size={20} />
              </button>

              <div className="travel-input-group">
                <label>
                  <MapPin size={15} /> TO
                </label>

                <input
                  type="text"
                  placeholder="Destination city"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  required
                />
                <small>Where you want to go</small>
              </div>

            </div>

            {/* DATE AND TRAVELLERS */}
            <div className="travel-extra-fields">

              <div className="travel-input-group">
                <label>
                  <CalendarDays size={15} /> DEPARTURE DATE
                </label>

                <input
                  type="date"
                  min={today}
                  value={departure}
                  onChange={(e) => setDeparture(e.target.value)}
                />
                <small>Select your journey date</small>
              </div>

              <div className="travel-input-group">
                <label>
                  <Users size={15} /> TRAVELLERS
                </label>

                <select
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
                    <option key={number} value={number}>
                      {number} {number === 1 ? "Traveller" : "Travellers"}
                    </option>
                  ))}
                </select>

                <small>Number of passengers</small>
              </div>

            </div>

            {/* SEARCH BUTTON */}
            <button type="submit" className="travel-search-button">
              <Search size={19} />
              Search {activeTab}
            </button>

          </form>
        </div>
      </section>

      {/* HOTELS SECTION */}
      <section className="hotel-discover-section">
        <div>
          <span className="eyebrow">COMPLETE YOUR TRIP</span>
          <h2>Looking for a place to stay?</h2>
          <p>
            Discover comfortable stays and find the right hotel
            for your next adventure.
          </p>
        </div>

        <Link to="/hotels" className="hotel-discover-btn">
          <Hotel size={19} />
          Explore Hotels
          <ArrowRightLeft size={16} />
        </Link>
      </section>

      {/* BENEFITS */}
      <section className="travel-benefits">
        <div>
          <ShieldCheck size={29} />
          <h3>Trusted journeys</h3>
          <p>Clear booking details at every step.</p>
        </div>

        <div>
          <BadgeCheck size={29} />
          <h3>Easy booking</h3>
          <p>Choose your preferred travel option.</p>
        </div>

        <div>
          <Headphones size={29} />
          <h3>Here to help</h3>
          <p>A simple and convenient travel experience.</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <b>✈ TravelGo</b>
        <span>Explore. Experience. Book.</span>
        <span>© 2026 TravelGo Demo</span>
      </footer>

    </div>
  );
}
