import { useEffect, useState } from "react";

import {
  Search,
  MapPin,
  Star,
  SlidersHorizontal,
  ShieldCheck,
  ArrowRight,
  LoaderCircle,
  X,
  BriefcaseBusiness,
  MessageCircle,
  IndianRupee,
  CalendarDays,
  Clock,
  LocateFixed,
} from "lucide-react";

import { useSearchParams } from "react-router-dom";

import "./Professionals.css";

function Professionals() {
  const [searchParams] = useSearchParams();

  const selectedCategory = searchParams.get("category") || "";
  const initialSearch = searchParams.get("search") || "";
  const initialLocation = searchParams.get("location") || "";

  const savedLocation =
    localStorage.getItem("serviceloop_location") || "";

  const [professionals, setProfessionals] = useState([]);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [location, setLocation] = useState(
    initialLocation || savedLocation
  );
  const [availability, setAvailability] = useState("All");

  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [selectedProfessional, setSelectedProfessional] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // BOOKING STATES

  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const [bookingData, setBookingData] = useState({
    date: "",
    time: "",
    location: "",
    description: "",
  });

  // CATEGORY MAPPING

  const professionMap = {
    Electrical: "Electrician",
    Plumbing: "Plumber",
    Carpentry: "Carpenter",
    Tailoring: "Tailor",
  };

  // SAVE CUSTOMER LOCATION

  useEffect(() => {
    if (location.trim()) {
      localStorage.setItem(
        "serviceloop_location",
        location.trim()
      );
    } else {
      localStorage.removeItem("serviceloop_location");
    }
  }, [location]);

  // LOCATION SUGGESTIONS

  const locationSuggestions = [
    ...new Set(
      professionals
        .map((person) => person.location?.trim())
        .filter(Boolean)
    ),
  ];

  // CHECK WHETHER PROFESSIONAL HAS REAL REVIEWS

  const hasReviews = (person) => {
    return (
      Number(person?.reviewsCount) > 0 &&
      Number(person?.rating) > 0
    );
  };

  // DETECT CUSTOMER'S CURRENT LOCATION

  const detectCurrentLocation = () => {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError(
        "Location detection is not supported. Please enter your city manually."
      );
      return;
    }

    setDetectingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude, accuracy } =
            position.coords;

          console.log("GPS Coordinates:", latitude, longitude);
          console.log("GPS Accuracy:", accuracy, "meters");

          if (accuracy > 10000) {
            throw new Error(
              "GPS could not identify your city accurately. Please select your city manually."
            );
          }

          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`
          );

          if (!response.ok) {
            throw new Error(
              "Unable to identify your location. Please enter your city manually."
            );
          }

          const data = await response.json();
          const address = data.address || {};

          const detectedCity =
            address.city ||
            address.town ||
            address.municipality ||
            address.district ||
            address.city_district ||
            address.village;

          if (!detectedCity) {
            throw new Error(
              "Could not identify your city. Please enter it manually."
            );
          }

          setLocation(detectedCity);
          setLocationError("");
        } catch (err) {
          setLocationError(err.message);
        } finally {
          setDetectingLocation(false);
        }
      },

      (err) => {
        setDetectingLocation(false);

        if (err.code === err.PERMISSION_DENIED) {
          setLocationError(
            "Location permission denied. You can enter your city manually."
          );
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setLocationError(
            "Current location unavailable. Please enter your city manually."
          );
        } else if (err.code === err.TIMEOUT) {
          setLocationError(
            "Location request timed out. Please enter your city manually."
          );
        } else {
          setLocationError(
            "Unable to detect your location. Please enter your city manually."
          );
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 60000,
      }
    );
  };

  // FETCH PROFESSIONALS WITH BACKEND FILTERING

  const fetchProfessionals = async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (location.trim()) {
        params.append("location", location.trim());
      }

      if (searchTerm.trim()) {
        params.append("search", searchTerm.trim());
      }

      const profession =
        professionMap[selectedCategory] || selectedCategory;

      if (profession) {
        params.append("profession", profession);
      }

      const response = await fetch(
        `http://localhost:5000/api/professionals?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch professionals.");
      }

      const data = await response.json();

      setProfessionals(data.professionals || []);
    } catch (err) {
      console.error("Professionals fetching error:", err);

      setError(
        "Unable to load professionals. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // AUTOMATICALLY FETCH WHEN FILTERS CHANGE

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchProfessionals();
    }, 350);

    return () => clearTimeout(delay);
  }, [location, searchTerm, selectedCategory]);

  // FILTER BY AVAILABILITY

  const filteredProfessionals = professionals.filter((person) => {
    return (
      availability === "All" ||
      person.availability === availability
    );
  });

  // CLEAR FILTERS

  const clearFilters = () => {
    setSearchTerm("");
    setLocation("");
    setAvailability("All");
    setLocationError("");
  };

  // OPEN PROFILE

  const openProfile = (person) => {
    setSelectedProfessional(person);
    setShowBookingForm(false);
    setBookingMessage("");
    setBookingSuccess(false);

    setBookingData({
      date: "",
      time: "",
      location: "",
      description: "",
    });
  };

  // CLOSE PROFILE

  const closeProfile = () => {
    setSelectedProfessional(null);
    setShowBookingForm(false);
    setBookingMessage("");
    setBookingSuccess(false);
  };

  // BOOKING FUNCTION

  const handleBooking = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("serviceloop_token");

    if (!token) {
      setBookingMessage(
        "Please log in before booking a professional."
      );
      return;
    }

    try {
      setBookingLoading(true);
      setBookingMessage("");

      const response = await fetch(
        "http://localhost:5000/api/bookings",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            professionalId: selectedProfessional._id,
            service: selectedProfessional.profession,
            date: bookingData.date,
            time: bookingData.time,
            location: bookingData.location,
            description: bookingData.description,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to create booking."
        );
      }

      setBookingSuccess(true);

      setBookingMessage(
        "Booking request submitted successfully!"
      );

      setBookingData({
        date: "",
        time: "",
        location: "",
        description: "",
      });

      setShowBookingForm(false);
    } catch (err) {
      setBookingSuccess(false);
      setBookingMessage(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  // GET TOMORROW'S DATE

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const minimumDate = [
    tomorrow.getFullYear(),
    String(tomorrow.getMonth() + 1).padStart(2, "0"),
    String(tomorrow.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <div className="professionals-page">

      {/* PAGE HEADING */}

      <div className="page-heading">
        <div>
          <p className="eyebrow">OUR SERVICE NETWORK</p>

          <h1>
            {selectedCategory
              ? `${selectedCategory} Professionals`
              : "Trusted professionals"}
          </h1>

          <p>
            Connect with skilled experts ready to help you.
          </p>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}

      <div className="professional-toolbar">

        <div className="search-input professional-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search by name or profession..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="location-input">
          <MapPin size={20} />

          <input
            type="text"
            list="serviceloop-location-options"
            placeholder="Enter or select your city"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setLocationError("");
            }}
          />

          <datalist id="serviceloop-location-options">
            {locationSuggestions.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
        </div>

        <button
          type="button"
          className="filter-button"
          onClick={detectCurrentLocation}
          disabled={detectingLocation}
        >
          {detectingLocation ? (
            <LoaderCircle
              size={17}
              className="loading-spinner"
            />
          ) : (
            <LocateFixed size={17} />
          )}

          {detectingLocation
            ? "Detecting..."
            : "Use My Location"}
        </button>

        <div className="availability-filter">
          <Clock size={18} />

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            aria-label="Filter by availability"
          >
            <option value="All">All Availability</option>
            <option value="Available">Available</option>
            <option value="Busy">Busy</option>
            <option value="Unavailable">Unavailable</option>
          </select>
        </div>

        <button
          className="filter-button"
          type="button"
          onClick={clearFilters}
        >
          <SlidersHorizontal size={17} />
          Clear Filters
        </button>

      </div>

      {/* LOCATION ERROR */}

      {locationError && (
        <div className="service-error">
          <p>{locationError}</p>
        </div>
      )}

      {/* PROFESSIONALS HEADING */}

      <div className="professionals-heading">
        <div>
          <h2>
            {selectedCategory
              ? `Available ${selectedCategory}s`
              : "Available professionals"}
          </h2>

          <p>
            Showing {filteredProfessionals.length} service providers
          </p>
        </div>
      </div>

      {/* LOADING */}

      {loading && (
        <div className="service-loading">
          <LoaderCircle
            size={30}
            className="loading-spinner"
          />

          <p>Loading professionals...</p>
        </div>
      )}

      {/* ERROR */}

      {!loading && error && (
        <div className="service-error">
          <p>{error}</p>

          <button onClick={fetchProfessionals}>
            Try Again
          </button>
        </div>
      )}

      {/* NO RESULTS */}

      {!loading &&
        !error &&
        filteredProfessionals.length === 0 && (
          <div className="no-services">
            <h3>No professionals found</h3>

            <p>
              Try changing your search, location or availability.
            </p>

            <button
              className="filter-button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        )}

      {/* PROFESSIONAL CARDS */}

      {!loading &&
        !error &&
        filteredProfessionals.length > 0 && (
          <div className="professionals-grid">

            {filteredProfessionals.map((person) => (

              <div
                className="professional-card"
                key={person._id}
              >

                <div className="professional-image-wrap">

                  <img
                    src={
                      person.image ||
                      "https://placehold.co/400x300?text=Professional"
                    }
                    alt={person.name}
                  />

                  {person.verified && (
                    <span className="verified-badge">
                      <ShieldCheck size={14} />
                      Verified
                    </span>
                  )}

                </div>

                <div className="professional-card-content">

                  <div className="professional-name-row">

                    <h3>{person.name}</h3>

                    <div className="rating">
                      {hasReviews(person) ? (
                        <>
                          <Star size={15} fill="currentColor" />

                          {Number(person.rating).toFixed(1)}
                        </>
                      ) : (
                        <span className="new-professional-badge">
                          New
                        </span>
                      )}
                    </div>

                  </div>

                  <p className="professional-specialty">
                    {person.profession}
                  </p>

                  <p className="professional-experience">
                    {person.experience} years experience
                  </p>

                  <span
                    className={`availability-badge ${
                      person.availability === "Available"
                        ? "status-available"
                        : person.availability === "Busy"
                          ? "status-busy"
                          : "status-unavailable"
                    }`}
                  >
                    <span className="availability-dot"></span>

                    {person.availability || "Not specified"}
                  </span>

                  <div className="professional-meta">

                    <span>
                      <MapPin size={14} />
                      {person.location || "Location not specified"}
                    </span>

                    <span>
                      {person.reviewsCount || 0} reviews
                    </span>

                  </div>

                  <div className="professional-card-footer">

                    <div>
                      <small>Starting from</small>

                      <strong>
                        ₹{person.startingPrice}
                      </strong>
                    </div>

                    <button
                      className="view-profile-button"
                      onClick={() => openProfile(person)}
                    >
                      View Profile
                      <ArrowRight size={15} />
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>
        )}

      {/* PROFILE POPUP */}

      {selectedProfessional && (

        <div
          className="profile-modal-overlay"
          onClick={closeProfile}
        >

          <div
            className="profile-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="profile-close-button"
              onClick={closeProfile}
              aria-label="Close profile"
            >
              <X size={20} />
            </button>

            <img
              src={
                selectedProfessional.image ||
                "https://placehold.co/400x300?text=Professional"
              }
              alt={selectedProfessional.name}
              className="profile-modal-image"
            />

            <h2>{selectedProfessional.name}</h2>

            {selectedProfessional.verified && (
              <span className="profile-verified">
                <ShieldCheck size={15} />
                Verified Professional
              </span>
            )}

            <h3>{selectedProfessional.profession}</h3>

            <div className="profile-rating">
              {hasReviews(selectedProfessional) ? (
                <>
                  <Star size={17} fill="currentColor" />

                  <strong>
                    {Number(selectedProfessional.rating).toFixed(1)}
                  </strong>

                  <span>
                    ({selectedProfessional.reviewsCount} reviews)
                  </span>
                </>
              ) : (
                <strong>
                  New Professional · No reviews yet
                </strong>
              )}
            </div>

            <div className="profile-details">

              <div className="profile-detail-item">
                <BriefcaseBusiness size={19} />

                <div>
                  <small>Experience</small>

                  <strong>
                    {selectedProfessional.experience} years
                  </strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <MapPin size={19} />

                <div>
                  <small>Location</small>

                  <strong>
                    {selectedProfessional.location || "Not specified"}
                  </strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <IndianRupee size={19} />

                <div>
                  <small>Starting Price</small>

                  <strong>
                    ₹{selectedProfessional.startingPrice}
                  </strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <MessageCircle size={19} />

                <div>
                  <small>Availability</small>

                  <strong>
                    {selectedProfessional.availability || "Not specified"}
                  </strong>
                </div>
              </div>

            </div>

            {/* BOOKING MESSAGE */}

            {bookingMessage && (
              <div
                className={`booking-message ${
                  bookingSuccess
                    ? "booking-success"
                    : "booking-error"
                }`}
              >
                {bookingMessage}
              </div>
            )}

            {/* BOOKING FORM */}

            {showBookingForm ? (

              <form
                className="booking-form"
                onSubmit={handleBooking}
              >

                <h3>Book this professional</h3>

                <p className="booking-price">
                  Starting price: ₹
                  {selectedProfessional.startingPrice}
                </p>

                <label>
                  <CalendarDays size={16} />
                  Service Date
                </label>

                <input
                  type="date"
                  min={minimumDate}
                  required
                  value={bookingData.date}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      date: e.target.value,
                    })
                  }
                />

                <label>
                  <Clock size={16} />
                  Preferred Time
                </label>

                <input
                  type="time"
                  required
                  value={bookingData.time}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      time: e.target.value,
                    })
                  }
                />

                <label>
                  <MapPin size={16} />
                  Service Address
                </label>

                <input
                  type="text"
                  placeholder="Enter your full address"
                  required
                  value={bookingData.location}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      location: e.target.value,
                    })
                  }
                />

                <label>
                  Additional Details
                </label>

                <textarea
                  placeholder="Describe the work you need..."
                  maxLength={1000}
                  value={bookingData.description}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      description: e.target.value,
                    })
                  }
                />

                <button
                  type="submit"
                  className="confirm-booking-button"
                  disabled={bookingLoading}
                >
                  {bookingLoading
                    ? "Submitting..."
                    : "Confirm Booking"}
                </button>

                <button
                  type="button"
                  className="cancel-booking-button"
                  onClick={() => setShowBookingForm(false)}
                >
                  Back to Profile
                </button>

              </form>

            ) : (

              <button
                className="profile-done-button"
                onClick={() => {
                  setBookingMessage("");
                  setBookingSuccess(false);
                  setShowBookingForm(true);
                }}
                disabled={
                  selectedProfessional.availability !== "Available"
                }
              >
                {selectedProfessional.availability === "Available"
                  ? "Book Now"
                  : "Currently Unavailable"}

                <ArrowRight size={16} />
              </button>

            )}

          </div>

        </div>

      )}

    </div>
  );
}

export default Professionals;
