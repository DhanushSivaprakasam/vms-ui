import { useState } from "react";
import { api } from "../../service/Api";
import { toast } from "react-toastify";
import { FiLock, FiShield } from "react-icons/fi";

import "./ResetPassword.css";

const ResetPassword = ({ email, onBackToLogin }) => {
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [passwordError, setPasswordError] = useState("");

  const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;

  const handleReset = async (e) => {
    e.preventDefault();

    setPasswordError("");

    if (!passwordRegex.test(newPassword)) {
      setPasswordError(
        "Password must be at least 8 characters and contain an uppercase letter, lowercase letter, number, and special character."
      );
      return;
    }

    try {
      const response = await api.post(
        "api/auth/users/reset-password/",
        {
          email,
          otp,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }
      );

      toast.success(response.data.message);

      onBackToLogin();
    } catch (error) {
      console.log("Reset Password Error:", error.response?.data);

      toast.error(
        error.response?.data?.error ||
        "Password reset failed."
      );
    }
  };

  return (
    <div id="reset-password-screen">
      <div className="reset-password-container">

        {/* Brand */}
        <div className="login-brand">
          <div className="login-brand-icon">V</div>

          <div className="login-brand-name">
            VMS
            <small>Visitors Management System</small>
          </div>
        </div>

        <h2 className="reset-title">
          Reset Password
        </h2>

        <p className="reset-subtitle">
          Enter the OTP sent to your email and create a new password.
        </p>

        <form onSubmit={handleReset}>

          {/* OTP */}
          <div className="form-group-custom">
            <label className="form-label-custom">
              OTP
            </label>

            <input
              type="text"
              className="reset-input"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
          </div>

          {/* New Password */}
          <div className="form-group-custom">
            <label className="form-label-custom">
              New Password
            </label>

            <input
              type="password"
              className="reset-input"
              placeholder="Enter New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            {passwordError &&(
              <span className="field-error">
                {passwordError}
              </span>
            )}
          </div>

          {/* Confirm Password */}
          <div className="form-group-custom">
            <label className="form-label-custom">
              Confirm Password
            </label>

            <input
              type="password"
              className="reset-input"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => {setConfirmPassword(e.target.value);}}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-reset"
          >
            Reset Password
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

export default ResetPassword;