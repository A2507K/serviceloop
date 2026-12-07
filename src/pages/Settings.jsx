import { useState } from "react";
import {
  User,
  MapPin,
  Bell,
  Shield,
  ChevronRight,
  X,
  Save,
  LoaderCircle,
  Plus,
  Trash2,
  Edit,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "../api";
import "./Settings.css";

function Settings() {
  const [activePanel, setActivePanel] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState({
    label: "Home",
    address: "",
    city: "",
    pincode: "",
  });
  const [editingAddressId, setEditingAddressId] = useState(null);

  const [preferences, setPreferences] = useState({
    preferredLocation: "",
    notifications: {
      booking: true,
      email: true,
    },
    privacy: {
      profileVisible: true,
    },
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState(false);

  const loadSettings = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const data = await api.get("/auth/me");
      const user = data.user;

      setProfile({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
      });

      setAddresses(user.savedAddresses || []);

      setPreferences({
        preferredLocation: user.preferredLocation || "",
        notifications: {
          booking: user.notifications?.booking ?? true,
          email: user.notifications?.email ?? true,
        },
        privacy: {
          profileVisible: user.privacy?.profileVisible ?? true,
        },
      });
    } catch (err) {
      setError(err.message || "Unable to load settings.");
    } finally {
      setLoading(false);
    }
  };

  const openPanel = async (panel) => {
    setActivePanel(panel);
    setError("");
    setSuccess("");
    await loadSettings();
  };

  const closePanel = () => {
    setActivePanel("");
    setError("");
    setSuccess("");
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const data = await api.patch("/auth/me", profile);
      const savedUser = data.user;

      localStorage.setItem(
        "serviceloop_user",
        JSON.stringify(savedUser)
      );

      window.dispatchEvent(new Event("profileUpdated"));

      setProfile({
        name: savedUser.name || "",
        email: savedUser.email || "",
        phone: savedUser.phone || "",
        address: savedUser.address || "",
      });

      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const savePreferences = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.patch("/auth/settings", preferences);
      setSuccess("Preferences saved successfully!");
    } catch (err) {
      setError(err.message || "Unable to save preferences.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddressChange = (e) => {
    setAddressForm({
      ...addressForm,
      [e.target.name]: e.target.value,
    });
  };

  const resetAddressForm = () => {
    setAddressForm({
      label: "Home",
      address: "",
      city: "",
      pincode: "",
    });
    setEditingAddressId(null);
  };

  const editAddress = (address) => {
    setAddressForm({
      label: address.label || "Home",
      address: address.address || "",
      city: address.city || "",
      pincode: address.pincode || "",
    });

    setEditingAddressId(address._id);
    setError("");
    setSuccess("");
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingAddressId) {
        await api.patch(
          `/auth/addresses/${editingAddressId}`,
          addressForm
        );
        setSuccess("Address updated successfully!");
      } else {
        await api.post("/auth/addresses", addressForm);
        setSuccess("Address added successfully!");
      }

      resetAddressForm();
      await loadSettings();
    } catch (err) {
      setError(err.message || "Unable to save address.");
    } finally {
      setSaving(false);
    }
  };

  const deleteAddress = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/auth/addresses/${id}`);
      setAddresses((previous) =>
        previous.filter((address) => address._id !== id)
      );
      setSuccess("Address deleted successfully!");
    } catch (err) {
      setError(err.message || "Unable to delete address.");
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (passwordForm.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSaving(true);

    try {
      const data = await api.patch("/auth/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      setSuccess(data.message || "Password changed successfully!");

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(err.message || "Unable to change password.");
    } finally {
      setSaving(false);
    }
  };

  const settingsGroups = [
    {
      title: "Account",
      description: "Manage your personal information and profile.",
      icon: User,
      items: [
        {
          name: "Personal Information",
          detail: "Name, email and phone number",
          action: () => openPanel("profile"),
        },
        {
          name: "Profile Settings",
          detail: "Update your profile details",
          action: () => openPanel("profile"),
        },
      ],
    },
    {
      title: "Location",
      description: "Manage your service location preferences.",
      icon: MapPin,
      items: [
        {
          name: "Saved Addresses",
          detail: "Manage your home and other addresses",
          action: () => openPanel("addresses"),
        },
        {
          name: "Location Preferences",
          detail: "Choose your preferred service area",
          action: () => openPanel("location"),
        },
      ],
    },
    {
      title: "Notifications",
      description: "Choose how you receive updates.",
      icon: Bell,
      items: [
        {
          name: "Booking Notifications",
          detail: "Updates about your appointments",
          action: () => openPanel("notifications"),
        },
        {
          name: "Email Notifications",
          detail: "Service updates through email",
          action: () => openPanel("notifications"),
        },
      ],
    },
    {
      title: "Security",
      description: "Manage your account security.",
      icon: Shield,
      items: [
        {
          name: "Password & Security",
          detail: "Update your password",
          action: () => openPanel("password"),
        },
        {
          name: "Privacy",
          detail: "Manage privacy preferences",
          action: () => openPanel("privacy"),
        },
      ],
    },
  ];

  const panelTitles = {
    profile: "Personal Information",
    addresses: "Saved Addresses",
    location: "Location Preferences",
    notifications: "Notification Preferences",
    password: "Password & Security",
    privacy: "Privacy Settings",
  };

  return (
    <div className="settings-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">PREFERENCES</p>
          <h1>Settings</h1>
          <p>Manage your account and ServiceLoop preferences.</p>
        </div>
      </div>

      <div className="settings-content">
        {settingsGroups.map((group, index) => {
          const Icon = group.icon;

          return (
            <div className="settings-group-card" key={index}>
              <div className="settings-group-header">
                <div className="settings-group-icon">
                  <Icon size={21} />
                </div>

                <div>
                  <h2>{group.title}</h2>
                  <p>{group.description}</p>
                </div>
              </div>

              <div className="settings-items">
                {group.items.map((item, itemIndex) => (
                  <button
                    className="settings-item"
                    key={itemIndex}
                    onClick={item.action}
                  >
                    <div>
                      <h3>{item.name}</h3>
                      <p>{item.detail}</p>
                    </div>

                    <ChevronRight size={19} />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {activePanel && (
        <div
          className="profile-modal-overlay"
          onClick={closePanel}
        >
          <div
            className="profile-modal settings-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="profile-modal-header">
              <div>
                <h2>{panelTitles[activePanel]}</h2>
                <p>Manage your ServiceLoop account preferences.</p>
              </div>

              <button
                className="profile-modal-close"
                onClick={closePanel}
              >
                <X size={21} />
              </button>
            </div>

            {loading ? (
              <div className="profile-loading">
                <LoaderCircle size={28} className="loading-icon" />
                <p>Loading settings...</p>
              </div>
            ) : (
              <>
                {error && <p className="profile-error">{error}</p>}
                {success && <p className="profile-success">{success}</p>}

                {/* PERSONAL INFORMATION */}
                {activePanel === "profile" && (
                  <form onSubmit={saveProfile}>
                    <div className="profile-form-group">
                      <label>Full Name</label>
                      <input
                        name="name"
                        value={profile.name}
                        onChange={handleProfileChange}
                        required
                      />
                    </div>

                    <div className="profile-form-group">
                      <label>Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={profile.email}
                        onChange={handleProfileChange}
                        required
                      />
                    </div>

                    <div className="profile-form-group">
                      <label>Phone Number</label>
                      <input
                        name="phone"
                        value={profile.phone}
                        onChange={handleProfileChange}
                      />
                    </div>

                    <div className="profile-form-group">
                      <label>Address</label>
                      <textarea
                        name="address"
                        value={profile.address}
                        onChange={handleProfileChange}
                        rows="3"
                      />
                    </div>

                    <button
                      type="submit"
                      className="profile-save-button"
                      disabled={saving}
                    >
                      <Save size={17} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </form>
                )}

                {/* SAVED ADDRESSES */}
                {activePanel === "addresses" && (
                  <>
                    <div className="saved-address-list">
                      {addresses.length === 0 ? (
                        <p className="settings-empty">
                          No saved addresses yet. Add your first address below.
                        </p>
                      ) : (
                        addresses.map((address) => (
                          <div
                            className="saved-address-card"
                            key={address._id}
                          >
                            <div>
                              <span className="address-label">
                                <MapPin size={15} />
                                {address.label}
                              </span>
                              <p>{address.address}</p>
                              <small>
                                {address.city} {address.pincode}
                              </small>
                            </div>

                            <div className="address-actions">
                              <button
                                type="button"
                                onClick={() => editAddress(address)}
                                title="Edit address"
                              >
                                <Edit size={17} />
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteAddress(address._id)}
                                title="Delete address"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <h3 className="settings-form-heading">
                      {editingAddressId ? "Edit Address" : "Add New Address"}
                    </h3>

                    <form onSubmit={saveAddress}>
                      <div className="profile-form-group">
                        <label>Address Label</label>
                        <select
                          name="label"
                          value={addressForm.label}
                          onChange={handleAddressChange}
                        >
                          <option>Home</option>
                          <option>Work</option>
                          <option>Other</option>
                        </select>
                      </div>

                      <div className="profile-form-group">
                        <label>Full Address</label>
                        <textarea
                          name="address"
                          value={addressForm.address}
                          onChange={handleAddressChange}
                          placeholder="House number, street, landmark..."
                          required
                        />
                      </div>

                      <div className="profile-form-group">
                        <label>City</label>
                        <input
                          name="city"
                          value={addressForm.city}
                          onChange={handleAddressChange}
                          required
                        />
                      </div>

                      <div className="profile-form-group">
                        <label>Pincode</label>
                        <input
                          name="pincode"
                          value={addressForm.pincode}
                          onChange={handleAddressChange}
                        />
                      </div>

                      <button
                        type="submit"
                        className="profile-save-button"
                        disabled={saving}
                      >
                        <Save size={17} />
                        {saving
                          ? "Saving..."
                          : editingAddressId
                          ? "Update Address"
                          : "Add Address"}
                      </button>

                      {editingAddressId && (
                        <button
                          type="button"
                          className="settings-secondary-button"
                          onClick={resetAddressForm}
                        >
                          Cancel Editing
                        </button>
                      )}
                    </form>
                  </>
                )}

                {/* LOCATION PREFERENCES */}
                {activePanel === "location" && (
                  <div>
                    <div className="profile-form-group">
                      <label>Preferred Service Area</label>
                      <input
                        value={preferences.preferredLocation}
                        onChange={(e) =>
                          setPreferences({
                            ...preferences,
                            preferredLocation: e.target.value,
                          })
                        }
                        placeholder="Enter your preferred city or area"
                      />
                      <small className="settings-hint">
                        This helps you choose services in your preferred area.
                      </small>
                    </div>

                    <button
                      className="profile-save-button"
                      onClick={savePreferences}
                      disabled={saving}
                    >
                      <Save size={17} />
                      {saving ? "Saving..." : "Save Location"}
                    </button>
                  </div>
                )}

                {/* NOTIFICATIONS */}
                {activePanel === "notifications" && (
                  <div>
                    <div className="settings-toggle-row">
                      <div>
                        <h3>Booking Notifications</h3>
                        <p>Receive updates about booking requests and status.</p>
                      </div>

                      <label className="settings-switch">
                        <input
                          type="checkbox"
                          checked={preferences.notifications.booking}
                          onChange={(e) =>
                            setPreferences({
                              ...preferences,
                              notifications: {
                                ...preferences.notifications,
                                booking: e.target.checked,
                              },
                            })
                          }
                        />
                        <span className="settings-slider"></span>
                      </label>
                    </div>

                    <div className="settings-toggle-row">
                      <div>
                        <h3>Email Notifications</h3>
                        <p>Receive service updates through email.</p>
                      </div>

                      <label className="settings-switch">
                        <input
                          type="checkbox"
                          checked={preferences.notifications.email}
                          onChange={(e) =>
                            setPreferences({
                              ...preferences,
                              notifications: {
                                ...preferences.notifications,
                                email: e.target.checked,
                              },
                            })
                          }
                        />
                        <span className="settings-slider"></span>
                      </label>
                    </div>

                    <button
                      className="profile-save-button"
                      onClick={savePreferences}
                      disabled={saving}
                    >
                      <Save size={17} />
                      {saving ? "Saving..." : "Save Preferences"}
                    </button>
                  </div>
                )}

                {/* PASSWORD */}
                {activePanel === "password" && (
                  <form onSubmit={savePassword}>
                    <div className="profile-form-group">
                      <label>Current Password</label>
                      <input
                        type={showPasswords ? "text" : "password"}
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            currentPassword: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="profile-form-group">
                      <label>New Password</label>
                      <input
                        type={showPasswords ? "text" : "password"}
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            newPassword: e.target.value,
                          })
                        }
                        minLength="8"
                        required
                      />
                    </div>

                    <div className="profile-form-group">
                      <label>Confirm New Password</label>
                      <input
                        type={showPasswords ? "text" : "password"}
                        value={passwordForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            confirmPassword: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <button
                      type="button"
                      className="settings-secondary-button"
                      onClick={() => setShowPasswords(!showPasswords)}
                    >
                      {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                      {showPasswords ? "Hide Passwords" : "Show Passwords"}
                    </button>

                    <button
                      type="submit"
                      className="profile-save-button"
                      disabled={saving}
                    >
                      <Lock size={17} />
                      {saving ? "Updating..." : "Change Password"}
                    </button>
                  </form>
                )}

                {/* PRIVACY */}
                {activePanel === "privacy" && (
                  <div>
                    <div className="settings-toggle-row">
                      <div>
                        <h3>Profile Visibility</h3>
                        <p>
                          Allow your profile to be visible to other ServiceLoop
                          users.
                        </p>
                      </div>

                      <label className="settings-switch">
                        <input
                          type="checkbox"
                          checked={preferences.privacy.profileVisible}
                          onChange={(e) =>
                            setPreferences({
                              ...preferences,
                              privacy: {
                                ...preferences.privacy,
                                profileVisible: e.target.checked,
                              },
                            })
                          }
                        />
                        <span className="settings-slider"></span>
                      </label>
                    </div>

                    <button
                      className="profile-save-button"
                      onClick={savePreferences}
                      disabled={saving}
                    >
                      <Save size={17} />
                      {saving ? "Saving..." : "Save Privacy Settings"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;