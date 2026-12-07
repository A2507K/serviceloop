import { useEffect, useState } from "react";

import {
  Search,
  MapPin,
  Zap,
  Droplets,
  Hammer,
  Scissors,
  Wrench,
  ArrowRight,
  SlidersHorizontal,
  LoaderCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import "./FindService.css";

const iconMap = {
  Zap,
  Droplets,
  Hammer,
  Scissors,
  Wrench,
};

function FindService() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://localhost:5000/api/services"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch services");
        }

        const data = await response.json();

        setCategories(data.services || []);
      } catch (err) {
        console.error("Service fetching error:", err);
        setError(
          "Unable to load services. Please check your backend."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const filteredCategories = categories.filter((category) =>
    `${category.name} ${category.description}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const exploreProfessionals = (category) => {
    navigate(
      `/professionals?category=${encodeURIComponent(category.name)}&location=${encodeURIComponent(location)}`
    );
  };

  const handleSearch = () => {
    if (searchTerm.trim()) {
      navigate(
        `/professionals?search=${encodeURIComponent(searchTerm)}&location=${encodeURIComponent(location)}`
      );
    }
  };

  return (
    <div className="find-service-page">

      {/* PAGE HEADING */}

      <div className="page-heading">
        <div>
          <p className="eyebrow">SERVICE DIRECTORY</p>

          <h1>Find the right service</h1>

          <p>
            Reliable professionals for all your home and facility needs.
          </p>
        </div>
      </div>

      {/* SEARCH SECTION */}

      <div className="service-search-box">

        <div className="search-input">
          <Search size={20} />

          <input
            type="text"
            placeholder="What service do you need?"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
          />
        </div>

        <div className="location-input">
          <MapPin size={20} />

          <input
            type="text"
            placeholder="Enter your location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <button
          className="search-button"
          onClick={handleSearch}
        >
          Search Services
        </button>

      </div>

      {/* SERVICE DIRECTORY */}

      <div className="directory-section">

        <div className="directory-header">

          <div>
            <h2>Browse Categories</h2>

            <p>
              Choose a service to find skilled professionals.
            </p>
          </div>

          <button className="filter-button" type="button">
            <SlidersHorizontal size={17} />
            Filters
          </button>

        </div>

        {/* LOADING */}

        {loading ? (

          <div className="service-loading">
            <LoaderCircle
              size={30}
              className="loading-spinner"
            />

            <p>Loading services...</p>
          </div>

        ) : error ? (

          <div className="service-error">
            <p>{error}</p>

            <button onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>

        ) : filteredCategories.length === 0 ? (

          <div className="no-services">
            <h3>No services found</h3>

            <p>
              Try searching for another service.
            </p>
          </div>

        ) : (

          /* CATEGORY CARDS */

          <div className="directory-grid">

            {filteredCategories.map((category) => {

              const Icon = iconMap[category.icon] || Wrench;

              return (

                <div
                  className="directory-card"
                  key={category._id}
                >

                  <div className="directory-icon">
                    <Icon size={23} />
                  </div>

                  <h3>{category.name}</h3>

                  <p>{category.description}</p>

                  <button
                    className="directory-link"
                    type="button"
                    onClick={() =>
                      exploreProfessionals(category)
                    }
                  >
                    Explore professionals
                    <ArrowRight size={16} />
                  </button>

                </div>

              );

            })}

          </div>

        )}

      </div>

    </div>
  );
}

export default FindService;