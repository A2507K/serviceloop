import { useState, useEffect } from "react";

import {
  CalendarDays,
  Clock,
  MapPin,
  ClipboardList,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LoaderCircle,
  User,
  Phone,
  IndianRupee,
  RefreshCw,
  X,
  AlertTriangle,
} from "lucide-react";

import api from "../api";
import "./ProviderBookings.css";

function ProviderBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");

  const [actionToConfirm, setActionToConfirm] = useState(null);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // FETCH PROVIDER BOOKINGS
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.get("/bookings/my-bookings");

      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message || "Unable to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // OPEN CONFIRMATION MODAL
  const handleAction = (booking, action) => {
    setActionError("");
    setSuccessMessage("");

    setActionToConfirm({ booking, action });
  };

  // CONFIRM BOOKING ACTION
  const confirmAction = async () => {
    if (!actionToConfirm) return;

    const { booking, action } = actionToConfirm;

    try {
      setUpdatingId(booking._id);
      setActionError("");

      const data = await api.patch(
        `/bookings/${booking._id}/${action}`
      );

      const messages = {
        accept: "Booking accepted successfully!",
        reject: "Booking rejected successfully.",
        complete: "Booking marked as completed!",
      };

      setActionToConfirm(null);
      setSuccessMessage(
        data.message || messages[action]
      );

      await fetchBookings();
    } catch (err) {
      setActionError(
        err.message || "Unable to update booking. Please try again."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // FORMAT PRICE
  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
  };

  // STATUS ICON
  const getStatusIcon = (status) => {
    if (status === "Completed") return <CheckCircle2 size={15} />;
    if (status === "Cancelled") return <XCircle size={15} />;
    if (status === "Pending") return <AlertCircle size={15} />;

    return <Clock size={15} />;
  };

  // FILTER BOOKINGS
  const filteredBookings = bookings.filter((booking) => {
    if (activeFilter === "All") return true;

    if (activeFilter === "Upcoming") {
      return ["Pending", "Accepted", "Confirmed"].includes(
        booking.status
      );
    }

    return booking.status === activeFilter;
  });

  const actionDetails = {
    accept: {
      title: "Accept this booking?",
      description: "Are you sure you want to accept this customer booking?",
      button: "Yes, Accept",
      icon: <CheckCircle2 size={28} />,
      className: "accept",
    },
    reject: {
      title: "Reject this booking?",
      description: "Are you sure you want to reject this customer booking?",
      button: "Yes, Reject",
      icon: <XCircle size={28} />,
      className: "reject",
    },
    complete: {
      title: "Complete this booking?",
      description: "Confirm that you have completed this service job.",
      button: "Yes, Complete",
      icon: <CheckCircle2 size={28} />,
      className: "complete",
    },
  };

  const currentAction = actionToConfirm
    ? actionDetails[actionToConfirm.action]
    : null;

  return (
    <div className="provider-bookings-page">
      <div className="provider-bookings-heading">
        <div>
          <p className="eyebrow">PROVIDER MANAGEMENT</p>
          <h1>Booking Requests</h1>
          <p>Manage customer requests and track your service jobs.</p>
        </div>

        <button
          className="provider-refresh-button"
          onClick={fetchBookings}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* SUCCESS MESSAGE */}
      {successMessage && (
        <div className="provider-action-success">
          <CheckCircle2 size={19} />
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <div className="provider-summary-grid">
        <div className="provider-summary-card">
          <span>Total Bookings</span>
          <h2>{bookings.length}</h2>
        </div>

        <div className="provider-summary-card">
          <span>Pending Requests</span>
          <h2>
            {bookings.filter((b) => b.status === "Pending").length}
          </h2>
        </div>

        <div className="provider-summary-card">
          <span>Accepted Jobs</span>
          <h2>
            {
              bookings.filter((b) =>
                ["Accepted", "Confirmed"].includes(b.status)
              ).length
            }
          </h2>
        </div>

        <div className="provider-summary-card">
          <span>Completed Jobs</span>
          <h2>
            {bookings.filter((b) => b.status === "Completed").length}
          </h2>
        </div>
      </div>

      {/* FILTERS */}
      <div className="provider-bookings-section">
        <div className="provider-bookings-header">
          <div>
            <h2>Your Service Bookings</h2>
            <p>Review and manage your customer appointments.</p>
          </div>

          <div className="provider-booking-filters">
            {["All", "Upcoming", "Pending", "Completed", "Cancelled"].map(
              (filter) => (
                <button
                  key={filter}
                  className={activeFilter === filter ? "active" : ""}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              )
            )}
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="provider-bookings-message">
            <LoaderCircle
              className="provider-loading-icon"
              size={28}
            />
            <p>Loading booking requests...</p>
          </div>
        ) : error ? (
          <div className="provider-bookings-message provider-error">
            <AlertCircle size={25} />
            <p>{error}</p>
            <button onClick={fetchBookings}>Try Again</button>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="provider-bookings-message">
            <ClipboardList size={38} />
            <h3>No bookings found</h3>
            <p>Customer booking requests will appear here.</p>
          </div>
        ) : (
          <div className="provider-bookings-list">
            {filteredBookings.map((booking) => (
              <div className="provider-booking-card" key={booking._id}>
                <div className="provider-booking-icon">
                  <ClipboardList size={23} />
                </div>

                <div className="provider-booking-info">
                  <h3>{booking.service}</h3>

                  <p className="provider-customer-name">
                    <User size={15} />
                    {booking.customer?.name || "Customer"}
                  </p>

                  {booking.customer?.phone && (
                    <p className="provider-customer-phone">
                      <Phone size={14} />
                      {booking.customer.phone}
                    </p>
                  )}

                  <div className="provider-booking-details">
                    <span>
                      <CalendarDays size={15} />
                      {formatDate(booking.date)}
                    </span>

                    <span>
                      <Clock size={15} />
                      {booking.time}
                    </span>

                    <span>
                      <MapPin size={15} />
                      {booking.location}
                    </span>
                  </div>

                  {booking.description && (
                    <p className="provider-booking-description">
                      {booking.description}
                    </p>
                  )}

                  <small>
                    Booking ID: {booking.bookingId || booking._id}
                  </small>
                </div>

                <div className="provider-booking-right">
                  <strong className="provider-booking-price">
                    <IndianRupee size={16} />
                    {Number(booking.price || 0).toLocaleString("en-IN")}
                  </strong>

                  <span
                    className={`provider-booking-status ${booking.status.toLowerCase()}`}
                  >
                    {getStatusIcon(booking.status)}
                    {booking.status}
                  </span>

                  {booking.status === "Pending" && (
                    <div className="provider-booking-actions">
                      <button
                        className="provider-accept-button"
                        onClick={() => handleAction(booking, "accept")}
                        disabled={updatingId === booking._id}
                      >
                        <CheckCircle2 size={15} />
                        Accept
                      </button>

                      <button
                        className="provider-reject-button"
                        onClick={() => handleAction(booking, "reject")}
                        disabled={updatingId === booking._id}
                      >
                        <XCircle size={15} />
                        Reject
                      </button>
                    </div>
                  )}

                  {["Accepted", "Confirmed"].includes(booking.status) && (
                    <button
                      className="provider-complete-button"
                      onClick={() => handleAction(booking, "complete")}
                      disabled={updatingId === booking._id}
                    >
                      <CheckCircle2 size={15} />
                      Mark Completed
                    </button>
                  )}

                  {updatingId === booking._id && (
                    <small>Updating booking...</small>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CUSTOM CONFIRMATION MODAL */}
      {actionToConfirm && currentAction && (
        <div
          className="provider-action-overlay"
          onClick={() => {
            if (!updatingId) {
              setActionToConfirm(null);
              setActionError("");
            }
          }}
        >
          <div
            className="provider-action-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="provider-action-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="provider-action-close"
              onClick={() => {
                setActionToConfirm(null);
                setActionError("");
              }}
              disabled={!!updatingId}
            >
              <X size={19} />
            </button>

            <div
              className={`provider-action-icon ${currentAction.className}`}
            >
              {currentAction.icon}
            </div>

            <h2 id="provider-action-title">
              {currentAction.title}
            </h2>

            <p>{currentAction.description}</p>

            <div className="provider-action-details">
              <span>Service</span>
              <strong>{actionToConfirm.booking.service}</strong>

              <span>Booking ID</span>
              <strong>
                {actionToConfirm.booking.bookingId ||
                  actionToConfirm.booking._id}
              </strong>
            </div>

            {actionError && (
              <div className="provider-action-error">
                <AlertCircle size={17} />
                {actionError}
              </div>
            )}

            <div className="provider-action-buttons">
              <button
                className="provider-action-keep"
                onClick={() => {
                  setActionToConfirm(null);
                  setActionError("");
                }}
                disabled={!!updatingId}
              >
                Go Back
              </button>

              <button
                className={`provider-action-confirm ${currentAction.className}`}
                onClick={confirmAction}
                disabled={!!updatingId}
              >
                {updatingId ? (
                  <>
                    <LoaderCircle size={16} />
                    Updating...
                  </>
                ) : (
                  currentAction.button
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProviderBookings;