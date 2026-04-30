import { useState } from "react";
import { AttachmentCarousel } from "../components/officer/AttachmentCarousel";
import { StatusTimeline } from "../components/officer/StatusTimeline";
import { StatusUpdateForm } from "../components/officer/StatusUpdateForm";
import { ActionButtons } from "../components/officer/ActionButtons";
import { useMutation, useQuery, gql } from "urql";

// 1. Query matching your EXACT models.py fields
const GRIEVANCE_QUERY = gql`
  query GetGrievance($complaintId: String!) {
    grievanceByComplaintId(complaintId: $complaintId) {
      complaintId
      citizenName
      citizenMobile
      subject
      description
      status
      submittedAt
      category {
        name
      }
      # Matches the 'related_name=history' in your StatusHistory model
      history {
        status
        remarks
        updatedAt
      }
      # Matches the 'related_name=attachments' in your GrievanceAttachment model
      attachments {
        id
        url
      }
    }
  }
`;

const UPDATE_STATUS_MUTATION = gql`
  mutation UpdateStatus($id: String!, $status: String!, $remarks: String!, $resolutionSummary: String) {
    updateGrievanceStatus(id: $id, status: $status, remarks: $remarks, resolutionSummary: $resolutionSummary) {
      grievance {
        complaintId
        status
      }
    }
  }
`;

export default function OfficerGrievanceDetail({ grievanceId }: { grievanceId?: string | null }) {
  const [{ data, fetching, error }] = useQuery({
    query: GRIEVANCE_QUERY,
    variables: { complaintId: grievanceId },
    pause: !grievanceId,
  });

  const [updateResult, updateStatus] = useMutation(UPDATE_STATUS_MUTATION);

  const handleResolve = async () => {
    if (!grievanceId) return;
    if (!window.confirm("Are you sure you want to resolve this?")) return;

    const result = await updateStatus({
      id: grievanceId,
      status: "RESOLVED",
      remarks: "Resolved via Officer Console.",
      resolutionSummary: "The reported issue has been verified and corrected."
    });

    if (result.error) alert("Error: " + result.error.message);
    else window.location.reload();
  };

  if (fetching) return <div className="p-10 text-center text-white">Loading...</div>;
  if (error) return <div className="p-10 text-red-500 text-center">Backend Error: {error.message}</div>;

  const grievance = data?.grievanceByComplaintId;
  if (!grievance) return <div className="p-10 text-center text-white">Grievance Not Found.</div>;

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-slate-50">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Officer Console</h1>
          <div className="bg-slate-800 px-3 py-1 rounded-full text-xs font-mono">
            ID: {grievance.complaintId}
          </div>
        </header>

        <section className="grid gap-5 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-5">
            {/* Complaint Overview */}
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
              <div className="flex justify-between mb-4">
                <h2 className="text-lg font-semibold">Complaint Details</h2>
                <span className="bg-blue-900 text-blue-200 text-xs px-2 py-1 rounded">{grievance.status}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="text-slate-500 uppercase text-xs font-bold">Citizen Name</p>
                  <p>{grievance.citizenName}</p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase text-xs font-bold">Mobile</p>
                  <p>{grievance.citizenMobile}</p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase text-xs font-bold">Category</p>
                  <p>{grievance.category?.name || "General"}</p>
                </div>
                <div>
                  <p className="text-slate-500 uppercase text-xs font-bold">Submitted At</p>
                  <p>{new Date(grievance.submittedAt).toLocaleString()}</p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800">
                <p className="text-slate-500 uppercase text-xs font-bold mb-1">Subject</p>
                <p className="mb-4 font-medium">{grievance.subject}</p>
                <p className="text-slate-500 uppercase text-xs font-bold mb-1">Description</p>
                <p className="text-slate-300">{grievance.description}</p>
              </div>
            </div>

            <AttachmentCarousel attachments={grievance.attachments || []} />
            <StatusTimeline history={grievance.history || []} />
          </div>

          <div className="space-y-4">
            <StatusUpdateForm grievanceId={grievanceId || ""} onSuccess={() => window.location.reload()} />
            <ActionButtons
              onEscalate={() => alert("Coming soon")}
              onResolve={handleResolve}
              loading={updateResult.fetching}
            />
          </div>
        </section>
      </div>
    </main>
  );
}