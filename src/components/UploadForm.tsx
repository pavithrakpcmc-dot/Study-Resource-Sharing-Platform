/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Link as LinkIcon, FilePlus, ChevronLeft, 
  UploadCloud, AlertCircle, Sparkles, Check, CheckCircle 
} from 'lucide-react';
import { Resource, ResourceType } from '../types';
import { MOCK_SUBJECTS } from '../mockData';

interface UploadFormProps {
  onSuccess: (newResource: Partial<Resource>) => void;
  onCancel: () => void;
  resourceToEdit?: Resource;
}

export default function UploadForm({ onSuccess, onCancel, resourceToEdit }: UploadFormProps) {
  const [type, setType] = useState<ResourceType>(resourceToEdit?.type || 'pdf');
  const [title, setTitle] = useState(resourceToEdit?.title || '');
  const [subject, setSubject] = useState(
    resourceToEdit?.subject && MOCK_SUBJECTS.includes(resourceToEdit.subject)
      ? resourceToEdit.subject
      : MOCK_SUBJECTS[0]
  );
  const [customSubject, setCustomSubject] = useState(
    resourceToEdit?.subject && !MOCK_SUBJECTS.includes(resourceToEdit.subject)
      ? resourceToEdit.subject
      : ''
  );
  const [isCustomSubject, setIsCustomSubject] = useState(
    resourceToEdit?.subject ? !MOCK_SUBJECTS.includes(resourceToEdit.subject) : false
  );
  const [description, setDescription] = useState(resourceToEdit?.description || '');
  
  // Note specific states
  const [noteContent, setNoteContent] = useState(
    resourceToEdit?.type === 'note' ? resourceToEdit.content : ''
  );
  
  // Link specific states
  const [linkUrl, setLinkUrl] = useState(
    resourceToEdit?.type === 'link' ? resourceToEdit.content : ''
  );

  // File/PDF specific states
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>(
    resourceToEdit?.type === 'pdf' ? resourceToEdit.content : ''
  );
  const [fileSizeStr, setFileSizeStr] = useState<string>(
    resourceToEdit?.type === 'pdf' ? resourceToEdit.fileSize || '' : ''
  );
  
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File size format utilities
  const formatBytes = (bytes: number, decimals = 1) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const handleFileChange = (file: File) => {
    setError('');
    
    // Validate file type
    if (file.type !== 'application/pdf') {
      setError('Please upload a valid PDF file (.pdf version).');
      return;
    }

    // Checking 1.5MB file limit to prevent exceeding localStorage ceilings
    if (file.size > 1.5 * 1024 * 1024) {
      setError('File is too large. Live preview and local storage allow a maximum file size of 1.5 MB.');
      return;
    }

    setPdfFile(file);
    setFileSizeStr(formatBytes(file.size));

    // Convert file to Base64 to save securely in fake db
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setFileBase64(base64String);
    };
    reader.onerror = () => {
      setError('Failed to securely process file binary. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const selectFiles = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!title.trim()) {
      setError('Title is a required field.');
      return;
    }

    if (!description.trim()) {
      setError('Please write a brief description to summarize this material.');
      return;
    }

    const finalSubject = isCustomSubject ? customSubject.trim() : subject;
    if (isCustomSubject && !customSubject.trim()) {
      setError('Please specify a custom course subject/name.');
      return;
    }

    let finalContent = '';
    let finalFileName = undefined;
    let finalFileSize = undefined;

    if (type === 'pdf') {
      if (!pdfFile || !fileBase64) {
        setError('Please drag-and-drop or choose a valid PDF file.');
        return;
      }
      finalContent = fileBase64;
      finalFileName = pdfFile.name;
      finalFileSize = fileSizeStr;
    } else if (type === 'note') {
      if (!noteContent.trim()) {
        setError('Study note contents cannot be empty.');
        return;
      }
      finalContent = noteContent.trim();
    } else if (type === 'link') {
      if (!linkUrl.trim()) {
        setError('Please enter a web sharing link URL.');
        return;
      }
      // Simple url checking
      if (!linkUrl.startsWith('http://') && !linkUrl.startsWith('https://')) {
        setError('A valid sharing URL must begin with http:// or https://');
        return;
      }
      finalContent = linkUrl.trim();
    }

    setIsSubmitting(true);

    // Short processing stagger simulation for immersion
    setTimeout(() => {
      onSuccess({
        title: title.trim(),
        subject: finalSubject,
        description: description.trim(),
        type,
        content: finalContent,
        fileName: finalFileName,
        fileSize: finalFileSize
      });
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden max-w-3xl mx-auto">
      {/* Title Header */}
      <div className="p-6 text-slate-950 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 bg-white hover:bg-slate-50 cursor-pointer transition-all"
            title="Go back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-950">
              {resourceToEdit ? 'Edit Shared Resource' : 'Contribute Study Resources'}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              {resourceToEdit 
                ? 'Update metadata, descriptions, or content coordinates for your learning asset.'
                : 'Share files, digital markdown lecture notes, or useful references with fellow classmates.'}
            </p>
          </div>
        </div>
        <div className="p-1 px-3 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          {resourceToEdit ? 'Edit Asset Mode' : 'Student Hub Upload'}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-sm rounded-xl border border-red-100 flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Resource Type Selection Tabs */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">
            1. Resource Format Type
          </label>
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => { setType('pdf'); setError(''); }}
              className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                type === 'pdf'
                  ? 'bg-indigo-50/50 border-indigo-500 text-indigo-700 shadow-sm/50'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <FilePlus className={`w-5 h-5 ${type === 'pdf' ? 'text-indigo-600' : 'text-slate-400'}`} />
              <div className="text-center">
                <span className="block text-xs font-bold">Upload PDF file</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">Static slides or books</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => { setType('note'); setError(''); }}
              className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                type === 'note'
                  ? 'bg-violet-50/50 border-violet-500 text-violet-700 shadow-sm/50'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <FileText className={`w-5 h-5 ${type === 'note' ? 'text-violet-600' : 'text-slate-400'}`} />
              <div className="text-center">
                <span className="block text-xs font-bold">Write notes text</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">Formatted rich notes</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => { setType('link'); setError(''); }}
              className={`p-3.5 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                type === 'link'
                  ? 'bg-sky-50/50 border-sky-500 text-sky-700 shadow-sm/50'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <LinkIcon className={`w-5 h-5 ${type === 'link' ? 'text-sky-600' : 'text-slate-400'}`} />
              <div className="text-center">
                <span className="block text-xs font-bold">Share web link</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">Online databases, maps</span>
              </div>
            </button>
          </div>
        </div>

        {/* 2. Primary Metadata Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-1.5">
              2. Resource Title
            </label>
            <input
              type="text"
              required
              maxLength={70}
              placeholder="e.g., Computer Networking Lecture 4 Notes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-medium text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-1.5">
              3. Course Subject
            </label>
            {isCustomSubject ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="Enter custom subject (e.g., Astrophysics)"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-semibold text-slate-800"
                />
                <button
                  type="button"
                  onClick={() => setIsCustomSubject(false)}
                  className="px-3 text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold cursor-pointer transition-all"
                >
                  List
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-all font-semibold text-slate-800"
                >
                  {MOCK_SUBJECTS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setIsCustomSubject(true)}
                  className="px-3 text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl font-bold cursor-pointer transition-all border border-indigo-100 whitespace-nowrap"
                >
                  Other Custom +
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3. Description Box */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-1.5">
            4. Material Overview & Description
          </label>
          <textarea
            required
            rows={2.5}
            maxLength={250}
            placeholder="Write a concise executive description explaining exactly what these study materials cover so other students can decide if they need to download it."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-slate-700 leading-relaxed"
          />
        </div>

        {/* 4. Format Content Input Area */}
        <div className="border-t border-slate-100 pt-5">
          <AnimatePresence mode="wait">
            {type === 'pdf' && (
              <motion.div
                key="pdf-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest">
                  5. Upload PDF Document file
                </label>
                
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={selectFiles}
                  className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all ${
                    isDragActive
                      ? 'border-indigo-500 bg-indigo-50/40 text-indigo-700 scale-102'
                      : (pdfFile || (resourceToEdit && resourceToEdit.type === 'pdf' && fileBase64))
                      ? 'border-emerald-500 bg-emerald-50/10'
                      : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileChange(e.target.files[0]);
                      }
                    }}
                    accept=".pdf"
                    className="hidden"
                  />
                  
                  {(pdfFile || (resourceToEdit && resourceToEdit.type === 'pdf' && fileBase64)) ? (
                    <div className="flex flex-col items-center text-center">
                      <div className="p-3 bg-emerald-100 rounded-2xl mb-3 border border-emerald-200">
                        <Check className="w-6 h-6 text-emerald-600" />
                      </div>
                      <p className="text-sm font-bold text-slate-800 max-w-[280px] truncate">
                        {pdfFile ? pdfFile.name : (resourceToEdit?.fileName || 'Existing Document.pdf')}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Size: <span className="font-semibold text-slate-700">{pdfFile ? fileSizeStr : (resourceToEdit?.fileSize || 'Preserved')}</span>
                      </p>
                      <span className="text-[10px] text-emerald-750 bg-emerald-50 border border-emerald-100 font-bold tracking-wide rounded px-2 py-0.5 mt-3">
                        {pdfFile ? 'New PDF loaded (base64 embedded)' : 'Existing PDF preserved (Click or drag to replace)'}
                      </span>
                    </div>
                  ) : (
                    <div className="text-center">
                      <UploadCloud className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                      <p className="text-sm font-semibold text-slate-700">
                        Drag and drop your PDF here, or <span className="text-indigo-600 hover:underline">browse files</span>
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Only PDF files up to 1.5MB are allowed due to storage persistence limits.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {type === 'note' && (
              <motion.div
                key="note-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest">
                    5. Write Study Lecture Notes
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">Supports rich formatting</span>
                </div>
                <textarea
                  required={type === 'note'}
                  rows={8}
                  placeholder={`✍️ Start writing your structured notes here...\n\nYou can use Markdown style structure like:\n# Big Heading\n## Subheading\n- Explanatory list item 1\n- Explanatory list item 2\n\nOr simply type out clear paragraph text summarizing equations, details, facts, etc.`}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="w-full px-3.5 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all font-mono text-slate-700 leading-relaxed bg-slate-50/30"
                />
              </motion.div>
            )}

            {type === 'link' && (
              <motion.div
                key="link-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest">
                  5. Share External Resource Web Link URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <LinkIcon className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="url"
                    required={type === 'link'}
                    placeholder="https://example-classroom-slides.com/cs-pdf"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all text-slate-700 placeholder-slate-400"
                  />
                </div>
                <div className="p-3 bg-sky-50/50 rounded-xl border border-sky-100 flex items-start gap-2 text-xs text-sky-800">
                  <AlertCircle className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <span>
                    Include valid web links like library papers, interactive visualizations (Desmos, GeoGebra), or shared drive files of class notes.
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 5. Submission Controls */}
        <div className="border-t border-slate-100 pt-5 flex justify-end gap-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 border border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-50 text-sm font-semibold rounded-xl cursor-pointer transition-all"
          >
            Cancel & Go Back
          </button>
          
          <button
            id="resource-submit-btn"
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5 ${
              isSubmitting ? 'opacity-80 cursor-not-allowed' : ''
            }`}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {resourceToEdit ? 'Updating Material...' : 'Deploying Material...'}
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                {resourceToEdit ? 'Save Changes' : 'Publish Study Resource'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
