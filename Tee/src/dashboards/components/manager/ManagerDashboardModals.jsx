import WorkerProfileForm from "../../../worker_block/worker_profile_form.jsx";
import CreateTaskModal from "../../../worker_block/create_task.jsx";
import BlockFormModal from "../../../worker_block/block_form_modal.jsx";
import InventoryItemFormModal from "../../../inventory/InventoryItemFormModal.jsx";
import ClearHistoryModal from "./ClearHistoryModal.jsx";

export const TEA_VARIETIES = [
  "Camellia sinensis var. assamica",
  "TRI 2025",
  "B.O.P. Hybrid",
  "High Yield Clonal",
  "UPASI-9",
  "TV-1",
];

export default function ManagerDashboardModals({
  activeModal,
  onClose,
  blockForm,
  setBlockForm,
  blockSubmitting,
  blockError,
  onBlockSubmit,
  supervisors,
  inventoryForm,
  setInventoryForm,
  inventorySubmitting,
  inventoryError,
  onInventorySubmit,
  suppliers,
  blocks,
  selectedBlockToClear,
  setSelectedBlockToClear,
  onClearDiseaseHistory,
  onWorkerCreated,
  onTaskCreated,
}) {
  if (activeModal === "addBlock") {
    return (
      <BlockFormModal
        mode="add"
        formData={blockForm}
        setFormData={setBlockForm}
        onClose={onClose}
        onSubmit={onBlockSubmit}
        teaVarieties={TEA_VARIETIES}
        supervisors={supervisors}
        isSubmitting={blockSubmitting}
        error={blockError}
      />
    );
  }
  if (activeModal === "newWorker") {
    return <WorkerProfileForm onClose={onClose} onCreated={onWorkerCreated} />;
  }
  if (activeModal === "assignWorker") {
    return <CreateTaskModal onClose={onClose} onSubmit={onTaskCreated} />;
  }
  if (activeModal === "addInventory") {
    return (
      <InventoryItemFormModal
        mode="create"
        formState={inventoryForm}
        setFormState={setInventoryForm}
        suppliers={suppliers}
        onClose={onClose}
        onSubmit={onInventorySubmit}
        isSubmitting={inventorySubmitting}
        error={inventoryError}
      />
    );
  }
  if (activeModal === "clearHistory") {
    return (
      <ClearHistoryModal
        blocks={blocks}
        selectedBlockToClear={selectedBlockToClear}
        onSelectBlock={setSelectedBlockToClear}
        onClose={onClose}
        onConfirm={onClearDiseaseHistory}
      />
    );
  }
  return null;
}
