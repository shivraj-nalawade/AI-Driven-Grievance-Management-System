import React, { useState } from 'react';
import { useNavigate } from 'react-router';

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
  const [currentStep, setCurrentStep] = useState<Step>('identity');
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    mobile: '',
    email: '',
    department: '',
    subject: '',
    location: '',
    description: '',
  });
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleDepartmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, department: e.target.value }));
  };

  const handleNext = () => {
    if (currentStep === 'identity') {
      setCurrentStep('details');
    } else if (currentStep === 'details') {
      setCurrentStep('review');
    } else if (currentStep === 'review') {
      const grievanceId = `GF-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000)}`;
      setFormData(prev => ({ ...prev, grievanceId }));
      setCurrentStep('success');
    }
  };

  const handleBack = () => {
    if (currentStep === 'details') {
      setCurrentStep('identity');
    } else if (currentStep === 'review') {
      setCurrentStep('details');
    }
  };

  const handleEdit = (step: Step) => {
    setCurrentStep(step);
  };

  const handleDashboard = () => {
    navigate('/');
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach(file => {
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit');
        return;
      }

      // Validate file type
      const validTypes = ['image/svg+xml', 'image/png', 'image/jpeg', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        alert('Invalid file type. Please upload SVG, PNG, JPG, or GIF');
        return;
      }

      // Create file object with preview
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

  const handleRemoveFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const getFileIcon = (fileName: string): string => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'svg') return 'rich_text_format';
    if (['png', 'jpg', 'jpeg', 'gif'].includes(ext || '')) return 'image';
    return 'description';
  };

  const getFileSizeString = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getStepProgress = (): number => {
    if (currentStep === 'identity') return 5;
    if (currentStep === 'details') return 33;
    if (currentStep === 'review') return 66;
    return 100;
  };

  const departmentIcons: { [key: string]: string } = {
    sanitation: 'delete',
    roads: 'add_road',
    water: 'water_drop',
    electricity: 'bolt',
    traffic: 'traffic',
    other: 'more_horiz',
  };

  const renderStepIndicator = () => (
    <div className="mb-12 w-full">
      <div className="relative w-full max-w-3xl mx-auto">
        <div className="absolute top-5 left-0 w-full h-1 -z-10 px-12 sm:px-16">
          <div className="relative w-full h-full">
            <div className="absolute inset-0 bg-slate-200 rounded-full"></div>
            <div className="absolute top-0 left-0 h-full bg-cyan-500 rounded-full transition-all duration-500" style={{ width: `${getStepProgress()}%` }}></div>
          </div>
        </div>
        <div className="flex justify-between items-start">
          {/* Step 1: Identity */}
          <div className="flex flex-col items-center gap-2 w-24 sm:w-32 cursor-pointer group" onClick={() => handleEdit('identity')}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-lg ring-4 ring-white transition-transform ${
              (currentStep === 'identity' || currentStep === 'details' || currentStep === 'review' || currentStep === 'success')
                ? 'bg-cyan-500 text-white scale-110'
                : 'bg-slate-200 text-slate-500'
            }`}>
              {(currentStep === 'details' || currentStep === 'review' || currentStep === 'success') ? (
                <span className="material-symbols-outlined text-xl">check</span>
              ) : (
                '1'
              )}
            </div>
            <span className={`text-sm font-bold ${currentStep === 'identity' ? 'text-slate-900' : 'text-slate-500'}`}>Identity</span>
          </div>

          {/* Step 2: Details */}
          <div className="flex flex-col items-center gap-2 w-24 sm:w-32 cursor-pointer group" onClick={() => handleEdit('details')}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-lg ring-4 ring-white transition-transform ${
              (currentStep === 'details' || currentStep === 'review' || currentStep === 'success')
                ? 'bg-cyan-500 text-white scale-110'
                : 'bg-slate-200 text-slate-500'
            }`}>
              {(currentStep === 'review' || currentStep === 'success') ? (
                <span className="material-symbols-outlined text-xl">check</span>
              ) : (
                '2'
              )}
            </div>
            <span className={`text-sm font-bold ${currentStep === 'details' ? 'text-slate-900' : 'text-slate-500'}`}>Details</span>
          </div>

          {/* Step 3: Review */}
          <div className="flex flex-col items-center gap-2 w-24 sm:w-32 cursor-pointer group" onClick={() => handleEdit('review')}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-lg ring-4 ring-white transition-transform ${
              (currentStep === 'review' || currentStep === 'success')
                ? 'bg-cyan-500 text-white scale-110'
                : 'bg-slate-200 text-slate-500'
            }`}>
              {currentStep === 'success' ? (
                <span className="material-symbols-outlined text-xl">check</span>
              ) : (
                '3'
              )}
            </div>
            <span className={`text-sm font-bold ${currentStep === 'review' ? 'text-slate-900' : 'text-slate-500'}`}>Review</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-cyan-500/10 p-2 rounded-lg">
                <span className="material-symbols-outlined text-cyan-500 text-2xl">account_balance</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">Citizen Services</h1>
                <p className="text-xs text-slate-500 font-medium">Official Grievance Portal</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mb-24">
        <div className="mb-8 text-center sm:text-left">
          <h2 className="text-3xl font-black text-slate-900 mb-2">
            {currentStep === 'success' ? 'Review & Submit' : (
              currentStep === 'identity' ? 'New Grievance' :
              currentStep === 'details' ? 'New Grievance' :
              'Review & Submit'
            )}
          </h2>
          <p className="text-slate-500 max-w-2xl">
            {currentStep === 'identity' && 'Start by verifying your identity. Your details help us track and resolve your issue effectively.'}
            {currentStep === 'details' && 'Submit a formal complaint to the relevant department. Please provide accurate details to ensure a speedy resolution.'}
            {currentStep === 'review' && 'Step 3 of 3: Please verify the information accurately before submitting your grievance.'}
            {currentStep === 'success' && 'Your complaint has been successfully submitted.'}
          </p>
        </div>

        {renderStepIndicator()}

        {/* Step 1: Identity */}
        {currentStep === 'identity' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 sm:p-10">
              <div className="max-w-2xl mx-auto space-y-8">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500/10 text-sm font-bold text-cyan-500">1</span>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Citizen Identity</h3>
                    <p className="text-sm text-slate-500">Please provide your valid contact information.</p>
                  </div>
                </div>
                <div className="space-y-6">
                  {/* Full Name */}
                  <div className="space-y-2">
                    <label htmlFor="fullName" className="block text-sm font-semibold text-slate-700">Full Name</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="material-symbols-outlined text-slate-400">person</span>
                      </span>
                      <input
                        type="text"
                        id="fullName"
                        placeholder="Enter your full legal name"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 shadow-sm focus:border-cyan-500 focus:ring-cyan-500 pl-10 pr-4 py-3"
                      />
                    </div>
                  </div>

                  {/* Mobile */}
                  <div className="space-y-2">
                    <label htmlFor="mobile" className="block text-sm font-semibold text-slate-700">Mobile Number</label>
                    <div className="relative flex rounded-lg shadow-sm">
                      <span className="inline-flex items-center px-4 rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 text-slate-500 text-sm font-medium">+91</span>
                      <input
                        type="tel"
                        id="mobile"
                        placeholder="98765 43210"
                        value={formData.mobile}
                        onChange={handleInputChange}
                        className="block w-full rounded-none rounded-r-lg border border-slate-300 bg-white text-slate-900 shadow-sm focus:border-cyan-500 focus:ring-cyan-500 px-4 py-3"
                      />
                      <button type="button" className="absolute right-1.5 top-1.5 bottom-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-500 text-xs font-bold px-4 rounded-md transition-colors">
                        Send OTP
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">info</span>
                      We will send a 6-digit verification code to this number.
                    </p>
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-semibold text-slate-700">Email ID</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="material-symbols-outlined text-slate-400">mail</span>
                      </span>
                      <input
                        type="email"
                        id="email"
                        placeholder="name@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 shadow-sm focus:border-cyan-500 focus:ring-cyan-500 pl-10 pr-4 py-3"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Details */}
        {currentStep === 'details' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden space-y-6">
            {/* Department Selection */}
            <div className="p-6 sm:p-8 border-b border-slate-100">
              <div className="flex items-center gap-2 mb-6">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-xs font-bold text-slate-600">1</span>
                <h3 className="text-lg font-bold text-slate-900">Select Department</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {[
                  { value: 'sanitation', label: 'Sanitation' },
                  { value: 'roads', label: 'Roads' },
                  { value: 'water', label: 'Water Supply' },
                  { value: 'electricity', label: 'Electricity' },
                  { value: 'traffic', label: 'Traffic' },
                  { value: 'other', label: 'Other' },
                ].map(dept => (
                  <label key={dept.value} className="cursor-pointer group relative">
                    <input
                      type="radio"
                      name="department"
                      value={dept.value}
                      checked={formData.department === dept.value}
                      onChange={handleDepartmentChange}
                      className="peer sr-only"
                    />
                    <div className={`flex flex-col items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all h-full aspect-square sm:aspect-auto ${
                      formData.department === dept.value
                        ? 'border-cyan-500 bg-cyan-500/5'
                        : 'border-transparent bg-slate-50 hover:border-slate-200'
                    }`}>
                      <span className={`material-symbols-outlined text-3xl ${formData.department === dept.value ? 'text-cyan-500' : 'text-slate-400'}`}>
                        {departmentIcons[dept.value]}
                      </span>
                      <span className={`text-sm font-bold text-center leading-tight ${formData.department === dept.value ? 'text-cyan-500' : 'text-slate-600'}`}>
                        {dept.label}
                      </span>
                    </div>
                    {formData.department === dept.value && (
                      <div className="absolute top-2 right-2 w-4 h-4 bg-cyan-500 rounded-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-[10px] text-white font-bold">check</span>
                      </div>
                    )}
                  </label>
                ))}
              </div>
            </div>

            {/* Incident Details */}
            <div className="p-6 sm:p-8 border-b border-slate-100">
              <div className="flex items-center gap-2 mb-6">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-xs font-bold text-slate-600">2</span>
                <h3 className="text-lg font-bold text-slate-900">Incident Details</h3>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {/* Subject */}
                <div className="md:col-span-2">
                  <label htmlFor="subject" className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
                  <input
                    type="text"
                    id="subject"
                    placeholder="e.g., Uncollected garbage on 5th Avenue"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 shadow-sm focus:border-cyan-500 focus:ring-cyan-500 px-4 py-3"
                  />
                </div>

                {/* Location */}
                <div className="md:col-span-2">
                  <label htmlFor="location" className="block text-sm font-semibold text-slate-700 mb-2">Location</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="material-symbols-outlined text-slate-400">location_on</span>
                    </span>
                    <input
                      type="text"
                      id="location"
                      placeholder="Enter address or landmark"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 shadow-sm focus:border-cyan-500 focus:ring-cyan-500 pl-10 pr-4 py-3"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label htmlFor="description" className="block text-sm font-semibold text-slate-700 mb-2">Detailed Description</label>
                  <div className="relative">
                    <textarea
                      id="description"
                      placeholder="Please describe the issue in detail..."
                      rows={5}
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 shadow-sm focus:border-cyan-500 focus:ring-cyan-500 px-4 py-3 resize-none"
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-slate-400 font-medium bg-white/80 px-2 py-1 rounded">
                      <span className="text-cyan-500 font-bold">{formData.description.length}</span> / 1000
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Evidence Upload */}
            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-6">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-xs font-bold text-slate-600">3</span>
                <h3 className="text-lg font-bold text-slate-900">Evidence Upload</h3>
              </div>
              
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".svg,.png,.jpg,.jpeg,.gif"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
              />

              {/* Upload area */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleFileUpload(e.dataTransfer.files);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group"
              >
                <div className="bg-white p-3 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-cyan-500 text-3xl">cloud_upload</span>
                </div>
                <p className="text-sm font-bold text-slate-700">Click to upload or drag and drop</p>
                <p className="text-xs text-slate-500 mt-1">SVG, PNG, JPG or GIF (max. 5MB)</p>
              </div>

              {/* Uploaded files list */}
              {uploadedFiles.length > 0 && (
                <div className="mt-6 flex flex-col gap-3">
                  <p className="text-sm font-semibold text-slate-700">Attached Files ({uploadedFiles.length})</p>
                  <div className="flex flex-col gap-3">
                    {uploadedFiles.map(fileItem => (
                      <div key={fileItem.id} className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm hover:border-slate-300 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 rounded bg-slate-100 flex-shrink-0 border border-slate-300 flex items-center justify-center overflow-hidden">
                            {fileItem.file.type.startsWith('image/') ? (
                              <img src={fileItem.preview} alt={fileItem.file.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="material-symbols-outlined text-slate-400">{getFileIcon(fileItem.file.name)}</span>
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-900 truncate max-w-xs">{fileItem.file.name}</span>
                            <span className="text-xs text-slate-500">{getFileSizeString(fileItem.file.size)} • Just now</span>
                          </div>
                        </div>
                        <button 
                          type="button"
                          onClick={() => handleRemoveFile(fileItem.id)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" 
                          title="Remove file"
                        >
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {currentStep === 'review' && (
          <div className="space-y-6">
            {/* Citizen Details */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-400">person</span>
                  Citizen Details
                </h3>
                <button onClick={() => handleEdit('identity')} className="flex items-center gap-1 text-sm font-bold text-cyan-500 hover:text-cyan-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-cyan-500/10">
                  <span className="material-symbols-outlined text-lg">edit</span>
                  Edit
                </button>
              </div>
              <div className="p-6 sm:p-8">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Full Name</span>
                    <p className="text-base font-semibold text-slate-900">{formData.fullName || '—'}</p>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Mobile Number</span>
                    <p className="text-base font-semibold text-slate-900">+91 {formData.mobile || '—'}</p>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Email Address</span>
                    <p className="text-base font-semibold text-slate-900">{formData.email || '—'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Grievance Details */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-slate-400">assignment</span>
                  Grievance Details
                </h3>
                <button onClick={() => handleEdit('details')} className="flex items-center gap-1 text-sm font-bold text-cyan-500 hover:text-cyan-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-cyan-500/10">
                  <span className="material-symbols-outlined text-lg">edit</span>
                  Edit
                </button>
              </div>
              <div className="p-6 sm:p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Department</span>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-cyan-500/10 flex items-center justify-center">
                        <span className="material-symbols-outlined text-cyan-500 text-xl">{departmentIcons[formData.department] || 'domain'}</span>
                      </div>
                      <span className="text-base font-bold text-slate-900">{formData.department ? formData.department.charAt(0).toUpperCase() + formData.department.slice(1) : '—'}</span>
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Subject</span>
                    <p className="text-base font-medium text-slate-900">{formData.subject || '—'}</p>
                  </div>
                  <div className="md:col-span-2">
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Location</span>
                    <div className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-slate-400 mt-0.5">location_on</span>
                      <p className="text-base font-medium text-slate-900">{formData.location || '—'}</p>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Detailed Description</span>
                    <p className="text-base text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
                      {formData.description || '—'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Evidence Files */}
            {uploadedFiles.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="material-symbols-outlined text-slate-400">attachment</span>
                    Evidence
                  </h3>
                  <button onClick={() => handleEdit('details')} className="flex items-center gap-1 text-sm font-bold text-cyan-500 hover:text-cyan-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-cyan-500/10">
                    <span className="material-symbols-outlined text-lg">edit</span>
                    Edit
                  </button>
                </div>
                <div className="p-6 sm:p-8">
                  <div className="flex flex-col gap-4">
                    {uploadedFiles.map(fileItem => (
                      <div key={fileItem.id} className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors">
                        {/* Thumbnail */}
                        <div className="h-20 w-20 rounded-lg bg-slate-200 flex-shrink-0 border border-slate-300 flex items-center justify-center overflow-hidden shadow-sm">
                          {fileItem.file.type.startsWith('image/') ? (
                            <img src={fileItem.preview} alt={fileItem.file.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="material-symbols-outlined text-slate-400 text-3xl">{getFileIcon(fileItem.file.name)}</span>
                          )}
                        </div>
                        {/* File Info */}
                        <div className="flex flex-col flex-1">
                          <span className="text-sm font-bold text-slate-900 break-words">{fileItem.file.name}</span>
                          <span className="text-xs text-slate-500 mt-1">{getFileSizeString(fileItem.file.size)} • Uploaded just now</span>
                        </div>
                        {/* View Button */}
                        <button 
                          type="button"
                          onClick={() => window.open(fileItem.preview)}
                          className="p-2 text-slate-400 hover:text-cyan-500 hover:bg-cyan-50 rounded-lg transition-colors flex-shrink-0"
                          title="Preview file"
                        >
                          <span className="material-symbols-outlined">visibility</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Confirmation */}
            <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-50 border border-blue-100">
              <div className="flex h-6 items-center">
                <input defaultChecked className="h-5 w-5 rounded border-gray-300 text-cyan-500 focus:ring-cyan-500" id="confirmation" type="checkbox"/>
              </div>
              <div className="text-sm">
                <label className="font-medium text-slate-900" htmlFor="confirmation">
                  I declare that the information provided is true and correct.
                </label>
                <p className="text-slate-500">By submitting this grievance, you agree to follow up on the status using the provided reference number.</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Success */}
        {currentStep === 'success' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 sm:px-6">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"></div>
            <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl p-8 text-center border border-slate-100">
              <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-50 mb-6 ring-8 ring-green-50/50">
                <span className="material-symbols-outlined text-5xl text-green-600">check_circle</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">Grievance Registered Successfully!</h2>
              <p className="text-slate-500 mb-8 max-w-sm mx-auto">Your complaint has been submitted to the relevant department for review.</p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-8">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Grievance ID</p>
                <div className="flex items-center gap-2 justify-center">
                  <span className="text-2xl font-mono font-bold text-cyan-500">{formData.grievanceId}</span>
                  <span className="material-symbols-outlined text-slate-400 text-lg cursor-pointer hover:text-cyan-500">content_copy</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
                <button
                  onClick={() => navigate('/officer')}
                  className="w-full sm:w-1/2 px-6 py-3.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
                >
                  Track Status
                </button>
                <button
                  onClick={handleDashboard}
                  className="w-full sm:w-1/2 px-6 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold shadow-lg transition-all"
                >
                  Go to Dashboard
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      {currentStep !== 'success' && (
        <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <button className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2">
              Save Draft
            </button>
            <div className="flex items-center gap-3">
              {(currentStep === 'details' || currentStep === 'review') && (
                <button
                  onClick={handleBack}
                  className="hidden sm:block px-6 py-2.5 rounded-lg text-slate-600 font-bold hover:text-slate-900 transition-colors"
                >
                  Back
                </button>
              )}
              <button
                onClick={handleNext}
                className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-600 text-white px-8 py-2.5 rounded-lg font-bold shadow-md shadow-cyan-500/30 transition-all"
              >
                {currentStep === 'review' ? (
                  <>
                    <span>Submit Grievance</span>
                    <span className="material-symbols-outlined text-lg">send</span>
                  </>
                ) : (
                  <>
                    <span>Next</span>
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default GrievanceForm;
