// import { api } from "../service/Api";
// import { useState, useRef, useEffect, useCallback } from "react";
// import "../Styles/Dashboard.css";

// import {
//   FaUsers,
//   FaCalendarCheck,
//   FaCheckCircle,
//   FaRegCalendarAlt,
//   FaChevronUp,
//   FaChevronDown,
//   FaBell,
// } from "react-icons/fa";
// import { BsCalendar3, BsCalendarWeek, BsCalendarMonth, BsCalendarRange } from "react-icons/bs";

// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   PieChart,
//   Pie,
//   Cell,
//   CartesianGrid,
// } from "recharts";

// import { getDashboardData,
//   getNotifications,
//   markNotificationRead,
// getMostVisitedUser,
// getLeastVisitedUser,
// getTotalUsersVisited,} from "../service/Dashboard"; 



// // ─── Helpers ──────────────────────────────────────────────────────────────────
// const pad2 = (n) => String(n).padStart(2, "0");
// const toISODate = (d) =>
//   `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

// /**
//  * Build the /api/dashboard/ query params from current filter state.
//  * Backend accepts: filter, date, month, year
//  */
// const buildDashboardParams = ({
//   filterType,
//   selectedDate,
//   selectedWeek,
//   selectedMonth,
//   selectedYear,
//   weekMonth,
//   weekYear,
// }) => {
//   const params = { filter: filterType };

//   if (filterType === "daily") {
//     params.date = toISODate(selectedDate);
//   } else if (filterType === "weekly") {
//     // Backend's weekly filter uses a date inside the target week.
//     // We derive the start-of-week date from the selected week number and month/year.
//     const weekStartDay = 1 + (selectedWeek - 1) * 7; // approximate day
//     const weekDate = new Date(weekYear, weekMonth - 1, weekStartDay);
//     params.date = toISODate(weekDate);
//   } else if (filterType === "monthly") {
//     params.month = selectedMonth;
//     params.year = selectedYear;
//   } else if (filterType === "yearly") {
//     params.year = selectedYear;
//   }

//   return params;
// };

// // ─── Dashboard Component ──────────────────────────────────────────────────────
// const Dashboard = ({ role }) => {


//   // ── KPI State ──
//   const [kpis, setKpis] = useState({
//     total_visitors: 0,
//     total_reject: 0,
//     total_appointments: 0,
//     incomplete_visits: 0,
//     completed_visits: 0,
//   });
//   const [mostVisitedUser, setMostVisitedUser] = useState(null);
//   const [leastVisitedUser, setLeastVisitedUser] = useState(null);
//   const [totalUsersVisited, setTotalUsersVisited] = useState(0);

//   // ── Chart State (main — driven by date filter) ──
//   const [chartData, setChartData] = useState([]);       // [{ name, visitors }]
//   const [chartLoading, setChartLoading] = useState(true);

//   // ── Monthly Chart State (always Jan–Dec, driven by chartYear) ──
//   const [monthlyChartData, setMonthlyChartData] = useState([]);
//   const [monthlyChartLoading, setMonthlyChartLoading] = useState(true);
//   const [chartYear, setChartYear] = useState(new Date().getFullYear());

//   // ── Activities State ──
//   const [activities, setActivities] = useState([]);
//   const [activitiesLoading, setActivitiesLoading] = useState(true);

//   // ── Top Hosts State (used for Top 5 Users pie chart) ──
//   const [topHosts, setTopHosts] = useState([]);

//   // ── Global Error ──
//   const [statsError, setStatsError] = useState(false);

//   /* ----------------------------------------------------------------
//    *  DATE / CALENDAR FILTER STATE
//    * ---------------------------------------------------------------- */

//   const [filterType, setFilterType] = useState("yearly");
//   const [popupMode, setPopupMode] = useState("year");
//   const [showCalendarPopup, setShowCalendarPopup] = useState(false);
//   const [calendarAnchor, setCalendarAnchor] = useState(new Date());
//   const [yearRangeStart, setYearRangeStart] = useState(2025);

//   const [selectedDate, setSelectedDate] = useState(new Date());
//   const [selectedWeek, setSelectedWeek] = useState(1);
//   const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
//   const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
//   const [weekMonth, setWeekMonth] = useState(new Date().getMonth() + 1);
//   const [weekYear, setWeekYear] = useState(new Date().getFullYear());
//   const [notifications, setNotifications] = useState([]);
//   const [showNotifications, setShowNotifications] = useState(false);
//   const notificationRef = useRef(null);

//   const filterRef = useRef(null);

//   const unreadCount = notifications.filter(
//     (n) => !n.is_read
// ).length;



// const fetchNotifications = useCallback(async () => {
//   try {
//     const res = await getNotifications();
//     setNotifications(res.data || []);
//   } catch (err) {
//     console.error(err);
//   }
// }, []);

// const handleNotificationClick = async (id) => {
//   try {
//     await markNotificationRead(id);

//     setNotifications((prev) =>
//   prev.map((n) =>
//     n.notification_id === id
//       ? { ...n, is_read: true }
//       : n
//   )
// );
//   } catch (err) {
//     console.error(err);
//   }
// };


  
//   const fetchDashboardData = useCallback(async (filterState) => {
//     setChartLoading(true);
//     setActivitiesLoading(true);
//     setStatsError(false);

//     try {
//       const params = buildDashboardParams(filterState);
//       const res = await getDashboardData(params);
//       const payload = res.data;

//       // ── Chart data: convert labels[] + data[] → [{ name, visitors }]
//       const rawLabels = Array.isArray(payload.labels) ? payload.labels : [];
//       const rawData = Array.isArray(payload.data) ? payload.data : [];
//       const formattedChart = rawLabels.map((label, i) => ({
//         name: String(label),
//         visitors: rawData[i] ?? 0,
//       }));

//       setChartData(formattedChart);

//       // ── KPIs from dashboard payload
//       const k = payload.kpis || {};

//       setKpis({
//         total_visitors: k.total_visitors ?? 0,
//         total_reject: k.total_reject ?? 0,
//         total_appointments: k.total_appointments ?? 0,
//         incomplete_visits: k.incomplete_visits ?? 0,
//         completed_visits: k.completed_visits ?? 0,
//       });

      
//       const rawActivities = Array.isArray(payload.recent_activities)
//         ? payload.recent_activities
//         : [];
//       setActivities(rawActivities);

//       // ── Top Visited Hosts
//       const rawHosts = Array.isArray(payload.top_visited_hosts)
//         ? payload.top_visited_hosts
//         : [];
//       setTopHosts(rawHosts);
//     } catch (error) {
//       console.error("Dashboard /api/dashboard/ error:", error);
//       setStatsError(true);
//       setChartData([]);
//       setActivities([]);
//       setTopHosts([]);
//     } finally {
//       setChartLoading(false);
//       setActivitiesLoading(false);
//     }
//   }, []);

  
//   const fetchMonthlyChart = useCallback(async (year) => {
//     setMonthlyChartLoading(true);
//     try {
//       const res = await getDashboardData({ filter: "yearly", year });
//       const payload = res.data;
//       const rawLabels = Array.isArray(payload.labels) ? payload.labels : [];
//       const rawData   = Array.isArray(payload.data)   ? payload.data   : [];
//       const formatted = rawLabels.map((label, i) => ({
//         name: String(label),
//         visitors: rawData[i] ?? 0,
//       }));
//       setMonthlyChartData(formatted);
//     } catch (err) {
//       console.error("Monthly chart fetch error:", err);
//       setMonthlyChartData([]);
//     } finally {
//       setMonthlyChartLoading(false);
//     }
//   }, []);

  
//   const fetchStandaloneKpis = useCallback(async () => {
//     try {
//       const [mostRes, leastRes, totalUsersRes] = await Promise.all([
//         getMostVisitedUser(),
//         getLeastVisitedUser(),
//         getTotalUsersVisited(),
//       ]);

//       // Most / Least Visited User response:
//       // { host, host__first_name, host__last_name, total_visits }
//       const formatUser = (data) => {
//         if (!data) return null;
//         const first = data.host__first_name || "";
//         const last = data.host__last_name || "";
//         const name = `${first} ${last}`.trim() || data.host || "—";
//         return { name, total_visits: data.total_visits ?? 0 };
//       };

//       setMostVisitedUser(formatUser(mostRes.data));
//       setLeastVisitedUser(formatUser(leastRes.data));

//       // Total Users Visited response: { total_users_visited: N }
//       setTotalUsersVisited(totalUsersRes.data?.total_users_visited ?? 0);
//     } catch (error) {
//       console.error("Dashboard standalone KPIs error:", error);
//       // Non-critical — leave defaults (null / 0)
//     }
//   }, []);

//   /* ----------------------------------------------------------------
//    *  EFFECTS
//    * ---------------------------------------------------------------- */

//   // On mount: set auth token and run initial fetches
//   useEffect(() => {
//     const token = localStorage.getItem("accessToken");
//     if (token) {
//       api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
//     }

//     const initialFilter = {
//       filterType,
//       selectedDate,
//       selectedWeek,
//       selectedMonth,
//       selectedYear,
//       weekMonth,
//       weekYear,
//     };
//     fetchDashboardData(initialFilter);
//     // fetchStandaloneKpis();
//     fetchMonthlyChart(chartYear);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // Re-fetch monthly chart whenever chartYear changes
//   useEffect(() => {
//     fetchMonthlyChart(chartYear);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [chartYear]);

//   // Re-fetch dashboard data whenever the filter selection changes
//   useEffect(() => {
//     const filterState = {
//       filterType,
//       selectedDate,
//       selectedWeek,
//       selectedMonth,
//       selectedYear,
//       weekMonth,
//       weekYear,
//     };
//     fetchDashboardData(filterState);
//     if (selectedYear && selectedYear !== chartYear) {
//       setChartYear(selectedYear);
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [filterType, selectedDate, selectedWeek, selectedMonth, selectedYear, weekMonth, weekYear]);

//   // Close calendar popup when clicking outside
//   useEffect(() => {
//   const handleClickOutside = (event) => {
//     if (
//       filterRef.current &&
//       !filterRef.current.contains(event.target)
//     ) {
//       setShowCalendarPopup(false);
//     }

//     if (
//       notificationRef.current &&
//       !notificationRef.current.contains(event.target)
//     ) {
//       setShowNotifications(false);
//     }
//   };

//   document.addEventListener("mousedown", handleClickOutside);

//   return () => {
//     document.removeEventListener("mousedown", handleClickOutside);
//   };
// }, []);
//   useEffect(() => {

//   fetchNotifications();

//   const interval = setInterval(() => {
//     fetchNotifications();
//   }, 10000);

//   return () => clearInterval(interval);

// }, [fetchNotifications]);

//   /* ----------------------------------------------------------------
//    *  CALENDAR CONSTANTS
//    * ---------------------------------------------------------------- */

//   const months = [
//     "January", "February", "March", "April",
//     "May", "June", "July", "August",
//     "September", "October", "November", "December",
//   ];

//   const monthsShort = [
//     "Jan", "Feb", "Mar", "Apr", "May", "Jun",
//     "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
//   ];

//   const weeks = ["1st Week", "2nd Week", "3rd Week", "4th Week"];
//   const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

//   const COLORS = ["#13c296", "#ef4444"];

//   /* ----------------------------------------------------------------
//    *  HEADER LABEL (button text)
//    * ---------------------------------------------------------------- */

//   const activeFilterLabel =
//     filterType === "yearly"
//       ? `${selectedYear}`
//       : filterType === "monthly"
//       ? `${months[selectedMonth - 1]} ${selectedYear}`
//       : filterType === "weekly"
//       ? `Week ${selectedWeek} • ${months[weekMonth - 1]} ${weekYear}`
//       : selectedDate.toLocaleDateString("en-GB", {
//           day: "2-digit",
//           month: "short",
//           year: "numeric",
//         });

//   /* ----------------------------------------------------------------
//    *  CALENDAR GRID HELPERS (Day mode)
//    * ---------------------------------------------------------------- */

//   const buildDayGrid = (year, monthIndex) => {
//     const firstDay = new Date(year, monthIndex, 1).getDay();
//     const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
//     const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();
//     const cells = [];

//     for (let i = firstDay - 1; i >= 0; i--) {
//       cells.push({ day: daysInPrevMonth - i, inMonth: false });
//     }
//     for (let d = 1; d <= daysInMonth; d++) {
//       cells.push({ day: d, inMonth: true, date: new Date(year, monthIndex, d) });
//     }
//     let nextDay = 1;
//     while (cells.length % 7 !== 0) {
//       cells.push({ day: nextDay++, inMonth: false });
//     }
//     return cells;
//   };

//   const anchorYear = calendarAnchor.getFullYear();
//   const anchorMonth = calendarAnchor.getMonth();
//   const dayGrid = buildDayGrid(anchorYear, anchorMonth);

//   const isSameDate = (a, b) =>
//     a.getFullYear() === b.getFullYear() &&
//     a.getMonth() === b.getMonth() &&
//     a.getDate() === b.getDate();

//   /* ----------------------------------------------------------------
//    *  POPUP NAVIGATION
//    * ---------------------------------------------------------------- */

//   const handlePrev = () => {
//     if (popupMode === "day" || popupMode === "week") {
//       setCalendarAnchor(new Date(anchorYear, anchorMonth - 1, 1));
//     } else if (popupMode === "month") {
//       setCalendarAnchor(new Date(anchorYear - 1, anchorMonth, 1));
//     }
//   };

//   const handleNext = () => {
//     if (popupMode === "day" || popupMode === "week") {
//       setCalendarAnchor(new Date(anchorYear, anchorMonth + 1, 1));
//     } else if (popupMode === "month") {
//       setCalendarAnchor(new Date(anchorYear + 1, anchorMonth, 1));
//     }
//   };

//   const popupHeaderLabel =
//     popupMode === "month"
//       ? `${anchorYear}`
//       : popupMode === "year"
//       ? `${yearRangeStart} - ${yearRangeStart + 2}`
//       : `${months[anchorMonth]}, ${anchorYear}`;

//   /* ----------------------------------------------------------------
//    *  SELECT HANDLERS
//    * ---------------------------------------------------------------- */

//   const applyDay = (date) => {
//     setSelectedDate(date);
//     setFilterType("daily");
//     setShowCalendarPopup(false);
//   };

//   const applyWeek = (weekNum) => {
//     setSelectedWeek(weekNum);
//     setWeekMonth(anchorMonth + 1);
//     setWeekYear(anchorYear);
//     setFilterType("weekly");
//     setShowCalendarPopup(false);
//   };

//   const applyMonth = (monthNum) => {
//     setSelectedMonth(monthNum);
//     setSelectedYear(anchorYear);
//     setFilterType("monthly");
//     setShowCalendarPopup(false);
//   };

//   const applyYear = (year) => {
//     setSelectedYear(year);
//     setFilterType("yearly");
//     setShowCalendarPopup(false);
//   };

//   const handleToday = () => {
//     const now = new Date();
//     setCalendarAnchor(now);
//     setYearRangeStart(2025);
//     if (popupMode === "day") applyDay(now);
//     else if (popupMode === "week") applyWeek(1);
//     else if (popupMode === "month") applyMonth(now.getMonth() + 1);
//     else if (popupMode === "year") applyYear(now.getFullYear());
//   };

//   const handleClear = () => {
//     setShowCalendarPopup(false);
//   };

//   const openCalendar = () => {
//     setCalendarAnchor(
//       filterType === "yearly"
//         ? new Date(selectedYear, 0, 1)
//         : filterType === "monthly"
//         ? new Date(selectedYear, selectedMonth - 1, 1)
//         : filterType === "weekly"
//         ? new Date(weekYear, weekMonth - 1, 1)
//         : selectedDate
//     );
//     setPopupMode(
//       filterType === "yearly" ? "year"
//       : filterType === "monthly" ? "month"
//       : filterType === "weekly" ? "week"
//       : "day"
//     );
//     setShowCalendarPopup((prev) => !prev);
//   };

//   const yearListRange = Array.from({ length: 3 }, (_, i) => yearRangeStart + i);

//   /* ----------------------------------------------------------------
//    *  STATUS BADGE HELPER
//    * ---------------------------------------------------------------- */

//   const getStatusClass = (status) => {
//     if (!status) return "";
//     const s = status.toLowerCase();
//     if (s === "complete") return "status-complete";
//     if (s === "onboard") return "status-onboard";
//     if (s === "appointed") return "status-appointed";
//     if (s === "rejected") return "status-rejected";
//     if (s === "pending") return "status-pending";
//     return "";
//   };

  
//   return (
//     <div className="dashboard-container">
//       {/* Header */}
//       <div
//   className="dashboard-header"
//   style={{
//     display: "flex",
//     justifyContent: "flex-end",
//     alignItems: "center",
//     gap: "16px",
//     width: "100%",
//   }}
// >

// <div
//   className="notification-wrapper"
//   ref={notificationRef}
//   onClick={(e) => e.stopPropagation()}
// >
//   <FaBell
//     className="bell-icon"
//     onClick={() => setShowNotifications(!showNotifications)}
//   />

//   {unreadCount > 0 && (
//     <span className="notification-badge">
//       {unreadCount}
//     </span>
//   )}

//   {showNotifications && (
//     <div className="notification-dropdown">
//       <h4>Notifications</h4>

//       {notifications.map((item) => (
//         <div
//   key={item.id}
//   className={`notification-item ${item.is_read ? "" : "unread"}`}
//   onClick={() => handleNotificationClick(item.notification_id)}
// >
//           <strong>{item.title}</strong>
//           <p>{item.message}</p>
//           <small>
//   {new Date(item.created_at).toLocaleString()}
// </small>
//         </div>
//       ))}
//     </div>
//   )}
// </div>
        
//         <div className="cf-filter-section" ref={filterRef}>
//           <button className="cf-date-btn" onClick={openCalendar}>
//             <span>{activeFilterLabel}</span>
//             <FaRegCalendarAlt className="cf-cal-icon" />
//           </button>

//           {showCalendarPopup && (
//             <div className="cf-popup">
//               {/* LEFT: mode selector */}
//               <div className="cf-popup-left">
//                 <div
//                   className={`cf-mode-item ${popupMode === "day" ? "active" : ""}`}
//                   onClick={() => setPopupMode("day")}
//                 >
//                   <BsCalendar3 />
//                   <span>Day</span>
//                 </div>
//                 <div
//                   className={`cf-mode-item ${popupMode === "week" ? "active" : ""}`}
//                   onClick={() => setPopupMode("week")}
//                 >
//                   <BsCalendarWeek />
//                   <span>Week</span>
//                 </div>
//                 <div
//                   className={`cf-mode-item ${popupMode === "month" ? "active" : ""}`}
//                   onClick={() => setPopupMode("month")}
//                 >
//                   <BsCalendarMonth />
//                   <span>Month</span>
//                 </div>
//                 <div
//                   className={`cf-mode-item ${popupMode === "year" ? "active" : ""}`}
//                   onClick={() => setPopupMode("year")}
//                 >
//                   <BsCalendarRange />
//                   <span>Year</span>
//                 </div>
//               </div>

//               {/* RIGHT: content for selected mode */}
//               <div className="cf-popup-right">
//                 <div className="cf-popup-right-header">
//                   <span>{popupHeaderLabel}</span>
//                   <div className="cf-nav-arrows">
//                     <button onClick={handlePrev}><FaChevronUp /></button>
//                     <button onClick={handleNext}><FaChevronDown /></button>
//                   </div>
//                 </div>

//                 {/* DAY MODE */}
//                 {popupMode === "day" && (
//                   <div className="cf-day-grid">
//                     <div className="cf-day-names">
//                       {dayNames.map((d) => (
//                         <span key={d}>{d}</span>
//                       ))}
//                     </div>
//                     <div className="cf-day-cells">
//                       {dayGrid.map((cell, idx) => {
//                         const isSelected =
//                           cell.inMonth && isSameDate(cell.date, selectedDate);
//                         return (
//                           <span
//                             key={idx}
//                             className={`cf-day-cell ${!cell.inMonth ? "muted" : ""} ${isSelected ? "selected" : ""}`}
//                             onClick={() => cell.inMonth && applyDay(cell.date)}
//                           >
//                             {cell.day}
//                           </span>
//                         );
//                       })}
//                     </div>
//                   </div>
//                 )}

//                 {/* WEEK MODE */}
//                 {popupMode === "week" && (
//                   <div className="cf-list-grid single-col">
//                     {weeks.map((w, idx) => {
//                       const weekNum = idx + 1;
//                       const isSelected =
//                         filterType === "weekly" &&
//                         selectedWeek === weekNum &&
//                         weekMonth === anchorMonth + 1 &&
//                         weekYear === anchorYear;
//                       return (
//                         <div
//                           key={w}
//                           className={`cf-list-item ${isSelected ? "selected" : ""}`}
//                           onClick={() => applyWeek(weekNum)}
//                         >
//                           {w}
//                         </div>
//                       );
//                     })}
//                   </div>
//                 )}

//                 {/* MONTH MODE */}
//                 {popupMode === "month" && (
//                   <div className="cf-list-grid four-col">
//                     {monthsShort.map((m, idx) => {
//                       const monthNum = idx + 1;
//                       const isSelected =
//                         filterType === "monthly" &&
//                         selectedMonth === monthNum &&
//                         selectedYear === anchorYear;
//                       return (
//                         <div
//                           key={m}
//                           className={`cf-list-item ${isSelected ? "selected" : ""}`}
//                           onClick={() => applyMonth(monthNum)}
//                         >
//                           {m}
//                         </div>
//                       );
//                     })}
//                   </div>
//                 )}

//                 {/* YEAR MODE */}
//                 {popupMode === "year" && (
//                   <div className="cf-list-grid single-col">
//                     {yearListRange.map((y) => (
//                       <div
//                         key={y}
//                         className={`cf-list-item ${
//                           filterType === "yearly" && selectedYear === y ? "selected" : ""
//                         }`}
//                         onClick={() => applyYear(y)}
//                       >
//                         {y}
//                       </div>
//                     ))}
//                   </div>
//                 )}

//                 <div className="cf-popup-footer">
//                   <span className="cf-link" onClick={handleClear}>Clear</span>
//                   <span className="cf-link" onClick={handleToday}>Today</span>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* KPI Cards */}
//       <div className="kpi-grid">
//         <div className="kpi-card">
//           <FaUsers />
//           <div>
//             <h3>{kpis.total_visitors}</h3>
//             <p>Visitors View</p>
//           </div>
//         </div>

//         <div className="kpi-card">
//           <FaCalendarCheck />
//           <div>
//             <h3>{kpis.total_appointments}</h3>
//             <p>Appointments Views</p>
//           </div>
//         </div>

//         <div className="kpi-card">
//           <FaCheckCircle />
//           <div>
//             <h3>{kpis.incomplete_visits}</h3>
//             <p>Incomplete Visits</p>
//           </div>
//         </div>
//       </div>

//       {/* Charts */}
//       <div className="chart-grid">
//         {/* Bar Chart — Visitor Statistics (Dynamic based on filterType) */}
//         <div className="chart-card">
//           <div className="chart-card-header">
//             <div>
//               <h3>Visitor Statistics</h3>
//               <p>
//                 {filterType === "daily" && "Hourly visitor count (12 AM – 11 PM)"}
//                 {filterType === "weekly" && "Daily visitor count (Monday – Sunday)"}
//                 {filterType === "monthly" && `Daily visitor count (${months[selectedMonth - 1]} ${selectedYear})`}
//                 {filterType === "yearly" && `Monthly visitor count (Jan – Dec ${selectedYear})`}
//               </p>
//             </div>
//           </div>

//           {chartLoading ? (
//             <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: "#999", fontSize: 14 }}>
//               Loading chart…
//             </div>
//           ) : chartData.length === 0 ? (
//             <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: "#999", fontSize: 14 }}>
//               No visitor statistics for the selected timeframe.
//             </div>
//           ) : (
//             <ResponsiveContainer width="100%" height={300}>
//               <BarChart data={chartData}>
//                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
//                 <XAxis dataKey="name" tick={{ fontSize: 12 }} />
//                 <YAxis allowDecimals={false} />
//                 <Tooltip formatter={(value) => [value, "Visitors"]} />
//                 <Bar dataKey="visitors" fill="#13c296" radius={[8, 8, 0, 0]} />
//               </BarChart>
//             </ResponsiveContainer>
//           )}
//         </div>

//         {/* Pie Chart — Top 5 Most Visited Users */}
//         <div className="chart-card">
//           <div className="chart-card-header">
//             <div>
//               <h3>Top 5 Visited Users</h3>
//               <p>Most frequently visited hosts</p>
//             </div>
//           </div>

//           {(() => {
//             const TOP_COLORS = ["#13c296", "#6366f1", "#f59e0b", "#ef4444", "#3b82f6"];
//             const totalVisits = topHosts.reduce((sum, h) => sum + (h.visitor_count || 0), 0);
//             const top5 = topHosts.slice(0, 5);
//             const top5PieData = top5.map((h) => ({
//               name: h.username || "Unknown",
//               value: h.visitor_count || 0,
//             }));

//             if (chartLoading) {
//               return (
//                 <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: "#999", fontSize: 14 }}>
//                   Loading…
//                 </div>
//               );
//             }

//             // When no data: use a single grey placeholder slice so the chart stays visible
//             const displayData = top5PieData.length > 0
//               ? top5PieData
//               : [{ name: "No Data", value: 1 }];
//             const isEmpty = top5PieData.length === 0;

//             return (
//               <>
//                 <ResponsiveContainer width="100%" height={240}>
//                   <PieChart>
//                     <Pie
//                       data={displayData}
//                       dataKey="value"
//                       nameKey="name"
//                       cx="50%"
//                       cy="50%"
//                       innerRadius={55}
//                       outerRadius={95}
//                       paddingAngle={isEmpty ? 0 : 3}
//                     >
//                       {displayData.map((entry, index) => (
//                         <Cell
//                           key={index}
//                           fill={isEmpty ? "#e5e7eb" : TOP_COLORS[index % TOP_COLORS.length]}
//                         />
//                       ))}
//                     </Pie>
//                     {!isEmpty && (
//                       <Tooltip
//                         formatter={(value, name) => [
//                           `${value} visits (${totalVisits > 0 ? ((value / totalVisits) * 100).toFixed(1) : 0}%)`,
//                           name,
//                         ]}
//                       />
//                     )}
//                     <text
//                       x="50%"
//                       y="47%"
//                       textAnchor="middle"
//                       dominantBaseline="middle"
//                       fontSize={isEmpty ? "14" : "20"}
//                       fontWeight="700"
//                       fill={isEmpty ? "#9ca3af" : "#0a3d2e"}
//                     >
//                       {isEmpty ? "No Data" : totalVisits}
//                     </text>
//                     {!isEmpty && (
//                       <text
//                         x="50%"
//                         y="58%"
//                         textAnchor="middle"
//                         dominantBaseline="middle"
//                         fontSize="10"
//                         fill="#6b7280"
//                       >
//                         total visits
//                       </text>
//                     )}
//                   </PieChart>
//                 </ResponsiveContainer>

//                 {/* Legend */}
//                 <div style={{ padding: "0 12px 12px", display: "flex", flexDirection: "column", gap: "8px" }}>
//                   {isEmpty ? (
//                     <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//                       <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#e5e7eb", flexShrink: 0 }} />
//                       <span style={{ flex: 1, fontSize: "13px", color: "#9ca3af", fontStyle: "italic" }}>
//                         No visited hosts yet
//                       </span>
//                       <span style={{ fontSize: "12px", color: "#9ca3af" }}>0 visits</span>
//                       <span style={{ fontSize: "12px", fontWeight: 700, color: "#9ca3af", minWidth: "42px", textAlign: "right" }}>0%</span>
//                     </div>
//                   ) : (
//                     top5PieData.map((item, index) => {
//                       const pct = totalVisits > 0 ? ((item.value / totalVisits) * 100).toFixed(1) : "0.0";
//                       return (
//                         <div key={index} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//                           <span style={{
//                             width: "10px", height: "10px", borderRadius: "50%",
//                             background: TOP_COLORS[index % TOP_COLORS.length],
//                             flexShrink: 0,
//                           }} />
//                           <span style={{ flex: 1, fontSize: "13px", color: "#374151", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
//                             {item.name}
//                           </span>
//                           <span style={{ fontSize: "12px", color: "#6b7280", marginLeft: "auto" }}>
//                             {item.value} visits
//                           </span>
//                           <span style={{
//                             fontSize: "12px", fontWeight: 700,
//                             color: TOP_COLORS[index % TOP_COLORS.length],
//                             minWidth: "42px", textAlign: "right",
//                           }}>
//                             {pct}%
//                           </span>
//                         </div>
//                       );
//                     })
//                   )}
//                 </div>
//               </>
//             );
//           })()}
//         </div>
//       </div>

//       {/* Recent Activities */}
//       <div className="activity-card">
//         <div className="chart-card-header">
//           <div>
//             <h3>Recent Activities</h3>
//             <p>Latest visitor events</p>
//           </div>
//         </div>

//         {activitiesLoading ? (
//           /* Loading state */
//           [1, 2, 3].map((n) => (
//             <div key={n} className="activity-item" style={{ gap: "12px", alignItems: "center" }}>
//               <span className="activity-dot"></span>
//               <span style={{ color: "#9ca3af", fontSize: 13 }}>Loading…</span>
//             </div>
//           ))
//         ) : activities.length === 0 ? (
//           /* Empty state */
//           <div className="activity-item" style={{ gap: "12px", alignItems: "center" }}>
//             <span className="activity-dot"></span>
//             <span style={{ color: "#9ca3af", fontSize: 13 }}>No recent activities found.</span>
//           </div>
//         ) : (
//           activities.map((item, i) => {
//             /* ── Status badge colours matching backend values exactly ── */
//             const statusStyles = {
//               Complete:  { bg: "#dcfce7", color: "#15803d" },
//               Onboard:   { bg: "#dbeafe", color: "#1d4ed8" },
//               Appointed: { bg: "#fef9c3", color: "#a16207" },
//               Rejected:  { bg: "#fee2e2", color: "#b91c1c" },
//               Pending:   { bg: "#f3f4f6", color: "#6b7280" },
//             };
//             const badge = statusStyles[item.status] || { bg: "#f3f4f6", color: "#6b7280" };

//             /* Visitor initials for avatar */
//             const initials = (item.visitor_name || "?")
//               .split(" ")
//               .map((w) => w[0])
//               .slice(0, 2)
//               .join("")
//               .toUpperCase();

//             /* Avatar background cycles through accent colours */
//             const avatarColors = ["#13c296", "#6366f1", "#f59e0b", "#ef4444", "#3b82f6"];
//             const avatarBg = avatarColors[i % avatarColors.length];

//             return (
//               <div
//                 key={item.visitor_id || i}
//                 className="activity-item"
//                 style={{ alignItems: "center", gap: "12px", padding: "10px 0" }}
//               >
//                 {/* Avatar with initials */}
//                 <span
//                   style={{
//                     width: "36px", height: "36px", borderRadius: "50%",
//                     background: avatarBg, color: "#fff",
//                     fontSize: "13px", fontWeight: 700,
//                     display: "flex", alignItems: "center", justifyContent: "center",
//                     flexShrink: 0,
//                   }}
//                 >
//                   {initials}
//                 </span>

//                 {/* Main content */}
//                 <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
//                   <span style={{ fontSize: "13px", color: "#111827" }}>
//                     <strong style={{ fontWeight: 600 }}>{item.visitor_name || "Visitor"}</strong>
//                     {" "}
//                     <span style={{ color: "#6b7280" }}>visited</span>
//                     {" "}
//                     <strong style={{ fontWeight: 600 }}>{item.to_meet || "Host"}</strong>
//                   </span>
//                   {item.status && item.status !== "Pending" && (
//                     <span style={{
//                       fontSize: "11px", fontWeight: 600,
//                       padding: "2px 8px", borderRadius: "12px",
//                       backgroundColor: badge.bg, color: badge.color,
//                     }}>
//                       {item.status}
//                     </span>
//                   )}
//                 </div>
//               </div>
//             );
//           })
//         )}
//       </div>
//     </div>
//   );
// };

// export default Dashboard;


import { api } from "../service/Api";
import { useState, useRef, useEffect, useCallback } from "react";
import "../Styles/Dashboard.css";

import {
  FaUsers,
  FaCalendarCheck,
  FaCheckCircle,
  FaRegCalendarAlt,
  FaChevronUp,
  FaChevronDown,
} from "react-icons/fa";
import { BsCalendar3, BsCalendarWeek, BsCalendarMonth, BsCalendarRange } from "react-icons/bs";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";

import { getDashboardData,
getMostVisitedUser,
getLeastVisitedUser,
getTotalUsersVisited,} from "../service/Dashboard"; 



// ─── Helpers ──────────────────────────────────────────────────────────────────
const pad2 = (n) => String(n).padStart(2, "0");
const toISODate = (d) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

/**
 * Build the /api/dashboard/ query params from current filter state.
 * Backend accepts: filter, date, month, year
 */
const buildDashboardParams = ({
  filterType,
  selectedDate,
  selectedWeek,
  selectedMonth,
  selectedYear,
  weekMonth,
  weekYear,
}) => {
  const params = { filter: filterType };

  if (filterType === "daily") {
    params.date = toISODate(selectedDate);
  } else if (filterType === "weekly") {
    // Backend's weekly filter uses a date inside the target week.
    // We derive the start-of-week date from the selected week number and month/year.
    const weekStartDay = 1 + (selectedWeek - 1) * 7; // approximate day
    const weekDate = new Date(weekYear, weekMonth - 1, weekStartDay);
    params.date = toISODate(weekDate);
  } else if (filterType === "monthly") {
    params.month = selectedMonth;
    params.year = selectedYear;
  } else if (filterType === "yearly") {
    params.year = selectedYear;
  }

  return params;
};

// ─── Dashboard Component ──────────────────────────────────────────────────────
const Dashboard = ({ role }) => {


  // ── KPI State ──
  const [kpis, setKpis] = useState({
    total_visitors: 0,
    total_reject: 0,
    total_appointments: 0,
    incomplete_visits: 0,
    completed_visits: 0,
  });
  const [mostVisitedUser, setMostVisitedUser] = useState(null);
  const [leastVisitedUser, setLeastVisitedUser] = useState(null);
  const [totalUsersVisited, setTotalUsersVisited] = useState(0);

  // ── Chart State (main — driven by date filter) ──
  const [chartData, setChartData] = useState([]);       // [{ name, visitors }]
  const [chartLoading, setChartLoading] = useState(true);

  // ── Monthly Chart State (always Jan–Dec, driven by chartYear) ──
  const [monthlyChartData, setMonthlyChartData] = useState([]);
  const [monthlyChartLoading, setMonthlyChartLoading] = useState(true);
  const [chartYear, setChartYear] = useState(new Date().getFullYear());

  // ── Activities State ──
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);

  // ── Top Hosts State (used for Top 5 Users pie chart) ──
  const [topHosts, setTopHosts] = useState([]);

  // ── Global Error ──
  const [statsError, setStatsError] = useState(false);

  /* ----------------------------------------------------------------
   *  DATE / CALENDAR FILTER STATE
   * ---------------------------------------------------------------- */

  const [filterType, setFilterType] = useState("yearly");
  const [popupMode, setPopupMode] = useState("year");
  const [showCalendarPopup, setShowCalendarPopup] = useState(false);
  const [calendarAnchor, setCalendarAnchor] = useState(new Date());
  const [yearRangeStart, setYearRangeStart] = useState(2025);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [weekMonth, setWeekMonth] = useState(new Date().getMonth() + 1);
  const [weekYear, setWeekYear] = useState(new Date().getFullYear());

  const filterRef = useRef(null);

  const fetchDashboardData = useCallback(async (filterState) => {
    setChartLoading(true);
    setActivitiesLoading(true);
    setStatsError(false);

    try {
      const params = buildDashboardParams(filterState);
      const res = await getDashboardData(params);
      const payload = res.data;

      // ── Chart data: convert labels[] + data[] → [{ name, visitors }]
      const rawLabels = Array.isArray(payload.labels) ? payload.labels : [];
      const rawData = Array.isArray(payload.data) ? payload.data : [];
      const formattedChart = rawLabels.map((label, i) => ({
        name: String(label),
        visitors: rawData[i] ?? 0,
      }));

      setChartData(formattedChart);

      // ── KPIs from dashboard payload
      const k = payload.kpis || {};

      setKpis({
        total_visitors: k.total_visitors ?? 0,
        total_reject: k.total_reject ?? 0,
        total_appointments: k.total_appointments ?? 0,
        incomplete_visits: k.incomplete_visits ?? 0,
        completed_visits: k.completed_visits ?? 0,
      });

      
      const rawActivities = Array.isArray(payload.recent_activities)
        ? payload.recent_activities
        : [];
      setActivities(rawActivities);

      // ── Top Visited Hosts
      const rawHosts = Array.isArray(payload.top_visited_hosts)
        ? payload.top_visited_hosts
        : [];
      setTopHosts(rawHosts);
    } catch (error) {
      console.error("Dashboard /api/dashboard/ error:", error);
      setStatsError(true);
      setChartData([]);
      setActivities([]);
      setTopHosts([]);
    } finally {
      setChartLoading(false);
      setActivitiesLoading(false);
    }
  }, []);

  
  const fetchMonthlyChart = useCallback(async (year) => {
    setMonthlyChartLoading(true);
    try {
      const res = await getDashboardData({ filter: "yearly", year });
      const payload = res.data;
      const rawLabels = Array.isArray(payload.labels) ? payload.labels : [];
      const rawData   = Array.isArray(payload.data)   ? payload.data   : [];
      const formatted = rawLabels.map((label, i) => ({
        name: String(label),
        visitors: rawData[i] ?? 0,
      }));
      setMonthlyChartData(formatted);
    } catch (err) {
      console.error("Monthly chart fetch error:", err);
      setMonthlyChartData([]);
    } finally {
      setMonthlyChartLoading(false);
    }
  }, []);

  
  const fetchStandaloneKpis = useCallback(async () => {
    try {
      const [mostRes, leastRes, totalUsersRes] = await Promise.all([
        getMostVisitedUser(),
        getLeastVisitedUser(),
        getTotalUsersVisited(),
      ]);

      // Most / Least Visited User response:
      // { host, host__first_name, host__last_name, total_visits }
      const formatUser = (data) => {
        if (!data) return null;
        const first = data.host__first_name || "";
        const last = data.host__last_name || "";
        const name = `${first} ${last}`.trim() || data.host || "—";
        return { name, total_visits: data.total_visits ?? 0 };
      };

      setMostVisitedUser(formatUser(mostRes.data));
      setLeastVisitedUser(formatUser(leastRes.data));

      // Total Users Visited response: { total_users_visited: N }
      setTotalUsersVisited(totalUsersRes.data?.total_users_visited ?? 0);
    } catch (error) {
      console.error("Dashboard standalone KPIs error:", error);
      // Non-critical — leave defaults (null / 0)
    }
  }, []);

  /* ----------------------------------------------------------------
   *  EFFECTS
   * ---------------------------------------------------------------- */

  // On mount: set auth token and run initial fetches
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }

    const initialFilter = {
      filterType,
      selectedDate,
      selectedWeek,
      selectedMonth,
      selectedYear,
      weekMonth,
      weekYear,
    };
    fetchDashboardData(initialFilter);
    // fetchStandaloneKpis();
    fetchMonthlyChart(chartYear);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-fetch monthly chart whenever chartYear changes
  useEffect(() => {
    fetchMonthlyChart(chartYear);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chartYear]);

  // Re-fetch dashboard data whenever the filter selection changes
  useEffect(() => {
    const filterState = {
      filterType,
      selectedDate,
      selectedWeek,
      selectedMonth,
      selectedYear,
      weekMonth,
      weekYear,
    };
    fetchDashboardData(filterState);
    if (selectedYear && selectedYear !== chartYear) {
      setChartYear(selectedYear);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterType, selectedDate, selectedWeek, selectedMonth, selectedYear, weekMonth, weekYear]);

  // Close calendar popup when clicking outside
  useEffect(() => {
  const handleClickOutside = (event) => {
    if (
      filterRef.current &&
      !filterRef.current.contains(event.target)
    ) {
      setShowCalendarPopup(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);

  /* ----------------------------------------------------------------
   *  CALENDAR CONSTANTS
   * ---------------------------------------------------------------- */

  const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December",
  ];

  const monthsShort = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const weeks = ["1st Week", "2nd Week", "3rd Week", "4th Week"];
  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const COLORS = ["#13c296", "#ef4444"];

  /* ----------------------------------------------------------------
   *  HEADER LABEL (button text)
   * ---------------------------------------------------------------- */

  const activeFilterLabel =
    filterType === "yearly"
      ? `${selectedYear}`
      : filterType === "monthly"
      ? `${months[selectedMonth - 1]} ${selectedYear}`
      : filterType === "weekly"
      ? `Week ${selectedWeek} • ${months[weekMonth - 1]} ${weekYear}`
      : selectedDate.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });

  /* ----------------------------------------------------------------
   *  CALENDAR GRID HELPERS (Day mode)
   * ---------------------------------------------------------------- */

  const buildDayGrid = (year, monthIndex) => {
    const firstDay = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();
    const cells = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push({ day: daysInPrevMonth - i, inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, inMonth: true, date: new Date(year, monthIndex, d) });
    }
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      cells.push({ day: nextDay++, inMonth: false });
    }
    return cells;
  };

  const anchorYear = calendarAnchor.getFullYear();
  const anchorMonth = calendarAnchor.getMonth();
  const dayGrid = buildDayGrid(anchorYear, anchorMonth);

  const isSameDate = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  /* ----------------------------------------------------------------
   *  POPUP NAVIGATION
   * ---------------------------------------------------------------- */

  const handlePrev = () => {
    if (popupMode === "day" || popupMode === "week") {
      setCalendarAnchor(new Date(anchorYear, anchorMonth - 1, 1));
    } else if (popupMode === "month") {
      setCalendarAnchor(new Date(anchorYear - 1, anchorMonth, 1));
    }
  };

  const handleNext = () => {
    if (popupMode === "day" || popupMode === "week") {
      setCalendarAnchor(new Date(anchorYear, anchorMonth + 1, 1));
    } else if (popupMode === "month") {
      setCalendarAnchor(new Date(anchorYear + 1, anchorMonth, 1));
    }
  };

  const popupHeaderLabel =
    popupMode === "month"
      ? `${anchorYear}`
      : popupMode === "year"
      ? `${yearRangeStart} - ${yearRangeStart + 2}`
      : `${months[anchorMonth]}, ${anchorYear}`;

  /* ----------------------------------------------------------------
   *  SELECT HANDLERS
   * ---------------------------------------------------------------- */

  const applyDay = (date) => {
    setSelectedDate(date);
    setFilterType("daily");
    setShowCalendarPopup(false);
  };

  const applyWeek = (weekNum) => {
    setSelectedWeek(weekNum);
    setWeekMonth(anchorMonth + 1);
    setWeekYear(anchorYear);
    setFilterType("weekly");
    setShowCalendarPopup(false);
  };

  const applyMonth = (monthNum) => {
    setSelectedMonth(monthNum);
    setSelectedYear(anchorYear);
    setFilterType("monthly");
    setShowCalendarPopup(false);
  };

  const applyYear = (year) => {
    setSelectedYear(year);
    setFilterType("yearly");
    setShowCalendarPopup(false);
  };

  const handleToday = () => {
    const now = new Date();
    setCalendarAnchor(now);
    setYearRangeStart(2025);
    if (popupMode === "day") applyDay(now);
    else if (popupMode === "week") applyWeek(1);
    else if (popupMode === "month") applyMonth(now.getMonth() + 1);
    else if (popupMode === "year") applyYear(now.getFullYear());
  };

  const handleClear = () => {
    setShowCalendarPopup(false);
  };

  const openCalendar = () => {
    setCalendarAnchor(
      filterType === "yearly"
        ? new Date(selectedYear, 0, 1)
        : filterType === "monthly"
        ? new Date(selectedYear, selectedMonth - 1, 1)
        : filterType === "weekly"
        ? new Date(weekYear, weekMonth - 1, 1)
        : selectedDate
    );
    setPopupMode(
      filterType === "yearly" ? "year"
      : filterType === "monthly" ? "month"
      : filterType === "weekly" ? "week"
      : "day"
    );
    setShowCalendarPopup((prev) => !prev);
  };

  const yearListRange = Array.from({ length: 3 }, (_, i) => yearRangeStart + i);

  /* ----------------------------------------------------------------
   *  STATUS BADGE HELPER
   * ---------------------------------------------------------------- */

  const getStatusClass = (status) => {
    if (!status) return "";
    const s = status.toLowerCase();
    if (s === "complete") return "status-complete";
    if (s === "onboard") return "status-onboard";
    if (s === "appointed") return "status-appointed";
    if (s === "rejected") return "status-rejected";
    if (s === "pending") return "status-pending";
    return "";
  };

  
  return (
    <div className="dashboard-container">
      {/* Header */}
      <div
  className="dashboard-header"
  style={{
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: "16px",
    width: "100%",
  }}
>

        <div className="cf-filter-section" ref={filterRef}>
          <button className="cf-date-btn" onClick={openCalendar}>
            <span>{activeFilterLabel}</span>
            <FaRegCalendarAlt className="cf-cal-icon" />
          </button>

          {showCalendarPopup && (
            <div className="cf-popup">
              {/* LEFT: mode selector */}
              <div className="cf-popup-left">
                <div
                  className={`cf-mode-item ${popupMode === "day" ? "active" : ""}`}
                  onClick={() => setPopupMode("day")}
                >
                  <BsCalendar3 />
                  <span>Day</span>
                </div>
                <div
                  className={`cf-mode-item ${popupMode === "week" ? "active" : ""}`}
                  onClick={() => setPopupMode("week")}
                >
                  <BsCalendarWeek />
                  <span>Week</span>
                </div>
                <div
                  className={`cf-mode-item ${popupMode === "month" ? "active" : ""}`}
                  onClick={() => setPopupMode("month")}
                >
                  <BsCalendarMonth />
                  <span>Month</span>
                </div>
                <div
                  className={`cf-mode-item ${popupMode === "year" ? "active" : ""}`}
                  onClick={() => setPopupMode("year")}
                >
                  <BsCalendarRange />
                  <span>Year</span>
                </div>
              </div>

              {/* RIGHT: content for selected mode */}
              <div className="cf-popup-right">
                <div className="cf-popup-right-header">
                  <span>{popupHeaderLabel}</span>
                  <div className="cf-nav-arrows">
                    <button onClick={handlePrev}><FaChevronUp /></button>
                    <button onClick={handleNext}><FaChevronDown /></button>
                  </div>
                </div>

                {/* DAY MODE */}
                {popupMode === "day" && (
                  <div className="cf-day-grid">
                    <div className="cf-day-names">
                      {dayNames.map((d) => (
                        <span key={d}>{d}</span>
                      ))}
                    </div>
                    <div className="cf-day-cells">
                      {dayGrid.map((cell, idx) => {
                        const isSelected =
                          cell.inMonth && isSameDate(cell.date, selectedDate);
                        return (
                          <span
                            key={idx}
                            className={`cf-day-cell ${!cell.inMonth ? "muted" : ""} ${isSelected ? "selected" : ""}`}
                            onClick={() => cell.inMonth && applyDay(cell.date)}
                          >
                            {cell.day}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* WEEK MODE */}
                {popupMode === "week" && (
                  <div className="cf-list-grid single-col">
                    {weeks.map((w, idx) => {
                      const weekNum = idx + 1;
                      const isSelected =
                        filterType === "weekly" &&
                        selectedWeek === weekNum &&
                        weekMonth === anchorMonth + 1 &&
                        weekYear === anchorYear;
                      return (
                        <div
                          key={w}
                          className={`cf-list-item ${isSelected ? "selected" : ""}`}
                          onClick={() => applyWeek(weekNum)}
                        >
                          {w}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* MONTH MODE */}
                {popupMode === "month" && (
                  <div className="cf-list-grid four-col">
                    {monthsShort.map((m, idx) => {
                      const monthNum = idx + 1;
                      const isSelected =
                        filterType === "monthly" &&
                        selectedMonth === monthNum &&
                        selectedYear === anchorYear;
                      return (
                        <div
                          key={m}
                          className={`cf-list-item ${isSelected ? "selected" : ""}`}
                          onClick={() => applyMonth(monthNum)}
                        >
                          {m}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* YEAR MODE */}
                {popupMode === "year" && (
                  <div className="cf-list-grid single-col">
                    {yearListRange.map((y) => (
                      <div
                        key={y}
                        className={`cf-list-item ${
                          filterType === "yearly" && selectedYear === y ? "selected" : ""
                        }`}
                        onClick={() => applyYear(y)}
                      >
                        {y}
                      </div>
                    ))}
                  </div>
                )}

                <div className="cf-popup-footer">
                  <span className="cf-link" onClick={handleClear}>Clear</span>
                  <span className="cf-link" onClick={handleToday}>Today</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <FaUsers />
          <div>
            <h3>{kpis.total_visitors}</h3>
            <p>Visitors View</p>
          </div>
        </div>

        <div className="kpi-card">
          <FaCalendarCheck />
          <div>
            <h3>{kpis.total_appointments}</h3>
            <p>Appointments Views</p>
          </div>
        </div>

        <div className="kpi-card">
          <FaCheckCircle />
          <div>
            <h3>{kpis.incomplete_visits}</h3>
            <p>Incomplete Visits</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="chart-grid">
        {/* Bar Chart — Visitor Statistics (Dynamic based on filterType) */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h3>Visitor Statistics</h3>
              <p>
                {filterType === "daily" && "Hourly visitor count (12 AM – 11 PM)"}
                {filterType === "weekly" && "Daily visitor count (Monday – Sunday)"}
                {filterType === "monthly" && `Daily visitor count (${months[selectedMonth - 1]} ${selectedYear})`}
                {filterType === "yearly" && `Monthly visitor count (Jan – Dec ${selectedYear})`}
              </p>
            </div>
          </div>

          {chartLoading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: "#999", fontSize: 14 }}>
              Loading chart…
            </div>
          ) : chartData.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: "#999", fontSize: 14 }}>
              No visitor statistics for the selected timeframe.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip formatter={(value) => [value, "Visitors"]} />
                <Bar dataKey="visitors" fill="#13c296" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart — Top 5 Most Visited Users */}
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <h3>Top 5 Visited Users</h3>
              <p>Most frequently visited hosts</p>
            </div>
          </div>

          {(() => {
            const TOP_COLORS = ["#13c296", "#6366f1", "#f59e0b", "#ef4444", "#3b82f6"];
            const totalVisits = topHosts.reduce((sum, h) => sum + (h.visitor_count || 0), 0);
            const top5 = topHosts.slice(0, 5);
            const top5PieData = top5.map((h) => ({
              name: h.username || "Unknown",
              value: h.visitor_count || 0,
            }));

            if (chartLoading) {
              return (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, color: "#999", fontSize: 14 }}>
                  Loading…
                </div>
              );
            }

            // When no data: use a single grey placeholder slice so the chart stays visible
            const displayData = top5PieData.length > 0
              ? top5PieData
              : [{ name: "No Data", value: 1 }];
            const isEmpty = top5PieData.length === 0;

            return (
              <>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={displayData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={95}
                      paddingAngle={isEmpty ? 0 : 3}
                    >
                      {displayData.map((entry, index) => (
                        <Cell
                          key={index}
                          fill={isEmpty ? "#e5e7eb" : TOP_COLORS[index % TOP_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    {!isEmpty && (
                      <Tooltip
                        formatter={(value, name) => [
                          `${value} visits (${totalVisits > 0 ? ((value / totalVisits) * 100).toFixed(1) : 0}%)`,
                          name,
                        ]}
                      />
                    )}
                    <text
                      x="50%"
                      y="47%"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={isEmpty ? "14" : "20"}
                      fontWeight="700"
                      fill={isEmpty ? "#9ca3af" : "#0a3d2e"}
                    >
                      {isEmpty ? "No Data" : totalVisits}
                    </text>
                    {!isEmpty && (
                      <text
                        x="50%"
                        y="58%"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="10"
                        fill="#6b7280"
                      >
                        total visits
                      </text>
                    )}
                  </PieChart>
                </ResponsiveContainer>

                {/* Legend */}
                <div style={{ padding: "0 12px 12px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {isEmpty ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#e5e7eb", flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: "13px", color: "#9ca3af", fontStyle: "italic" }}>
                        No visited hosts yet
                      </span>
                      <span style={{ fontSize: "12px", color: "#9ca3af" }}>0 visits</span>
                      <span style={{ fontSize: "12px", fontWeight: 700, color: "#9ca3af", minWidth: "42px", textAlign: "right" }}>0%</span>
                    </div>
                  ) : (
                    top5PieData.map((item, index) => {
                      const pct = totalVisits > 0 ? ((item.value / totalVisits) * 100).toFixed(1) : "0.0";
                      return (
                        <div key={index} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={{
                            width: "10px", height: "10px", borderRadius: "50%",
                            background: TOP_COLORS[index % TOP_COLORS.length],
                            flexShrink: 0,
                          }} />
                          <span style={{ flex: 1, fontSize: "13px", color: "#374151", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {item.name}
                          </span>
                          <span style={{ fontSize: "12px", color: "#6b7280", marginLeft: "auto" }}>
                            {item.value} visits
                          </span>
                          <span style={{
                            fontSize: "12px", fontWeight: 700,
                            color: TOP_COLORS[index % TOP_COLORS.length],
                            minWidth: "42px", textAlign: "right",
                          }}>
                            {pct}%
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="activity-card">
        <div className="chart-card-header">
          <div>
            <h3>Recent Activities</h3>
            <p>Latest visitor events</p>
          </div>
        </div>

        {activitiesLoading ? (
          /* Loading state */
          [1, 2, 3].map((n) => (
            <div key={n} className="activity-item" style={{ gap: "12px", alignItems: "center" }}>
              <span className="activity-dot"></span>
              <span style={{ color: "#9ca3af", fontSize: 13 }}>Loading…</span>
            </div>
          ))
        ) : activities.length === 0 ? (
          /* Empty state */
          <div className="activity-item" style={{ gap: "12px", alignItems: "center" }}>
            <span className="activity-dot"></span>
            <span style={{ color: "#9ca3af", fontSize: 13 }}>No recent activities found.</span>
          </div>
        ) : (
          activities.map((item, i) => {
            /* ── Status badge colours matching backend values exactly ── */
            const statusStyles = {
              Complete:  { bg: "#dcfce7", color: "#15803d" },
              Onboard:   { bg: "#dbeafe", color: "#1d4ed8" },
              Appointed: { bg: "#fef9c3", color: "#a16207" },
              Rejected:  { bg: "#fee2e2", color: "#b91c1c" },
              Pending:   { bg: "#f3f4f6", color: "#6b7280" },
            };
            const badge = statusStyles[item.status] || { bg: "#f3f4f6", color: "#6b7280" };

            /* Visitor initials for avatar */
            const initials = (item.visitor_name || "?")
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")
              .toUpperCase();

            /* Avatar background cycles through accent colours */
            const avatarColors = ["#13c296", "#6366f1", "#f59e0b", "#ef4444", "#3b82f6"];
            const avatarBg = avatarColors[i % avatarColors.length];

            return (
              <div
                key={item.visitor_id || i}
                className="activity-item"
                style={{ alignItems: "center", gap: "12px", padding: "10px 0" }}
              >
                {/* Avatar with initials */}
                <span
                  style={{
                    width: "36px", height: "36px", borderRadius: "50%",
                    background: avatarBg, color: "#fff",
                    fontSize: "13px", fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {initials}
                </span>

                {/* Main content */}
                <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "13px", color: "#111827" }}>
                    <strong style={{ fontWeight: 600 }}>{item.visitor_name || "Visitor"}</strong>
                    {" "}
                    <span style={{ color: "#6b7280" }}>visited</span>
                    {" "}
                    <strong style={{ fontWeight: 600 }}>{item.to_meet || "Host"}</strong>
                  </span>
                  {item.status && item.status !== "Pending" && (
                    <span style={{
                      fontSize: "11px", fontWeight: 600,
                      padding: "2px 8px", borderRadius: "12px",
                      backgroundColor: badge.bg, color: badge.color,
                    }}>
                      {item.status}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Dashboard;



