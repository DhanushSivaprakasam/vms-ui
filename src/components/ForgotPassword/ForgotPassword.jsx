import { useState } from "react";
import { api } from "../../service/Api";
import { toast } from "react-toastify";
import { FiMail } from "react-icons/fi";
import "./ForgotPassword.css";
import logo from "/logo.png";

const ForgotPassword = ({ onBackToLogin, onNavigateToResetPassword, }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await api.post(
        "api/auth/users/forgot-password/",
        {
          email,
        }
      );

      toast.success(response.data.message);

      onNavigateToResetPassword(email);
    } catch (error) {
      toast.error(
        error.response?.data?.error ||
        "Unable to send OTP."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="forgot-password-screen">
      <div className="forgot-password-container">

        <div className="login-brand">
          <img src={logo} alt="VMS Logo" className="login-logo" />

          <div className="login-brand-name">
            VMS
            <small>Visitors Management System</small>
          </div>
        </div>

        <h2 className="forgot-title">
          Forgot Password
        </h2>

        <p className="forgot-subtitle">
          Enter your registered email address.
        </p>

        <form onSubmit={handleSendOTP}>

          <div className="form-group-custom">
            <label className="form-label-custom">
              Email
            </label>

            <div className="form-input-row">
              <FiMail className="form-icon-custom" />

              <input
                type="email"
                className="form-input-custom"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-login-custom"
            disabled={loading}
          >
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>

          <button
            type="button"
            className="back-btn"
            onClick={onBackToLogin}
          >
            Back to Login
          </button>

        </form>

      </div>
    </div>
  );
};

export default ForgotPassword;