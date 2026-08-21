// import axios from "axios";
import React, { useState, useEffect } from "react";
import "../Styles/Visitors.css";
import { api } from "../service/Api";
import { BsPersonGear } from "react-icons/bs";
import { BsTrashFill } from "react-icons/bs";
import { BsArchiveFill } from "react-icons/bs";
import Select from "react-select";
import { getVisitors, createVisitor, updateVisitor, deleteVisitor } from "../service/Visitors";
import { getRoles } from "../service/Users";
import { toast } from "react-toastify";
// import QRCode from "react-qr-code";


function Visitors() {
  const [visitors, setVisitors] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingVisitor, setEditingVisitor] = useState(null);
  const [formData, setFormData] = useState({});
  const [originalData, setOriginalData] = useState({});
  const [isChanged, setIsChanged] = useState(false);
  const [visitorType, setVisitorType] = useState("Appointment");
  const [confirmId, setConfirmId] = useState(null);
  const [hosts, setHosts] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
    const handleCreate = () => {
    setEditingVisitor(null);
    resetForm();
    setShowAddModal(true); 
  };

  console.log("Visitors data:", visitors);

    const statusOptions = [
    { value: "All", label: "All Status" },
    { value: "Active", label: "Active" },
    { value: "Inactive", label: "Inactive" },
    { value: "Checked Out", label: "Checked Out" },
  ];

        const customSelectStyles = {
          control: (provided, state) => ({
            ...provided,

            width: "160px",
            minWidth: "160px",
            height: "40px",
            minHeight: "40px",

            border: "none",
            borderRadius: "10px",
            cursor: "pointer",

            background: state.hasValue
              ? "linear-gradient(135deg, #267c68, #36a58c)"
              : "#fff",

            boxShadow: "0 4px 14px rgba(0,200,150,.35)",

            "&:hover": {
              background: state.hasValue
                ? "linear-gradient(135deg, #267c68, #36a58c)"
                : "#fff",
            },
          }),

         valueContainer: (provided) => ({
          ...provided,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "0",
        }),

          singleValue: (provided) => ({
            ...provided,
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            margin: 0,

            color: "#fff",
            fontWeight: 700,
            textAlign: "center",
          }),

          placeholder: (provided) => ({
            ...provided,
            color: "#fff",
            fontWeight: 700,
            textAlign: "center",
          }),

          indicatorSeparator: () => ({
            display: "none",
          }),

          dropdownIndicator: (provided) => ({
              ...provided,
              color: "#fff",
              paddingRight: "10px",
            }),

            indicatorsContainer: (provided) => ({
            ...provided,
            width: "36px",
            justifyContent: "center",
          }),

          menu: (provided) => ({
            ...provided,
            borderRadius: "10px",
            overflow: "hidden",
            marginTop: "6px",
            border: "1px solid #d7e8df",
            boxShadow: "0 10px 25px rgba(0,0,0,.12)",
          }),

          menuList: (provided) => ({
            ...provided,
            padding: 0,
          }),

          option: (provided, state) => ({
            ...provided,
            padding: "12px 15px",
            cursor: "pointer",

            backgroundColor: state.isSelected
              ? "#267c68"
              : state.isFocused
              ? "#eef7f1"
              : "#fff",

            color: state.isSelected ? "#fff" : "#123f35",

            fontWeight: state.isSelected ? 600 : 500,
          }),
        };

      const [form, setForm] = useState({
        name: "",
        mobile: "",
        email: "",

        host: "",
        department: "",

        registration_type: "appointment",
        registration_channel: "online",

        appointment_date: new Date().toISOString().split("T")[0],

        purpose: "",

        check_in: "",
        check_out: "",

        organization: "ORG0001"
      });

  const [formErrors, setFormErrors] = useState({});

    useEffect(() => {
    fetchVisitors();
    fetchHosts();
    fetchDepartments();
    fetchRoles();
    }, []);

//   window.onerror = function(message) {
//   console.log("ERROR:", message);
// };

    const handleEdit = (visitor) => {

      setVisitorType(
      visitor.registration_type === "instant"
        ? "Instant"
        : "Appointment"
    );

      setEditingVisitor(visitor);

      setForm({
        name: visitor.name,
        mobile: visitor.mobile,
        email: visitor.email,
        host: visitor.host,
        department: visitor.department,
        purpose: visitor.purpose,
        registration_type: visitor.registration_type,
        registration_channel: visitor.registration_channel,
        appointment_date: visitor.appointment_date,
        check_in: visitor.check_in || "",
        check_out: visitor.check_out || "",
      });

      setShowAddModal(true);
    };

      const handleSaveVisitor = async () => {

  const errs = validate(form);
  setFormErrors(errs);

  if (Object.keys(errs).length > 0) return;

  if (!form.host) {
    toast.warning("Please select host");
    return;
  }

      const payload = {
        name: form.name,
        mobile: form.mobile,
        email: form.email,

        registration_type:
          visitorType === "Appointment"
            ? "appointment"
            : "instant",

        registration_channel: form.registration_channel,
        host: form.host,
        department: form.department,
        purpose: form.purpose,
        appointment_date: form.appointment_date,

        check_in: form.check_in,
        check_out: form.check_out,
      };

        try {

        if (editingVisitor) {

          await updateVisitor(
            editingVisitor.id,
            payload
          );

          toast.success("Visitor Updated Successfully");

        } else {

          await createVisitor(payload);

          toast.success("Visitor Added Successfully");

        }

        await fetchVisitors();

        setShowAddModal(false);

        resetForm();

        setEditingVisitor(null);

      } catch (error) {

        console.log(error.response?.data || error);

        toast.error(
          error.response?.data?.detail ||
          error.response?.data?.message ||
          "Save Failed"
        );

      }
      };

const fetchVisitors = async () => {
  try {
    const response = await getVisitors();

    console.log("Full Response:", response);
    console.log("Response Data:", response.data);

    const visitorData = Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response?.data?.results)
      ? response.data.results
      : [];

    console.log("Visitor Data:", visitorData);

    const formattedVisitors = visitorData.map((v = {}) => {
      const name = String(v?.name || "").trim();

      return {
      id: v.visitor_id,
      name: v.name,
      mobile: v.mobile,
      email: v.email,

      host: v.host?.id || v.host,
      department: v.department,
      purpose: v.purpose,

      registration_type: v.registration_type,
      registration_channel: v.registration_channel,
      appointment_date: v.appointment_date,

      check_in: v.check_in,
      check_out: v.check_out,
      organization: v.org_id,

      approval_status: v.approval_status, 

      initials: name.substring(0,2).toUpperCase(),
      color: pickColor(name),
      firstName: name,
      phone: v.mobile,
      hostName: v.host,
     checkIn: v.check_in
      ? new Date(v.check_in).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      : "-",
      // status: v.approval_status || "Pending",
    };
    });

    console.log("Formatted Visitors:", formattedVisitors);

    setVisitors(formattedVisitors);
  } catch (error) {
    console.log("Fetch Error:", error);
    setVisitors([]);
  }
};

const fetchHosts = async () => {
  try {

     const orgId = localStorage.getItem("org_id");

    const response = await api.get(`/users/${orgId}/getAll/`);

    setHosts(
      Array.isArray(response.data)
      ? response.data
      : response.data.results || []
    );

  } catch(error) {

    console.log("Host Fetch Error:",error);
  }
};

const fetchDepartments = async () => {
  try {
    const orgId = localStorage.getItem("org_id");

    console.log("Org ID:", orgId);
    console.log(
      "Authorization Header:",
      api.defaults.headers.common["Authorization"]
    );

    const response = await api.get(`/department/${orgId}/getAll/`);

    console.log("Department API Response:", response.data);

    setDepartments(response.data.results || response.data);
  } catch (error) {
    console.log("Department Error:", error);
    console.log("Status:", error.response?.status);
    console.log("Data:", error.response?.data);
  }
};

const fetchRoles = async () => {
  try {
    const res = await getRoles();
    const list = res.data?.results || res.data || [];
    setRoles(list);
  } catch (error) {
    console.log("Roles Fetch Error:", error);
  }
};

  // ---------- helpers ----------
  // const getInitials = (f = "", l = "") =>
  //   `${f?.[0] || ""}${l?.[0] || ""}`.toUpperCase();

      const avatarColors = ["#e74c3c", "#27ae60", "#8e44ad", "#2980b9", "#e67e22", "#16a085"];

    const pickColor = (name = "") => {
      if (!name) return avatarColors[0];

      return avatarColors[
        name.charCodeAt(0) % avatarColors.length
      ];
      };

      // Admin role user-a host dropdown-la kaatakoodadhu
      // (oru organization ku oru admin than irukanu)
      const filteredHosts = hosts.filter((h) => {
        const roleObj = roles.find((r) => r.role_id === h.role);
        return roleObj?.role_name?.toLowerCase() !== "admin";
      });

      const validate = (f)=>{

    const errs={};

    if(!f.name.trim())
    errs.name="Required";

    if(
    !f.mobile ||
    f.mobile.length!==10
    )
    errs.phone="Enter valid mobile";

    return errs;

    };

     const resetForm = () => {
      setForm({
        name: "",
        mobile: "",
        email: "",
        host: "",
        department: "",
        registration_type: "appointment",
        registration_channel: "online",
        appointment_date: new Date().toISOString().split("T")[0],
        purpose: "",
        check_in: "",
        check_out: "",
      });

      setFormErrors({});
    };

  // ---------- FILTER ----------
  const filtered = visitors.filter((v) => {
  const fullName = (v.firstName || "").toLowerCase();

  const matchSearch =
    !search ||
    fullName.includes(search.toLowerCase()) ||
    String(v?.phone || "").includes(search) ||
    String(v?.purpose || "")
      .toLowerCase()
      .includes(search.toLowerCase());

       if (activeTab === "Active")
       return matchSearch && v.approval_status === "approved";

      if (activeTab === "Inactive")
          return matchSearch && v.approval_status === "pending";

      if (activeTab === "Checked Out")
          return matchSearch && v.approval_status === "completed";

      return matchSearch;
    });

    console.log("Departments State:", departments);

  // ---------- UI ----------
  return (
    <div className="vm-page">

      {/* DATE CHIP */}
      <div className="vm-date-row">
        <div className="vm-date-chip">
          {new Date().toLocaleDateString("en-US", {
            weekday: "short",
            day: "2-digit",
            month: "short",
          })}
        </div>
      </div>

      {/* SEARCH */}
      <div className="vm-toolbar">

      <input
        className="vm-search"
        placeholder="Search visitors..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <Select
        className="vm-status-select"
        options={statusOptions}
        styles={customSelectStyles}
        value={statusOptions.find(
          (option) => option.value === activeTab
        )}
        onChange={(selectedOption) =>
          setActiveTab(selectedOption.value)
        }
        isSearchable={false}
      />

       <button
        className="vm-create-btn"
        onClick={()=>{
          setVisitorType("Appointment"); // Default type
          resetForm();
          setEditingVisitor(null);
          setShowAddModal(true);
        }}
      >
        + Create Visitor
      </button>

    </div>

      {/* TABLE */}
      <div className="vm-table-wrap">
        <table className="vm-table">
           
           <colgroup>
           <col style={{ width: "13%" }} />
           <col style={{ width: "10%" }} />
           <col style={{ width: "12%" }} />
           <col style={{ width: "12%" }} />
           <col style={{ width: "16%" }} />
           <col style={{ width: "12%" }} />
           <col style={{ width: "10%" }} />
           <col style={{ width: "9%" }} />
           </colgroup>

          <thead>
            <tr>
              <th>VISITOR</th>
              <th>PHONE</th>
              <th>PURPOSE</th>
              <th>HOST</th>
              <th>DEPARTMENT</th>
              <th>CHECK-IN</th>
              <th>STATUS </th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            
           {filtered?.length > 0 &&
           filtered.map((v) => (
              <tr key={v.id}>
                <td>
                  <div className="vm-visitor-cell">
                    <div>
                       {v?.name || ""} {v?.lastName || ""}
                    </div>
                  </div>
                </td>

                <td>{v?.mobile || "-"}</td>
                <td>{v?.purpose || "-"}</td>
                <td>{v?.host || "-"}</td>

                <td>
                  {departments.find(
                    (d) => d.department_id === v.department
                  )?.department_name || "-"}
                </td>

                <td>{v?.checkIn || "-"}</td>

               <td>
              <span
                className={`vm-status-badge ${
                  v.status === "approved"
                    ? "status-active"
                    : v.approval_status === "pending"
                    ? "status-inactive"
                    : "status-checkedout"
                }`}
              >
                {v.approval_status}
              </span>
            </td>
        <td>
          <div className="action-cell">
            <button
              className="vm-action-edit"
              onClick={() => handleEdit(v)}
            >
              <BsPersonGear />
            </button>

             <button
            className="vm-action-archive"
            onClick={() => setConfirmId(v.id)}
          >
            <BsArchiveFill />
          </button>
          </div>
        </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>


        {confirmId && (
          <div className="confirm-overlay">
            <div className="confirm-popup">

              <h3>Inactive Member</h3>

              <p>Do you want to inactivate this member?</p>

              <div className="confirm-buttons">

                <button
                  className="cancel-btn"
                  onClick={() => setConfirmId(null)}
                >
                  Cancel
                </button>

                <button
                  className="inactive-btn"
                  onClick={async () => {
                    try {
                      await deleteVisitor(confirmId);
                      toast.success("Visitor Inactivated Successfully");
                      await fetchVisitors();
                      setConfirmId(null);
                    } catch (err) {
                      console.log(err);
                      toast.error("Failed to Inactivate");
                    }
                  }}
                >
                  Inactive
                </button>

              </div>

            </div>
          </div>
        )}

      {/* ADD MODAL (simple working version) */}
            {/* ADD MODAL */}
      {showAddModal && (
  <div className="vm-modal-overlay">

    <div className="vm-modal">

      {/* HEADER */}
      <div className="vm-modal-header">

        <div>
         <h2>{editingVisitor ? "Edit Visitor" : "Add Visitor"}</h2>
          <p>Register {visitorType.toLowerCase()} visitor</p>
        </div>

        <button
          className="vm-close-btn"
          onClick={() => setShowAddModal(false)}
        >
          ✕
        </button>

      </div>

      {/* TABS */}
      <div className="visitor-tabs">

        <button
          className={
            visitorType === "Appointment"
              ? "visitor-tab active"
              : "visitor-tab"
          }
          onClick={() => setVisitorType("Appointment")}
        >
          Appointment
        </button>

        <button
          className={
            visitorType === "Instant"
              ? "visitor-tab active"
              : "visitor-tab"
          }
          onClick={() => setVisitorType("Instant")}
        >
          Instant
        </button>

      </div>

      {/* FORM */}
      {visitorType === "Appointment" && (
        <>
        <div className="vm-form-grid">

        {/* Name */}
        <div className="vm-field">
          <label>
          Name <span className="required">*</span>
          </label>

          <input
            placeholder="Enter full name"
            value={form.name}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value,
              })
            }
          />

          {formErrors.name && (
          <span className="error">
          {formErrors.name}
          </span>
          )}
        </div>

        {/* Mobile */}
        <div className="vm-field">

          <label>
          Mobile <span className="required">*</span>
          </label>

          <input
            placeholder="Enter mobile"
            maxLength={10}
            value={form.mobile}
            onChange={(e)=>
              setForm({
                ...form,
                mobile:e.target.value.replace(/\D/g,"")
              })
            }
          />

          {formErrors.phone &&
          <span className="error">
            {formErrors.phone}
          </span>}

        </div>

        {/* Email */}
        <div className="vm-field">
          <label>
            Email <span className="required">*</span>
          </label>

          <input
            type="email"
            placeholder="Enter Email"
            value={form.email}
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value,
              })
            }
          />
        </div>

         {/* Host */}
        <div className="vm-field">

        <label>
        Host
        <span className="required">*</span>
        </label>

        <select
        value={form.host}
        onChange={(e)=>
        setForm({
        ...form,
        host:e.target.value
        })
        }
        >

        <option value="">
        Select Host
        </option>

     {filteredHosts.map((h)=>(

      <option
      key={h.user_id || h.id}
      value={h.user_id || h.id}
      >
      {h.first_name} {h.last_name}
      </option>

      ))}

        </select>

        </div>

         {/* Department */}
        <div className="vm-field">
        <label>
          Department
          <span className="required">*</span>
        </label>

        <select
          value={form.department}
          onChange={(e) =>
            setForm({
              ...form,
              department: e.target.value,
            })
          }
        >
          <option value="">Select Department</option>

          {departments.map((dept) => (
            <option
              key={dept.department_id || dept.id}
              value={dept.department_id || dept.id}
            >
              {dept.department_name || dept.name}
            </option>
          ))}
        </select>
      </div>

        {/* Appointment Date */}
        <div className="vm-field">
          <label>
          Date <span className="required">*</span>
          </label>

          <input
            readOnly
            value={form.appointment_date}
          />
        </div>

        

          {/* Purpose */}
          <div className="vm-field">
          <label>
            Purpose
            <span className="required">*</span>
          </label>

          <input
            placeholder="Purpose"
            value={form.purpose}
            onChange={(e) =>
              setForm({
                ...form,
                purpose: e.target.value,
              })
            }
          />
        </div>

        {/* Registration Channel */}
        <div className="vm-field">
        <label>
          Registration Channel
        </label>

        <select
         value={form.registration_channel}

          onChange={(e)=>
          setForm({
          ...form,
          registration_channel:e.target.value
          })
          }
        >
         <option value="online">Online</option>

         <option value="offline">Offline</option>

         <option value="reception">Reception</option>
        </select>
      </div>

        {/* Check In */}
        <div className="vm-field">
          <label>
            Check In
            </label>

          <input
          type="time"
          value={form.check_in}
          readOnly
        />
        </div>


        {/* Check Out */}
        <div className="vm-field">
          <label>
          Check Out
          </label>

          <input
            type="time"
            value={form.check_out}
            readOnly
          />
        </div>
        </div>
              
            {/* FOOTER */}
            <div className="vm-modal-footer">
            <button
              className="vm-btn-cancel"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </button>

            <button
              className="vm-btn-primary"
              onClick={handleSaveVisitor}
            >
              {editingVisitor ? "Update Visitor" : "Save Visitor"}
            </button>
          </div>
          </>
      )}

      {/* Instant Form */}
      {visitorType === "Instant" && (

      <>
        <div className="vm-form-grid">

          <div className="vm-field">
          <label>Name <span className="required">*</span></label>

  <input
    placeholder="Enter full name"
    value={form.name}
    onChange={(e) =>
      setForm({
        ...form,
        name: e.target.value,
      })
    }
  />
</div>

          <div className="vm-field">
            <label>Mobile <span className="required">*</span></label>
            <input
              placeholder="Enter mobile number"
              maxLength={10}
              value={form.mobile}
              onChange={(e) =>
                setForm({
                  ...form,
                  mobile: e.target.value.replace(/\D/g, ""),
                })
              }
            />
          </div>

          <div className="vm-field">
            <label>Email <span className="required">*</span></label>
           <input
              type="email"
              placeholder="Enter email"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
            /> 
          </div>

          <div className="vm-field">
            <label>Host <span className="required">*</span></label>

            <select
              value={form.host}
              onChange={(e) =>
                setForm({
                  ...form,
                  host: e.target.value,
                })
              }
            >
              <option value="">Select Host</option>

              {filteredHosts.map((h) => (
                <option
                  key={h.user_id || h.id}
                  value={h.user_id || h.id}
                >
                  {h.first_name} {h.last_name}
                </option>
              ))}
            </select>
          </div>

          <div className="vm-field">
            <label>Department</label>
            <select
                value={form.department}
                onChange={(e) =>
                  setForm({
                    ...form,
                    department: e.target.value,
                  })
                }
              >
                <option value="">Select Department</option>

                {departments.map((dept) => (
                  <option
                    key={dept.department_id || dept.id}
                    value={dept.department_id || dept.id}
                  >
                    {dept.department_name || dept.name}
                  </option>
                ))}
              </select>
          </div>

         <div className="vm-field">
          <label>
            Purpose <span className="required">*</span>
          </label>

          <input
            type="text"
            placeholder="Enter Purpose"
            value={form.purpose}
            onChange={(e) =>
              setForm({
                ...form,
                purpose: e.target.value,
              })
            }
          />
        </div>

        </div>

        <div className="vm-modal-footer">
          <button
            className="vm-btn-cancel"
            onClick={() => setShowAddModal(false)}
          >
            Cancel
          </button>

          <button
          className="vm-btn-primary"
          onClick={handleSaveVisitor}
          >
          Save Visitor
          </button>
        </div>
      </>

      )}  
    </div>
    </div>
          )}
          </div>
  );
}

          export default Visitors;