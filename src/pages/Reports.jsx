import React, { useState, useEffect } from "react";
import "../Styles/Reports.css";
import { FaEye} from "react-icons/fa";
import {
  getReports,
  getDepartments,
  searchReports,
  getReportByType,
  getReportByDepartment,
  getReportByDateRange,
  getReportByStatus,
  exportTodayCSV,
  exportTodayExcel,
  exportTodayPDF,
  exportWeekCSV,
  exportWeekExcel,
  exportWeekPDF,
  exportMonthCSV,
  exportMonthExcel,
  exportMonthPDF,
  exportYearCSV,
  exportYearExcel,
  exportYearPDF,
  
} from "../service/reports";
import {
  FaFileCsv,
  FaFileExcel,
  FaFilePdf,
  
} 



from "react-icons/fa";
function Reports() {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 100;
  
  const [reportsData, setReportsData] = useState([]);
  const [viewVisitor, setViewVisitor] = useState(null);
  

const [fromDate, setFromDate] = useState("");
const [toDate, setToDate] = useState("");
const [search, setSearch] = useState("");
const [reportType, setReportType] = useState("");
const [loading, setLoading] = useState(false);
const [visitorStatus, setVisitorStatus] = useState("");
const [department, setDepartment] = useState("");
const [departments, setDepartments] = useState([]);
const [reportTypes] = useState([
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
]);

const [visitorStatuses] = useState([
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
]);

const recordsPerPage = 10;




const maxPagesToShow = 5;

let startPage = Math.max(
  1,
  currentPage - Math.floor(maxPagesToShow / 2)
);

let endPage = startPage + maxPagesToShow - 1;

if (endPage > totalPages) {
  endPage = totalPages;
  startPage = Math.max(1, endPage - maxPagesToShow + 1);
}

const pageNumbers = [];

for (let i = startPage; i <= endPage; i++) {
  pageNumbers.push(i);
}

/* slice records AFTER pagination */


const indexOfLastRecord = currentPage * recordsPerPage;
const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

const currentRecords = Array.isArray(reportsData)
  ? reportsData.slice(indexOfFirstRecord, indexOfLastRecord)
  : [];


console.log("Page:", currentPage);
console.log("Start:", indexOfFirstRecord);
console.log("End:", indexOfLastRecord);
console.log("Current Records:", currentRecords.length);



const downloadFile = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleCSVExport = async () => {
  try {
    let res;

    if (reportType === "daily") {
  res = await exportTodayCSV();
}
else if (reportType === "weekly") {
  res = await exportWeekCSV();
}
else if (reportType === "monthly") {
  res = await exportMonthCSV();
}
else if (reportType === "yearly") {
  res = await exportYearCSV();
}
else{
   alert("Please select Report Type");
   return;
}
    downloadFile(res.data, "reports.csv");
  } catch (err) {
    console.error(err);
  }
};


  const handleExcelExport = async () => {
  try {
    let res;

    if (reportType === "daily") {
  res = await exportTodayExcel();
}
else if (reportType === "weekly") {
  res = await exportWeekExcel();
}
else if (reportType === "monthly") {
  res = await exportMonthExcel();
    } else if (reportType === "yearly") {
   res = await exportYearExcel();
}
    else {
      alert("Please select a Report Type");
      return;
    }

    downloadFile(res.data, "reports.xlsx");
  } catch (err) {
    console.error(err);
  }
};
  
const handlePDFExport = async () => {
    try {
      let res;

      if (reportType === "daily") {
  res = await exportTodayPDF();
}
else if (reportType === "weekly") {
  res = await exportWeekPDF();
}
else if (reportType === "monthly") {
  res = await exportMonthPDF();
}
else if (reportType === "yearly") {
  res = await exportYearPDF();
}
      
      else {
        alert("Please select a Report Type");
        return;
      }

      downloadFile(res.data, "reports.pdf");
    } catch (err) {
      console.error(err);
    }
  };

useEffect(() => {
  const orgId = localStorage.getItem("org_id");

  console.log("ORG ID =", orgId);

  if (!orgId) return;

  setLoading(true);

  getReports(orgId)
    .then((res) => {
      console.log("Reports API =", res.data);

      if (Array.isArray(res.data)) {
        setReportsData(res.data);
      } else {
        setReportsData(res.data.results || []);
      }

      setCurrentPage(1);
    })
    .catch((err) => {
      console.error(err);
    })
    .finally(() => {
      setLoading(false);
    });

  getDepartments(orgId)
    .then((res) => {
      console.log("Departments API =", res.data);
      setDepartments(res.data.results || []);
    })
    .catch((err) => {
      console.error(err);
    });

}, []);


useEffect(() => {
  if (reportsData.length > 0) {
    console.log("First Record =", reportsData[0]);
  } else {
    console.log("Reports Empty");
  }
}, [reportsData]);

useEffect(() => {
  console.log("Departments =", departments);
}, [departments]);


useEffect(() => {
  console.log("Reports Count:", reportsData.length);
  console.log("Reports Data:", reportsData);
}, [reportsData]);
const resetFilters = async () => {
  setFromDate("");
  setToDate("");
  setSearch("");
  setReportType("");
  setVisitorStatus("");
  setDepartment("");

  try {
  const orgId = localStorage.getItem("org_id");

  const res = await getReports(orgId);

if (Array.isArray(res.data)) {
  setReportsData(res.data);
} else {
  setReportsData(res.data.results || []);
}


setCurrentPage(1);
  } catch (error) {
    console.error(error);
  }
};


const applyFilters = async () => {
  try {
    let response = null;

    if (search) {
      response = await searchReports({
        search: search,
      });
    }

    else if (reportType) {
      response = await getReportByType({
        report_type: reportType,
      });
    }

    else if (department) {
      response = await getReportByDepartment({
        department: department,
      });
    }

    else if (fromDate || toDate) {
      response = await getReportByDateRange({
        from_date: fromDate,
        to_date: toDate,
      });
    }

    else if (visitorStatus) {
      response = await getReportByStatus({
        status: visitorStatus,
      });

      setReportsData(response.data.results);
      setCurrentPage(1);
      return;
    }

    if (response) {
    setReportsData(response.data.results || response.data);
    setCurrentPage(1);
}

  } catch (err) {
    console.log(err);
  }
};

console.log("Reports Count:", reportsData.length);
console.log("Current Page:", currentPage);
console.log("Total Pages:", totalPages);
console.log("Current Records:", currentRecords.length);

  return (
    <div className="reports-page">

      {/* Filters */}
      <div className="filter-card">

  {/* Row 1 */}
  <div className="filter-row">
    <div className="filter-item">
      <label>From Date</label>
<input
  type="date"
  value={fromDate}
  onChange={(e) => setFromDate(e.target.value)}
/>
    </div>

    <div className="filter-item">
      <label>To Date</label>
<input
  type="date"
  value={toDate}
  onChange={(e) => setToDate(e.target.value)}
/>
    </div>

    <div className="filter-item">
      <label>Search</label>
  <input
  type="text"
  placeholder="Search by visitor name, ID..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  />
    </div>
  </div>

  {/* Row 2 */}
  <div className="filter-row">
    <div className="filter-item">
      <label>Report Type</label>
      
      <select
value={reportType}
onChange={(e)=>setReportType(e.target.value)}
>
<option value="">All Reports</option>

{reportTypes.map((type,index)=>(
<option
key={index}
value={type.value}
>
{type.label}
</option>
))}
</select>
    
    </div>

    <div className="filter-item">
      <label>Visitor Status</label>
      <select
    value={visitorStatus}
    onChange={(e) => setVisitorStatus(e.target.value)}
  >
    <option value="">All Status</option>

    {visitorStatuses.map((status, index) => (
      <option
        key={index}
        value={status.value}
      >
        {status.label}
      </option>
    ))}
  </select>
</div>

    <div className="filter-item">
      <label>Department</label>
      <select
  value={department}
  onChange={(e) => setDepartment(e.target.value)}
>
  <option value="">All Departments</option>

  {departments.map((dept) => (
    <option
    key={dept.department_id}
    value={dept.department_name}
>
    {dept.department_name}
</option>
  ))}
</select>
    </div>
  </div>

  {/* Row 3 */}
   <div className="filter-buttons">
    <button
  className="reset-btn"
  onClick={resetFilters}
>
  Reset Filters
</button>
    <button
  className="apply-btn"
  onClick={applyFilters}
>
  Apply Filters
</button>
  </div>
</div>
    
{/* Reports List Table */}
      <div className="reports-table-card">
        <div className="table-header">
          <h2>Reports List</h2>
          <div className="table-actions">
            
<div className="export-icons">
  <button onClick={handleCSVExport}>
    <FaFileCsv className="csv-icon" color="#107C41" />
  </button>

  <button onClick={handleExcelExport}>
    <FaFileExcel className="excel-icon" color="#107C41" />
  </button>

  <button onClick={handlePDFExport}>
    <FaFilePdf className="pdf-icon" color="#F40F02" />
  </button>

  
</div>
          </div>
        </div>

        <table className="reports-table">
          <thead>
          <tr>
           <th>S.No</th>
           <th>ID</th>
           <th>Visitor Name</th>
           <th>Visit Date</th>
           <th>Check-In Time</th>
           <th>Check-Out Time</th>
           <th>Status</th>
           <th>Actions</th>
          </tr>
          </thead>
          
            <tbody>
  {currentRecords.length > 0 ? (
    currentRecords.map((visitor, index) => (
      <tr key={visitor.visitor_id || index}>
        <td>{indexOfFirstRecord + index + 1}</td>
        <td>{visitor.visitor_id}</td>
        <td>{visitor.name}</td>
        <td>{visitor.created_at?.split("T")[0]}</td>

        <td>
          {visitor.check_in
            ? new Date(visitor.check_in).toLocaleTimeString()
            : "-"}
        </td>

        <td>
          {visitor.check_out
            ? new Date(visitor.check_out).toLocaleTimeString()
            : "-"}
        </td>

        <td>
  <span
    className={
      visitor.approval_status === "approved"
        ? "approved"
        : visitor.approval_status === "pending"
        ? "pending"
        : visitor.approval_status === "rejected"
        ? "rejected"
        : ""
    }
  >
    {visitor.approval_status}
  </span>
</td>
        <td>
  <button
  type="button"
  className="btn btn-sm btn-primary"
  onClick={() => setViewVisitor(visitor)}
>
  <FaEye />
</button>
</td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="8">No Records Found</td>
    </tr>
  )}
</tbody>
        </table>

        <div className="pagination-section">
        <div className="pagination-info">
        Showing {reportsData.length === 0 ? 0 : indexOfFirstRecord + 1} to{" "}
        {Math.min(indexOfLastRecord, reportsData.length)} of {reportsData.length} entries
        </div>

<div className="pagination-controls">
  {/* Left Arrow */}
  <button
    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
    disabled={currentPage === 1}
  >
    &lt;
  </button>

  {/* Page Numbers */}
  {pageNumbers.map((page) => (
    <button
      key={page}
      className={currentPage === page ? "active-page" : ""}
      onClick={() => setCurrentPage(page)}
    >
      {page}
    </button>
  ))}

  {/* Right Arrow */}
  <button
    onClick={() =>
      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
    }
    disabled={currentPage === totalPages}
  >
    &gt;
  </button>
</div>


        </div>
        </div> 

        {viewVisitor && (
  <div className="modal-overlay">
    <div className="visitor-modal">

      <div className="visitor-modal-header">
        <h3>Visitor Details</h3>

        <button
          className="close-icon"
          onClick={() => setViewVisitor(null)}
        >
          ✕
        </button>
      </div>

      <div className="visitor-grid">

        <div className="visitor-item">
          <span>Visitor ID</span>
          <strong>{viewVisitor.visitor_id}</strong>
        </div>

        <div className="visitor-item">
          <span>Department</span>
          <strong>{viewVisitor.department || "-"}</strong>
        </div>

        <div className="visitor-item">
          <span>Name</span>
          <strong>{viewVisitor.name}</strong>
        </div>

        <div className="visitor-item">
          <span>Purpose</span>
          <strong>{viewVisitor.purpose}</strong>
        </div>

        <div className="visitor-item">
          <span>Email</span>
          <strong>{viewVisitor.email}</strong>
        </div>

        <div className="visitor-item">
          <span>Registration Type</span>
          <strong>{viewVisitor.registration_type}</strong>
        </div>

        <div className="visitor-item">
          <span>Mobile</span>
          <strong>{viewVisitor.mobile}</strong>
        </div>

        <div className="visitor-item">
          <span>Registration Channel</span>
          <strong>{viewVisitor.registration_channel}</strong>
        </div>

        <div className="visitor-item">
          <span>Host</span>
          <strong>{viewVisitor.host_name}</strong>
        </div>

        <div className="visitor-item">
          <span>Security Permission</span>

          <strong className="permission">
            {viewVisitor.security_permission}
          </strong>
        </div>

      </div>

      <div className="visitor-footer">
        <button
          className="close-btn"
          onClick={() => setViewVisitor(null)}
        >
          Close
        </button>
      </div>

    </div>
  </div>
)}


</div>
  );
}

export default Reports;