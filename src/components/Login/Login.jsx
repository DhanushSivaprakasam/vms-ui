import { useState } from "react";
// import { api } from "../../service/Api";
import { FiUser, FiLock, FiEye, FiEyeOff, } from "react-icons/fi";
import "./Login.css";
import logo from "/logo.png";

const Login = ({ onLogin, onNavigateToSignUp, onNavigateToForgotPassword, loginError }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
      e.preventDefault();

      setLoading(true);

      try {
        await onLogin({
          email,
          password,
        });
      } finally {
        setLoading(false);
      }
    };

  return (
    <div id="login-screen">

      {/* Right Panel */}
      <div className="login-form-panel">
        <div className="login-form-container">

          {/* BRAND */}
          <div className="login-brand">
           <img src={logo} alt="VMS Logo" className="login-logo" />
            <div className="login-brand-name">
              VMS
              <small>Visitors Management System</small>
            </div>
          </div>

          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">
            Sign in to continue to your dashboard
          </p>

          {/* ERROR */}
          {loginError && (
            <div className="login-error-custom">
              Invalid username/email or password. Please try again.
            </div>
          )}
          
          <form onSubmit={handleSubmit}>

          {/* EMAIL */}
          <div className="form-group-custom">
            <label className="form-label-custom">Email</label>

            <div className="form-input-row">

              <FiUser className="form-icon-custom" />

              <input
                type="text"
                className="form-input-custom"
                placeholder="xyz@gmail.com or Username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="form-group-custom">
            <label className="form-label-custom">
              Password
              </label>

            <div className= "form-input-row ">
              
              <FiLock className="form-icon-custom" />

              <input
                 type={showPassword ? "text" : "password"}
                 className="form-input-custom"
                 placeholder="Password"
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 autoComplete="current-password"
                 required
              />

<span
  className="password-eye"
  onClick={() => setShowPassword(!showPassword)}
>
  {showPassword ? <FiEyeOff /> : <FiEye />}
</span>
            </div>
          </div>

          {/* FORGOT */}
          <a
            href="#"
            className="forgot-password-link"
            onClick={onNavigateToForgotPassword}
          >
            Forgot Password?
          </a>

          
          <button
          type="submit"
           disabled={loading}
          className="btn-login-custom"
          >
          {loading ? (
          <>
         <span className="spinner"></span>
         Logging in...
         </>
         ) : (
         "LOGIN"
          )}
         </button>
          </form>
          {/* SIGNUP */}
          <div className="login-signup-link">
            Don’t have an account?{" "}
            <button
              className="link-btn"
              onClick={onNavigateToSignUp}
            >
              Sign Up
            </button>
          </div>

          {/* FOOTER */}
          <div className="login-footer-custom">
            Visitors Management System © 2025
          </div>

        </div>
      </div>

    </div>
  );
};

export default Login;