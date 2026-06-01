/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Download, Printer, ZoomIn, ZoomOut, RotateCw, Copy, Check, 
  ExternalLink, FileText, ChevronLeft, ChevronRight, BookOpen, AlertCircle,
  MessageSquare, Send, Trash2, UserCheck
} from 'lucide-react';
import { Resource, User } from '../types';

export interface StudyComment {
  id: string;
  resourceId: string;
  userName: string;
  userEmail: string;
  avatarColor: string;
  text: string;
  createdAt: string;
}

interface ResourceViewerProps {
  resource: Resource | null;
  currentUser: User | null;
  onClose: () => void;
  onDownload: (res: Resource) => void;
}

export default function ResourceViewer({ resource, currentUser, onClose, onDownload }: ResourceViewerProps) {
  const [zoomLevel, setZoomLevel] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showPrintSimulation, setShowPrintSimulation] = useState(false);
  
  // Q&A Comments feature states
  const [comments, setComments] = useState<StudyComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [isDiscussionOpen, setIsDiscussionOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const commentsEndRef = useRef<HTMLDivElement>(null);

  // Sync comments on resource changes
  useEffect(() => {
    if (!resource) return;
    
    // Reset reader variables
    setZoomLevel(100);
    setCurrentPage(1);
    setRotation(0);
    
    const key = `study_comments_${resource.id}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      setComments(JSON.parse(stored));
    } else {
      // Create interesting relevant initial seeded comment
      const seedComments: StudyComment[] = [
        {
          id: `seed_c1_${resource.id}`,
          resourceId: resource.id,
          userName: 'Professor Vance (Admin)',
          userEmail: 'vance.academic@school.edu',
          avatarColor: 'bg-emerald-600',
          text: `Welcome, student cohort! Use this persistent live discussion space to post study summaries, formula clarifications, or homework Q&A corresponding to this file (${resource.title}). Let's work together! 🚀`,
          createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString()
        }
      ];
      localStorage.setItem(key, JSON.stringify(seedComments));
      setComments(seedComments);
    }
  }, [resource]);

  // Scroll to bottom helper
  useEffect(() => {
    if (isDiscussionOpen) {
      commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [comments, isDiscussionOpen]);

  if (!resource) return null;

  const handleZoom = (direction: 'in' | 'out') => {
    if (direction === 'in' && zoomLevel < 150) setZoomLevel(zoomLevel + 10);
    if (direction === 'out' && zoomLevel > 70) setZoomLevel(zoomLevel - 10);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(resource.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const simulatePrinting = () => {
    setShowPrintSimulation(true);
    setTimeout(() => {
      setShowPrintSimulation(false);
      alert(`Print queue activated. Successfully dispatched "${resource.title}" to local connection.`);
    }, 1800);
  };

  return (
    <div id="resource-viewer-container" className="fixed inset-0 z-50 flex flex-col bg-slate-950/80 backdrop-blur-md">
      {/* 1. Control Bar Header */}
      <div className="flex justify-between items-center bg-slate-900 border-b border-slate-800 text-white h-14 px-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Exit Reader"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-bold truncate pr-3">{resource.title}</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-0.5">
              Subject: {resource.subject} • format: {resource.type}
            </p>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-2">
          {resource.type === 'note' && (
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer border border-slate-700/50"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Notes</span>
                </>
              )}
            </button>
          )}

          {resource.type !== 'link' && (
            <>
              <button
                onClick={simulatePrinting}
                disabled={showPrintSimulation}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Mock Print document"
              >
                <Printer className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDownload(resource)}
                className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors flex items-center gap-1 text-xs font-bold px-3 py-1.5 h-9 shadow-md cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save Offline</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsDiscussionOpen(!isDiscussionOpen)}
            className={`p-1.5 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 h-9 border cursor-pointer ${
              isDiscussionOpen 
                ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-700' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-205 border-slate-750'
            }`}
            title="Toggle Live Q&A and comments discussion space"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Discussion Q&A</span>
            <span className="bg-slate-950/50 text-[10px] px-1.5 py-0.5 rounded-full text-blue-200 font-bold font-mono">
              {comments.length}
            </span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer ml-1"
            title="Close reader"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Viewer Workspace Area & Sidebar Layout Wrapper */}
      <div className="flex-grow flex flex-col md:flex-row overflow-hidden relative">
        
        {/* Main Document Viewer Pane */}
        <div className="flex-grow overflow-auto p-4 md:p-8 flex items-start justify-center relative bg-slate-900/40">
          <AnimatePresence>
            {showPrintSimulation && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-4 z-40 bg-indigo-650 text-white font-medium text-xs px-4 py-2.5 rounded-xl border border-indigo-500 shadow-xl flex items-center gap-2.5"
              >
                <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Standardizing layout... Formatting sheets for local printer spool...
              </motion.div>
            )}
          </AnimatePresence>

          {/* Dynamic content rendering container */}
          {resource.type === 'pdf' && (
            <div className="flex flex-col items-center gap-4 max-w-4xl w-full">
              {/* PDF Toolbar Controls */}
              <div className="flex items-center justify-between w-full bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-slate-300 text-xs shadow-md shrink-0">
                <div className="flex items-center gap-1 md:gap-2">
                  <button
                    onClick={() => handleZoom('out')}
                    className="p-1.5 rounded hover:bg-slate-850 cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="font-semibold px-1.5">{zoomLevel}%</span>
                  <button
                    onClick={() => handleZoom('in')}
                    className="p-1.5 rounded hover:bg-slate-850 cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(1)}
                    className={`px-2 py-1 rounded cursor-pointer ${currentPage === 1 ? 'opacity-40' : 'hover:bg-slate-850'}`}
                  >
                    Prev Page
                  </button>
                  <span className="font-mono bg-slate-950 px-2.5 py-1 rounded border border-slate-800 text-[11px] font-bold">
                    {currentPage} of 2
                  </span>
                  <button
                    disabled={currentPage === 2}
                    onClick={() => setCurrentPage(2)}
                    className={`px-2 py-1 rounded cursor-pointer ${currentPage === 2 ? 'opacity-40' : 'hover:bg-slate-850'}`}
                  >
                    Next Page
                  </button>
                </div>

                <button
                  onClick={() => setRotation((rotation + 90) % 360)}
                  className="p-1.5 rounded hover:bg-slate-850 flex items-center gap-1 cursor-pointer"
                  title="Rotate 90 degrees"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Rotate</span>
                </button>
              </div>

              {/* Document sheet representation */}
              <motion.div
                style={{ 
                  scale: zoomLevel / 100, 
                  rotate: `${rotation}deg`,
                  transformOrigin: 'top center'
                }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="bg-white rounded-xl shadow-2xl p-6 md:p-12 text-slate-800 border border-slate-200/40 relative min-h-[850px] w-full max-w-[800px]"
              >
                {/* Header block on sheet */}
                <div className="flex justify-between items-center border-b border-dashed border-slate-200 pb-2.5 mb-6 text-slate-400 text-xs">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-500" />
                    <span className="font-semibold tracking-wider uppercase text-[10px]">StudyShare Live PDF Simulator</span>
                  </div>
                  <span className="font-mono pr-2">File size: {resource.fileSize || 'Calculated'}</span>
                </div>

                {/* PDF Contents simulation */}
                <div className="space-y-4 text-xs font-sans">
                  {currentPage === 1 ? (
                    <div className="space-y-6">
                      <h1 className="text-xl md:text-2xl font-black text-slate-900 border-b-2 border-indigo-600 pb-2 uppercase tracking-tight">
                        {resource.title}
                      </h1>
                      <div className="p-3 bg-indigo-50 border border-indigo-100/50 rounded-xl flex gap-3 text-indigo-900 leading-relaxed font-semibold">
                        <AlertCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="block font-bold">Uploader Note</span>
                          <span className="block text-[11px] font-normal leading-normal">{resource.description}</span>
                        </div>
                      </div>
                      {/* Raw extracted PDF content presentation */}
                      <pre className="font-mono text-xs text-slate-700 bg-slate-50 border border-slate-150 p-4 rounded-xl overflow-x-auto leading-normal whitespace-pre-wrap">
                        {resource.content}
                      </pre>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <h1 className="text-xl font-bold text-slate-900 uppercase tracking-tight">
                        {resource.title} (Page 2)
                      </h1>
                      <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
                        <h3 className="text-sm font-bold text-slate-800 mb-2">🎓 Supplementary Class Notes & Notes Guidelines</h3>
                        <p className="text-sm text-slate-600 leading-relaxed mb-4">
                          This digital file upload has been secured in the StudyShare vault. Below are additional study items and homework references for this subject:
                        </p>
                        <ul className="list-disc pl-5 text-sm space-y-2 text-slate-700">
                          <li>Read textbook reference Chapter 4 and Chapter 6 respectively.</li>
                          <li>Prepare review questions on modern theories for the mid-semester evaluation cycle.</li>
                          <li>Review classroom discussions regarding application of vectors to simulated space states.</li>
                          <li>Explore practical assignments relating back to standard database index optimizations.</li>
                        </ul>
                      </div>
                      <div className="text-center pt-24 border-t border-slate-100">
                        <div className="w-12 h-12 rounded-full border-2 border-slate-200 flex items-center justify-center mx-auto text-slate-400 font-bold mb-2 text-sm italic">
                          EOF
                        </div>
                        <p className="text-xs text-slate-400 font-bold tracking-widest uppercase">End of PDF Document Sheet (Simulation)</p>
                        <p className="text-[10px] text-slate-400 italic">Signed and verified by {resource.uploaderName}</p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}

          {resource.type === 'note' && (
            <div className="bg-white rounded-xl shadow-2xl p-6 md:p-12 text-slate-800 max-w-3xl w-full min-h-[600px] border border-slate-200/50 relative">
              {/* Header watermarks */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-6">
                <span className="text-[10px] bg-violet-50 text-violet-700 border border-violet-100 font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-lg">
                  Subject Notes
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  Created: {new Date(resource.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="prose max-w-none space-y-4">
                <h1 className="text-2xl font-extrabold text-slate-900 border-b border-indigo-100 pb-2">
                  {resource.title}
                </h1>
                
                {/* Render simulated marked up list layout */}
                <div className="text-slate-700 text-sm leading-relaxed space-y-3 font-sans whitespace-pre-line mt-4">
                  {resource.content}
                </div>
              </div>

              <div className="border-t border-slate-100 mt-12 pt-4 flex justify-between items-center text-xs text-slate-400">
                <span>Author: <strong className="text-slate-600 font-semibold">{resource.uploaderName}</strong></span>
                <span>StudyShare Hub ID: {resource.id}</span>
              </div>
            </div>
          )}

          {resource.type === 'link' && (
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden max-w-xl w-full border border-slate-100">
              <div className="p-6 text-white bg-gradient-to-br from-indigo-700 via-indigo-800 to-indigo-900 text-center">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-4 border border-white/10">
                  <ExternalLink className="w-6 h-6 text-indigo-200" />
                </div>
                <span className="text-[10px] bg-indigo-500/30 text-indigo-150 border border-indigo-400/20 font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full inline-block mb-2">
                  External Link Reference
                </span>
                <h2 className="text-lg font-bold text-white line-clamp-2 leading-snug">
                  {resource.title}
                </h2>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">
                    Reference Description
                  </span>
                  <p className="text-slate-650 text-sm leading-relaxed">
                    {resource.description}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">
                    Destination URL
                  </span>
                  <code className="text-xs font-mono text-slate-500 block break-all p-3 bg-slate-50 rounded-xl border border-slate-150 select-all">
                    {resource.content}
                  </code>
                </div>

                <div className="bg-indigo-50/50 p-4 border border-indigo-100/50 rounded-xl text-xs text-indigo-900 flex gap-2.5 font-medium leading-relaxed">
                  <AlertCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <span>
                    Clicking the button below exits the StudyShare portal safely and opens this reference asset directly in a fresh browser tab.
                  </span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={onClose}
                    className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold rounded-xl cursor-pointer transition-all text-center"
                  >
                    Go Back to Hub
                  </button>
                  <a
                    href={resource.content}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer hover:shadow-lg transition-all text-center flex items-center justify-center gap-1.5"
                  >
                    <span>Open URL Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sliding Comments/Q&A Thread Sidebar */}
        <AnimatePresence>
          {isDiscussionOpen && (
            <motion.div
              initial={{ opacity: 0, x: 50, width: 0 }}
              animate={{ opacity: 1, x: 0, width: '384px' }}
              exit={{ opacity: 0, x: 50, width: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className="w-full md:w-96 border-t md:border-t-0 md:border-l border-slate-800 bg-slate-900 flex flex-col h-[400px] md:h-full shrink-0 text-white shadow-2xl relative z-20"
            >
              {/* Header */}
              <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950 shrink-0">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-400" />
                  <span className="font-bold text-[10px] uppercase tracking-wider text-slate-300">Class Q&A Discussion ({comments.length})</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDiscussionOpen(false)}
                  className="p-1 rounded hover:bg-slate-800 text-slate-450 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Comments Scrollable area */}
              <div className="flex-grow overflow-auto p-4 space-y-4">
                {comments.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                    <MessageSquare className="w-8 h-8 text-slate-700 mb-2" />
                    <p className="text-xs font-semibold">Discussion list is empty</p>
                    <p className="text-[10px] text-slate-550 mt-1">Be the first to post a study tip, clarify a calculation, or ask a question!</p>
                  </div>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded-full ${c.avatarColor} flex items-center justify-center text-[10px] font-black uppercase text-white shadow-xs`}>
                            {c.userName.charAt(0)}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[11px] font-bold text-slate-205 truncate max-w-[130px]" title={c.userName}>
                              {c.userName}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] text-slate-500 font-mono">
                            {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {(currentUser?.email === c.userEmail || currentUser?.role === 'admin') && (
                            <button
                              type="button"
                              onClick={() => {
                                if (confirm('Are you sure you want to remove this collaborative note?')) {
                                  const updated = comments.filter(msg => msg.id !== c.id);
                                  setComments(updated);
                                  localStorage.setItem(`study_comments_${resource.id}`, JSON.stringify(updated));
                                }
                              }}
                              className="text-slate-500 hover:text-red-405 p-0.5 rounded cursor-pointer"
                              title="Delete message"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/30 p-2.5 rounded-xl border border-slate-800/60 break-words whitespace-pre-wrap">
                        {c.text}
                      </p>
                    </div>
                  ))
                )}
                <div ref={commentsEndRef} />
              </div>

              {/* Post area */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCommentText.trim()) return;

                  let commentAuthor = 'Guest Studier';
                  let commentEmail = 'guest@school.edu';
                  let commentAvatar = 'bg-slate-600';

                  if (currentUser) {
                    commentAuthor = currentUser.name;
                    commentEmail = currentUser.email;
                    commentAvatar = currentUser.avatarColor;
                  } else if (guestName.trim()) {
                    commentAuthor = `${guestName.trim()} (Guest)`;
                    commentAvatar = 'bg-blue-600';
                  }

                  const newCommentObj: StudyComment = {
                    id: `comment_${Date.now()}`,
                    resourceId: resource.id,
                    userName: commentAuthor,
                    userEmail: commentEmail,
                    avatarColor: commentAvatar,
                    text: newCommentText.trim(),
                    createdAt: new Date().toISOString()
                  };

                  const updated = [...comments, newCommentObj];
                  setComments(updated);
                  localStorage.setItem(`study_comments_${resource.id}`, JSON.stringify(updated));
                  setNewCommentText('');
                }} 
                className="p-3 bg-slate-950 border-t border-slate-800 space-y-2 shrink-0"
              >
                {!currentUser && (
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Posting as Guest Student
                    </span>
                    <input
                      type="text"
                      placeholder="Your Display Name (e.g., Pavithra)"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-[11px] text-white focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  <textarea
                    rows={2}
                    placeholder="Ask a question or share class notes..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        e.currentTarget.form?.requestSubmit();
                      }
                    }}
                    className="flex-grow bg-slate-900 border border-slate-800 rounded-lg text-xs leading-normal p-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none font-medium"
                  />
                  <button
                    type="submit"
                    className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg self-end w-9 h-9 flex items-center justify-center shrink-0 cursor-pointer shadow transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
