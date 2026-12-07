import { useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  BriefcaseBusiness,
  CalendarDays,
  RefreshCw,
  IndianRupee,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import api from "../api";
import "./ProviderEarnings.css";

function ProviderEarnings() {
  const [earnings, setEarnings] = useState({
    totalEarnings: 0,
    upcomingEarnings: 0,
    completedJobs: 0,
    upcomingJobs: 0,
    monthlyEarnings: [],
    transactions: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEarnings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.get("/bookings/provider-earnings");

      if (data.success && data.earnings) {
        setEarnings({
          totalEarnings: Number(data.earnings.totalEarnings) || 0,
          upcomingEarnings: Number(data.earnings.upcomingEarnings) || 0,
          completedJobs: Number(data.earnings.completedJobs) || 0,
          upcomingJobs: Number(data.earnings.upcomingJobs) || 0,
          monthlyEarnings: Array.isArray(data.earnings.monthlyEarnings)
            ? data.earnings.monthlyEarnings
            : [],
          transactions: Array.isArray(data.earnings.transactions)
            ? data.earnings.transactions
            : [],
        });
      }
    } catch (err) {
      setError(err.message || "Unable to load earnings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
  };

  const maxMonthly = Math.max(
    1,
    ...earnings.monthlyEarnings.map(
      (item) => Number(item.amount) || 0
    )
  );

  return (
    <div className="provider-earnings-page">

      <div className="earnings-heading">
        <div>
          <span className="earnings-eyebrow">
            PROVIDER ACCOUNT
          </span>

          <h1>Earnings & History</h1>

          <p>
            Review the value of your completed jobs and upcoming bookings.
          </p>
        </div>

        <button
          className="earnings-refresh"
          onClick={fetchEarnings}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "earnings-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="earnings-error">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button onClick={fetchEarnings}>
            Try again
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="earnings-stat-grid">

        <article className="earnings-stat-card">
          <div className="earnings-stat-icon teal">
            <Wallet size={22} />
          </div>

          <div>
            <span>Completed booking value</span>
            <h2>
              {loading ? "—" : money(earnings.totalEarnings)}
            </h2>
            <small>Total value of completed jobs</small>
          </div>
        </article>

        <article className="earnings-stat-card">
          <div className="earnings-stat-icon blue">
            <TrendingUp size={22} />
          </div>

          <div>
            <span>Upcoming booking value</span>
            <h2>
              {loading ? "—" : money(earnings.upcomingEarnings)}
            </h2>
            <small>Accepted and confirmed jobs</small>
          </div>
        </article>

        <article className="earnings-stat-card">
          <div className="earnings-stat-icon green">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <span>Completed jobs</span>
            <h2>
              {loading ? "—" : earnings.completedJobs}
            </h2>
            <small>Successfully completed</small>
          </div>
        </article>

        <article className="earnings-stat-card">
          <div className="earnings-stat-icon orange">
            <BriefcaseBusiness size={22} />
          </div>

          <div>
            <span>Upcoming jobs</span>
            <h2>
              {loading ? "—" : earnings.upcomingJobs}
            </h2>
            <small>Accepted or confirmed</small>
          </div>
        </article>

      </div>

      {/* MONTHLY CHART */}

      <section className="earnings-panel">

        <div className="earnings-panel-heading">
          <div>
            <h2>Monthly completed booking value</h2>
            <p>Last six months</p>
          </div>

          <span className="earnings-panel-badge">
            <CalendarDays size={15} />
            6 months
          </span>
        </div>

        {loading ? (
          <div className="earnings-empty">
            Loading monthly summary...
          </div>
        ) : earnings.monthlyEarnings.length === 0 ? (
          <div className="earnings-empty">
            No monthly data available yet.
          </div>
        ) : (
          <div className="earnings-chart">

            {earnings.monthlyEarnings.map((item, index) => {
              const amount = Number(item.amount) || 0;

              const height =
                amount > 0
                  ? Math.max(7, (amount / maxMonthly) * 100)
                  : 3;

              return (
                <div
                  className="earnings-chart-column"
                  key={`${item.month}-${item.year}-${index}`}
                >
                  <strong>{money(amount)}</strong>

                  <div className="earnings-bar-track">
                    <div
                      className="earnings-bar"
                      style={{ height: `${height}%` }}
                    />
                  </div>

                  <span>{item.month}</span>
                  <small>{item.year}</small>
                </div>
              );
            })}

          </div>
        )}

      </section>

      {/* COMPLETED JOB HISTORY */}

      <section className="earnings-panel earnings-history-panel">

        <div className="earnings-panel-heading">
          <div>
            <h2>Completed job history</h2>
            <p>Your most recent completed bookings</p>
          </div>

          <span className="earnings-panel-badge">
            <Clock3 size={15} />
            {earnings.transactions.length} records
          </span>
        </div>

        {loading ? (
          <div className="earnings-empty">
            Loading job history...
          </div>
        ) : earnings.transactions.length === 0 ? (
          <div className="earnings-empty">
            <BriefcaseBusiness size={28} />
            <h3>No completed jobs yet</h3>
            <p>Completed bookings will appear here.</p>
          </div>
        ) : (
          <div className="earnings-table-wrap">

            <table className="earnings-table">

              <thead>
                <tr>
                  <th>Service</th>
                  <th>Customer</th>
                  <th>Booking date</th>
                  <th>Status</th>
                  <th>Booking value</th>
                </tr>
              </thead>

              <tbody>
                {earnings.transactions.map((booking) => (
                  <tr key={booking._id}>

                    <td>
                      <strong>
                        {booking.service || "Service"}
                      </strong>

                      <small>
                        {booking.bookingId || "ServiceLoop booking"}
                      </small>
                    </td>

                    <td>
                      {booking.customer?.name || "Customer"}
                    </td>

                    <td>
                      {formatDate(booking.date)}
                    </td>

                    <td>
                      <span className="earnings-completed-tag">
                        Completed
                      </span>
                    </td>

                    <td className="earnings-amount">
                      {money(booking.price)}
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </section>

      <p className="earnings-disclaimer">
        <IndianRupee size={14} />
        These figures show booking values based on completed and upcoming
        jobs. They do not represent verified payments or payouts.
      </p>

    </div>
  );
}

export default ProviderEarnings;