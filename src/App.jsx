import { useState, useEffect } from "react";
import { api } from "./service/Api";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./components/Login/Login";
import Signup from "./components/Signup/Signup";

import Sidebar from "./components/Sidebar/Sidebar";
import Topbar from "./components/Topbar/Topbar";

import ForgotPassword from "./components/ForgotPassword/ForgotPassword";
import ResetPassword from "./components/ResetPassword/ResetPassword";

import Dashboard from "./pages/Dashboard";
import Visitors from "./pages/Visitors";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import UsersPage from "./pages/UsersPage";
import CheckInOut from "./pages/CheckInOut"; // <-- added
import "bootstrap-icons/font/bootstrap-icons.css";

import "./index.css";

function App() {
  const [page, setPage] = useState("login");
  const [resetEmail, setResetEmail] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState("");

  const [currentPage, setCurrentPage] = useState(
  localStorage.getItem("currentPage") || "Dashboard"
);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState(false);


  const handleLogin = async (credentials) => {
    setLoading(true);
    setLoginError(false);

    try {
      const response = await api.post("api/auth/login/", {
  email: credentials.email,
  password: credentials.password,
});

console.log("FULL RESPONSE", response);
console.log("RESPONSE DATA", response.data);

const data = response.data;

console.log(JSON.stringify(data, null, 2));

const accessToken =
  data?.access ||
  data?.access_token ||
  data?.token;

const refreshToken =
  data?.refresh ||
  data?.refresh_token;

if (!data || !accessToken) {
  throw new Error(
    data?.message ||
    data?.detail ||
    "Invalid credentials."
  );
}

localStorage.setItem("accessToken", accessToken);
console.log("Saved Token:", accessToken);
console.log("LocalStorage Token:", localStorage.getItem("accessToken"));

if (refreshToken) {
  localStorage.setItem("refreshToken", refreshToken);
}

console.log("Login Response:", data);
console.log("ORG:", data.org_id);

localStorage.setItem("org_id", data.org_id);

localStorage.setItem("first_name", data.first_name || "");
localStorage.setItem("last_name", data.last_name || "");
localStorage.setItem("full_name", data.full_name || "");

console.log("Saved ORG:", localStorage.getItem("org_id"));

const permissions = data.permissions || {};
localStorage.setItem("permissions", JSON.stringify(permissions));

api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;

// Save user details
localStorage.setItem("full_name", data.full_name);
localStorage.setItem("role", data.role);

// Keep role in React state
setRole(data.role);


// role_id response-la irundha mattum save pannunga
if (data.role_id) {
  localStorage.setItem("role_id", data.role_id);
}

toast.success("Login successful! Welcome back ");  

setIsLoggedIn(true);
setCurrentPage("Dashboard");
    } catch (error) {
      console.error("Login failed:", error);
      setLoginError(true);
      const serverMessage =
        error.response?.data?.message ||
        error.response?.data?.detail ||
        error.message ||
        "Invalid credentials. Please try again.";
      toast.error(serverMessage); 
    } finally {
      setLoading(false);
    }
  };

      useEffect(() => {
      const token = localStorage.getItem("accessToken");
      const savedRole = localStorage.getItem("role");

      if (token) {
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setIsLoggedIn(true);

        if (savedRole) {
          setRole(savedRole);
        }
      }
    }, []);

    useEffect(() => {
  if (isLoggedIn) {
    localStorage.setItem("currentPage", currentPage);
  }
}, [currentPage, isLoggedIn]);

    const handleLogout = () => {
      // Clear tokens
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");

      // Clear user data
      localStorage.removeItem("role");
      localStorage.removeItem("permissions");
      localStorage.removeItem("org_id");
      localStorage.removeItem("currentPage");

      localStorage.removeItem("first_name");
      localStorage.removeItem("last_name");
      localStorage.removeItem("full_name");

      // Remove Authorization header
      delete api.defaults.headers.common["Authorization"];

      // Reset state
      setIsLoggedIn(false);
      setRole("");
      setCurrentPage("Dashboard");
      setPage("login");
    };

  const renderPage = () => {

    // localStorage la irukkura permissions-a edukurom
    const permissionData = localStorage.getItem("permissions");

      const permissions =
        permissionData && permissionData !== "undefined"
          ? JSON.parse(permissionData)
          : {};

    switch (currentPage) {
      case "Dashboard": return <Dashboard role={role} />;
      case "Visitors":  return <Visitors />;
      case "Users":     return <UsersPage />;
      case "Reports":   return <Reports />;

      case "Check-in / Check-out": // <-- added
        if (!permissions.checkin_checkout) {
          return <Dashboard role={role} />;
        }
        return <CheckInOut />;

      case "Settings":
        // settings permission illana, Settings component render pannaamal
        // Dashboard ku thirumbi anuppurom (extra safety, sidebar-oda double protection)
        if (!permissions.settings) {
          return <Dashboard role={role} />;
        }
        return <Settings />;

      default: return <Dashboard role={role} />;
    }
  };

  const pageSubtitles = {
    Dashboard: "Monitor visitor volume, entry status, and recent movement.",
    Visitors: "Track and manage all site visitors.",
    Users: "Manage system users, roles, and access.",
    Reports: "Monitor, analyze and manage visitor reports efficiently.",
    "Check-in / Check-out": "Manage visitor entry and exit using QR Scan.", // <-- added
    Settings: "Manage system preferences and configuration.",
  };
  return (
  <>
    <ToastContainer position="top-right" autoClose={3000} />

    {!isLoggedIn ? (
      page === "login" ? (
        <Login
          onLogin={handleLogin}
          onNavigateToSignUp={() => setPage("signup")}
          onNavigateToForgotPassword={() => setPage("forgot-password")}
          loginError={loginError}
        />
      ) : page === "signup" ? (
        <Signup
          onNavigateToLogin={() => setPage("login")}
        />
      ) : page === "forgot-password" ? (
        <ForgotPassword
          onBackToLogin={() => setPage("login")}
          onNavigateToResetPassword={(email) => {
            setResetEmail(email);
            setPage("reset-password");
          }}
        />
      ) : (
        <ResetPassword
          email={resetEmail}
          onBackToLogin={() => setPage("login")}
        />
      )
    ) : (
      <div className="app-layout">
        <Sidebar
          role={role}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          onLogout={handleLogout}
        />

        <div className="main-area">
          <Topbar
            currentPage={currentPage}
            pageSubtitle={pageSubtitles[currentPage]}
            role={role}
          />

          <div className="page-content">
            {renderPage()}
          </div>
        </div>
      </div>
    )}
  </>
);
}
export default App;