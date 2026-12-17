
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  Printer,
  ArrowLeft,
  Plane,
  Bus,
  Train,
  UserRound
} from "lucide-react";

import api from "../services/api";
import DashboardLayout from "../components/DashboardLayout";

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadTickets() {
    try {
      setLoading(true);

      const { data } = await api.get("/bookings/my");

      setTickets(data.results || []);
      setError("");
    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Unable to load your tickets."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  function getCategory(ticket) {
    const category = ticket.category?.toLowerCase();

    if (["flight", "flights"].includes(category)) return "flight";
    if (["bus", "buses"].includes(category)) return "bus";
    if (["train", "trains"].includes(category)) return "train";

    return "other";
  }

  function getIcon(category) {
    switch (category) {
      case "flight":
        return <Plane size={24} />;
      case "bus":
        return <Bus size={24} />;
      case "train":
        return <Train size={24} />;
      default:
        return <Ticket size={24} />;
    }
  }

  function formatPrice(amount) {
    return Number(amount || 0).toLocaleString("en-IN");
  }

  function printTicket(id) {
    const selected = document.querySelector(
      `[data-ticket-id="${CSS.escape(String(id))}"]`
    );

    if (!selected) return;

    document.querySelectorAll(".travel-ticket")
      .forEach(el => el.classList.remove("print-selected"));

    selected.classList.add("print-selected");

    window.print();

    selected.classList.remove("print-selected");
  }

  function getTravelName(ticket, category) {
    switch (category) {
      case "flight":
        return ticket.airline || "Flight";

      case "bus":
        return ticket.operator || "Bus";

      case "train":
        return ticket.trainName || "Train";

      default:
        return ticket.itemName || "Travel";
    }
  }

  function getTravelDetails(ticket, category) {
    const details = [];

    if (category === "flight") {
      details.push(
        { label: "Airline", value: ticket.airline },
        { label: "Flight Class", value: ticket.travelClass },
        { label: "Departure", value: ticket.departure },
        { label: "Arrival", value: ticket.arrival },
        { label: "Duration", value: ticket.duration },
        { label: "Stops", value: ticket.stops }
      );
    }

    if (category === "bus") {
      details.push(
        { label: "Bus Operator", value: ticket.operator },
        { label: "Bus Type", value: ticket.type },
        { label: "Travel Class", value: ticket.travelClass },
        { label: "Departure", value: ticket.departure },
        { label: "Arrival", value: ticket.arrival }
      );
    }

    if (category === "train") {
      details.push(
        { label: "Train Name", value: ticket.trainName },
        { label: "Train Number", value: ticket.trainNumber },
        { label: "Travel Class", value: ticket.travelClass },
        { label: "Departure", value: ticket.departure },
        { label: "Arrival", value: ticket.arrival },
        { label: "Duration", value: ticket.duration },
        { label: "Berth Preference", value: ticket.berthPreference }
      );
    }

    if (category === "other") {
      details.push(
        { label: "Travel Details", value: ticket.itemName }
      );
    }

    // Display only relevant, available values.
    return details.filter(item =>
      item.value !== undefined &&
      item.value !== null &&
      String(item.value).trim() !== ""
    );
  }

  return (
    <DashboardLayout>
      <style>{`
        .tickets-page {
          max-width:1100px;
          margin:auto;
          padding-bottom:35px;
          color:var(--text, #17233c);
        }

        .tickets-heading {
          margin-bottom:28px;
        }

        .tickets-heading h1 {
          font-size:30px;
          margin:8px 0;
        }

        .tickets-heading p {
          color:var(--muted, #778398);
        }

        .tickets-list {
          display:grid;
          gap:26px;
        }

        .travel-ticket {
          background:var(--card, #fff);
          border:1px solid var(--border, #e1e7ef);
          border-radius:18px;
          overflow:hidden;
          box-shadow:0 5px 22px rgba(20,40,70,.07);
        }

        .travel-ticket-header {
          padding:20px 24px;
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:15px;
          background:var(--surface, #f3f7fc);
          border-bottom:1px solid var(--border, #e1e7ef);
        }

        .ticket-brand {
          display:flex;
          align-items:center;
          gap:13px;
        }

        .ticket-brand-icon {
          width:48px;
          height:48px;
          display:grid;
          place-items:center;
          background:#2168cf;
          color:white;
          border-radius:13px;
        }

        .ticket-brand h2 {
          font-size:19px;
          margin:0;
        }

        .ticket-brand small {
          display:block;
          color:var(--muted, #778398);
          margin-top:4px;
        }

        .ticket-status {
          padding:8px 14px;
          border-radius:30px;
          font-size:12px;
          font-weight:800;
          background:#dcfce7;
          color:#166534;
        }

        .ticket-status.cancelled {
          background:#fee2e2;
          color:#991b1b;
        }

        .ticket-content {
          padding:24px;
        }

        .ticket-reference {
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:15px;
          flex-wrap:wrap;
          padding:17px 19px;
          background:#edf4ff;
          border:1px dashed #a9c8f3;
          border-radius:12px;
          margin-bottom:25px;
        }

        .ticket-reference small {
          display:block;
          color:#57759e;
          font-size:11px;
          font-weight:700;
          letter-spacing:1px;
          margin-bottom:6px;
        }

        .ticket-reference strong {
          color:#1554a0;
          font-size:23px;
          letter-spacing:1px;
          overflow-wrap:anywhere;
        }

        .ticket-reference .ticket-date {
          color:#57759e;
          font-size:13px;
        }

        .ticket-section-title {
          font-size:15px;
          font-weight:800;
          margin:22px 0 15px;
        }

        .journey-card {
          display:grid;
          grid-template-columns:1fr auto 1fr;
          align-items:center;
          gap:15px;
          padding:24px 18px;
          border:1px solid var(--border, #e1e7ef);
          border-radius:14px;
          text-align:center;
        }

        .journey-place {
          min-width:0;
        }

        .journey-place strong {
          display:block;
          font-size:21px;
          overflow-wrap:anywhere;
        }

        .journey-place small {
          display:block;
          margin-top:6px;
          color:var(--muted, #778398);
        }

        .journey-middle {
          display:flex;
          align-items:center;
          gap:7px;
          color:#2168cf;
        }

        .journey-middle span {
          width:45px;
          height:1px;
          background:#a9c8f3;
        }

        .ticket-info-grid {
          display:grid;
          grid-template-columns:repeat(3,minmax(0,1fr));
          gap:13px;
          margin-top:20px;
        }

        .ticket-info {
          padding:15px;
          border:1px solid var(--border, #e1e7ef);
          border-radius:11px;
          min-width:0;
        }

        .ticket-info small {
          display:block;
          color:var(--muted, #778398);
          font-size:12px;
          margin-bottom:8px;
        }

        .ticket-info strong {
          display:block;
          font-size:14px;
          overflow-wrap:anywhere;
        }

        .passenger-list {
          border:1px solid var(--border, #e1e7ef);
          border-radius:12px;
          overflow:hidden;
        }

        .passenger-item {
          display:flex;
          align-items:center;
          gap:13px;
          padding:15px;
          border-bottom:1px solid var(--border, #e1e7ef);
        }

        .passenger-item:last-child {
          border-bottom:0;
        }

        .passenger-avatar {
          width:40px;
          height:40px;
          border-radius:50%;
          display:grid;
          place-items:center;
          color:#2168cf;
          background:#edf4ff;
          flex-shrink:0;
        }

        .passenger-information {
          flex:1;
          min-width:0;
        }

        .passenger-information strong {
          display:block;
          overflow-wrap:anywhere;
        }

        .passenger-information small {
          display:block;
          margin-top:5px;
          color:var(--muted, #778398);
        }

        .passenger-seat {
          text-align:right;
          font-size:13px;
          font-weight:700;
          color:#2168cf;
        }

        .ticket-payment {
          margin-top:22px;
          padding:19px;
          background:var(--surface, #f3f7fc);
          border-radius:12px;
          display:flex;
          justify-content:space-between;
          align-items:center;
          gap:15px;
        }

        .ticket-payment small {
          display:block;
          color:var(--muted, #778398);
          margin-bottom:6px;
        }

        .ticket-payment strong {
          font-size:24px;
        }

        .ticket-actions {
          display:flex;
          justify-content:flex-end;
          margin-top:20px;
        }

        .ticket-empty {
          text-align:center;
          padding:55px 20px;
          border:1px dashed var(--border, #dce3ed);
          border-radius:15px;
        }

        .ticket-empty svg {
          color:#2168cf;
        }

        @media(max-width:650px) {
          .ticket-content {
            padding:15px;
          }

          .ticket-info-grid {
            grid-template-columns:repeat(2,minmax(0,1fr));
          }

          .journey-place strong {
            font-size:17px;
          }

          .journey-middle span {
            width:15px;
          }

          .ticket-reference strong {
            font-size:19px;
          }
        }

        @media print {
          @page {
            size:A4;
            margin:12mm;
          }

          body * {
            visibility:hidden !important;
          }

          .travel-ticket.print-selected,
          .travel-ticket.print-selected * {
            visibility:visible !important;
          }

          .travel-ticket.print-selected {
            display:block !important;
            position:absolute;
            left:0;
            top:0;
            width:100%;
            box-shadow:none;
            border:1px solid #aaa;
          }

          .no-print {
            display:none !important;
          }
        }
      `}</style>

      <div className="tickets-page">

        <div className="tickets-heading no-print">
          <span className="eyebrow">YOUR TRAVEL DOCUMENTS</span>
          <h1>My Tickets</h1>
          <p>All your confirmed travel bookings in one place.</p>
        </div>

        {loading ? (
          <div className="empty-state">Loading your tickets...</div>
        ) : error ? (
          <div className="empty-state">
            <p className="error-message">{error}</p>
            <button className="btn" onClick={loadTickets}>
              Try Again
            </button>
          </div>
        ) : tickets.length === 0 ? (
          <div className="ticket-empty">
            <Ticket size={50} />
            <h2>No tickets yet</h2>
            <p>Your booked tickets will appear here.</p>
            <Link className="btn" to="/flights">
              Explore Flights
            </Link>
          </div>
        ) : (
          <div className="tickets-list">

            {tickets.map(ticket => {
              const category = getCategory(ticket);
              const travelDetails = getTravelDetails(ticket, category);

              return (
                <article
                  className="travel-ticket"
                  key={ticket.id}
                  data-ticket-id={ticket.id}
                >

                  <div className="travel-ticket-header">

                    <div className="ticket-brand">
                      <div className="ticket-brand-icon">
                        {getIcon(category)}
                      </div>

                      <div>
                        <h2>TravelGo</h2>
                        <small>
                          {category.toUpperCase()} E-TICKET
                        </small>
                      </div>
                    </div>

                    <span className={`ticket-status ${
                      ticket.status === "CANCELLED" ? "cancelled" : ""
                    }`}>
                      {ticket.status || "CONFIRMED"}
                    </span>

                  </div>

                  <div className="ticket-content">

                    <div className="ticket-reference">
                      <div>
                        <small>BOOKING REFERENCE</small>
                        <strong>{ticket.bookingId || ticket.id}</strong>
                      </div>

                      <div className="ticket-date">
                        <small>BOOKED ON</small>
                        {ticket.createdAt
                          ? new Date(ticket.createdAt).toLocaleDateString("en-IN")
                          : "Not available"}
                      </div>
                    </div>

                    <h3 className="ticket-section-title">
                      Journey Information
                    </h3>

                    <div className="journey-card">

                      <div className="journey-place">
                        <strong>{ticket.from || "Journey"}</strong>
                        <small>Departure</small>
                      </div>

                      <div className="journey-middle">
                        <span />
                        {getIcon(category)}
                        <span />
                      </div>

                      <div className="journey-place">
                        <strong>{ticket.to || "Destination"}</strong>
                        <small>Arrival</small>
                      </div>

                    </div>

                    <div className="ticket-info-grid">

                      {travelDetails.map((detail, index) => (
                        <div className="ticket-info" key={index}>
                          <small>{detail.label}</small>
                          <strong>{detail.value}</strong>
                        </div>
                      ))}

                      {category !== "flight" && category !== "bus" && category !== "train" && (
                        <div className="ticket-info">
                          <small>Travel Information</small>
                          <strong>{ticket.itemName || "Not available"}</strong>
                        </div>
                      )}

                      {(category === "flight" || category === "bus") && (
                        <div className="ticket-info">
                          <small>Selected Seats</small>
                          <strong>
                            {ticket.seats?.length
                              ? ticket.seats.join(", ")
                              : "Not assigned"}
                          </strong>
                        </div>
                      )}

                    </div>

                    <h3 className="ticket-section-title">
                      Passenger Details
                    </h3>

                    <div className="passenger-list">

                      {ticket.passengers?.length ? (
                        ticket.passengers.map((passenger, index) => (
                          <div className="passenger-item" key={index}>

                            <div className="passenger-avatar">
                              <UserRound size={20} />
                            </div>

                            <div className="passenger-information">
                              <strong>
                                {passenger.name || `Passenger ${index + 1}`}
                              </strong>

                              <small>
                                Age: {passenger.age || "N/A"} ·
                                {" "}{passenger.gender || "N/A"}
                              </small>
                            </div>

                            {(category === "flight" || category === "bus") && (
                              <div className="passenger-seat">
                                {passenger.seat ||
                                  ticket.seats?.[index] ||
                                  "Seat N/A"}
                              </div>
                            )}

                          </div>
                        ))
                      ) : (
                        <div className="passenger-item">
                          Passenger information unavailable.
                        </div>
                      )}

                    </div>

                    <div className="ticket-payment">
                      <div>
                        <small>Total Booking Amount</small>
                        <strong>₹{formatPrice(ticket.amount)}</strong>
                      </div>

                      <div>
                        <small>Payment Status</small>
                        <strong>
                          {ticket.paymentStatus || "Demo"}
                        </strong>
                      </div>
                    </div>

                    <div className="ticket-actions no-print">
                      <button
                        className="btn"
                        onClick={() => printTicket(ticket.id)}
                      >
                        <Printer size={17} />
                        Print / Save as PDF
                      </button>
                    </div>

                  </div>
                </article>
              );
            })}

          </div>
        )}

        <div className="no-print" style={{ marginTop:25 }}>
          <Link to="/bookings" className="btn btn-ghost">
            <ArrowLeft size={16} />
            Back to My Bookings
          </Link>
        </div>

      </div>
    </DashboardLayout>
  );
}
