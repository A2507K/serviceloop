import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  ClipboardList,
  Users,
  LogOut,
  Settings as SettingsIcon,
  Clock,
  Wrench,
  Bell,
  MapPin,
  Menu,
  Zap,
  Droplets,
  Hammer,
  Scissors,
  ArrowUpRight,
  CheckCircle2,
  Star,
  X,
  Search,
  BriefcaseBusiness,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
} from "react-router-dom";

import FindService from "./pages/FindService";
import Professionals from "./pages/Professionals";
import MyBookings from "./pages/MyBookings";
import ProviderBookings from "./pages/ProviderBookings";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import AdminPanel from "./pages/AdminPanel";
import ProviderEarnings from "./pages/ProviderEarnings";
import ProviderVerification from "./pages/ProviderVerification";

import "./App.css";

// ==========================================
// OVERVIEW DASHBOARD
// ==========================================

function Overview() {
  const [userName, setUserName] = useState("Customer");
  const [userRole, setUserRole] = useState("customer");

  const [stats, setStats] = useState({
    totalBookings: 0,
    completedBookings: 0,
    pendingBookings: 0,
    savedServices: 0,
  });

  const [loadingStats, setLoadingStats] = useState(true);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [activityError, setActivityError] = useState("");

  useEffect(() => {
    const updateName = () => {
      const savedUser = JSON.parse(
        localStorage.getItem("serviceloop_user") || "{}"
      );

      setUserName(savedUser.name || "Customer");
      setUserRole(savedUser.role || "customer");
    };

    updateName();

    window.addEventListener("profileUpdated", updateName);
    window.addEventListener("storage", updateName);

    return () => {
      window.removeEventListener("profileUpdated", updateName);
      window.removeEventListener("storage", updateName);
    };
  }, []);

  // FETCH DASHBOARD STATISTICS

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("serviceloop_token");

        const response = await fetch(
          "http://localhost:5000/api/bookings/dashboard-stats",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load dashboard statistics."
          );
        }

        if (data.success) {
          setStats(data.stats);
        }
      } catch (error) {
        console.error("Dashboard statistics error:", error);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();
  }, []);

  // FETCH RECENT BOOKINGS

  useEffect(() => {
    const fetchRecentActivity = async () => {
      try {
        setLoadingActivity(true);
        setActivityError("");

        const token = localStorage.getItem("serviceloop_token");

        const response = await fetch(
          "http://localhost:5000/api/bookings/my-bookings",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load recent activity."
          );
        }

        if (data.success) {
          const bookings = Array.isArray(data.bookings)
            ? data.bookings
            : [];

          const sortedBookings = [...bookings].sort(
            (a, b) =>
              new Date(b.createdAt || b.date) -
              new Date(a.createdAt || a.date)
          );

          setRecentBookings(sortedBookings.slice(0, 5));
        }
      } catch (error) {
        console.error("Recent activity error:", error);
        setActivityError(error.message);
      } finally {
        setLoadingActivity(false);
      }
    };

    fetchRecentActivity();
  }, []);

  // FORMAT DATE

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // STATUS COLORS

  const getStatusStyle = (status) => {
    const styles = {
      Pending: {
        background: "#FFF4DF",
        color: "#C48720",
      },
      Accepted: {
        background: "#E8F1FF",
        color: "#3974D5",
      },
      Confirmed: {
        background: "#E8F1FF",
        color: "#3974D5",
      },
      Completed: {
        background: "#E1F6ED",
        color: "#159D70",
      },
      Cancelled: {
        background: "#FFE9E9",
        color: "#D45F5F",
      },
    };

    return (
      styles[status] || {
        background: "#F0F1F3",
        color: "#666",
      }
    );
  };

  // SERVICE CATEGORIES

  const services = [
    {
      name: "Electrical",
      description: "Wiring, repairs & installations",
      icon: Zap,
      color: "#3974D5",
      background: "#E7F0FF",
    },
    {
      name: "Plumbing",
      description: "Leaks, pipes & fittings",
      icon: Droplets,
      color: "#159D8C",
      background: "#DFF5F2",
    },
    {
      name: "Carpentry",
      description: "Furniture & woodwork",
      icon: Hammer,
      color: "#D28B37",
      background: "#FFF0DE",
    },
    {
      name: "Tailoring",
      description: "Stitching & alterations",
      icon: Scissors,
      color: "#9060CA",
      background: "#F3E8FF",
    },
    {
      name: "Maintenance",
      description: "General repairs & upkeep",
      icon: Wrench,
      color: "#D45F5F",
      background: "#FFE7E7",
    },
  ];

  const isProvider = userRole === "provider";

  const bookingsLink = isProvider
    ? "/provider-bookings"
    : "/bookings";

  return (
    <div className="overview-page">
      {/* WELCOME SECTION */}

      <div className="welcome-section">
        <div>
          <p className="welcome-date">
            YOUR SERVICE DASHBOARD
          </p>

          <h1>
            Good morning, {userName} <span>✦</span>
          </h1>

          <p className="welcome-description">
            Everything you need to keep your home running smoothly.
          </p>
        </div>

        <div className="welcome-location">
          <MapPin size={16} />
          <span>Kozhikode, Kerala</span>
        </div>
      </div>

      {/* DASHBOARD STATISTICS */}

      <div className="overview-stats">
        <div className="stat-card">
          <div className="stat-icon blue">
            <ClipboardList size={22} />
          </div>

          <div>
            <p>Total Bookings</p>
            <h2>{loadingStats ? "..." : stats.totalBookings}</h2>
            <span>All your service requests</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <p>Completed</p>
            <h2>{loadingStats ? "..." : stats.completedBookings}</h2>
            <span>Successfully completed</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Clock size={22} />
          </div>

          <div>
            <p>Pending</p>
            <h2>{loadingStats ? "..." : stats.pendingBookings}</h2>
            <span>Waiting for confirmation</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <Star size={22} />
          </div>

          <div>
            <p>Saved Services</p>
            <h2>{stats.savedServices}</h2>
            <span>Your favourite professionals</span>
          </div>
        </div>
      </div>

      {/* EXPLORE SERVICES */}

      <section className="overview-section">
        <div className="section-heading">
          <div>
            <h2>Explore Services</h2>
            <p>Find the right professional for your needs.</p>
          </div>

          <NavLink to="/find-service" className="view-all">
            View all <ArrowUpRight size={16} />
          </NavLink>
        </div>

        <div className="service-overview-grid">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <NavLink
                to="/find-service"
                className="overview-service-card"
                key={service.name}
              >
                <div
                  className="overview-service-icon"
                  style={{
                    background: service.background,
                    color: service.color,
                  }}
                >
                  <Icon size={25} />
                </div>

                <h3>{service.name}</h3>
                <p>{service.description}</p>

                <ArrowUpRight
                  size={18}
                  className="service-arrow"
                />
              </NavLink>
            );
          })}
        </div>
      </section>

      {/* RECENT ACTIVITY */}

      <section className="overview-section">
        <div className="section-heading">
          <div>
            <h2>Recent Activity</h2>

            <p>
              {isProvider
                ? "Stay updated with your latest customer requests."
                : "Keep track of your latest service requests."}
            </p>
          </div>

          <NavLink to={bookingsLink} className="view-all">
            View bookings <ArrowUpRight size={16} />
          </NavLink>
        </div>

        <div className="activity-card">
          {loadingActivity ? (
            <div className="empty-state">
              <Clock size={30} />
              <h4>Loading recent activity...</h4>
              <p>Please wait while we fetch your bookings.</p>
            </div>
          ) : activityError ? (
            <div className="empty-state">
              <X size={30} />
              <h4>Unable to load activity</h4>
              <p>{activityError}</p>
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="empty-state">
              <ClipboardList size={30} />
              <h4>No recent activity yet</h4>
              <p>Your service bookings will appear here.</p>

              {!isProvider && (
                <NavLink
                  to="/find-service"
                  className="view-all"
                >
                  Explore services <ArrowUpRight size={16} />
                </NavLink>
              )}
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0",
              }}
            >
              {recentBookings.map((booking) => {
                const personName = isProvider
                  ? booking.customer?.name || "Customer"
                  : booking.professional?.name || "Professional";

                const statusStyle = getStatusStyle(
                  booking.status
                );

                return (
                  <div
                    key={booking._id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "16px",
                      padding: "18px 20px",
                      borderBottom: "1px solid #EEF0F2",
                      flexWrap: "wrap",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px",
                        flex: "1",
                        minWidth: "200px",
                      }}
                    >
                      <div
                        style={{
                          width: "45px",
                          height: "45px",
                          borderRadius: "12px",
                          background: "#E5F5F2",
                          color: "#159D8C",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Wrench size={21} />
                      </div>

                      <div>
                        <h4
                          style={{
                            margin: "0 0 5px",
                            fontSize: "15px",
                            fontWeight: "700",
                            color: "#14263D",
                          }}
                        >
                          {booking.service}
                        </h4>

                        <p
                          style={{
                            margin: 0,
                            fontSize: "13px",
                            color: "#718096",
                          }}
                        >
                          {isProvider ? "Customer: " : "Professional: "}
                          {personName}
                        </p>

                        <p
                          style={{
                            margin: "5px 0 0",
                            fontSize: "12px",
                            color: "#8A94A3",
                          }}
                        >
                          {formatDate(booking.date)}
                          {booking.time ? ` • ${booking.time}` : ""}
                        </p>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                        flexWrap: "wrap",
                      }}
                    >
                      <span
                        style={{
                          padding: "7px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600",
                          background: statusStyle.background,
                          color: statusStyle.color,
                        }}
                      >
                        {booking.status}
                      </span>

                      <strong
                        style={{
                          fontSize: "15px",
                          color: "#14263D",
                          minWidth: "65px",
                          textAlign: "right",
                        }}
                      >
                        ₹
                        {Number(booking.price || 0).toLocaleString(
                          "en-IN"
                        )}
                      </strong>
                    </div>
                  </div>
                );
              })}

              <div
                style={{
                  padding: "16px 20px",
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <NavLink
                  to={bookingsLink}
                  className="view-all"
                >
                  View all bookings <ArrowUpRight size={16} />
                </NavLink>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// ==========================================
// APP LAYOUT
// ==========================================

function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [user, setUser] = useState(() => {
    return JSON.parse(
      localStorage.getItem("serviceloop_user") || "{}"
    );
  });

  // UPDATE USER

  useEffect(() => {
    const updateUser = () => {
      setUser(
        JSON.parse(
          localStorage.getItem("serviceloop_user") || "{}"
        )
      );
    };

    window.addEventListener("profileUpdated", updateUser);
    window.addEventListener("storage", updateUser);

    return () => {
      window.removeEventListener("profileUpdated", updateUser);
      window.removeEventListener("storage", updateUser);
    };
  }, []);

  // FETCH NOTIFICATIONS

  useEffect(() => {
    // Admins should not use the customer/provider booking endpoint
    if (user.role === "admin") {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    let isMounted = true;

    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("serviceloop_token");

        const response = await fetch(
          "http://localhost:5000/api/bookings/my-bookings",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch notifications"
          );
        }

        if (data.success && isMounted) {
          const bookings = data.bookings || [];

          const notificationList = bookings
            .filter((booking) =>
              ["Pending", "Accepted", "Completed", "Cancelled"].includes(
                booking.status
              )
            )
            .sort(
              (a, b) =>
                new Date(b.updatedAt || b.createdAt) -
                new Date(a.updatedAt || a.createdAt)
            )
            .slice(0, 10)
            .map((booking) => ({
              id: booking._id,
              service: booking.service,
              status: booking.status,
              date: booking.date,
              updatedAt: booking.updatedAt || booking.createdAt,
              message:
                booking.status === "Pending"
                  ? "New booking request"
                  : booking.status === "Accepted"
                    ? "Booking accepted"
                    : booking.status === "Completed"
                      ? "Booking completed"
                      : "Booking cancelled",
            }));

          setNotifications(notificationList);

          const readIds = JSON.parse(
            localStorage.getItem("serviceloop_read_notifications") || "[]"
          );

          setUnreadCount(
            notificationList.filter(
              (notification) => !readIds.includes(notification.id)
            ).length
          );
        }
      } catch (error) {
        console.error("Notification error:", error);
      }
    };

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [user.role]);

  const closeMenu = () => setMenuOpen(false);

  // USER ROLES

  const isProvider = user.role === "provider";
  const isAdmin = user.role === "admin";

  // LOGOUT

  const handleLogout = () => {
    localStorage.removeItem("serviceloop_token");
    localStorage.removeItem("serviceloop_user");

    window.location.reload();
  };

  // MARK NOTIFICATIONS AS READ

  const markNotificationsAsRead = () => {
    const readIds = notifications.map(
      (notification) => notification.id
    );

    localStorage.setItem(
      "serviceloop_read_notifications",
      JSON.stringify(readIds)
    );

    setUnreadCount(0);
  };

  // OPEN NOTIFICATIONS

  const toggleNotifications = () => {
    const nextState = !showNotifications;

    setShowNotifications(nextState);

    if (nextState) {
      markNotificationsAsRead();
    }
  };

  // NOTIFICATION DESTINATION

  const notificationLink = isAdmin
    ? "/admin"
    : isProvider
      ? "/provider-bookings"
      : "/bookings";

  return (
    <div className="dashboard">
      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMenu}
        ></div>
      )}

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${
          menuOpen ? "sidebar-open" : ""
        }`}
      >
        {/* LOGO */}

        <div className="sidebar-logo">
          <div className="logo-icon">
            <Wrench size={23} />
          </div>

          <div>
            <h2>ServiceLoop</h2>
            <span>UTILITY SERVICES</span>
          </div>

          <button
            className="mobile-close"
            onClick={closeMenu}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">
          MAIN MENU
        </div>

        {/* NAVIGATION */}

        <nav className="sidebar-nav">
          {isAdmin ? (
            <NavLink
              to="/admin"
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              <ShieldCheck size={19} />
              <span>Admin Dashboard</span>
            </NavLink>
          ) : (
            <>
              <NavLink
                to="/"
                end
                onClick={closeMenu}
                className={({ isActive }) =>
                  isActive ? "nav-item active" : "nav-item"
                }
              >
                <LayoutDashboard size={19} />
                <span>Overview</span>
              </NavLink>

              {isProvider ? (
                <>
                  <NavLink
                    to="/provider-bookings"
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      isActive ? "nav-item active" : "nav-item"
                    }
                  >
                    <BriefcaseBusiness size={19} />
                    <span>Provider Bookings</span>
                  </NavLink>

                  <NavLink
                    to="/provider-verification"
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      isActive ? "nav-item active" : "nav-item"
                    }
                  >
                    <ShieldCheck size={19} />
                    <span>Provider Verification</span>
                  </NavLink>

                  <NavLink
                    to="/provider-earnings"
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      isActive ? "nav-item active" : "nav-item"
                    }
                  >
                    <Wallet size={19} />
                    <span>Earnings & History</span>
                  </NavLink>
                </>
              ) : (
                <>
                  <NavLink
                    to="/find-service"
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      isActive ? "nav-item active" : "nav-item"
                    }
                  >
                    <Search size={19} />
                    <span>Find Services</span>
                  </NavLink>

                  <NavLink
                    to="/professionals"
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      isActive ? "nav-item active" : "nav-item"
                    }
                  >
                    <Users size={19} />
                    <span>Professionals</span>
                  </NavLink>

                  <NavLink
                    to="/bookings"
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      isActive ? "nav-item active" : "nav-item"
                    }
                  >
                    <ClipboardList size={19} />
                    <span>My Bookings</span>
                  </NavLink>
                </>
              )}
            </>
          )}

          <div className="sidebar-label settings-label">
            PREFERENCES
          </div>

          <NavLink
            to="/profile"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            <Users size={19} />
            <span>My Profile</span>
          </NavLink>

          <NavLink
            to="/settings"
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            <SettingsIcon size={19} />
            <span>Settings</span>
          </NavLink>
        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <Wrench size={18} />
            </div>

            <h4>Need a hand?</h4>

            <p>Our support team is here to help.</p>

            <button type="button">
              Contact support ↗
            </button>
          </div>

          {/* LOGOUT */}

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">
        {/* TOPBAR */}

        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={23} />
          </button>

          <div className="topbar-title">
            <h3>
              {isAdmin
                ? "Admin Dashboard"
                : "Dashboard"}
            </h3>

            <p>Welcome to ServiceLoop</p>
          </div>

          <div className="topbar-actions">
            <div className="notification-wrapper">
              <button
                className="notification-button"
                onClick={toggleNotifications}
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h3>Notifications</h3>

                    <button
                      onClick={() => setShowNotifications(false)}
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="notification-empty">
                      <Bell size={28} />
                      <p>No notifications yet</p>
                    </div>
                  ) : (
                    <div className="notification-list">
                      {notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className="notification-item"
                          onClick={() => {
                            setShowNotifications(false);
                            window.location.href = notificationLink;
                          }}
                        >
                          <div className="notification-icon">
                            <ClipboardList size={19} />
                          </div>

                          <div className="notification-content">
                            <h4>{notification.message}</h4>

                            <p>{notification.service}</p>

                            <span>
                              {notification.status} •{" "}
                              {new Date(
                                notification.date
                              ).toLocaleDateString("en-IN")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="top-avatar">
              {(user.name || "C")
                .charAt(0)
                .toUpperCase()}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <div className="page-container">
          <Routes>
            {/* CUSTOMER / PROVIDER OVERVIEW */}

            <Route
              path="/"
              element={
                isAdmin
                  ? <AdminPanel />
                  : <Overview />
              }
            />

            {/* ADMIN DASHBOARD */}

            <Route
              path="/admin"
              element={
                isAdmin
                  ? <AdminPanel />
                  : <Overview />
              }
            />

            {/* FIND SERVICES */}

            <Route
              path="/find-service"
              element={
                !isProvider && !isAdmin
                  ? <FindService />
                  : isAdmin
                    ? <AdminPanel />
                    : <ProviderBookings />
              }
            />

            {/* PROFESSIONALS */}

            <Route
              path="/professionals"
              element={
                !isProvider && !isAdmin
                  ? <Professionals />
                  : isAdmin
                    ? <AdminPanel />
                    : <ProviderBookings />
              }
            />

            {/* CUSTOMER BOOKINGS */}

            <Route
              path="/bookings"
              element={
                !isProvider && !isAdmin
                  ? <MyBookings />
                  : isAdmin
                    ? <AdminPanel />
                    : <ProviderBookings />
              }
            />

            {/* PROVIDER EARNINGS */}

            <Route
              path="/provider-earnings"
              element={
                isProvider
                  ? <ProviderEarnings />
                  : isAdmin
                    ? <AdminPanel />
                    : <MyBookings />
              }
            />

            {/* PROVIDER VERIFICATION */}

            <Route
              path="/provider-verification"
              element={
                isProvider
                  ? <ProviderVerification />
                  : isAdmin
                    ? <AdminPanel />
                    : <MyBookings />
              }
            />

            {/* PROVIDER BOOKINGS */}

            <Route
              path="/provider-bookings"
              element={
                isProvider
                  ? <ProviderBookings />
                  : isAdmin
                    ? <AdminPanel />
                    : <MyBookings />
              }
            />

            {/* PROFILE */}

            <Route
              path="/profile"
              element={<Profile />}
            />

            {/* SETTINGS */}

            <Route
              path="/settings"
              element={<Settings />}
            />
          </Routes>
        </div>
      </main>
    </div>
  );
}

// ==========================================
// MAIN APP
// ==========================================

function App() {
  const [authStatus, setAuthStatus] = useState("checking");

  useEffect(() => {
    const verifyLogin = async () => {
      const token = localStorage.getItem("serviceloop_token");

      if (!token) {
        setAuthStatus("unauthenticated");
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/me",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 404) {
          localStorage.removeItem("serviceloop_token");
          localStorage.removeItem("serviceloop_user");
          setAuthStatus("unauthenticated");
          return;
        }

        if (!response.ok || !data.success || !data.user) {
          throw new Error(
            data.message || "Unable to verify your login."
          );
        }

        if (
          !["customer", "provider", "admin"].includes(data.user.role)
        ) {
          localStorage.removeItem("serviceloop_token");
          localStorage.removeItem("serviceloop_user");
          setAuthStatus("unauthenticated");
          return;
        }

        localStorage.setItem(
          "serviceloop_user",
          JSON.stringify(data.user)
        );

        setAuthStatus("authenticated");
      } catch (error) {
        console.error("Authentication verification error:", error);
        setAuthStatus("error");
      }
    };

    verifyLogin();
  }, []);

  return (
    <BrowserRouter>
      {authStatus === "checking" ? (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#14263d",
            fontSize: "16px",
          }}
        >
          Verifying your login...
        </div>
      ) : authStatus === "authenticated" ? (
        <AppLayout />
      ) : authStatus === "unauthenticated" ? (
        <Login />
      ) : (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            color: "#14263d",
          }}
        >
          <h2>Unable to verify your login</h2>
          <p>Please check that the ServiceLoop backend is running.</p>
          <button onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
