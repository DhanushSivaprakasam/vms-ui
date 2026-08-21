import React, { useState, useEffect } from "react";
import "../Styles/Settings.css";
import { toast } from "react-toastify";


import {
  getRoles as getAllRolesFromService,
  createRole,
  updateRole,
  getRolePermissions,
  updateRolePermissions,
  changePassword,
  getNotificationPreferences,
  updateNotificationPreferences,
  createDepartment,
  getDepartments,
  updateDepartment,
} from "../service/Settings";

import { BsArchiveFill } from "react-icons/bs";
export default function Settings() {
  const [notifications,setNotifications] = useState({
    email_alerts:true,
    sms_alerts:true,
    push_notifications:false,
    visitor_approval_notifications:true,
});

  const [showPass, setShowPass] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;

  const [selectedRole, setSelectedRole] = useState("");
  const [activeTab, setActiveTab] = useState("profile");
  const [showDepartmentForm, setShowDepartmentForm] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  
  const handleEdit = (dept) => {

  setEditingDepartment(dept);

  setDepartmentData({
    department_name: dept.department_name,
    description: dept.description,
    is_active: dept.is_active,
    org: localStorage.getItem("org_id"),
  });

  setShowDepartmentForm(true);

};
const [departmentData, setDepartmentData] = useState({
  department_name: "",
  description: "",
  is_active: true,
  org: localStorage.getItem("org_id"),
});

  // Department Name / Description input-la type panna ithu state update pannum
  const handleDepartmentChange = (e) => {
    const { name, value } = e.target;
    setDepartmentData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Department modal-la "Save" / "Update" click pannumbodhu ithu run agum
  const handleDepartmentSave = async () => {
    if (!departmentData.department_name.trim()) {
      toast.warning("Department name is required");
      return;
    }

    try {
      const org_id = localStorage.getItem("org_id");

      if (!org_id) {
        toast.error("Organization ID missing. Please login again.");
        return;
      }

      const payload = {
        department_name: departmentData.department_name,
        description: departmentData.description,
        is_active: departmentData.is_active,
        org: org_id,
      };

      if (editingDepartment) {
        await updateDepartment(org_id, editingDepartment.department_id, payload);
        toast.success("Department updated successfully");
      } else {
        await createDepartment(org_id, payload);
        toast.success("Department created successfully");
      }

      await fetchDepartments();
      setShowDepartmentForm(false);
      setEditingDepartment(null);
    } catch (error) {
      console.error("Department save error:", error?.response?.data || error);
      toast.error(error?.response?.data?.message || "Failed to save department");
    }
  };

  // Activate / Deactivate confirm popup-la "Yes" click pannumbodhu ithu run agum
  const handleDepartmentStatus = async (dept) => {
    try {
      const org_id = localStorage.getItem("org_id");

      if (!org_id) {
        toast.error("Organization ID missing. Please login again.");
        return;
      }

      const payload = {
        department_name: dept.department_name,
        description: dept.description,
        is_active: !dept.is_active,
        org: org_id,
      };

      await updateDepartment(org_id, dept.department_id, payload);

      toast.success(
        payload.is_active
          ? "Department activated successfully"
          : "Department deactivated successfully"
      );

      await fetchDepartments();
    } catch (error) {
      console.error("Department status update error:", error?.response?.data || error);
      toast.error(error?.response?.data?.message || "Failed to update department status");
    }
  };

  // Full Name edit logic
  const [fullName, setFullName] = useState("Pradeepa Sundaram");
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingPermissions, setIsEditingPermissions] = useState(false);

  // Roles & Permissions sub-tab: "roles" | "permissions"
  const [rolesSubTab, setRolesSubTab] = useState("roles");

  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [roleFormData, setRoleFormData] = useState({
    role_name: "",
    description: "",
  });
  const [roleSaving, setRoleSaving] = useState(false);

  const openCreateRoleModal = () => {
    setEditingRole(null);
    setRoleFormData({
      role_name: "",
      description: "",
    });
    setShowRoleModal(true);
  };

  // "Actions" pencil icon click pannumbodhu ithu run agum - existing role data ah form-ku fill pannum
  const openEditRoleModal = (role) => {
    setEditingRole(role);
    setRoleFormData({
      role_name: role.role_name || "",
      description: role.description || "",
    });
    setShowRoleModal(true);
  };

  // Modal close panna (overlay click / Cancel button / X icon) ithu use aagum
  const closeRoleModal = () => {
    setShowRoleModal(false);
    setEditingRole(null);
    setRoleFormData({
      role_name: "",
      description: "",
    });
  };

  // Role Name / Description input-la type panna ithu state update pannum
  const handleRoleFormChange = (e) => {
    const { name, value } = e.target;
    setRoleFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  const handleRoleChange = async (roleId) => {
    setSelectedRole(roleId);

    try {
      const org_id = localStorage.getItem("org_id");

      if (!org_id) {
        console.error("org_id missing in localStorage");
        return;
      }

      const response = await getRolePermissions(org_id, roleId);
      if (response?.data) {
        setPermissions(response.data);
      }
    } catch (error) {
      console.error("Fetch role permissions error:", error?.response?.data || error);
    }
  };


  const handleRoleFormSave = async () => {
    if (!roleFormData.role_name.trim()) {
      toast.warning("Role name is required");
      return;
    }

    setRoleSaving(true);

    try {
      const org_id = localStorage.getItem("org_id");

      if (!org_id) {
        toast.error("Organization ID missing. Please login again.");
        setRoleSaving(false);
        return;
      }

      const payload = {
        role_name: roleFormData.role_name,
        description: roleFormData.description,
      };

      if (editingRole) {
        await updateRole(org_id, editingRole.role_id, payload);
        toast.success("Role updated successfully");
      } else {
        await createRole(org_id, payload);
        toast.success("Role created successfully");
      }

      await fetchRoles();
      closeRoleModal();
    } catch (error) {
      console.error("Role save error:", error?.response?.data);
      toast.error(error?.response?.data?.message || "Failed to save role");
    } finally {
      setRoleSaving(false);
    }
  };

    const handleNameEditToggle = () => {
      if (isEditingName) {
        
        setIsEditingName(false);
      } else {
       
        setIsEditingName(true);
      }
    };

      const handlePermissionEditToggle = async () => {
      if (!selectedRole) return;

      if (isEditingPermissions) {
        try {
          const org_id = localStorage.getItem("org_id");

          await updateRolePermissions(
            org_id,
            selectedRole,
            permissions
          );

          toast.success("Permission updated successfully");

          setIsEditingPermissions(false);
        } catch (error) {
          console.error(
            "Update permission error:",
            error?.response?.data || error
          );

          toast.error("Failed to update permissions");
        }
      } else {
        setIsEditingPermissions(true);
      }
    };
    

    const handleSaveChanges = async () => {

      if (!currentPassword.trim()) {
        toast.warning("Current password is required.");
        return;
      }

      if (!newPassword.trim()) {
        toast.warning("New password is required.");
        return;
      }

      if (!passwordRegex.test(newPassword)) {
        toast.warning(
          "Password must be at least 8 characters and contain an uppercase letter, lowercase letter, number, and special character."
        );
        return;
      }

      if (!confirmPassword.trim()) {
        toast.warning("Confirm password is required.");
        return;
      }

      if (newPassword !== confirmPassword) {
        toast.warning("Passwords do not match.");
        return;
      }

  try {
    const data = {
      current_password: currentPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    };

    const response = await changePassword(data);

    toast.success(response.data.message || "Password changed successfully");

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  } catch (error) {
    console.log(error.response?.data);

    toast.error(
      error.response?.data?.message ||
      "Password change failed"
    );
  }
};

  const [permissions, setPermissions] = useState({
    dashboard: true,
    users: true,
    visitors: true,
    reports: true,
    settings: true,
  });
  const [roles, setRoles] = useState([]);

const fetchRoles = async () => {
  try {
    const org_id = localStorage.getItem("org_id");

    console.log("ORG ID:", org_id);

    const response = await getAllRolesFromService(org_id);

    console.log("API Response:", response.data);

    const roleList = response.data.results || response.data || [];

    setRoles(roleList);

    const adminRole = roleList.find(
      (role) => role.role_name?.toUpperCase() === "ADMIN"
    );

    if (adminRole) {
      setSelectedRole(adminRole.role_id);
      handleRoleChange(adminRole.role_id);
    } else if (roleList.length > 0) {
      setSelectedRole(roleList[0].role_id);
      handleRoleChange(roleList[0].role_id);
    }

  } catch (err) {
    console.log("Fetch Roles Error:", err);
  }
};

const handlePermissionSave = async () => {
  try {
    const org_id = localStorage.getItem("org_id");

    await updateRolePermissions(
      org_id,
      selectedRole,
      permissions
    );

    toast.success("Permissions Updated Successfully");

    setIsEditingPermissions(false);

    await handleRoleChange(selectedRole);

  } catch (error) {
    console.log(error);
    toast.error("Permission Update Failed");
  }
};
const fetchNotificationPreferences = async()=>{

  try{

    const response = await getNotificationPreferences();

    setNotifications(response.data);

  }
  catch(error){

    console.log("Notification error",error);

  }

};

const fetchDepartments = async () => {
  try {
    const org_id = localStorage.getItem("org_id");
    const response = await getDepartments(org_id);

    setDepartments(response.data.results || response.data);
  } catch (error) {
    console.log("Department Fetch Error", error);
  }
};

useEffect(() => {
    fetchDepartments();
}, []);

useEffect(() => {
  console.log("showRoleModal =", showRoleModal);
}, [showRoleModal]);

const handleSaveNotifications = async()=>{

  try{

    await updateNotificationPreferences(notifications);

    toast.success("Notification settings saved successfully!");

  }
  catch(error){

    console.log("Notification save error",error);
    toast.error("Failed to save notification settings");

  }

};


useEffect(() => {
    fetchRoles();
}, []);

useEffect(() => {
  console.log("Roles State:", roles);
}, [roles]);


useEffect(() => {
  console.log("showRoleModal =", showRoleModal);
}, [showRoleModal]);

useEffect(() => {
  if (activeTab === "notification") {
    fetchNotificationPreferences();
  }
}, [activeTab]);

  // dropdown la select pannirukkura role_id ku matching role object
  const selectedRoleObj = roles.find(
    (r) => r.role_id === selectedRole
  );

  const navbarItems = [
    { id: "profile", label: "Profile & Security", icon: "bi bi-person-fill" },
    { id: "notification", label: "Notifications", icon: "bi bi-bell-fill" },
    { id: "roles", label: "Roles & Permissions", icon: "bi bi-person-badge-fill" },
    {id:"department", label:"Departments", icon:"bi bi-building-fill"},
  ];


  return (
    <div className="settings-page">

      <div className="settings-container navbar-layout">
        {/* HORIZONTAL NAVBAR NAVIGATION */}
        <nav className="settings-navbar">
          {navbarItems.map((item) => (
            <button
              key={item.id}
              className={`settings-nav-btn ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}
            >
              <i className={`${item.icon} nav-btn-icon`}></i>
              <span className="nav-btn-label">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* CONTENT AREA */}
        <main className="settings-content">

          {/* PROFILE & SECURITY SETTINGS */}
          {activeTab === "profile" && (
            <div className="tab-pane-content card-active">
              <div className="settings-card">
                <div className="card-header-new">
                  <div className="card-title-container">
                  </div>
                </div>

                <div className="card-body">


                  <div className="form-grid">
                    <div className="input-group-new">
                      <label>Full Name</label>

                      <div className={`input-wrap ${isEditingName ? "input-editing" : ""}`}>
                        

                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          readOnly={!isEditingName}
                          className={isEditingName ? "editable" : ""}
                        />

                        <button
                          type="button"
                          className={`edit-btn ${isEditingName ? "editing" : ""}`}
                          onClick={handleNameEditToggle}
                        >
                          <i className={isEditingName ? "bi bi-check-lg" : "bi bi-pencil-square"}></i>
                        </button>
                      </div>
                    </div>

                    <div className="input-group-new">
                      <label>Email Address</label>
                      <div className="input-wrap">
                        <span className="field-icon">
                          <i className="bi bi-envelope-fill"></i>
                        </span>
                        <input type="email" placeholder="admin@vms.com" />
                      </div>
                    </div>

                    <div className="input-group-new">
                      <label>Phone Number</label>
                      <div className="input-wrap">
                        <span className="field-icon">
                          <i className="bi bi-telephone-fill"></i>
                        </span>
                        <input type="text" placeholder="+91 9876543210" />
                      </div>
                    </div>

                    {/* Security Section */}
                    <div className="section-heading">
                      <h3>Security</h3>
                    </div>

                    <div className="input-group-new">
                      <label>Current Password</label>
                      <div className="input-wrap input-with-eye">
                        <span className="field-icon">
                          <i className="bi bi-lock-fill"></i>
                        </span>
                        <input
                          type={showPass.current ? "text" : "password"}
                          placeholder="Enter current password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                        />
                        <button
                        type="button"
                        className="eye-btn"
                        onClick={() =>
                          setShowPass({
                            ...showPass,current: !showPass.current,
                          })
                        }
                        >
                          <i
                          className={
                            showPass.current
                            ? "bi bi-eye-slash-fill"
                            : "bi bi-eye-fill"
                          }
                          ></i>
                        </button>
                      </div>
                    </div>

                    <div className="input-group-new">
                      <label>New Password</label>
                      <div className="input-wrap input-with-eye">
                        <span className="field-icon">
                          <i className="bi bi-key-fill"></i>
                        </span>
                        <input
                          type={showPass.new ? "text" : "password"}
                          placeholder="Enter new password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                        <button
                          type="button"
                          className="eye-btn"
                          onClick={() => setShowPass({ ...showPass, new: !showPass.new })}
                        >
                          <i className={showPass.new ? "bi bi-eye-slash-fill" : "bi bi-eye-fill"}></i>
                        </button>
                      </div>
                    </div>

                    <div className="input-group-new">
                      <label>Confirm Password</label>
                      <div className="input-wrap input-with-eye">
                        <span className="field-icon">
                          <i className="bi bi-shield-lock-fill"></i>
                        </span>
                        <input
                          type={showPass.confirm ? "text" : "password"}
                          placeholder="Confirm new password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                        <button
                          type="button"
                          className="eye-btn"
                          onClick={() => setShowPass({ ...showPass, confirm: !showPass.confirm })}
                        >
                          <i className={showPass.confirm ? "bi bi-eye-slash-fill" : "bi bi-eye-fill"}></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div >

                {/* UNIFIED FORM ACTIONS */}
                <div className="form-actions">
                  <button className="set-btn" type="button" onClick={() => toast.info("Settings reset to defaults")}>
                    Reset
                  </button>
                  <button
                    className="save-btn"
                    type="button"
                    onClick={handleSaveChanges}
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATION SETTINGS */}
          {activeTab === "notification" && (
            <div className="settings-card card-active">
              <div className="card-header-new">
                <div className="card-title-container">
                </div>
              </div>

              <div className="card-body">
                <div className="notification-list-container">
                  {[
 { 
   key: "email_alerts",
   label: "Email Alerts",
   desc: "Receive email notification summaries for visitor entries and reports"
 },
 {
   key: "sms_alerts",
   label: "SMS Alerts",
   desc: "Receive immediate SMS alerts on your mobile for critical events"
 },
 {
   key: "push_notifications",
   label: "Push Notifications",
   desc: "Display desktop push alerts when visitors check in"
 },
 {
   key: "visitor_approval_notifications",
   label: "Visitor Approval Notifications",
   desc: "Require interactive prompt alerts for visitor approvals"
 },
].map(({ key, label, desc }) => (
                    <div className="notification-item-row" key={key}>
                      <div className="notification-info">
                        <span className="notification-label-text">{label}</span>
                        <p className="notification-desc-text">{desc}</p>
                      </div>
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={notifications[key]}
                          onChange={() =>
                            setNotifications({ ...notifications, [key]: !notifications[key] })
                          }
                        />
                        <span className={`custom-checkbox ${notifications[key] ? "checked" : ""}`}>
                          {notifications[key] && (
                            <i className="bi bi-check-lg checkbox-check-icon"></i>
                          )}
                        </span>
                      </label>
                    </div>
                  ))}
                </div>

                <div className="form-actions">
                  <button 
                className="save-btn" 
                type="button" 
                onClick={handleSaveNotifications}
                  >
                Save Preferences
                </button>
                </div>
              </div>
            </div>
          )}

          {/* ROLES & PERMISSIONS */}
          {activeTab === "roles" && (
            <div className="settings-card card-active">
              <div className="card-header-new">
                <div className="settings-tabs roles-inner-tabs">

                <div
                  className={`settings-tab ${rolesSubTab === "roles" ? "active" : ""}`}
                  onClick={() => setRolesSubTab("roles")}
                >
                  
                  <span>Roles</span>
                </div>

                <div
                  className={`settings-tab ${rolesSubTab === "permissions" ? "active" : ""}`}
                  onClick={() => setRolesSubTab("permissions")}
                >

                  <span>Permissions</span>
                </div>

              </div>
              </div>

              <div className="card-body">

                {rolesSubTab === "roles" && (
                  <div className="role-table-section">
                    <div className="role-table-header">
                      <h3>All Roles</h3>
                     <button
                      type="button"
                      className="save-btn"
                      onClick={openCreateRoleModal}
                    >
                      + Create Role
                    </button>
                    </div>

                    <div className="role-table-wrapper">
                      <table className="role-table">
                        <thead>
                          <tr>
                            <th>Role Name</th>
                            <th>Description</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {roles.length === 0 && (
                            <tr>
                              <td colSpan="4">No roles found. Create one to get started.</td>
                            </tr>
                          )}

                          {roles.map((role) => (
                            <tr key={role.role_id}>
                              <td>{role.role_name}</td>
                              <td>{role.description || "-"}</td>
                              <td>
                                <span className={`status-badge ${role.is_active ? "active" : "inactive"}`}>
                                  {role.is_active ? "Active" : "Inactive"}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="icon-btn"
                                  onClick={() => openEditRoleModal(role)}
                                >
                                  <i className="bi bi-pencil-square"></i>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {rolesSubTab === "permissions" && (
                  <>
                    <div className="role-selector-section">
                      <label className="selector-label">Select User Role</label>
                      <div className="select-wrap">
                        <select
                        value={selectedRole}
                       onChange={(e) => handleRoleChange(e.target.value)}
                       >
                      {roles.map((role) => (
                        <option
                       key={role.role_id}
                      value={role.role_id}
                           >
                         {role.role_name}
                      </option>
                         ))}
                       </select>
                        <span className="select-arrow">
                          <i className="bi bi-chevron-down"></i>
                        </span>
                      </div>
                    </div>

                    <div className="permissions-box">

                      <div className="permissions-header">
                        <div>
                          <h4>Permission Details for {selectedRoleObj?.role_name || ""}</h4>
                        </div>
                        <div>
                          <span className="permissions-badge">
                            {permissions.dashboard &&
                            permissions.users &&
                            permissions.visitors &&
                            permissions.reports &&
                            permissions.settings
                              ? "Full Access"
                              : "Limited Access"}
                          </span>

                          <button
                            type="button"
                            className={`staff-edit-btn ${isEditingPermissions ? "editing" : ""}`}
                            onClick={() => {
                          if (isEditingPermissions) {
                           handlePermissionSave();
                          } else {
                          setIsEditingPermissions(true);
                          }
                          }}
                            disabled={!selectedRole}
                          >
                            <i
                              className={
                                isEditingPermissions
                                  ? "bi bi-check-lg"
                                  : "bi bi-pencil-square"
                              }
                            ></i>
                          </button>
                        </div>
                      </div>

                      <div className="permission-list-container">
                        {[
                          { key: "dashboard", label: "Dashboard Access", desc: "Access to view metrics and dashboards" },
                          { key: "users", label: "Users Management", desc: "View and manage system users" },
                          { key: "visitors", label: "Visitors Registry", desc: "View and edit visitor check-ins" },
                          { key: "reports", label: "Reports Module", desc: "Export spreadsheets and charts" },
                          { key: "settings", label: "System Settings", desc: "Configure server parameters and roles" },
                        ].map(({ key, label, desc }) => (
                          <div className="permission-item-row" key={key}>
                            <div className="permission-info-text">
                              <span className="permission-title">{label}</span>
                              <span className="permission-desc">{desc}</span>
                            </div>
                            <label className="switch">
                              <input
                                type="checkbox"
                                checked={permissions[key]}
                                disabled={!isEditingPermissions}
                                onChange={() =>
                                  setPermissions({
                                    ...permissions,
                                    [key]: !permissions[key],
                                  })
                                }
                              />
                              <span className="slider"></span>
                            </label>
                          </div>
                        ))}
                      </div>

                      <div className="permissions-footer-notice">
                        <i className="bi bi-shield-fill-exclamation"></i>
                        <span>Permissions are locked based on the selected role to comply with security policies.</span>
                      </div>
                    </div>
                  </>
                )}

              </div>
            </div>
          )}

        {/* DEPARTMENT */}



{activeTab === "department" && (

<div className="settings-card card-active">

  <div className="department-header">
    <h3>Department Management</h3>

    <button
      className="save-btn"
      onClick={()=>{
        setEditingDepartment(null);

        setDepartmentData({
          department_name:"",
          description:"",
          is_active:true,
          org:localStorage.getItem("org_id"),
        });

        setShowDepartmentForm(true);
      }}
    >
      + Create Department
    </button>
  </div>

  {/* TABLE */}

  <div className="department-table-container">

    <table className="department-table" >

      <thead>

      <tr>

        <th>S.No</th>
        <th>Department Name</th>
        <th>Description</th>
        <th>Status</th>
        <th>Action</th>

      </tr>

      </thead>

      <tbody>

      {departments.length>0 ? (

        departments.map((dept,index)=>(

          <tr key={dept.department_id}>

            <td>{index+1}</td>

            <td>{dept.department_name}</td>

            <td>{dept.description}</td>

            <td>
           <span
            className={
            dept.is_active ? "status-active" : "status-inactive"
            }
            >
            {dept.is_active ? "Active" : "Inactive"}
           </span>
           </td>

            <td className="department-actions">

  {/* Edit Icon */}
  <button
    className="action-edit-icon"
    onClick={() => handleEdit(dept)}
    title="Edit"
  >
    <i className="bi bi-pencil"></i>
  </button>


  {/* Remove Icon */}
  <button
  className="action-delete-icon"
  onClick={() => setConfirmDelete(dept)}
>
  <BsArchiveFill />
</button>
</td>
          </tr>

        ))

      ):(
        <tr>

          
         <td colSpan="5" className="no-data">
         No Departments Found
      </td>

        </tr>

      )}

      </tbody>

    </table>

  </div>

  {/* Bootstrap Modal */}

</div>
)}

{/* Department Modal - top level so position:fixed centers on full viewport */}
{showDepartmentForm && (
  <div className="simple-modal-overlay" onClick={() => setShowDepartmentForm(false)}>
    <div className="simple-modal" onClick={(e) => e.stopPropagation()}>
      <div className="simple-modal-header">
        <h3>{editingDepartment ? "Edit Department" : "Create Department"}</h3>
        <button
          type="button"
          className="simple-modal-close"
          onClick={() => setShowDepartmentForm(false)}
        >
          <i className="bi bi-x-lg"></i>
        </button>
      </div>
      <div className="simple-modal-body">
        <div className="input-group-new">
          <label>Department Name</label>
          <div className="input-wrap">
            <input
              type="text"
              name="department_name"
              placeholder="e.g. Information Technology"
              value={departmentData.department_name}
              onChange={handleDepartmentChange}
            />
          </div>
        </div>
        <div className="input-group-new">
          <label>Description</label>
          <div className="input-wrap">
            <input
              type="text"
              name="description"
              placeholder="Short description of this department"
              value={departmentData.description}
              onChange={handleDepartmentChange}
            />
          </div>
        </div>
      </div>
      <div className="simple-modal-footer">
        <button type="button" className="set-btn" onClick={() => setShowDepartmentForm(false)}>
          Cancel
        </button>
        <button type="button" className="save-btn" onClick={handleDepartmentSave}>
          {editingDepartment ? "Update" : "Save"}
        </button>
      </div>
    </div>
  </div>
)}

{confirmDelete && (
  <div
    className="dept-modal-overlay"
    onClick={() => setConfirmDelete(null)}
  >
    <div
      className="delete-popup"
      onClick={(e) => e.stopPropagation()}
    >
      <h3>
        {confirmDelete.is_active
          ? "Deactivate Department"
          : "Activate Department"}
      </h3>

      <p>
        {confirmDelete.is_active
          ? "Do you want to deactivate this department?"
          : "Do you want to activate this department?"}
      </p>

      <div className="delete-popup-actions">
        <button
          className="delete-yes-btn"
          onClick={async () => {
            await handleDepartmentStatus(confirmDelete);
            setConfirmDelete(null);
          }}
        >
          Yes
        </button>

        <button
          className="delete-cancel-btn"
          onClick={() => setConfirmDelete(null)}
        >
          No
        </button>
      </div>
    </div>
  </div>
)}

{/* CREATE / EDIT ROLE POPUP - top level so it works from any tab */}
{showRoleModal && (
  <div className="simple-modal-overlay" onClick={closeRoleModal}>
    <div className="simple-modal" onClick={(e) => e.stopPropagation()}>
      <div className="simple-modal-header">
        <h3>{editingRole ? "Edit Role" : "Create Role"}</h3>
        <button type="button" className="simple-modal-close" onClick={closeRoleModal}>
          <i className="bi bi-x-lg"></i>
        </button>
      </div>
      <div className="simple-modal-body">
        <div className="input-group-new">
          <label>Role Name</label>
          <div className="input-wrap">
            <input
              type="text"
              name="role_name"
              placeholder="e.g. Manager"
              value={roleFormData.role_name}
              onChange={handleRoleFormChange}
            />
          </div>
        </div>
        <div className="input-group-new">
          <label>Description</label>
          <div className="input-wrap">
            <input
              type="text"
              name="description"
              placeholder="Short description of this role"
              value={roleFormData.description}
              onChange={handleRoleFormChange}
            />
          </div>
        </div>
      </div>
      <div className="simple-modal-footer">
        <button type="button" className="set-btn" onClick={closeRoleModal} disabled={roleSaving}>
          Cancel
        </button>
        <button type="button" className="save-btn" onClick={handleRoleFormSave} disabled={roleSaving}>
          {roleSaving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  </div>
)}

</main>
</div>
</div>
);
}