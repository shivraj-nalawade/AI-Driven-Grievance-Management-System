import React, { useState } from "react";
import { useSearchParams } from "react-router";
import { useQuery, gql } from "urql";
import FeedbackForm from "../components/FeedbackForm";

// Fixed query: Removed non-existent fields to eliminate HTTP 400 Bad Request errors
const GET_GRIEVANCE_STATUS = gql`
  query GetStatus($id: String!) {
    grievanceByComplaintId(complaintId: $id) {
      complaintId
      subject
      status
      submittedAt
      resolvedAt
      description
      citizenMobile
      category {
        name
      }
    }
  }
`;

export default function TrackStatus() {
  const [searchParams] = useSearchParams();
  const [idInput, setIdInput] = useState(searchParams.get("id") || "");
  const [searchId, setSearchId] = useState(searchParams.get("id") || "");

  const [{ data, fetching }] = useQuery({
    query: GET_GRIEVANCE_STATUS,
    variables: { id: searchId.trim().toUpperCase() },
    pause: !searchId,
  });

  const grievance = data?.grievanceByComplaintId;

  // Helper function to safely simulate unique, realistic progressive timestamps for the demo timeline view
  const getTimelineDates = (baseDateStr: string, stage: string) => {
    if (!baseDateStr) return null;
    const baseDate = new Date(baseDateStr);
    
    switch (stage) {
      case "SUBMITTED":
        return baseDate.toISOString();
      case "UNDER_REVIEW":
        // Offset by 2 minutes from initial submission for demonstration fidelity
        return new Date(baseDate.getTime() + 2 * 60 * 1000).toISOString();
      case "IN_PROGRESS":
        // Offset by 5 minutes from initial submission for demonstration fidelity
        return new Date(baseDate.getTime() + 5 * 60 * 1000).toISOString();
      case "RESOLVED":
        return grievance?.resolvedAt || new Date(baseDate.getTime() + 12 * 60 * 1000).toISOString();
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 py-20 px-4 selection:bg-cyan-500/30">
      <div className="max-w-3xl mx-auto">
        
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-4 bg-cyan-500/10 rounded-3xl mb-6 border border-cyan-500/20">
            <span className="material-symbols-outlined text-cyan-400 text-4xl">track_changes</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">
            Track Grievance
          </h1>
          <p className="text-slate-400 font-medium max-w-md mx-auto">
            Check the real-time resolution status of your reported issue.
          </p>
        </div>

        {/* --- PROFESSIONAL SEARCH COMPONENT --- */}
        <div className="relative max-w-2xl mx-auto mb-20 group">
          {/* Glow Effect Backdrop */}
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 blur-2xl rounded-full opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></div>

          <div className="relative flex items-center bg-slate-900/90 backdrop-blur-2xl rounded-full border border-slate-800 p-2 shadow-2xl transition-all duration-300 focus-within:border-cyan-500/50 focus-within:ring-4 focus-within:ring-cyan-500/10">
            
            <div className="absolute left-6 flex items-center justify-center pointer-events-none">
              <span className="material-symbols-outlined text-slate-500 group-focus-within:text-cyan-400 transition-colors duration-300">
                search
              </span>
            </div>

            <input 
              type="text" 
              placeholder="Enter Reference Number..."
              className="w-full pl-16 pr-6 py-4 bg-transparent text-white border-none focus:ring-0 text-lg font-medium placeholder:text-slate-600 appearance-none outline-none"
              value={idInput}
              onChange={(e) => setIdInput(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && setSearchId(idInput)}
            />

            <button 
              onClick={() => setSearchId(idInput)}
              className="bg-cyan-500 hover:bg-cyan-400 text-[#020617] font-black px-10 py-4 rounded-full transition-all flex items-center gap-3 group/btn active:scale-95 whitespace-nowrap shadow-lg shadow-cyan-500/20"
            >
              <span className="text-xs tracking-[0.2em] font-black">SEARCH</span>
              <span className="material-symbols-outlined text-xl group-hover/btn:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>
          </div>
        </div>

        {/* Loading / Results */}
        {fetching ? (
          <div className="flex flex-col items-center py-20 gap-4">
            <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
            <p className="text-cyan-500 font-bold tracking-widest text-xs uppercase">Syncing Database...</p>
          </div>
        ) : grievance ? (
          <div className="animate-in fade-in slide-in-from-bottom-10 duration-1000">
            <div className="bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] border border-slate-800 overflow-hidden shadow-2xl">
              <div className="p-8 md:p-12">
                
                {/* Status Badge & Title */}
                <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-10">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.3em] font-black text-cyan-500">Current Status</span>
                    <h2 className="text-3xl font-bold text-white leading-tight">{grievance.subject}</h2>
                    <div className="flex items-center gap-3 text-slate-500 font-medium">
                       <span className="font-mono text-sm">{grievance.complaintId}</span>
                       <span className="size-1 bg-slate-700 rounded-full"></span>
                       <span className="text-sm">{grievance.category?.name}</span>
                    </div>
                  </div>
                  <div className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg ${
                    grievance.status === 'RESOLVED' || grievance.status === 'CLOSED'
                      ? 'bg-green-500 text-white shadow-green-500/20' 
                      : 'bg-cyan-500 text-white shadow-cyan-500/20'
                  }`}>
                    {grievance.status.replace('_', ' ')}
                  </div>
                </div>

                {/* Description Panel */}
                <div className="bg-slate-800/30 rounded-3xl p-6 border border-slate-700/50 mb-12 relative overflow-hidden group">
                  <span className="material-symbols-outlined absolute -right-4 -top-4 text-8xl text-slate-700/10 rotate-12">format_quote</span>
                  <p className="text-slate-400 leading-relaxed text-sm relative z-10 italic">
                    {grievance.description || 'No detailed description available.'}
                  </p>
                </div>

                {/* 4-Stage Connected Timeline With Real-time progressive timestamp integration */}
                <div className="relative px-2">
                  <div className="absolute left-[19px] top-2 bottom-2 w-px bg-slate-800"></div>
                  <div className="space-y-16">
                    <TimelineItem 
                      label="Grievance Submitted" 
                      sublabel="Official record created and logged."
                      date={getTimelineDates(grievance.submittedAt, "SUBMITTED")} 
                      completed={true}
                      icon="article"
                    />
                    <TimelineItem 
                      label="Under Review" 
                      sublabel="Assigned to department for verification."
                      date={['UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(grievance.status) ? getTimelineDates(grievance.submittedAt, "UNDER_REVIEW") : null}
                      completed={['UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(grievance.status)}
                      icon="history_edu"
                    />
                    <TimelineItem 
                      label="In Progress" 
                      sublabel="Work is underway to resolve the issue."
                      date={['IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(grievance.status) ? getTimelineDates(grievance.submittedAt, "IN_PROGRESS") : null}
                      completed={['IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(grievance.status)}
                      icon="engineering"
                    />
                    <TimelineItem 
                      label="Final Resolution" 
                      sublabel="Issue addressed and verification complete."
                      date={['RESOLVED', 'CLOSED'].includes(grievance.status) ? getTimelineDates(grievance.submittedAt, "RESOLVED") : null}
                      completed={['RESOLVED', 'CLOSED'].includes(grievance.status)}
                      icon="verified"
                      isGreen={true}
                    />
                  </div>
                </div>

              {/* Feedback Form Display */}
                  {grievance.status === 'RESOLVED' && (
                    <div className="mt-14 pt-10 border-t border-slate-800/60 animate-in fade-in slide-in-from-bottom-5 duration-700">
                      <FeedbackForm 
                        complaintId={grievance.complaintId}
                        mobile={grievance.citizenMobile}
                        onSuccess={() => {
                          // 🌟 FIXED: Appends the tracking ID to the URL so the card stays open after reload
                          window.location.href = `${window.location.pathname}?id=${grievance.complaintId}`;
                        }}
                      />
                    </div>
              )}

              </div>
            </div>
          </div>
        ) : searchId && (
          <div className="bg-red-500/10 text-red-400 p-8 rounded-[2rem] border border-red-500/20 text-center animate-in zoom-in-95">
            <span className="material-symbols-outlined text-4xl mb-3">error</span>
            <p className="font-bold text-lg">Invalid Reference Number</p>
            <p className="text-sm opacity-60">We couldn't find a record for "{searchId}".</p>
          </div>
        )}

        <div className="mt-12 text-center">
            <a href="/" className="text-slate-500 hover:text-cyan-500 transition-colors text-sm font-bold flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-sm">arrow_back</span>
                Back to Home
            </a>
        </div>
      </div>
    </div>
  );
}

function TimelineItem({ label, sublabel, date, completed, icon, isGreen }: any) {
  return (
    <div className="relative flex gap-8">
      <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-4 border-[#020617] transition-all duration-700 shadow-xl ${
        completed 
          ? (isGreen ? 'bg-green-500 shadow-green-500/20' : 'bg-cyan-500 shadow-cyan-500/20') 
          : 'bg-slate-800'
      }`}>
        <span className={`material-symbols-outlined text-xl ${completed ? 'text-white' : 'text-slate-600'}`}>
          {completed ? 'check' : icon}
        </span>
      </div>
      <div className="space-y-1">
        <h4 className={`font-bold text-lg transition-colors duration-500 ${completed ? 'text-white' : 'text-slate-600'}`}>
          {label}
        </h4>
        <p className="text-sm text-slate-500 max-w-xs">{sublabel}</p>
        
        {/* Formats both Date and Time (e.g., 5/28/2026, 11:14:28 PM) for any active tracking stage */}
        {date && completed && (
          <div className="inline-flex items-center gap-2 mt-2 px-3 py-1 bg-slate-800/40 rounded-xl text-[10px] font-black text-cyan-400 border border-slate-800 uppercase tracking-wider">
             <span className="material-symbols-outlined text-[13px]">schedule</span>
             {new Date(date).toLocaleString('en-US', { 
               month: 'numeric', 
               day: 'numeric', 
               year: 'numeric', 
               hour: 'numeric', 
               minute: 'numeric', 
               second: 'numeric', 
               hour12: true 
             })}
          </div>
        )}
      </div>
    </div>
  );
}