"use client";

import { Dialog } from "@/components/ui/Dialog";
import type { MyToolView, ToolDetails } from "@/convex/model/tools/types";
import { useCreateListing, useSaveListing } from "@/lib/hooks/useListingActions";
import type { ToolSubmission } from "@/lib/tools/types";
import { ToolForm } from "./ToolForm";

const CREATE_TITLE_ID = "create-listing-title";
const TITLE_CLASSES = "mb-5 pr-10 text-xl font-semibold tracking-tight";

interface ListingDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

// Each dialog's form lives in its own component, mounted only while the dialog is open,
// so a half-typed listing or an old error never greets the next opening.

export function CreateListingDialog({ isOpen, onClose }: ListingDialogProps) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} labelledBy={CREATE_TITLE_ID}>
      <CreateListingForm onClose={onClose} />
    </Dialog>
  );
}

function CreateListingForm({ onClose }: { onClose: () => void }) {
  const createListing = useCreateListing();

  async function handleSubmit(submission: ToolSubmission) {
    if (await createListing.run(submission)) onClose();
  }

  return (
    <div className="p-5 sm:p-7">
      <h2 id={CREATE_TITLE_ID} className={TITLE_CLASSES}>
        List a tool
      </h2>
      <ToolForm
        submitLabel="List it"
        isPending={createListing.isPending}
        error={createListing.error}
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </div>
  );
}

export function EditListingDialog({ tool, isOpen, onClose }: ListingDialogProps & { tool: MyToolView }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} labelledBy={editTitleId(tool)}>
      <EditListingForm tool={tool} onClose={onClose} />
    </Dialog>
  );
}

function EditListingForm({ tool, onClose }: { tool: MyToolView; onClose: () => void }) {
  const saveListing = useSaveListing();

  async function handleSubmit(submission: ToolSubmission) {
    if (await saveListing.run({ toolId: tool._id, isListed: tool.isListed, ...submission })) onClose();
  }

  return (
    <div className="p-5 sm:p-7">
      <h2 id={editTitleId(tool)} className={TITLE_CLASSES}>
        Edit {tool.name}
      </h2>
      <ToolForm
        initial={pickDetails(tool)}
        initialPhotoUrl={tool.photoUrl}
        submitLabel="Save changes"
        isPending={saveListing.isPending}
        error={saveListing.error}
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </div>
  );
}

export function pickDetails({ name, category, condition, description }: MyToolView): ToolDetails {
  return { name, category, condition, description };
}

function editTitleId(tool: MyToolView): string {
  return `edit-listing-${tool._id}`;
}
