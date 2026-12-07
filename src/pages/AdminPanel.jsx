import { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  Wrench,
  ShieldCheck,
  ShieldAlert,
  ClipboardList,
  Clock,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  LayoutDashboard,
  Search,
  Check,
  X,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  IndianRupee,
  AlertTriangle,
  MessageSquare,
  FileText,
} from "lucide-react";

import api from "../api";
import "./AdminPanel.css";

function AdminPanel() {
  const [activeTab, setActiveTab] = useState("dashboard");

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCustomers: 0,
    totalProviders: 0,
    verifiedProviders: 0,
    pendingProviders: 0,
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
  });

  const [users, setUsers] = useState([]);
  const [providers, setProviders] = useState([]);
  const [bookings, setBookings] = useState([]);

  // DISPUTE STATE
  const [disputes, setDisputes] = useState([]);

  const [disputeSummary, setDisputeSummary] = useState({
    total: 0,
    open: 0,
    underReview: 0,
    resolved: 0,
    rejected: 0,
  });

  const [disputeResponses, setDisputeResponses] = useState({});

  const [loading, setLoading] = useState(true);
  const [sectionLoading, setSectionLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [updatingId, setUpdatingId] = useState("");

  // =====================================
  // DASHBOARD STATISTICS
  // =====================================

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.get("/admin/stats");

      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      setError(err.message || "Unable to load statistics.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // FETCH USERS
  // =====================================

  const fetchUsers = async () => {
    try {
      setSectionLoading(true);
      setError("");

      const data = await api.get("/admin/users");
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message || "Unable to load users.");
    } finally {
      setSectionLoading(false);
    }
  };

  // =====================================
  // FETCH PROVIDERS
  // =====================================

  const fetchProviders = async () => {
    try {
      setSectionLoading(true);
      setError("");

      const data = await api.get("/admin/providers");
      setProviders(data.providers || []);
    } catch (err) {
      setError(err.message || "Unable to load providers.");
    } finally {
      setSectionLoading(false);
    }
  };

  // =====================================
  // FETCH BOOKINGS
  // =====================================

  const fetchBookings = async () => {
    try {
      setSectionLoading(true);
      setError("");

      const data = await api.get("/admin/bookings");
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message || "Unable to load bookings.");
    } finally {
      setSectionLoading(false);
    }
  };

  // =====================================
  // FETCH DISPUTES
  // =====================================

  const fetchDisputes = async () => {
    try {
      setSectionLoading(true);
      setError("");

      const data = await api.get("/admin/disputes");

      setDisputes(data.disputes || []);

      setDisputeSummary(
        data.summary || {
          total: 0,
          open: 0,
          underReview: 0,
          resolved: 0,
          rejected: 0,
        }
      );
    } catch (err) {
      setError(err.message || "Unable to load disputes.");
    } finally {
      setSectionLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // =====================================
  // CHANGE TAB
  // =====================================

  const changeTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
    setError("");

    if (tab === "dashboard") fetchStats();
    if (tab === "users") fetchUsers();
    if (tab === "providers") fetchProviders();
    if (tab === "bookings") fetchBookings();
    if (tab === "disputes") fetchDisputes();
  };

  // =====================================
  // REFRESH CURRENT TAB
  // =====================================

  const refreshCurrentTab = () => {
    if (activeTab === "dashboard") fetchStats();
    if (activeTab === "users") fetchUsers();
    if (activeTab === "providers") fetchProviders();
    if (activeTab === "bookings") fetchBookings();
    if (activeTab === "disputes") fetchDisputes();
  };

  // =====================================
  // VERIFY / REJECT PROVIDER
  // =====================================

  const updateVerification = async (providerId, verified) => {
    try {
      setUpdatingId(providerId);
      setError("");

      await api.patch(
        `/admin/providers/${providerId}/verification`,
        { verified }
      );

      await fetchProviders();
      await fetchStats();
    } catch (err) {
      setError(err.message || "Unable to update provider.");
    } finally {
      setUpdatingId("");
    }
  };

  // =====================================
  // UPDATE BOOKING STATUS
  // =====================================

  const updateBookingStatus = async (bookingId, status) => {
    try {
      setUpdatingId(bookingId);
      setError("");

      await api.patch(`/admin/bookings/${bookingId}/status`, {
        status,
      });

      await fetchBookings();
      await fetchStats();
    } catch (err) {
      setError(err.message || "Unable to update booking.");
    } finally {
      setUpdatingId("");
    }
  };

  // =====================================
  // UPDATE DISPUTE
  // =====================================

  const updateDispute = async (bookingId, status) => {
    const adminResponse =
      disputeResponses[bookingId]?.trim() || "";

    if (
      ["Resolved", "Rejected"].includes(status) &&
      !adminResponse
    ) {
      setError(
        "Please enter an admin response before closing a dispute."
      );
      return;
    }

    try {
      setUpdatingId(bookingId);
      setError("");

      await api.patch(`/admin/disputes/${bookingId}`, {
        status,
        adminResponse,
      });

      await fetchDisputes();
    } catch (err) {
      setError(err.message || "Unable to update dispute.");
    } finally {
      setUpdatingId("");
    }
  };

  // =====================================
  // STATISTICS CARDS
  // =====================================

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "blue",
      description: "All registered accounts",
    },
    {
      title: "Customers",
      value: stats.totalCustomers,
      icon: UserRound,
      color: "purple",
      description: "Registered customers",
    },
    {
      title: "Total Providers",
      value: stats.totalProviders,
      icon: Wrench,
      color: "orange",
      description: "Service professionals",
    },
    {
      title: "Verified Providers",
      value: stats.verifiedProviders,
      icon: ShieldCheck,
      color: "green",
      description: "Approved professionals",
    },
    {
      title: "Pending Verification",
      value: stats.pendingProviders,
      icon: ShieldAlert,
      color: "red",
      description: "Awaiting approval",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings,
      icon: ClipboardList,
      color: "teal",
      description: "All service bookings",
    },
    {
      title: "Pending Bookings",
      value: stats.pendingBookings,
      icon: Clock,
      color: "yellow",
      description: "Awaiting action",
    },
    {
      title: "Completed Bookings",
      value: stats.completedBookings,
      icon: CheckCircle2,
      color: "green",
      description: "Successfully completed",
    },
  ];

  // =====================================
  // SEARCH FILTERS
  // =====================================

  const filteredUsers = users.filter((user) => {
    const value = search.toLowerCase();

    return (
      user.name?.toLowerCase().includes(value) ||
      user.email?.toLowerCase().includes(value) ||
      user.role?.toLowerCase().includes(value)
    );
  });

  const filteredProviders = providers.filter((provider) => {
    const value = search.toLowerCase();

    return (
      provider.name?.toLowerCase().includes(value) ||
      provider.email?.toLowerCase().includes(value) ||
      provider.profession?.toLowerCase().includes(value) ||
      provider.location?.toLowerCase().includes(value)
    );
  });

  const filteredBookings = bookings.filter((booking) => {
    const value = search.toLowerCase();

    return (
      booking.bookingId?.toLowerCase().includes(value) ||
      booking.customer?.name?.toLowerCase().includes(value) ||
      booking.professional?.name?.toLowerCase().includes(value) ||
      booking.status?.toLowerCase().includes(value) ||
      booking.service?.toLowerCase().includes(value)
    );
  });

  const filteredDisputes = disputes.filter((booking) => {
    const value = search.toLowerCase();

    return (
      booking.bookingId?.toLowerCase().includes(value) ||
      booking.customer?.name?.toLowerCase().includes(value) ||
      booking.professional?.name?.toLowerCase().includes(value) ||
      booking.dispute?.reason?.toLowerCase().includes(value) ||
      booking.dispute?.status?.toLowerCase().includes(value) ||
      booking.service?.toLowerCase().includes(value)
    );
  });

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================
  // SEARCH COMPONENT
  // =====================================

  const renderSearch = (placeholder) => (
    <div className="admin-search">
      <Search size={19} />

      <input
        type="text"
        placeholder={placeholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
    </div>
  );

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="admin-page">

      {/* HEADER */}

      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">
            ADMINISTRATION
          </span>

          <h1>Admin Dashboard</h1>

          <p>
            Monitor and manage your ServiceLoop platform.
          </p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={refreshCurrentTab}
          disabled={loading || sectionLoading}
        >
          <RefreshCw
            size={17}
            className={
              loading || sectionLoading ? "refresh-spin" : ""
            }
          />

          Refresh
        </button>
      </div>

      {/* NAVIGATION */}

      <div className="admin-tabs">

        <button
          className={activeTab === "dashboard" ? "active" : ""}
          onClick={() => changeTab("dashboard")}
        >
          <LayoutDashboard size={18} />
          Dashboard
        </button>

        <button
          className={activeTab === "users" ? "active" : ""}
          onClick={() => changeTab("users")}
        >
          <Users size={18} />
          Users
        </button>

        <button
          className={activeTab === "providers" ? "active" : ""}
          onClick={() => changeTab("providers")}
        >
          <Wrench size={18} />
          Providers
        </button>

        <button
          className={activeTab === "bookings" ? "active" : ""}
          onClick={() => changeTab("bookings")}
        >
          <ClipboardList size={18} />
          Bookings
        </button>

        <button
          className={activeTab === "disputes" ? "active" : ""}
          onClick={() => changeTab("disputes")}
        >
          <AlertTriangle size={18} />
          Disputes

          {disputeSummary.open > 0 && (
            <span className="admin-dispute-badge">
              {disputeSummary.open}
            </span>
          )}
        </button>

      </div>

      {/* ERROR */}

      {error && (
        <div className="admin-error">
          <AlertCircle size={19} />

          <span>{error}</span>

          <button onClick={() => setError("")}>
            Dismiss
          </button>
        </div>
      )}

      {/* DASHBOARD */}

      {activeTab === "dashboard" && (
        <>
          <div className="admin-welcome-card">
            <div>
              <span>PLATFORM OVERVIEW</span>

              <h2>Welcome to ServiceLoop Admin</h2>

              <p>
                Manage users, service providers and bookings
                from one place.
              </p>
            </div>

            <div className="admin-welcome-icon">
              <ShieldCheck size={45} />
            </div>
          </div>

          <div className="admin-section-heading">
            <div>
              <h2>Platform Statistics</h2>

              <p>Live information from your database</p>
            </div>
          </div>

          {loading ? (
            <div className="admin-loading">
              <RefreshCw
                size={25}
                className="refresh-spin"
              />

              <p>Loading dashboard statistics...</p>
            </div>
          ) : (
            <div className="admin-stats-grid">
              {statCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    className="admin-stat-card"
                    key={card.title}
                  >
                    <div className={`admin-stat-icon ${card.color}`}>
                      <Icon size={23} />
                    </div>

                    <div className="admin-stat-info">
                      <p>{card.title}</p>

                      <h3>{card.value}</h3>

                      <span>{card.description}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="admin-footer-note">
            <ShieldCheck size={19} />

            <span>
              ServiceLoop Administration · Dashboard data is
              fetched from MongoDB.
            </span>
          </div>
        </>
      )}

      {/* USER MANAGEMENT */}

      {activeTab === "users" && (
        <div className="admin-content-section">
          <div className="admin-section-heading">
            <div>
              <h2>User Management</h2>

              <p>
                View all registered ServiceLoop accounts.
              </p>
            </div>

            <span className="admin-count">
              {users.length} Users
            </span>
          </div>

          {renderSearch("Search by name, email or role...")}

          {sectionLoading ? (
            <div className="admin-loading">
              <RefreshCw className="refresh-spin" />
              <p>Loading users...</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div className="admin-user-cell">
                          <div className="admin-avatar">
                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                          </div>

                          <strong>{user.name}</strong>
                        </div>
                      </td>

                      <td>{user.email}</td>

                      <td>{user.phone || "Not provided"}</td>

                      <td>
                        <span className={`admin-role ${user.role}`}>
                          {user.role}
                        </span>
                      </td>

                      <td>{formatDate(user.createdAt)}</td>
                    </tr>
                  ))}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="5" className="admin-empty">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PROVIDER MANAGEMENT */}

      {activeTab === "providers" && (
        <div className="admin-content-section">
          <div className="admin-section-heading">
            <div>
              <h2>Provider Verification</h2>

              <p>
                Review and manage service professionals.
              </p>
            </div>

            <span className="admin-count">
              {providers.length} Providers
            </span>
          </div>

          {renderSearch(
            "Search providers by name, profession or location..."
          )}

          {sectionLoading ? (
            <div className="admin-loading">
              <RefreshCw className="refresh-spin" />
              <p>Loading providers...</p>
            </div>
          ) : (
            <div className="admin-provider-grid">
              {filteredProviders.map((provider) => (
                <div
                  className="admin-provider-card"
                  key={provider._id}
                >
                  <div className="admin-provider-top">
                    <div className="admin-avatar large">
                      {provider.name?.charAt(0)?.toUpperCase() || "P"}
                    </div>

                    <span
                      className={`admin-verification ${
                        provider.verified ? "verified" : "pending"
                      }`}
                    >
                      {provider.verified ? "Verified" : "Pending"}
                    </span>
                  </div>

                  <h3>{provider.name}</h3>

                  <p className="admin-profession">
                    {provider.profession || "Service Provider"}
                  </p>

                  <div className="admin-provider-details">
                    <p>
                      <Mail size={15} />
                      {provider.email}
                    </p>

                    <p>
                      <Phone size={15} />
                      {provider.phone || "Not provided"}
                    </p>

                    <p>
                      <MapPin size={15} />
                      {provider.location ||
                        provider.address ||
                        "Not provided"}
                    </p>

                    <p>
                      <Wrench size={15} />
                      {provider.experience || 0} years experience
                    </p>
                  </div>

                  <div className="admin-provider-actions">
                    {provider.verified ? (
                      <button
                        className="admin-reject-btn"
                        disabled={updatingId === provider._id}
                        onClick={() =>
                          updateVerification(provider._id, false)
                        }
                      >
                        <X size={16} />
                        Remove Verification
                      </button>
                    ) : (
                      <button
                        className="admin-verify-btn"
                        disabled={updatingId === provider._id}
                        onClick={() =>
                          updateVerification(provider._id, true)
                        }
                      >
                        {updatingId === provider._id ? (
                          <RefreshCw
                            size={16}
                            className="refresh-spin"
                          />
                        ) : (
                          <Check size={16} />
                        )}

                        Verify Provider
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {filteredProviders.length === 0 && (
                <div className="admin-empty-card">
                  No service providers found.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* BOOKING MANAGEMENT */}

      {activeTab === "bookings" && (
        <div className="admin-content-section">
          <div className="admin-section-heading">
            <div>
              <h2>Booking Management</h2>

              <p>
                Monitor and update all service bookings.
              </p>
            </div>

            <span className="admin-count">
              {bookings.length} Bookings
            </span>
          </div>

          {renderSearch(
            "Search by booking ID, customer or service..."
          )}

          {sectionLoading ? (
            <div className="admin-loading">
              <RefreshCw className="refresh-spin" />
              <p>Loading bookings...</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Customer</th>
                    <th>Provider</th>
                    <th>Service</th>
                    <th>Date</th>
                    <th>Price</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td>
                        <strong>
                          {booking.bookingId ||
                            booking._id?.slice(-6)}
                        </strong>
                      </td>

                      <td>
                        {booking.customer?.name || "Unknown"}
                      </td>

                      <td>
                        {booking.professional?.name || "Unknown"}
                      </td>

                      <td>{booking.service || "Service"}</td>

                      <td>
                        <span className="admin-date">
                          <CalendarDays size={14} />
                          {formatDate(booking.date)}
                        </span>
                      </td>

                      <td>
                        <span className="admin-price">
                          <IndianRupee size={14} />
                          {booking.price || 0}
                        </span>
                      </td>

                      <td>
                        <select
                          className={`admin-status-select ${booking.status?.toLowerCase()}`}
                          value={booking.status}
                          disabled={updatingId === booking._id}
                          onChange={(e) =>
                            updateBookingStatus(
                              booking._id,
                              e.target.value
                            )
                          }
                        >
                          <option value="Pending">Pending</option>
                          <option value="Accepted">Accepted</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}

                  {filteredBookings.length === 0 && (
                    <tr>
                      <td colSpan="7" className="admin-empty">
                        No bookings found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* DISPUTE MANAGEMENT */}

      {activeTab === "disputes" && (
        <div className="admin-content-section">

          <div className="admin-section-heading">
            <div>
              <h2>Dispute Management</h2>

              <p>
                Review customer complaints and manage reported
                booking issues.
              </p>
            </div>

            <span className="admin-count">
              {disputeSummary.total} Disputes
            </span>
          </div>

          {/* DISPUTE STATISTICS */}

          <div className="admin-stats-grid">
            {[
              {
                title: "Total Disputes",
                value: disputeSummary.total,
                icon: ClipboardList,
                color: "blue",
              },
              {
                title: "Open",
                value: disputeSummary.open,
                icon: AlertTriangle,
                color: "red",
              },
              {
                title: "Under Review",
                value: disputeSummary.underReview,
                icon: Clock,
                color: "yellow",
              },
              {
                title: "Resolved",
                value: disputeSummary.resolved,
                icon: CheckCircle2,
                color: "green",
              },
              {
                title: "Rejected",
                value: disputeSummary.rejected,
                icon: X,
                color: "purple",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  className="admin-stat-card"
                  key={item.title}
                >
                  <div className={`admin-stat-icon ${item.color}`}>
                    <Icon size={23} />
                  </div>

                  <div className="admin-stat-info">
                    <p>{item.title}</p>
                    <h3>{item.value}</h3>
                  </div>
                </div>
              );
            })}
          </div>

          {renderSearch(
            "Search by booking ID, customer, provider or complaint..."
          )}

          {/* DISPUTE LIST */}

          {sectionLoading ? (
            <div className="admin-loading">
              <RefreshCw
                className="refresh-spin"
                size={25}
              />

              <p>Loading reported disputes...</p>
            </div>
          ) : (
            <div className="admin-disputes-list">

              {filteredDisputes.map((booking) => {
                const dispute = booking.dispute || {};

                const isClosed = [
                  "Resolved",
                  "Rejected",
                ].includes(dispute.status);

                return (
                  <div
                    className="admin-dispute-card"
                    key={booking._id}
                  >

                    <div className="admin-dispute-header">
                      <div>
                        <span className="admin-eyebrow">
                          BOOKING {booking.bookingId || booking._id}
                        </span>

                        <h3>{booking.service}</h3>

                        <p>
                          Reported on {formatDate(dispute.reportedAt)}
                        </p>
                      </div>

                      <span
                        className={`admin-dispute-status ${dispute.status?.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {dispute.status || "Open"}
                      </span>
                    </div>

                    <div className="admin-dispute-details">

                      <div>
                        <UserRound size={17} />

                        <span>
                          <strong>Customer</strong>
                          {booking.customer?.name || "Unknown"}
                        </span>
                      </div>

                      <div>
                        <Wrench size={17} />

                        <span>
                          <strong>Professional</strong>
                          {booking.professional?.name || "Unknown"}
                        </span>
                      </div>

                      <div>
                        <IndianRupee size={17} />

                        <span>
                          <strong>Booking Amount</strong>
                          ₹{booking.price || 0}
                        </span>
                      </div>

                      <div>
                        <CalendarDays size={17} />

                        <span>
                          <strong>Booking Date</strong>
                          {formatDate(booking.date)}
                        </span>
                      </div>

                    </div>

                    <div className="admin-dispute-reason">
                      <h4>
                        <AlertCircle size={17} />
                        Complaint Reason
                      </h4>

                      <strong>
                        {dispute.reason || "Not specified"}
                      </strong>

                      <p>
                        {dispute.description || "No description provided."}
                      </p>
                    </div>

                    {dispute.adminResponse && (
                      <div className="admin-dispute-response">
                        <h4>
                          <MessageSquare size={17} />
                          Previous Admin Response
                        </h4>

                        <p>{dispute.adminResponse}</p>
                      </div>
                    )}

                    {dispute.reviewedBy && (
                      <p className="admin-dispute-reviewed">
                        Reviewed by: {dispute.reviewedBy.name || "Admin"}
                      </p>
                    )}

                    {!isClosed && (
                      <div className="admin-dispute-actions">

                        <label>
                          <MessageSquare size={17} />
                          Admin Response
                        </label>

                        <textarea
                          placeholder="Write your response to the customer..."
                          rows="3"
                          maxLength="2000"
                          value={
                            disputeResponses[booking._id] ?? ""
                          }
                          onChange={(e) =>
                            setDisputeResponses((previous) => ({
                              ...previous,
                              [booking._id]: e.target.value,
                            }))
                          }
                        />

                        <div className="admin-dispute-buttons">

                          {dispute.status === "Open" && (
                            <button
                              className="admin-dispute-review-btn"
                              disabled={updatingId === booking._id}
                              onClick={() =>
                                updateDispute(
                                  booking._id,
                                  "Under Review"
                                )
                              }
                            >
                              <Clock size={16} />
                              Mark Under Review
                            </button>
                          )}

                          <button
                            className="admin-dispute-resolve-btn"
                            disabled={updatingId === booking._id}
                            onClick={() =>
                              updateDispute(
                                booking._id,
                                "Resolved"
                              )
                            }
                          >
                            {updatingId === booking._id ? (
                              <RefreshCw
                                size={16}
                                className="refresh-spin"
                              />
                            ) : (
                              <CheckCircle2 size={16} />
                            )}

                            Resolve
                          </button>

                          <button
                            className="admin-dispute-reject-btn"
                            disabled={updatingId === booking._id}
                            onClick={() =>
                              updateDispute(
                                booking._id,
                                "Rejected"
                              )
                            }
                          >
                            <X size={16} />
                            Reject
                          </button>

                        </div>
                      </div>
                    )}

                    {isClosed && (
                      <div className="admin-dispute-closed">
                        <CheckCircle2 size={18} />

                        This dispute has been {dispute.status?.toLowerCase()}.
                      </div>
                    )}

                  </div>
                );
              })}

              {filteredDisputes.length === 0 && (
                <div className="admin-empty-card">
                  <FileText size={35} />

                  <h3>No disputes found</h3>

                  <p>
                    Customer-reported booking complaints will
                    appear here.
                  </p>
                </div>
              )}

            </div>
          )}
        </div>
      )}

    </div>
  );
}

export default AdminPanel;