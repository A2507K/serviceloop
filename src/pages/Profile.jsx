import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Camera,
  Star,
  IndianRupee,
  Clock,
  Save,
  LoaderCircle,
} from "lucide-react";

import api from "../api";
import "./Profile.css";

function Profile() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("serviceloop_user") || "{}")
  );

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    profession: "",
    experience: 0,
    startingPrice: 0,
    location: "",
    availability: "Available",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const isProvider = user.role === "provider";

  // Load the latest profile from backend
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get("/auth/me");

        const savedUser = response.user;

        setUser(savedUser);

        localStorage.setItem(
          "serviceloop_user",
          JSON.stringify(savedUser)
        );

        setFormData({
          name: savedUser.name || "",
          phone: savedUser.phone || "",
          address: savedUser.address || "",
          profession: savedUser.profession || "",
          experience: savedUser.experience || 0,
          startingPrice: savedUser.startingPrice || 0,
          location: savedUser.location || "",
          availability: savedUser.availability || "Available",
        });

        setPreview(savedUser.image || "");
      } catch (error) {
        console.error("Profile loading error:", error);
        setMessage(
          error.message || "Unable to load profile information."
        );
      }
    };

    loadProfile();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle profile image selection
  const handleImageChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5 MB.");
      return;
    }

    setImage(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setMessage("");
  };

  // Save profile
  const handleSave = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      let updatedImage = user.image || "";

      // Upload image to Cloudinary
      if (image) {
        const imageData = new FormData();
        imageData.append("image", image);

        const uploadResponse = await api.post(
          "/professionals/upload-image",
          imageData
        );

        if (!uploadResponse.image) {
          throw new Error("Image upload failed.");
        }

        updatedImage = uploadResponse.image;
      }

      // Update profile information
      const response = await api.patch("/auth/me", {
        ...formData,
      });

      if (!response.user) {
        throw new Error("Profile update failed. Invalid server response.");
      }

      const updatedUser = {
        ...user,
        ...response.user,
        image: updatedImage,
      };

      // Save updated user information
      localStorage.setItem(
        "serviceloop_user",
        JSON.stringify(updatedUser)
      );

      setUser(updatedUser);
      setImage(null);
      setPreview(updatedImage);

      window.dispatchEvent(new Event("profileUpdated"));

      setMessage("Profile updated successfully!");

    } catch (error) {
      console.error("Profile update error:", error);

      setMessage(
        error.response?.data?.message ||
        error.message ||
        "Unable to update profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">

      <div className="profile-header">
        <div>
          <span className="profile-tag">ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
          <p>
            Manage your personal information and account details.
          </p>
        </div>
      </div>

      <div className="profile-container">

        {/* PROFILE CARD */}
        <div className="profile-card">

          <div className="profile-photo-section">

            <div className="profile-avatar">
              {preview ? (
                <img src={preview} alt="Profile" />
              ) : (
                <User size={55} />
              )}
            </div>

            <label className="upload-photo-button">
              <Camera size={17} />
              Change Photo

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
            </label>

            <h2>{user.name || "Your Name"}</h2>

            <span className="profile-role">
              {isProvider
                ? "Service Professional"
                : "Customer"}
            </span>

          </div>

          <div className="profile-divider"></div>

          <div className="profile-info">

            <div>
              <Mail size={17} />
              <span>{user.email || "Email not available"}</span>
            </div>

            <div>
              <Phone size={17} />
              <span>{user.phone || "Phone not added"}</span>
            </div>

            <div>
              <MapPin size={17} />
              <span>{user.address || "Address not added"}</span>
            </div>

          </div>
        </div>

        {/* PROFILE FORM */}
        <form
          className="profile-form-card"
          onSubmit={handleSave}
        >

          <div className="form-heading">
            <h2>Personal Information</h2>
            <p>Update your account details below.</p>
          </div>

          <div className="profile-form-grid">

            {/* NAME */}
            <div className="profile-input-group">
              <label>Full Name</label>

              <div className="profile-input">
                <User size={18} />

                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="profile-input-group">
              <label>Email Address</label>

              <div className="profile-input">
                <Mail size={18} />

                <input
                  value={user.email || ""}
                  disabled
                />
              </div>
            </div>

            {/* PHONE */}
            <div className="profile-input-group">
              <label>Phone Number</label>

              <div className="profile-input">
                <Phone size={18} />

                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* ADDRESS */}
            <div className="profile-input-group">
              <label>Address</label>

              <div className="profile-input">
                <MapPin size={18} />

                <input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* PROVIDER DETAILS */}
            {isProvider && (
              <>

                <div className="profile-input-group">
                  <label>Profession</label>

                  <div className="profile-input">
                    <Briefcase size={18} />

                    <select
                      name="profession"
                      value={formData.profession}
                      onChange={handleChange}
                    >
                      <option value="">Select Profession</option>
                      <option value="Electrician">Electrician</option>
                      <option value="Plumber">Plumber</option>
                      <option value="Carpenter">Carpenter</option>
                      <option value="Tailor">Tailor</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>

                <div className="profile-input-group">
                  <label>Experience (Years)</label>

                  <div className="profile-input">
                    <Clock size={18} />

                    <input
                      type="number"
                      min="0"
                      name="experience"
                      value={formData.experience}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="profile-input-group">
                  <label>Starting Price (₹)</label>

                  <div className="profile-input">
                    <IndianRupee size={18} />

                    <input
                      type="number"
                      min="0"
                      name="startingPrice"
                      value={formData.startingPrice}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="profile-input-group">
                  <label>Work Location</label>

                  <div className="profile-input">
                    <MapPin size={18} />

                    <input
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="profile-input-group">
                  <label>Availability</label>

                  <div className="profile-input">
                    <Star size={18} />

                    <select
                      name="availability"
                      value={formData.availability}
                      onChange={handleChange}
                    >
                      <option value="Available">Available</option>
                      <option value="Busy">Busy</option>
                      <option value="Unavailable">Unavailable</option>
                    </select>
                  </div>
                </div>

              </>
            )}

          </div>

          {/* MESSAGE */}
          {message && (
            <div className="profile-message">
              {message}
            </div>
          )}

          {/* SAVE BUTTON */}
          <button
            type="submit"
            className="profile-save-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle
                  className="profile-spinner"
                  size={18}
                />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </button>

        </form>
      </div>
    </div>
  );
}

export default Profile;