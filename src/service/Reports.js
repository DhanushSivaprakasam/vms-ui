import { api } from "./Api";


export const getTotalVisitors = () =>
  api.get("/total-visitors/");

export const getTotalAppointments = () =>
  api.get("/total-appointments/");

export const getCompletedVisits = () =>
  api.get("/completed-visits/");

export const getMostVisitedUser = () =>
  api.get("/most-visited-user/");

export const getLeastVisitedUser = () =>
  api.get("/least-visited-user/");

export const getTotalUsersVisited = () =>
  api.get("/total-users-visited/"); 

export const getReports = (orgId, params = {}) =>
  api.get(`/visitors/${orgId}/getAll/`, { params });

export const getDepartments = (orgId) =>
  api.get(`/department/${orgId}/getAll/`);



export const updateVisitor = (orgId, visitorId, data) =>
  api.put(`/visitors/${orgId}/update/${visitorId}/`, data);

export const exportTodayCSV = () =>
  api.get("export-csv/today/", {
    responseType: "blob",
  });

export const exportWeekCSV = () =>
  api.get("export-csv/week/", {
    responseType: "blob",
  });

export const exportMonthCSV = () =>
  api.get("export-csv/month/", {
    responseType: "blob",
  });

export const exportYearCSV = () =>
  api.get("export-csv/year/", {
    responseType: "blob",
  });

export const exportTodayExcel = () =>
  api.get("export-excel/today/", {
    responseType: "blob",
  });

export const exportWeekExcel = () =>
  api.get("export-excel/week/", {
    responseType: "blob",
  });

export const exportMonthExcel = () =>
  api.get("export-excel/month/", {
    responseType: "blob",
  });

export const exportYearExcel = () =>
  api.get("export-excel/year/", {
    responseType: "blob",
  });

export const exportTodayPDF = () =>
  api.get("export-pdf/today/", {
    responseType: "blob",
  });

export const exportWeekPDF = () =>
  api.get("export-pdf/week/", {
    responseType: "blob",
  });

export const exportMonthPDF = () =>
  api.get("export-pdf/month/", {
    responseType: "blob",
  });

export const exportYearPDF = () =>
  api.get("export-pdf/year/", {
    responseType: "blob",
  });



// export const getReportTypes = (orgId) => {
//   return api.get(`/reports/${orgId}/report-types/`);
// };

//REPORTS FILTER

// Search
export const searchReports = (params) =>
  api.get("/reports/filter/search/", { params });

// Report Type
export const getReportByType = (params) =>
  api.get("/reports/filter/report-type/", { params });

// Department
export const getReportByDepartment = (params) =>
  api.get("/reports/filter/department/", { params });

// Date Range
export const getReportByDateRange = (params) =>
  api.get("/reports/filter/date-range/", { params });

// Status
export const getReportByStatus = (params) =>
  api.get("/reports/filter/status/", { params });
