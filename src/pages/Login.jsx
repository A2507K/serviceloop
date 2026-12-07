import { useState } from "react";
import {
  Wrench,
  Eye,
  EyeOff,
  ArrowRight,
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  BriefcaseBusiness,
  IndianRupee,
} from "lucide-react";

import api from "../api";
import "./Login.css";

function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    profession: "",
    experience: "",
    startingPrice: "",
    location: "",
    address: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      phone: "",
      profession: "",
      experience: "",
      startingPrice: "",
      location: "",
      address: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      if (isLogin) {
        const data = await api.post("/auth/login", {
          email: formData.email,
          password: formData.password,
        });

        localStorage.setItem("serviceloop_token", data.token);
        localStorage.setItem(
          "serviceloop_user",
          JSON.stringify(data.user)
        );

        setMessage("Login successful!");
        setMessageType("success");

        setTimeout(() => {
          window.location.href = "/";
        }, 700);
      } else {
        const registrationData = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role,
        };

        if (role === "provider") {
          Object.assign(registrationData, {
            phone: formData.phone,
            profession: formData.profession,
            experience: formData.experience,
            startingPrice: formData.startingPrice,
            location: formData.location,
            address: formData.address,
          });
        }

        const data = await api.post(
          "/auth/register",
          registrationData
        );

        setMessage(
          data.message || "Registration successful! Please sign in."
        );
        setMessageType("success");

        setTimeout(() => {
          setIsLogin(true);
          setRole("customer");
          resetForm();
          setMessage("");
        }, 1500);
      }
    } catch (error) {
      setMessage(
        error.message || "Something went wrong. Please try again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* LEFT SECTION */}
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <Wrench size={22} />
          </div>
          <span>ServiceLoop</span>
        </div>

        <div className="auth-content">
          <span className="auth-tagline">
            YOUR SERVICES, SIMPLIFIED
          </span>

          <h1>
            Trusted help.
            <br />
            Right when you
            <br />
            <span>need it.</span>
          </h1>

          <p>
            Connect with verified professionals for your home,
            apartment or business. Quality service starts here.
          </p>

          <div className="auth-features">
            <div>
              <span className="auth-feature-number">500+</span>
              <span>Professionals</span>
            </div>

            <div>
              <span className="auth-feature-number">5</span>
              <span>Service categories</span>
            </div>

            <div>
              <span className="auth-feature-number">4.8★</span>
              <span>Average rating</span>
            </div>
          </div>
        </div>

        <div className="auth-left-footer">
          © 2026 ServiceLoop. Making everyday easier.
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="auth-right">
        <div className="auth-form-container">
          <div className="auth-mobile-brand">
            <Wrench size={22} />
            <span>ServiceLoop</span>
          </div>

          <div className="auth-form-heading">
            <h2>
              {isLogin ? "Welcome back!" : "Create an account"}
            </h2>

            <p>
              {isLogin
                ? "Enter your details to access your account."
                : "Join ServiceLoop and get things done."}
            </p>
          </div>

          {/* ROLE SELECTION */}
          {!isLogin && (
            <div className="auth-role-selection">
              <label>I want to join as</label>

              <div className="auth-role-options">
                <button
                  type="button"
                  className={role === "customer" ? "active" : ""}
                  onClick={() => setRole("customer")}
                >
                  <User size={18} />
                  Customer
                </button>

                <button
                  type="button"
                  className={role === "provider" ? "active" : ""}
                  onClick={() => setRole("provider")}
                >
                  <Wrench size={18} />
                  Service Provider
                </button>
              </div>
            </div>
          )}

          {/* FORM */}
          <form className="auth-form" onSubmit={handleSubmit}>
            {/* NAME */}
            {!isLogin && (
              <div className="auth-input-group">
                <label>Full name</label>

                <div className="auth-input-wrapper">
                  <User size={18} />

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            {/* EMAIL */}
            <div className="auth-input-group">
              <label>Email address</label>

              <div className="auth-input-wrapper">
                <Mail size={18} />

                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="auth-input-group">
              <label>Password</label>

              <div className="auth-input-wrapper">
                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* PROVIDER DETAILS */}
            {!isLogin && role === "provider" && (
              <>
                <div className="auth-input-group">
                  <label>Phone number</label>

                  <div className="auth-input-wrapper">
                    <Phone size={18} />

                    <input
                      type="tel"
                      name="phone"
                      placeholder="Enter phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Profession</label>

                  <div className="auth-input-wrapper">
                    <BriefcaseBusiness size={18} />

                    <select
                      name="profession"
                      value={formData.profession}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select your profession</option>
                      <option value="Electrician">Electrician</option>
                      <option value="Plumber">Plumber</option>
                      <option value="Carpenter">Carpenter</option>
                      <option value="Tailor">Tailor</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Experience (years)</label>

                  <div className="auth-input-wrapper">
                    <BriefcaseBusiness size={18} />

                    <input
                      type="number"
                      name="experience"
                      placeholder="Years of experience"
                      min="0"
                      value={formData.experience}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Starting price (₹)</label>

                  <div className="auth-input-wrapper">
                    <IndianRupee size={18} />

                    <input
                      type="number"
                      name="startingPrice"
                      placeholder="Enter starting price"
                      min="0"
                      value={formData.startingPrice}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Service location</label>

                  <div className="auth-input-wrapper">
                    <MapPin size={18} />

                    <input
                      type="text"
                      name="location"
                      placeholder="Example: Kozhikode"
                      value={formData.location}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Full address</label>

                  <div className="auth-input-wrapper">
                    <MapPin size={18} />

                    <input
                      type="text"
                      name="address"
                      placeholder="Enter your full address"
                      value={formData.address}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {/* FORGOT PASSWORD */}
            {isLogin && (
              <div className="auth-forgot-password">
                <button type="button">
                  Forgot password?
                </button>
              </div>
            )}

            {/* MESSAGE */}
            {message && (
              <div className={`auth-message ${messageType}`}>
                {message}
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              className="auth-submit-button"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isLogin
                ? "Sign in"
                : "Create account"}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          {/* SWITCH LOGIN / SIGNUP */}
          <div className="auth-switch">
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage("");
                setRole("customer");
                resetForm();
              }}
            >
              {isLogin ? "Sign up" : "Sign in"}
            </button>
          </div>

          <div className="auth-security-note">
            <Lock size={14} />
            Your information is secure and protected.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;