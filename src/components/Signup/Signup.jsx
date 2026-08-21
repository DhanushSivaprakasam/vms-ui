import React, { useState, useEffect } from "react";
import "./Signup.css";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { api } from "../../service/Api";
import { toast } from "react-toastify";

const Signup = ({ onNavigateToLogin }) => {
  const [form, setForm] = useState({
    org_name: "",
    email: "",
    phone: "",
    username: "",
    password: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [passwordMatchMessage, setPasswordMatchMessage] = useState("");
  const [passwordMatchColor, setPasswordMatchColor] = useState("");

  const passwordChecks = {
  length: form.password.length >= 8,
  uppercase: /[A-Z]/.test(form.password),
  lowercase: /[a-z]/.test(form.password),
  number: /\d/.test(form.password),
  special: /[!@#$%^&*(),.?":{}|<>]/.test(form.password),
};

      const validate = () => {
      const e = {};

      if (!form.org_name.trim())
        e.org_name = "Organization Name is required.";

      if (!form.email.trim()) {
        e.email = "Email is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        e.email = "Enter a valid email address.";
      }

      if (!form.phone.trim()) {
        e.phone = "Phone Number is required.";
      } 
      else if (!/^\d{10}$/.test(form.phone)) {
        e.phone = "Phone number must be exactly 10 digits";
      }

      if (!form.username.trim())
        e.username = "Username is required.";

      const passwordRegex = 
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;

      if (!form.password.trim()) {
        e.password = "Password is required.";
      } else if (!passwordRegex.test(form.password)) {
        e.password = 
        "Password must be at least* charecters and contain an uppercase letter, lowercase letter, number, and special character. "
      }


      // 👇 add this below password validation
      if (!form.confirmPassword.trim()) {
        e.confirmPassword = "Confirm Password is required.";
      } else if (form.password !== form.confirmPassword) {
        e.confirmPassword = "Passwords do not match.";
      }

      return e;
    };

       const handleChange = (e) => {
        const { name, value } = e.target;

        // Phone number only digits and max 10
        if (name === "phone") {
          const phoneValue = value.replace(/\D/g, ""); // only numbers

          if (phoneValue.length <= 10) {
            setForm((prev) => ({
              ...prev,
              phone: phoneValue,
            }));

            if(errors.phone){
              setErrors((prev) => ({
                ...prev,
                phone: "",
              }));
            }
          }
          return;
        }

        const updateForm = {
          ...form,
          [name]: value,
        };

        setForm(updateForm);

        if (
          name === "password" ||
          name === "confirmPassword"
        ) {
          if (updateForm.confirmPassword === "") {
            setPasswordMatchMessage("");
          } else if (
            updateForm.password === updateForm.confirmPassword
          ) {
            setPasswordMatchMessage("✓ Passwords match");
            setPasswordMatchColor("success");
          } else {
            setPasswordMatchMessage("✗ Passwords do not match");
            setPasswordMatchColor("error");
          }
        }

        if (errors[name]) {
          setErrors((prev) => ({
            ...prev,
            [name]: "",
          }));
        }
        };

        const handleSignUp = async () => {
  const validationErrors = validate();

  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    return;
  }

  setLoading(true);

  try {
    const payload = {
      org_name: form.org_name,
      email: form.email,
      phone: form.phone,
      username: form.username,
      password: form.password,
      confirm_password: form.confirmPassword,
    };

    const response = await api.post(
        "/organizations/create/",
        payload
      );
    console.log("Signup Success:", response.data);

    toast.success("Account created successfully! "); 
    setTimeout(() => {
      onNavigateToLogin();
    }, 1500);

  } catch (error) {

    console.log("Full Error:", error);

    console.log("Response:", error.response);

    console.log("Data:", error.response?.data);

      const message =
        error.response?.data?.password?.[0] ||
        error.response?.data?.phone?.[0] ||
        error.response?.data?.email?.[0] ||
        error.response?.data?.username?.[0] ||
        error.response?.data?.detail ||
        "Signup failed. Please try again.";

      toast.error(message); 

      setLoading(false);
  }
};
             return (
              <div className="signup-container">

                <div className="signup-card">

                  {/* LEFT IMAGE PANEL */}
                  <div className="left-panel"> </div>

                  {/* RIGHT PANEL */}
                  <div className="right-panel">

                    <h1>Create Account</h1>

                    <p className="signup-sub">
                      Fill in your details to get started
                    </p>

            {/* Row 1 */}

            <div className="signup-row">

            <div className="form-group">

            <label>
            Organization Name
            <span className="req">*</span>
            </label>

            <input
            type="text"
            name="org_name"
            className="form-input"
            placeholder="Enter organization name"
            value={form.org_name}
            onChange={handleChange}
            />

            {errors.org_name &&
            <span className="field-error">
            {errors.org_name || ""}
            </span>
            }

            </div>

            <div className="form-group">

            <label>
            Email Address
            <span className="req">*</span>
            </label>

            <input
            type="email"
            name="email"
            className="form-input"
            placeholder="Enter email address"
            value={form.email}
            onChange={handleChange}
            />

            {errors.email &&
            <span className="field-error">
            {errors.email || ""}
            </span>
            }

            </div>

            </div>


            {/* Row 2 */}

            <div className="signup-row">

            <div className="form-group">

            <label>
            Phone Number
            <span className="req">*</span>
            </label>

            <input
            type="text"
            name="phone"
            className="form-input"
            placeholder="Enter phone number"
            value={form.phone}
            onChange={handleChange}
            />

            {errors.phone &&
            <span className="field-error">
            {errors.phone || ""}
            </span>
            }

            </div>


            <div className="form-group">

            <label>
            Username
            <span className="req">*</span>
            </label>

            <input
            type="text"
            name="username"
            className="form-input"
            placeholder="Enter username"
            value={form.username}
            onChange={handleChange}
            />

            {errors.username &&
            <span className="field-error">
            {errors.username || ""}
            </span>
            }

            </div>

            </div>


            {/* Row 3 */}

            <div className="signup-row">

            <div className="form-group">

            <label>
            Password
            <span className="req">*</span>
            </label>

            <div className="password-box">

            <input
            type={showPassword ? "text":"password"}
            name="password"
            className="form-input"
            placeholder="Create password"
            value={form.password}
            onChange={handleChange}
            />

            <span
            className="eye-icon"
            onClick={() =>
            setShowPassword(!showPassword)
            }
            >
            {showPassword ?
            <FaEyeSlash/>
            :
            <FaEye/>
            }
            </span>

            </div>

            {errors.password && (
              <span className="field-error">
                {errors.password}
              </span>
            )}

            </div>


            <div className="form-group">

            <label>
            Confirm Password
            <span className="req">*</span>
            </label>

            <div className="password-box">

            <input
            type={
            showConfirmPassword
            ? "text"
            : "password"
            }
            name="confirmPassword"
            className="form-input"
            placeholder="Confirm password"
            value={form.confirmPassword}
            onChange={handleChange}
            />

            <span
            className="eye-icon"
            onClick={() =>
            setShowConfirmPassword(
            !showConfirmPassword
            )
            }
            >
            {showConfirmPassword ?
            <FaEyeSlash/>  : <FaEye/>}
            </span>
          </div>

          {passwordMatchMessage && (
            <div
                className={
                  passwordMatchColor === "success"
                    ? "match-success"
                    : "match-error"
                }
              >
                {passwordMatchMessage}
              </div>
            )}

            </div>            

          </div>

                      <div className="password-rules">

              <p><strong>Your password must include:</strong></p>

              <p className={passwordChecks.length ? "valid" : "invalid"}>
                {passwordChecks.length ? "✓" : "✗"} Minimum 8 characters
              </p>

              <p className={passwordChecks.uppercase ? "valid" : "invalid"}>
                {passwordChecks.uppercase ? "✓" : "✗"} One uppercase letter
              </p>

              <p className={passwordChecks.lowercase ? "valid" : "invalid"}>
                {passwordChecks.lowercase ? "✓" : "✗"} One lowercase letter
              </p>

              <p className={passwordChecks.number ? "valid" : "invalid"}>
                {passwordChecks.number ? "✓" : "✗"} One number
              </p>

              <p className={passwordChecks.special ? "valid" : "invalid"}>
                {passwordChecks.special ? "✓" : "✗"} One special character
              </p>

            </div>


          <button
          className="btn-primary"
          onClick={handleSignUp}
          disabled={loading}
          >
          {loading ? "⏳ Loading..." : "Create Account"}
          </button>


            <div className="login-text">

            Already have an account?

            <span
            onClick={onNavigateToLogin}
            >
            Login
            </span>

            </div>

                </div>
            </div>
          </div>
            );
};

export default Signup;