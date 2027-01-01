import { Shield, UserPlus } from "lucide-react";
import Header from "../common components/header.jsx";
import RoleSidebar from "../common components/sidebars/RoleSidebar.jsx";
import Footer from "../common components/footer.jsx";
import AddUserModal from "./components/users/AddUserModal.jsx";
import DeactivateUserConfirmModal from "./components/users/DeactivateUserConfirmModal.jsx";
import UserFiltersBar from "./components/users/UserFiltersBar.jsx";
import UsersTable from "./components/users/UsersTable.jsx";
import UserSummaryCards from "./components/users/UserSummaryCards.jsx";
import { useUserManagement } from "./components/users/useUserManagement.js";

export default function UserManagement({ onNavigate = () => {} }) {
  const {
    blocks,
    isLoading,
    error,
    toast,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    roleFilter,
    setRoleFilter,
    safePage,
    totalPages,
    setPage,
    summary,
    filteredUsers,
    paginatedUsers,
    currentUserId,
    showAddModal,
    setShowAddModal,
    deactivateTarget,
    setDeactivateTarget,
    isSubmitting,
    modalError,
    setModalError,
    showSinglePassword,
    setShowSinglePassword,
    singleForm,
    updateFormField,
    handleChangeStatus,
    handleCreateSingleUser,
    handleConfirmDeactivate,
  } = useUserManagement();

  const handleViewAdminProfile = (userId) => {
    localStorage.setItem("selected_user_id", String(userId));
    onNavigate("adminProfile");
  };

  return (
    <div className="flex-col" style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <Header
        title="User Management"
        crumbs={[
          { label: "Home", href: "#" },
          { label: "Admin", href: "#" },
        ]}
        onSearch={(val) => setSearchQuery(val)}
        onProfile={() => onNavigate("profile")}
      />

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <RoleSidebar activeItem="users" onNavigate={onNavigate} />

        <main style={{ flex: 1, minWidth: 0, padding: "var(--space-6)", overflowX: "hidden" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "var(--space-4)" }}>
              <div>
                <h1 className="page-title" style={{ margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
                  <Shield size={24} color="var(--color-primary)" />
                  User Management
                </h1>
                <p className="text-muted" style={{ margin: "4px 0 0" }}>
                  Manage system users, approve pending accounts, assign roles, and add new users.
                </p>
              </div>

              <button
                type="button"
                className="btn-primary"
                style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                onClick={() => {
                  setModalError("");
                  setShowAddModal(true);
                }}
              >
                <UserPlus size={16} />
                Add User
              </button>
            </div>

            {toast && (
              <div
                className="card"
                style={{
                  padding: "12px 16px",
                  background: "var(--color-primary-light, #E8F5E9)",
                  borderLeft: "4px solid var(--color-primary)",
                  color: "var(--color-dark-green, #1B5E20)",
                  fontWeight: 600,
                }}
              >
                {toast}
              </div>
            )}

            {error && (
              <div
                className="card"
                style={{
                  padding: "12px 16px",
                  background: "#FEF2F2",
                  borderLeft: "4px solid #DC2626",
                  color: "#B91C1C",
                }}
              >
                {error}
              </div>
            )}

            <UserSummaryCards summary={summary} onSelectStatus={setStatusFilter} />

            <UserFiltersBar
              searchQuery={searchQuery}
              statusFilter={statusFilter}
              roleFilter={roleFilter}
              summary={summary}
              onSearchChange={setSearchQuery}
              onStatusChange={setStatusFilter}
              onRoleChange={setRoleFilter}
            />

            <UsersTable
              users={paginatedUsers}
              totalFiltered={filteredUsers.length}
              isLoading={isLoading}
              currentUserId={currentUserId}
              page={safePage}
              totalPages={totalPages}
              onPageChange={setPage}
              onViewProfile={handleViewAdminProfile}
              onChangeStatus={handleChangeStatus}
              onRequestDeactivate={setDeactivateTarget}
            />
          </div>
        </main>
      </div>

      <Footer />

      <AddUserModal
        isOpen={showAddModal}
        form={singleForm}
        blocks={blocks}
        modalError={modalError}
        isSubmitting={isSubmitting}
        showPassword={showSinglePassword}
        onTogglePassword={() => setShowSinglePassword((p) => !p)}
        onChangeField={updateFormField}
        onSubmit={handleCreateSingleUser}
        onClose={() => setShowAddModal(false)}
      />

      <DeactivateUserConfirmModal
        target={deactivateTarget}
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmDeactivate}
        onCancel={() => setDeactivateTarget(null)}
      />
    </div>
  );
}
