
import React from "react";
import {
  UserRound,
  Users,
  CalendarDays,
  UsersRound
} from "lucide-react";

export default function PassengerForm({ passengers = [], onChange }) {

  function updatePassenger(index, field, value) {
    const updated = passengers.map((passenger, i) =>
      i === index
        ? { ...passenger, [field]: value }
        : passenger
    );

    onChange(updated);
  }

  if (!passengers.length) {
    return (
      <div className="passenger-empty">
        <Users size={30} />
        <h3>No passengers added yet</h3>
        <p>
          Please select at least one seat before entering passenger details.
        </p>
      </div>
    );
  }

  return (
    <div className="passenger-form">

      <style>{`
        .passenger-form {
          width: 100%;
          margin: 28px 0;
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .passenger-form-heading {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 4px;
        }

        .passenger-form-heading .heading-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #2563eb;
          background: #eaf1ff;
          border-radius: 14px;
        }

        .passenger-form-heading h2 {
          margin: 0;
          color: #17233c;
          font-size: 21px;
        }

        .passenger-form-heading p {
          margin: 5px 0 0;
          color: #718096;
          font-size: 13px;
        }

        .passenger-card {
          background: linear-gradient(145deg, #ffffff, #f7faff);
          border: 1px solid #dce6f5;
          border-radius: 17px;
          padding: 24px;
          box-shadow: 0 5px 18px rgba(30, 64, 120, 0.07);
          transition: border-color .2s, box-shadow .2s;
        }

        .passenger-card:hover {
          border-color: #91b7f5;
          box-shadow: 0 8px 22px rgba(30, 64, 120, 0.11);
        }

        .passenger-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-bottom: 19px;
          margin-bottom: 20px;
          border-bottom: 1px solid #e7edf6;
        }

        .passenger-avatar {
          width: 43px;
          height: 43px;
          border-radius: 13px;
          background: linear-gradient(135deg, #2563eb, #60a5fa);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .passenger-card-header h3 {
          margin: 0;
          color: #17233c;
          font-size: 17px;
        }

        .passenger-card-header p {
          margin: 4px 0 0;
          color: #8190a5;
          font-size: 12px;
        }

        .passenger-fields-grid {
          display: grid;
          grid-template-columns: 1.5fr 0.8fr 1fr;
          gap: 20px;
        }

        .passenger-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
          min-width: 0;
        }

        .passenger-field label {
          color: #34435b;
          font-size: 13px;
          font-weight: 700;
        }

        .passenger-field input,
        .passenger-field select {
          width: 100%;
          min-height: 48px;
          box-sizing: border-box;
          padding: 12px 14px;
          border: 1px solid #d5deeb;
          border-radius: 10px;
          background: #ffffff;
          color: #17233c;
          font-size: 14px;
          outline: none;
          transition: border-color .2s, box-shadow .2s;
        }

        .passenger-field input:focus,
        .passenger-field select:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, .13);
        }

        .passenger-field input::placeholder {
          color: #a0aec0;
        }

        .passenger-empty {
          padding: 28px;
          margin: 20px 0;
          text-align: center;
          background: #f0f6ff;
          border: 1px dashed #93b4e8;
          border-radius: 14px;
          color: #42618e;
        }

        .passenger-empty h3 {
          margin: 10px 0 6px;
        }

        .passenger-empty p {
          margin: 0;
          font-size: 13px;
        }

        @media (max-width: 700px) {
          .passenger-card {
            padding: 18px;
          }

          .passenger-fields-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
        }
      `}</style>

      <div className="passenger-form-heading">
        <div className="heading-icon">
          <Users size={25} />
        </div>

        <div>
          <h2>Passenger Details</h2>
          <p>Enter the details of everyone travelling.</p>
        </div>
      </div>

      {passengers.map((passenger, index) => (
        <div className="passenger-card" key={index}>

          <div className="passenger-card-header">
            <div className="passenger-avatar">
              <UserRound size={23} />
            </div>

            <div>
              <h3>Passenger {index + 1}</h3>
              <p>Traveller information</p>
            </div>
          </div>

          <div className="passenger-fields-grid">

            <div className="passenger-field">
              <label>Full Name</label>
              <input
                type="text"
                value={passenger.name || ""}
                placeholder="Enter full name"
                onChange={e =>
                  updatePassenger(index, "name", e.target.value)
                }
              />
            </div>

            <div className="passenger-field">
              <label>
                <CalendarDays
                  size={14}
                  style={{ verticalAlign: "middle", marginRight: 5 }}
                />
                Age
              </label>

              <input
                type="number"
                min="1"
                max="120"
                value={passenger.age ?? ""}
                placeholder="Enter age"
                onChange={e =>
                  updatePassenger(index, "age", e.target.value)
                }
              />
            </div>

            <div className="passenger-field">
              <label>
                <UsersRound
                  size={14}
                  style={{ verticalAlign: "middle", marginRight: 5 }}
                />
                Gender
              </label>

              <select
                value={passenger.gender || "male"}
                onChange={e =>
                  updatePassenger(index, "gender", e.target.value)
                }
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

          </div>
        </div>
      ))}

    </div>
  );
}
