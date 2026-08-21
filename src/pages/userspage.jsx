import React, { useState, useEffect } from "react";
import { FiPlus, FiEdit2, FiX, FiUser, FiMail, FiPhone, FiBriefcase, FiShield } from "react-icons/fi";
import Select from "react-select";
import { getUsers, createUser, updateUser, deleteUser, getRoles, getDepartments } from "../service/Users";
import "../Styles/userspage.css";
import { BsArchiveFill } from "react-icons/bs";
import { toast } from "react-toastify";

const emptyForm = {
  first_name: "",
  last_name: "",
  email: "",
  mobile_number: "",
  role: "",
  department: "",
  is_active: true,
};

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);

  // ---------- pagination ----------
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const PAGE_SIZE = 10;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  // ---------- react-select custom styles (same look as Visitors page) ----------
  const roleOptions = [
    { value: "All", label: "All Roles" },
    ...roles.map((r) => ({ value: r.role_id, label: r.role_name })),
  ];

  // Create/Edit User form-la Admin role kaatakoodadhu
  // (oru organization ku oru admin than irukanu — signup pothe auto-create aagidum)
  const formRoleOptions = roles.filter(
    (r) => r.role_name?.toLowerCase() !== "admin"
  );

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
    indicatorSeparator: () => ({ display: "none" }),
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
    menuList: (provided) => ({ ...provided, padding: 0 }),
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

  // ---------- fetchers ----------
  const fetchUsers = async (page = 1) => {
    setLoading(true);
    try {
      const res = await getUsers(page);
      const data = res.data;

      if (data && Array.isArray(data.results)) {
        // Standard DRF paginated response: { count, next, previous, results }
        setUsers(data.results);
        setTotalCount(data.count || data.results.length);
        setHasNext(Boolean(data.next));
        setHasPrevious(Boolean(data.previous));
      } else {
        // Fallback: API returned a plain array (no pagination)
        const list = Array.isArray(data) ? data : [];
        setUsers(list);
        setTotalCount(list.length);
        setHasNext(false);
        setHasPrevious(false);
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setUsers([]);
      setTotalCount(0);
      setHasNext(false);
      setHasPrevious(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await getRoles();
      const list = res.data?.results || res.data || [];
      setRoles(list);
    } catch (err) {
      console.error("Failed to fetch roles:", err);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await getDepartments();
      const list = res.data?.results || res.data || [];
      setDepartments(list);
    } catch (err) {
      console.error("Failed to fetch departments:", err);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchUsers(currentPage);
  }, [currentPage]);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  // Build the page-number list for numbered pagination (Google-style),
  // collapsing with "..." when there are many pages.
  const getPageNumbers = () => {
    const pages = [];
    const delta = 2; // how many neighbors to show around current page

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        pages.push(i);
      }
    }

    // Insert ellipsis markers where numbers are skipped
    const withEllipsis = [];
    let prev = 0;
    for (const p of pages) {
      if (prev && p - prev > 1) {
        withEllipsis.push("...");
      }
      withEllipsis.push(p);
      prev = p;
    }
    return withEllipsis;
  };

  // ---------- helpers ----------
  const roleName = (roleId) => {
    const found = roles.find((r) => r.role_id === roleId);
    return found ? found.role_name : roleId;
  };

  const departmentName = (deptId) => {
    const found = departments.find((d) => d.department_id === deptId);
    return found ? (found.department_name || found.name) : deptId;
  };

  const initials = (f, l) => `${f?.[0] ?? ""}${l?.[0] ?? ""}`.toUpperCase();

  const avatarColors = ["#e74c3c", "#27ae60", "#8e44ad", "#2980b9", "#e67e22", "#16a085"];
  const pickColor = (name = "") => {
    if (!name) return avatarColors[0];
    return avatarColors[name.charCodeAt(0) % avatarColors.length];
  };

  const filtered = users.filter((u) => {
    const fullName = `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase();
    const matchesSearch =
      !search ||
      fullName.includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase()) ||
      String(u.mobile_number || "").includes(search) ||
      (u.user_id || "").toLowerCase().includes(search.toLowerCase());

    const matchesRole = roleFilter === "All" || u.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  // ---------- form handlers ----------
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "mobile_number") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
      setForm({ ...form, mobile_number: digitsOnly });
    } else {
      setForm({ ...form, [name]: value });
    }

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setFormError("");
    setFieldErrors({});
    setShowModal(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setForm({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      email: user.email || "",
      mobile_number: user.mobile_number || "",
      role: user.role || "",
      department: user.department || "",
      is_active: user.is_active ?? true,
    });
    setFormError("");
    setFieldErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setFormError("");
    setFieldErrors({});
  };

  const validateForm = () => {
    const errors = {};
    if (!form.first_name.trim()) errors.first_name = "First name is required.";
    if (!form.last_name.trim()) errors.last_name = "Last name is required.";
    if (!form.email.trim()) errors.email = "Email is required.";
    if (!form.role) errors.role = "Please select a role.";
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        mobile_number: form.mobile_number,
        role: form.role || null,
        department: form.department || null,
        is_active: form.is_active,
      };

      if (editingUser) {
        await updateUser(editingUser.user_id, payload);
      } else {
        await createUser(payload);
      }

      await fetchUsers(currentPage);
      closeModal();
      toast.success(editingUser ? "User Updated Successfully" : "User Created Successfully");
    } catch (err) {
      console.error("Failed to save user:", err);
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const backendErrors = {};
        Object.entries(data).forEach(([key, val]) => {
          backendErrors[key] = Array.isArray(val) ? val[0] : val;
        });
        setFieldErrors((prev) => ({ ...prev, ...backendErrors }));
      } else {
        setFormError(editingUser ? "Failed to update user. Please try again." : "Failed to create user. Please try again.");
      }
      toast.error(editingUser ? "Failed to update user." : "Failed to create user.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (userId) => {
    try {
      await deleteUser(userId);
      toast.success("User Deleted Successfully");

      // If we deleted the last item on a page beyond page 1, step back a page
      if (users.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        await fetchUsers(currentPage);
      }
      setConfirmId(null);
    } catch (err) {
      console.error("Failed to delete user:", err);
      toast.error("Delete Failed");
    }
  };

  // ---------- UI ----------
  return (
    <div className="up-page">

      <div className="up-toolbar">
        <input
          className="up-search-box"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
        />

        <Select
          className="up-select"
          options={roleOptions}
          styles={customSelectStyles}
          value={roleOptions.find((o) => o.value === roleFilter)}
          onChange={(selected) => setRoleFilter(selected.value)}
          isSearchable={false}
        />

        <button className="up-create-btn" onClick={openCreateModal}>
          <FiPlus />
          Create User
        </button>
      </div>

      <div className="up-table-wrapper">
        <div className="up-table-scroll">
        <table className="up-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Department</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="up-no-results">Loading users...</td>
              </tr>
            )}

            {!loading && filtered.map((u) => {
              const fullName = `${u.first_name || ""} ${u.last_name || ""}`.trim();
              return (
                <tr key={u.user_id}>
                  <td>
                    <div className="up-user-cell">
                      <div
                        className="up-avatar"
                        style={{ background: pickColor(fullName) }}
                      >
                        {initials(u.first_name, u.last_name)}
                      </div>
                      <div>
                        <div className="up-user-name">{fullName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="up-email-cell">{u.email}</td>
                  <td>{u.mobile_number || "-"}</td>
                  <td>{roleName(u.role)}</td>
                  <td>{departmentName(u.department)}</td>
                  <td>
                    <span className={`up-status-badge ${u.is_active ? "active" : "inactive"}`}>
                      {u.is_active ? "active" : "inactive"}
                    </span>
                  </td>
                  <td className="up-action-cell">
                    <div className="up-action-btns">
                      <button className="up-edit-btn" onClick={() => handleEdit(u)}>
                        <FiEdit2 />
                      </button>
                      <button className="up-delete-btn" onClick={() => setConfirmId(u.user_id)}>
                        <BsArchiveFill />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="up-no-results">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>

        {!loading && totalCount > 0 && (
          <div className="up-pagination">
            <span className="up-pagination-info">
              Page {currentPage} of {totalPages} · {totalCount} total users
            </span>
            <div className="up-pagination-controls">
              <button
                className="up-page-btn up-prev-btn"
                onClick={() => goToPage(currentPage - 1)}
                disabled={!hasPrevious}
              >
                Previous
              </button>
              {getPageNumbers().map((p, idx) =>
                p === "..." ? (
                  <span key={`ellipsis-${idx}`} className="up-page-ellipsis">
                    &hellip;
                  </span>
                ) : (
                  <button
                    key={p}
                    className={`up-page-num ${p === currentPage ? "active" : ""}`}
                    onClick={() => goToPage(p)}
                  >
                    {p}
                  </button>
                )
              )}
              <button
                className="up-page-btn up-next-btn"
                onClick={() => goToPage(currentPage + 1)}
                disabled={!hasNext}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {confirmId && (
        <div className="up-confirm-overlay" onClick={() => setConfirmId(null)}>
          <div className="up-confirm-box" onClick={(e) => e.stopPropagation()}>
            <h3>Deactivate User</h3>
            <p>Do you want to deactivate this user?</p>
            <div className="up-confirm-actions">
              <button className="up-confirm-yes" onClick={() => handleDelete(confirmId)}>
                Yes
              </button>
              <button className="up-confirm-no" onClick={() => setConfirmId(null)}>
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="up-modal-overlay" onClick={closeModal}>
          <div className="up-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="up-modal-header">
              <div>
                <h2>{editingUser ? "Edit User" : "Create New User"}</h2>
                <p className="up-modal-subtitle">
                  {editingUser
                    ? "Update team member details and access level."
                    : "Add a new team member and set their access level."}
                </p>
              </div>
              <button className="up-modal-close" onClick={closeModal}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="up-user-form" autoComplete="off">
              {formError && <div className="up-form-error">{formError}</div>}

              <div className="up-form-row">
                <div className="up-form-group">
                  <label>First Name <span className="up-req">*</span></label>
                  <div className={`up-input-with-icon ${fieldErrors.first_name ? "up-has-error" : ""}`}>
                    <FiUser className="up-input-icon" />
                    <input
                      name="first_name"
                      value={form.first_name}
                      onChange={handleChange}
                      placeholder="e.g. Sathya"
                      autoComplete="off"
                    />
                  </div>
                  {fieldErrors.first_name && <span className="up-field-error">{fieldErrors.first_name}</span>}
                </div>
                <div className="up-form-group">
                  <label>Last Name <span className="up-req">*</span></label>
                  <div className={`up-input-with-icon ${fieldErrors.last_name ? "up-has-error" : ""}`}>
                    <FiUser className="up-input-icon" />
                    <input
                      name="last_name"
                      value={form.last_name}
                      onChange={handleChange}
                      placeholder="e.g. Vinayagam"
                      autoComplete="off"
                    />
                  </div>
                  {fieldErrors.last_name && <span className="up-field-error">{fieldErrors.last_name}</span>}
                </div>
              </div>

              <div className="up-form-row">
                <div className="up-form-group">
                  <label>Email Address <span className="up-req">*</span></label>
                  <div className={`up-input-with-icon ${fieldErrors.email ? "up-has-error" : ""}`}>
                    <FiMail className="up-input-icon" />
                    <input
                      type="text"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="name@company.com"
                      autoComplete="off"
                    />
                  </div>
                  {fieldErrors.email && <span className="up-field-error">{fieldErrors.email}</span>}
                </div>
                <div className="up-form-group">
                  <label>Mobile Number</label>
                  <div className="up-input-with-icon">
                    <FiPhone className="up-input-icon" />
                    <input
                      name="mobile_number"
                      value={form.mobile_number}
                      onChange={handleChange}
                      placeholder="9876543210"
                      maxLength={10}
                      inputMode="numeric"
                      autoComplete="off"
                    />
                  </div>
                </div>
              </div>

              <div className="up-form-row">
                <div className="up-form-group">
                  <label>Role <span className="up-req">*</span></label>
                  <div className={`up-input-with-icon ${fieldErrors.role ? "up-has-error" : ""}`}>
                    <FiShield className="up-input-icon" />
                    <select name="role" value={form.role} onChange={handleChange}>
                      <option value="">Select role</option>
                      {formRoleOptions.map((r) => (
                        <option key={r.role_id} value={r.role_id}>
                          {r.role_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {fieldErrors.role && <span className="up-field-error">{fieldErrors.role}</span>}
                </div>
                <div className="up-form-group">
                  <label>Department</label>
                  <div className="up-input-with-icon">
                    <FiBriefcase className="up-input-icon" />
                    <select name="department" value={form.department} onChange={handleChange}>
                      <option value="">Select department</option>
                      {departments.map((d) => (
                        <option key={d.department_id} value={d.department_id}>
                          {d.department_name || d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="up-modal-actions">
                <button type="button" className="up-cancel-btn" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="up-save-btn" disabled={saving}>
                  {saving ? "Saving..." : editingUser ? "Update User" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;