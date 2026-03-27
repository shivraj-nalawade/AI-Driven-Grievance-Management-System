import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useMutation } from 'urql';
import { SUBMIT_GRIEVANCE_MUTATION } from '../lib/mutations';

type Step = 'identity' | 'details' | 'review' | 'success';

interface FormData {
  fullName: string;
  mobile: string;
  email: string;
  department: string;
  subject: string;
  location: string;
  description: string;
  grievanceId?: string;
}

interface UploadedFile {
  id: string;
  file: File;
  preview: string;
}

const GrievanceForm: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentStep, setCurrentStep] = useState<Step>('identity');
  const [formData, setFormData] = useState<FormData>({
    fullName: '', mobile: '', email: '', department: '', subject: '', location: '', description: '',
  });
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const [{ fetching }, executeMutation] = useMutation(SUBMIT_GRIEVANCE_MUTATION);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleDepartmentChange = (dept: string) => {
    setFormData(prev => ({ ...prev, department: dept }));
  };

  // const handleNext = async () => {
  //   if (currentStep === 'identity') {
  //     if (!formData.fullName || !formData.mobile) return alert("Please fill identity details");
  //     setCurrentStep('details');
  //   } else if (currentStep === 'details') {
  //     if (!formData.department || !formData.subject) return alert("Please select a department and subject");
  //     setCurrentStep('review');
  //   } else if (currentStep === 'review') {
  //     const getDepartmentId = (deptSlug: string) => {
  //       const map: Record<string, string> = {
  //         water: "1", sanitation: "2", roads: "3", electricity: "4", traffic: "5", other: "6"
  //       };
  //       return map[deptSlug] || "1";
  //     };

  //     const result = await executeMutation({
  //       input: {
  //         citizenName: formData.fullName,
  //         citizenMobile: formData.mobile,
  //         citizenEmail: formData.email,
  //         subject: formData.subject,
  //         description: `Location: ${formData.location} \n\n ${formData.description}`,
  //         categoryId: getDepartmentId(formData.department)
  //       }
  //     });

  //     if (result.data?.submitGrievance?.grievance) {
  //       setFormData(prev => ({ ...prev, grievanceId: result.data.submitGrievance.grievance.complaintId }));
  //       setCurrentStep('success');
  //     }
  //   }
  // };
  const handleNext = async () => {
    if (currentStep === 'identity') {
      if (!formData.fullName || !formData.mobile) return alert("Please fill identity details");
      setCurrentStep('details');
    } else if (currentStep === 'details') {
      if (!formData.department || !formData.subject) return alert("Please select a department and subject");
      setCurrentStep('review');
    } else if (currentStep === 'review') {
      
      const getDepartmentId = (deptSlug: string) => {
        const map: Record<string, string> = {
          water: "1", sanitation: "2", roads: "3", electricity: "4", traffic: "5", other: "6"
        };
        return map[deptSlug] || "1";
      };

      // ✅ 1. Extract raw File objects from the state for the multi-part upload
      const filesToUpload = uploadedFiles.map(f => f.file);

      const result = await executeMutation({
        input: {
          citizenName: formData.fullName,
          citizenMobile: formData.mobile,
          citizenEmail: formData.email,
          subject: formData.subject,
          description: `Location: ${formData.location} \n\n ${formData.description}`,
          categoryId: getDepartmentId(formData.department)
        },
        // ✅ 2. Pass files as a separate TOP-LEVEL argument (not inside input)
        files: filesToUpload 
      });

      if (result.error) {
        alert("Submission failed: " + result.error.message);
      } else if (result.data?.submitGrievance?.grievance) {
        // ✅ 3. Capture the 'complaintId' (GRV-...) string instead of the internal ID
        const realId = result.data.submitGrievance.grievance.complaintId;
        setFormData(prev => ({ ...prev, grievanceId: realId }));
        setCurrentStep('success');
      }
    }
  };

  const handleBack = () => {
    if (currentStep === 'details') setCurrentStep('identity');
    else if (currentStep === 'review') setCurrentStep('details');
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newFile: UploadedFile = {
          id: Math.random().toString(36).substr(2, 9),
          file: file,
          preview: e.target?.result as string,
        };
        setUploadedFiles(prev => [...prev, newFile]);
      };
      reader.readAsDataURL(file);
    });
  };

  const getStepProgress = () => {
    if (currentStep === 'identity') return 5;
    if (currentStep === 'details') return 50;
    return 100;
  };

  const departmentIcons: { [key: string]: string } = {
    sanitation: 'delete', roads: 'add_road', water: 'water_drop', electricity: 'bolt', traffic: 'traffic', other: 'more_horiz',
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-inter">
      <header className="bg-white border-b border-slate-200 p-4 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div className="bg-cyan-500/10 p-2 rounded-lg text-cyan-600 flex items-center">
            <span className="material-symbols-outlined">account_balance</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Citizen Services</h1>
            <p className="text-xs text-slate-500 font-medium">Official Grievance Portal</p>
          </div>
        </div>
      </header>

      <main className="flex-grow w-full max-w-4xl mx-auto px-4 py-10 mb-20">
        {/* Step Indicator */}
        <div className="relative flex justify-between mb-12 max-w-xl mx-auto">
          <div className="absolute top-5 left-0 w-full h-0.5 bg-slate-200 -z-0">
             <div className="h-full bg-cyan-500 transition-all duration-500" style={{width: `${getStepProgress()}%`}}></div>
          </div>
          {['Identity', 'Details', 'Review'].map((label, i) => {
            const stepName = label.toLowerCase() as Step;
            const isDone = (currentStep === 'details' && i === 0) || (currentStep === 'review' && i < 2) || currentStep === 'success';
            const isCurrent = currentStep === stepName;
            return (
              <div key={label} className="relative z-10 flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-4 border-white shadow-md transition-all ${isDone || isCurrent ? 'bg-cyan-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                  {isDone ? <span className="material-symbols-outlined text-sm">check</span> : i + 1}
                </div>
                <span className={`text-xs font-bold ${isCurrent ? 'text-slate-900' : 'text-slate-400'}`}>{label}</span>
              </div>
            );
          })}
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 p-8 sm:p-12 overflow-hidden">
          {currentStep === 'identity' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
              <input type="text" id="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleInputChange} 
                className="w-full border border-slate-200 rounded-2xl p-4 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none bg-slate-50/50" />
              <input type="tel" id="mobile" placeholder="Mobile Number" value={formData.mobile} onChange={handleInputChange} 
                className="w-full border border-slate-200 rounded-2xl p-4 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none bg-slate-50/50" />
              <input type="email" id="email" placeholder="Email Address (Optional)" value={formData.email} onChange={handleInputChange} 
                className="w-full border border-slate-200 rounded-2xl p-4 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none bg-slate-50/50" />
            </div>
          )}

          {currentStep === 'details' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {Object.keys(departmentIcons).map(dept => (
                  <div key={dept} onClick={() => handleDepartmentChange(dept)}
                    className={`p-6 rounded-2xl border-2 cursor-pointer transition-all text-center ${formData.department === dept ? 'border-cyan-500 bg-cyan-50 text-cyan-600 shadow-lg shadow-cyan-500/10' : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'}`}>
                    <span className="material-symbols-outlined text-3xl mb-1">{departmentIcons[dept]}</span>
                    <p className="text-[10px] font-black uppercase tracking-widest">{dept}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <input type="text" id="subject" placeholder="Subject / Title of Issue" value={formData.subject} onChange={handleInputChange} 
                  className="w-full border border-slate-200 rounded-2xl p-4 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none bg-white shadow-sm" />
                <input type="text" id="location" placeholder="Exact Location / Landmark" value={formData.location} onChange={handleInputChange} 
                  className="w-full border border-slate-200 rounded-2xl p-4 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none bg-white shadow-sm" />
                <textarea id="description" placeholder="Describe the problem in detail..." rows={4} value={formData.description} onChange={handleInputChange} 
                  className="w-full border border-slate-200 rounded-2xl p-4 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none bg-white shadow-sm resize-none" />
              </div>

              {/* RESTORED DOCUMENT UPLOAD SECTION */}
              <div className="border-2 border-dashed border-slate-200 rounded-[2rem] p-8 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}>
                <input type="file" ref={fileInputRef} hidden multiple onChange={(e) => handleFileUpload(e.target.files)} />
                <span className="material-symbols-outlined text-cyan-500 text-4xl mb-2 group-hover:scale-110 transition-transform">cloud_upload</span>
                <p className="text-sm font-bold text-slate-600">Upload Photos or Documents</p>
                <p className="text-xs text-slate-400 mt-1">PNG, JPG or PDF (Max 5MB)</p>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="flex gap-4 flex-wrap">
                  {uploadedFiles.map(file => (
                    <div key={file.id} className="w-20 h-20 rounded-xl border border-slate-200 overflow-hidden relative group shadow-sm">
                      <img src={file.preview} className="w-full h-full object-cover" alt="preview" />
                      <div className="absolute inset-0 bg-red-500/80 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white cursor-pointer transition-opacity"
                        onClick={(e) => { e.stopPropagation(); setUploadedFiles(prev => prev.filter(f => f.id !== file.id)); }}>
                         <span className="material-symbols-outlined">delete</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentStep === 'review' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
               <h3 className="text-2xl font-black text-slate-900 border-b pb-4">Final Review</h3>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Name</p>
                    <p className="font-bold text-slate-800 text-lg">{formData.fullName || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mobile</p>
                    <p className="font-bold text-slate-800 text-lg">+91 {formData.mobile || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Department</p>
                    <p className="font-bold text-cyan-600 capitalize text-lg">{formData.department || "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Subject</p>
                    <p className="font-bold text-slate-800 text-lg">{formData.subject || "—"}</p>
                  </div>
               </div>
            </div>
          )}
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-200 p-6 z-20 shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-between items-center px-4">
          <button className="text-slate-400 font-bold hover:text-slate-600 transition-colors">Save Draft</button>
          <div className="flex gap-4 items-center">
            {currentStep !== 'identity' && <button onClick={handleBack} className="text-slate-600 font-bold px-4">Back</button>}
            <button 
              onClick={handleNext} 
              disabled={fetching}
              className="bg-cyan-500 hover:bg-cyan-600 text-white font-black px-10 py-4 rounded-2xl shadow-xl shadow-cyan-500/20 flex items-center gap-2 transition-all active:scale-95 disabled:bg-cyan-300"
            >
              <span>{fetching ? 'Submitting...' : (currentStep === 'review' ? 'Submit Grievance' : 'Next Step')}</span>
              {!fetching && <span className="material-symbols-outlined text-xl">arrow_forward</span>}
            </button>
          </div>
        </div>
      </footer>

      {currentStep === 'success' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full text-center shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 border-8 border-green-50/50">
              <span className="material-symbols-outlined text-5xl text-green-600">verified</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Registered!</h2>
            <div className="bg-slate-50 rounded-[2rem] p-8 mb-8 border border-slate-100 shadow-inner">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Grievance ID</span>
              <p className="text-2xl font-mono font-black text-cyan-600">{formData.grievanceId}</p>
            </div>
            <button onClick={() => navigate(`/track?id=${formData.grievanceId}`)} className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl mb-3 shadow-lg hover:bg-slate-800 transition-all">Track Progress</button>
            <button onClick={() => navigate('/')} className="w-full text-slate-500 font-bold py-2 hover:text-slate-900">Return to Portal</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GrievanceForm;