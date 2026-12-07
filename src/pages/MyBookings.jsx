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
  X,
  AlertTriangle,
  Star,
  Send,
  MessageSquare,
} from "lucide-react";

import api from "../api";
import "./MyBookings.css";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [cancelError, setCancelError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // REVIEW STATES
  const [reviewForms, setReviewForms] = useState({});
  const [submittingReviewId, setSubmittingReviewId] = useState(null);
  const [reviewErrors, setReviewErrors] = useState({});

  // DISPUTE STATES
  const [disputeForms, setDisputeForms] = useState({});
  const [disputeErrors, setDisputeErrors] = useState({});
  const [submittingDisputeId, setSubmittingDisputeId] = useState(null);

  const [activeDisputeId, setActiveDisputeId] = useState(null);

  const disputeReasons = [
    "Poor Service",
    "Payment Issue",
    "Professional Did Not Arrive",
    "Incomplete Work",
    "Unprofessional Behaviour",
    "Other",
  ];

  // FETCH BOOKINGS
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

  // =====================================
  // REVIEW FUNCTIONS
  // =====================================

  const updateReviewForm = (bookingId, field, value) => {
    setReviewForms((prev) => ({
      ...prev,
      [bookingId]: {
        rating: prev[bookingId]?.rating || 0,
        comment: prev[bookingId]?.comment || "",
        [field]: value,
      },
    }));

    setReviewErrors((prev) => ({
      ...prev,
      [bookingId]: "",
    }));
  };

  const submitReview = async (booking) => {
    const bookingId = booking._id;
    const review = reviewForms[bookingId] || {};

    if (!review.rating) {
      setReviewErrors((prev) => ({
        ...prev,
        [bookingId]: "Please select a star rating.",
      }));
      return;
    }

    if (!review.comment?.trim()) {
      setReviewErrors((prev) => ({
        ...prev,
        [bookingId]: "Please write a review.",
      }));
      return;
    }

    try {
      setSubmittingReviewId(bookingId);

      setReviewErrors((prev) => ({
        ...prev,
        [bookingId]: "",
      }));

      await api.post(`/bookings/${bookingId}/review`, {
        rating: review.rating,
        comment: review.comment.trim(),
      });

      setSuccessMessage("Your review has been submitted successfully!");

      setReviewForms((prev) => ({
        ...prev,
        [bookingId]: {
          rating: 0,
          comment: "",
        },
      }));

      await fetchBookings();
    } catch (err) {
      setReviewErrors((prev) => ({
        ...prev,
        [bookingId]: err.message || "Unable to submit review.",
      }));
    } finally {
      setSubmittingReviewId(null);
    }
  };

  // =====================================
  // DISPUTE FORM FUNCTIONS
  // =====================================

  const updateDisputeForm = (bookingId, field, value) => {
    setDisputeForms((prev) => ({
      ...prev,
      [bookingId]: {
        reason: prev[bookingId]?.reason || "",
        description: prev[bookingId]?.description || "",
        [field]: value,
      },
    }));

    setDisputeErrors((prev) => ({
      ...prev,
      [bookingId]: "",
    }));
  };

  // OPEN DISPUTE FORM
  const openDisputeForm = (bookingId) => {
    setActiveDisputeId(
      activeDisputeId === bookingId ? null : bookingId
    );

    setDisputeErrors((prev) => ({
      ...prev,
      [bookingId]: "",
    }));
  };

  // SUBMIT DISPUTE
  const submitDispute = async (booking) => {
    const bookingId = booking._id;

    const disputeForm = disputeForms[bookingId] || {
      reason: "",
      description: "",
    };

    if (!disputeForm.reason) {
      setDisputeErrors((prev) => ({
        ...prev,
        [bookingId]: "Please select a complaint reason.",
      }));
      return;
    }

    if (!disputeForm.description?.trim()) {
      setDisputeErrors((prev) => ({
        ...prev,
        [bookingId]: "Please describe your issue.",
      }));
      return;
    }

    if (disputeForm.description.trim().length > 2000) {
      setDisputeErrors((prev) => ({
        ...prev,
        [bookingId]: "Description cannot exceed 2000 characters.",
      }));
      return;
    }

    try {
      setSubmittingDisputeId(bookingId);

      setDisputeErrors((prev) => ({
        ...prev,
        [bookingId]: "",
      }));

      await api.post(`/bookings/${bookingId}/dispute`, {
        reason: disputeForm.reason,
        description: disputeForm.description.trim(),
      });

      setActiveDisputeId(null);

      setDisputeForms((prev) => ({
        ...prev,
        [bookingId]: {
          reason: "",
          description: "",
        },
      }));

      setSuccessMessage(
        "Your dispute has been submitted successfully. Our team will review it."
      );

      await fetchBookings();
    } catch (err) {
      setDisputeErrors((prev) => ({
        ...prev,
        [bookingId]: err.message || "Unable to submit dispute.",
      }));
    } finally {
      setSubmittingDisputeId(null);
    }
  };

  // =====================================
  // CANCELLATION FUNCTIONS
  // =====================================

  const handleCancel = (booking) => {
    setCancelError("");
    setSuccessMessage("");
    setBookingToCancel(booking);
  };

  const confirmCancellation = async () => {
    if (!bookingToCancel) return;

    const bookingId = bookingToCancel._id;

    try {
      setCancellingId(bookingId);
      setCancelError("");

      await api.patch(`/bookings/${bookingId}/cancel`);

      setBookingToCancel(null);
      setSuccessMessage("Your booking has been cancelled successfully.");

      await fetchBookings();
    } catch (err) {
      setCancelError(
        err.message || "Unable to cancel booking. Please try again."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================
  // FORMAT PRICE
  // =====================================

  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
  };

  // =====================================
  // STATUS ICON
  // =====================================

  const getStatusIcon = (status) => {
    if (status === "Completed") return <CheckCircle2 size={16} />;
    if (status === "Cancelled") return <XCircle size={16} />;
    if (status === "Pending") return <AlertCircle size={16} />;

    return <Clock size={16} />;
  };

  // =====================================
  // DISPUTE STATUS CLASS
  // =====================================

  const getDisputeStatusClass = (status) => {
    return (status || "Open").toLowerCase().replace(/\s+/g, "-");
  };

  return (
    <div className="bookings-page">

      <div className="page-heading">
        <div>
          <p className="eyebrow">BOOKING MANAGEMENT</p>
          <h1>My Bookings</h1>
          <p>Keep track of your service appointments and requests.</p>
        </div>
      </div>

      {/* SUCCESS MESSAGE */}

      {successMessage && (
        <div className="booking-success-message">
          <CheckCircle2 size={19} />

          <span>{successMessage}</span>

          <button onClick={() => setSuccessMessage("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* BOOKING SUMMARY */}

      <div className="booking-summary-grid">

        <div className="booking-summary-card">
          <span>Total Bookings</span>
          <h2>{bookings.length}</h2>
        </div>

        <div className="booking-summary-card">
          <span>Upcoming</span>

          <h2>
            {
              bookings.filter((b) =>
                ["Pending", "Accepted", "Confirmed"].includes(b.status)
              ).length
            }
          </h2>
        </div>

        <div className="booking-summary-card">
          <span>Completed</span>

          <h2>
            {bookings.filter((b) => b.status === "Completed").length}
          </h2>
        </div>

        <div className="booking-summary-card">
          <span>Cancelled</span>

          <h2>
            {bookings.filter((b) => b.status === "Cancelled").length}
          </h2>
        </div>

      </div>

      {/* APPOINTMENTS */}

      <div className="bookings-list-section">

        <div className="bookings-list-header">
          <div>
            <h2>Recent appointments</h2>
            <p>Your latest service requests.</p>
          </div>
        </div>

        {loading ? (
          <div className="bookings-message">
            <LoaderCircle className="loading-icon" size={28} />
            <p>Loading your bookings...</p>
          </div>
        ) : error ? (
          <div className="bookings-message error-message">
            <AlertCircle size={25} />
            <p>{error}</p>
            <button onClick={fetchBookings}>Try Again</button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bookings-message">
            <ClipboardList size={35} />
            <h3>No bookings yet</h3>
            <p>Your service appointments will appear here.</p>
          </div>
        ) : (
          <div className="bookings-list">

            {bookings.map((booking) => {
              const reviewSubmitted = !!booking.review?.submittedAt;

              const reviewForm = reviewForms[booking._id] || {
                rating: 0,
                comment: "",
              };

              const disputeForm = disputeForms[booking._id] || {
                reason: "",
                description: "",
              };

              const disputeReported =
                booking.dispute?.isReported === true;

              const canReportDispute = [
                "Accepted",
                "Confirmed",
                "Completed",
              ].includes(booking.status);

              return (
                <div className="booking-card" key={booking._id}>

                  <div className="booking-icon">
                    <ClipboardList size={22} />
                  </div>

                  <div className="booking-main-info">

                    <h3>{booking.service}</h3>

                    <p>
                      Provider: {booking.professional?.name || "Not available"}
                    </p>

                    <div className="booking-details">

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

                    <small className="booking-reference">
                      Booking ID: {booking.bookingId || booking._id}
                    </small>

                  </div>

                  <div className="booking-right-info">

                    <strong className="booking-price">
                      {formatPrice(booking.price)}
                    </strong>

                    <span
                      className={`booking-status ${booking.status.toLowerCase()}`}
                    >
                      {getStatusIcon(booking.status)}
                      {booking.status}
                    </span>

                    {!["Completed", "Cancelled"].includes(booking.status) && (
                      <button
                        className="booking-details-button cancel-booking-button"
                        onClick={() => handleCancel(booking)}
                        disabled={cancellingId === booking._id}
                      >
                        Cancel Booking
                      </button>
                    )}

                  </div>

                  {/* =====================================
                      CUSTOMER DISPUTE SECTION
                  ===================================== */}

                  {disputeReported ? (
                    <div className="customer-dispute-section">

                      <div className="customer-dispute-header">

                        <div>
                          <h4>
                            <AlertTriangle size={18} />
                            Dispute Reported
                          </h4>

                          <p>
                            Your complaint has been submitted to our team.
                          </p>
                        </div>

                        <span
                          className={`customer-dispute-status ${getDisputeStatusClass(
                            booking.dispute.status
                          )}`}
                        >
                          {booking.dispute.status || "Open"}
                        </span>

                      </div>

                      <div className="customer-dispute-information">

                        <strong>
                          {booking.dispute.reason}
                        </strong>

                        <p>
                          {booking.dispute.description}
                        </p>

                      </div>

                      {booking.dispute.adminResponse && (
                        <div className="customer-admin-response">

                          <h5>
                            <MessageSquare size={16} />
                            Admin Response
                          </h5>

                          <p>{booking.dispute.adminResponse}</p>

                        </div>
                      )}

                    </div>
                  ) : (
                    canReportDispute && (
                      <div className="customer-dispute-section">

                        <button
                          type="button"
                          className="report-dispute-button"
                          onClick={() => openDisputeForm(booking._id)}
                        >
                          <AlertTriangle size={17} />

                          Report a Dispute
                        </button>

                        {activeDisputeId === booking._id && (
                          <div className="customer-dispute-form">

                            <div className="customer-dispute-form-heading">
                              <h4>Report a Booking Issue</h4>

                              <p>
                                Tell us what went wrong. Our admin team
                                will review your complaint.
                              </p>
                            </div>

                            <label>
                              Complaint Reason
                            </label>

                            <select
                              value={disputeForm.reason}
                              onChange={(e) =>
                                updateDisputeForm(
                                  booking._id,
                                  "reason",
                                  e.target.value
                                )
                              }
                            >
                              <option value="">
                                Select a reason
                              </option>

                              {disputeReasons.map((reason) => (
                                <option key={reason} value={reason}>
                                  {reason}
                                </option>
                              ))}
                            </select>

                            <label>
                              Describe Your Issue
                            </label>

                            <textarea
                              rows="4"
                              maxLength={2000}
                              placeholder="Explain what happened with this booking..."
                              value={disputeForm.description}
                              onChange={(e) =>
                                updateDisputeForm(
                                  booking._id,
                                  "description",
                                  e.target.value
                                )
                              }
                            />

                            <div className="customer-dispute-form-footer">

                              <small>
                                {disputeForm.description.length}/2000
                                characters
                              </small>

                              <div className="customer-dispute-form-buttons">

                                <button
                                  type="button"
                                  className="customer-dispute-cancel"
                                  onClick={() =>
                                    setActiveDisputeId(null)
                                  }
                                  disabled={
                                    submittingDisputeId === booking._id
                                  }
                                >
                                  Cancel
                                </button>

                                <button
                                  type="button"
                                  className="customer-dispute-submit"
                                  onClick={() => submitDispute(booking)}
                                  disabled={
                                    submittingDisputeId === booking._id
                                  }
                                >
                                  {submittingDisputeId === booking._id ? (
                                    <>
                                      <LoaderCircle
                                        size={16}
                                        className="loading-icon"
                                      />
                                      Submitting...
                                    </>
                                  ) : (
                                    <>
                                      <Send size={16} />
                                      Submit Dispute
                                    </>
                                  )}
                                </button>

                              </div>

                            </div>

                            {disputeErrors[booking._id] && (
                              <div className="customer-dispute-error">
                                <AlertCircle size={16} />
                                {disputeErrors[booking._id]}
                              </div>
                            )}

                          </div>
                        )}

                      </div>
                    )
                  )}

                  {/* =====================================
                      REVIEW SECTION
                  ===================================== */}

                  {booking.status === "Completed" && (
                    <div className="booking-review-section">

                      {reviewSubmitted ? (
                        <div className="review-submitted">

                          <CheckCircle2 size={19} />

                          <div>
                            <strong>Review Submitted</strong>

                            <p>
                              You rated this professional{" "}
                              {booking.review.rating}/5 stars.
                            </p>
                          </div>

                        </div>
                      ) : (
                        <>

                          <div className="review-heading">
                            <h4>Rate Your Experience</h4>

                            <p>
                              How was your experience with this professional?
                            </p>
                          </div>

                          <div
                            className="review-stars"
                            role="group"
                            aria-label="Select a rating from 1 to 5 stars"
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                type="button"
                                key={star}
                                className={
                                  star <= reviewForm.rating
                                    ? "review-star active"
                                    : "review-star"
                                }
                                onClick={() =>
                                  updateReviewForm(
                                    booking._id,
                                    "rating",
                                    star
                                  )
                                }
                                aria-label={`${star} star${
                                  star > 1 ? "s" : ""
                                }`}
                              >
                                <Star
                                  size={27}
                                  fill={
                                    star <= reviewForm.rating
                                      ? "currentColor"
                                      : "none"
                                  }
                                />
                              </button>
                            ))}
                          </div>

                          <textarea
                            className="review-comment-input"
                            placeholder="Write about your experience..."
                            maxLength={1000}
                            value={reviewForm.comment}
                            onChange={(e) =>
                              updateReviewForm(
                                booking._id,
                                "comment",
                                e.target.value
                              )
                            }
                          />

                          <div className="review-form-footer">

                            <small>
                              {reviewForm.comment.length}/1000 characters
                            </small>

                            <button
                              className="submit-review-button"
                              onClick={() => submitReview(booking)}
                              disabled={
                                submittingReviewId === booking._id
                              }
                            >
                              {submittingReviewId === booking._id ? (
                                <>
                                  <LoaderCircle
                                    size={16}
                                    className="loading-icon"
                                  />
                                  Submitting...
                                </>
                              ) : (
                                <>
                                  <Send size={16} />
                                  Submit Review
                                </>
                              )}
                            </button>

                          </div>

                          {reviewErrors[booking._id] && (
                            <div className="review-error">
                              <AlertCircle size={16} />
                              {reviewErrors[booking._id]}
                            </div>
                          )}

                        </>
                      )}

                    </div>
                  )}

                </div>
              );
            })}

          </div>
        )}

      </div>

      {/* =====================================
          CANCELLATION MODAL
      ===================================== */}

      {bookingToCancel && (
        <div
          className="cancel-modal-overlay"
          onClick={() => {
            if (!cancellingId) {
              setBookingToCancel(null);
              setCancelError("");
            }
          }}
        >
          <div
            className="cancel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-modal-title"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="cancel-modal-close"
              onClick={() => {
                setBookingToCancel(null);
                setCancelError("");
              }}
              disabled={!!cancellingId}
            >
              <X size={19} />
            </button>

            <div className="cancel-modal-icon">
              <AlertTriangle size={29} />
            </div>

            <h2 id="cancel-modal-title">
              Cancel this booking?
            </h2>

            <p>
              Are you sure you want to cancel your{" "}
              <strong>{bookingToCancel.service}</strong> booking?
            </p>

            <div className="cancel-modal-details">
              <span>Booking ID</span>

              <strong>
                {bookingToCancel.bookingId || bookingToCancel._id}
              </strong>
            </div>

            {cancelError && (
              <div className="cancel-modal-error">
                <AlertCircle size={17} />
                {cancelError}
              </div>
            )}

            <div className="cancel-modal-actions">

              <button
                className="keep-booking-button"
                onClick={() => {
                  setBookingToCancel(null);
                  setCancelError("");
                }}
                disabled={!!cancellingId}
              >
                Keep Booking
              </button>

              <button
                className="confirm-cancel-button"
                onClick={confirmCancellation}
                disabled={!!cancellingId}
              >
                {cancellingId ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="loading-icon"
                    />
                    Cancelling...
                  </>
                ) : (
                  "Yes, Cancel Booking"
                )}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default MyBookings;