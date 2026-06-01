/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Search, GraduationCap, Grid, SlidersHorizontal, BookOpen, AlertCircle, 
  HelpCircle, CheckCircle2, ShieldAlert, Archive, FileText, ArrowRight, ShieldCheck 
} from 'lucide-react';

import { Resource, User } from './types';
import { 
  getStoredResources, saveResources, getStoredUsers, 
  getStoredSession, saveSession, MOCK_SUBJECTS 
} from './mockData';

import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import UploadForm from './components/UploadForm';
import ResourceCard from './components/ResourceCard';
import ResourceViewer from './components/ResourceViewer';
import AdminPanel from './components/AdminPanel';

export default function App() {
  // Database States
  const [resources, setResources] = useState<Resource[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Layout Display Controls
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [isAdminViewing, setIsAdminViewing] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  // Search & Filtering States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');

  // Flash Notifications
  const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'info' | 'warn' | 'error' } | null>(null);

  // Initial Seed Loading
  useEffect(() => {
    // Sync states on load
    setResources(getStoredResources());
    setUsers(getStoredUsers());
    setCurrentUser(getStoredSession());

    // Sync saved bookmarks
    const stored = localStorage.getItem('study_bookmarks');
    if (stored) {
      setBookmarkedIds(JSON.parse(stored));
    }
  }, []);

  const handleToggleBookmark = (id: string) => {
    let updated;
    if (bookmarkedIds.includes(id)) {
      updated = bookmarkedIds.filter(bid => bid !== id);
      triggerNotification('Bookmarked resource removed.', 'info');
    } else {
      updated = [...bookmarkedIds, id];
      triggerNotification('Added resource to your local study bookmarks!', 'success');
    }
    setBookmarkedIds(updated);
    localStorage.setItem('study_bookmarks', JSON.stringify(updated));
  };

  const triggerNotification = (msg: string, type: 'success' | 'info' | 'warn' | 'error' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // Login handler
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    saveSession(user);
    
    // Refresh user count tracker
    setUsers(getStoredUsers());

    // Switch view bounds based on user role parameter
    if (user.role === 'admin') {
      setIsAdminViewing(true);
      triggerNotification(`System administrator session approved. Greetings ${user.name}!`, 'success');
    } else {
      setIsAdminViewing(false);
      triggerNotification(`Logged in as student: Welcome back ${user.name}!`, 'success');
    }
  };

  // Signout handler
  const handleLogout = () => {
    setCurrentUser(null);
    saveSession(null);
    setIsAdminViewing(false);
    triggerNotification('Signed out from student sharing profile safely.', 'info');
  };

  // Standard open document callback
  const handleOpenResource = (res: Resource) => {
    // Increment downloads count on view/open to satisfy search metrics
    const updated = resources.map(item => {
      if (item.id === res.id) {
        return { ...item, downloadsCount: item.downloadsCount + 1 };
      }
      return item;
    });
    setResources(updated);
    saveResources(updated);

    // Prompt reading workspace overlay layout
    const updatedRes = updated.find(item => item.id === res.id) || res;
    setSelectedResource(updatedRes);
  };

  // Flag inappropriate content handler
  const handleFlagResource = (res: Resource) => {
    const updated = resources.map(item => {
      if (item.id === res.id) {
        return { ...item, flagCount: item.flagCount + 1 };
      }
      return item;
    });
    setResources(updated);
    saveResources(updated);
    triggerNotification(`Material flagged. Student admins have been notified to inspect "${res.title}".`, 'warn');
  };

  // Download simulation trigger: packages content directly to a dummy text/file blob structure
  const handleDownloadResource = (res: Resource) => {
    try {
      let blob: Blob;
      let extension = 'txt';
      
      if (res.type === 'pdf') {
        // Since pdf holds a base64 encoded string, we decode it or download extracted sheets text
        const contentStr = `=== StudyShare Hub PDF extraction ===\nTitle: ${res.title}\nSubject: ${res.subject}\nSize: ${res.fileSize || 'Standard'}\n\n${res.content}`;
        blob = new Blob([contentStr], { type: 'text/plain' });
        extension = 'txt';
      } else if (res.type === 'note') {
        blob = new Blob([res.content], { type: 'text/markdown' });
        extension = 'md';
      } else {
        blob = new Blob([`Shortcut to reference: ${res.content}`], { type: 'text/plain' });
        extension = 'url';
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Sanitized name to download
      const safeName = res.title.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      link.download = `${safeName}.${extension}`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      // Increment file counts
      const updated = resources.map(item => {
        if (item.id === res.id) {
          return { ...item, downloadsCount: item.downloadsCount + 1 };
        }
        return item;
      });
      setResources(updated);
      saveResources(updated);

      triggerNotification(`Downloaded "${res.title}" successfully. Check your browser downloads directory.`, 'success');
    } catch (e) {
      triggerNotification('Failed to generate simulation sheet file block for download.', 'error');
    }
  };

  // Admin delete files handler
  const handleDeleteResource = (id: string) => {
    if (confirm('Faculty Warning: Are you sure you want to permanently delete this resource from the server?')) {
      const updated = resources.filter(res => res.id !== id);
      setResources(updated);
      saveResources(updated);
      triggerNotification('Study resource permanently deleted from system registers.', 'success');
    }
  };

  // Admin clear flagged counts
  const handleClearFlags = (id: string) => {
    const updated = resources.map(res => {
      if (res.id === id) {
        return { ...res, flagCount: 0 };
      }
      return res;
    });
    setResources(updated);
    saveResources(updated);
    triggerNotification('Reports dismissed: material approved for normal study sharing.', 'success');
  };

  // Edit resource callback
  const handleEditResource = (res: Resource) => {
    setEditingResource(res);
    setIsUploading(true);
  };

  // Owner self-deletion callback
  const handleDeleteOwner = (id: string) => {
    if (confirm('Are you sure you want to permanently delete your shared study resource?')) {
      const updated = resources.filter(res => res.id !== id);
      setResources(updated);
      saveResources(updated);
      triggerNotification('Your uploaded study resource was removed.', 'success');
    }
  };

  // New Upload deployment trigger
  const handleUploadSuccess = (newRes: Partial<Resource>) => {
    if (!currentUser) return;

    if (editingResource) {
      const updated = resources.map(r => r.id === editingResource.id ? {
        ...r,
        title: newRes.title || r.title,
        subject: newRes.subject || r.subject,
        description: newRes.description || r.description,
        type: newRes.type || r.type,
        content: newRes.content !== undefined ? newRes.content : r.content,
        fileName: newRes.fileName !== undefined ? newRes.fileName : r.fileName,
        fileSize: newRes.fileSize !== undefined ? newRes.fileSize : r.fileSize,
      } : r);
      setResources(updated);
      saveResources(updated);
      setEditingResource(null);
      setIsUploading(false);
      triggerNotification('Shared material successfully updated!', 'success');
    } else {
      const finalResource: Resource = {
        id: 'res_' + Date.now(),
        title: newRes.title || 'Untitled Reference',
        subject: newRes.subject || 'General Education',
        description: newRes.description || '',
        type: newRes.type || 'note',
        content: newRes.content || '',
        fileName: newRes.fileName,
        fileSize: newRes.fileSize,
        uploaderId: currentUser.id,
        uploaderName: currentUser.name,
        uploaderEmail: currentUser.email,
        createdAt: new Date().toISOString(),
        downloadsCount: 0,
        flagCount: 0
      };

      const updated = [finalResource, ...resources];
      setResources(updated);
      saveResources(updated);
      setIsUploading(false);
      triggerNotification('Successfully published study resource for peers!', 'success');
    }
  };

  // Filter list matching user queries
  const filteredResources = resources.filter(res => {
    const matchesSearch = 
      res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.subject.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesSubject = selectedSubject === 'All' || res.subject === selectedSubject;
    const matchesType = selectedType === 'All' || res.type === selectedType;

    return matchesSearch && matchesSubject && matchesType;
  });

  return (
    <div id="root-portal" className="min-h-screen bg-[#F8FAFC] pb-20 font-sans antialiased text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      
      {/* Dynamic Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
          >
            <div className={`p-3.5 rounded-xl border shadow-lg flex items-start gap-2.5 ${
              notification.type === 'success' 
                ? 'bg-emerald-600 border-emerald-700 text-white' 
                : notification.type === 'warn'
                ? 'bg-amber-500 border-amber-600 text-slate-950'
                : notification.type === 'error'
                ? 'bg-rose-600 border-rose-700 text-white'
                : 'bg-blue-600 border-blue-700 text-white'
            }`}>
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="text-[11px] font-bold leading-relaxed uppercase tracking-wider">
                {notification.msg}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header element */}
      <Navbar
        currentUser={currentUser}
        onLoginClick={() => setIsAuthOpen(true)}
        onLogoutClick={handleLogout}
        isAdminViewing={isAdminViewing}
        onAdminToggle={setIsAdminViewing}
      />

      {/* Core Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* VIEW CONDITIONAL: Admin Board Access vs Regular Directory */}
        {isAdminViewing && currentUser?.role === 'admin' ? (
          <AdminPanel
            resources={resources}
            users={users}
            onDeleteResource={handleDeleteResource}
            onClearFlags={handleClearFlags}
            onPreviewResource={handleOpenResource}
          />
        ) : (
          <div className="space-y-6">
            
            {/* VIEW CONDITIONAL: Active Upload form vs Directory board */}
            {isUploading ? (
              <UploadForm
                onSuccess={handleUploadSuccess}
                onCancel={() => {
                  setIsUploading(false);
                  setEditingResource(null);
                }}
                resourceToEdit={editingResource || undefined}
              />
            ) : (
              <>
                {/* 1. Dashboard Welcome Hero Jumbotron */}
                <div className="relative bg-white border border-slate-200/85 rounded-xl p-6 md:p-8 shadow-xs overflow-hidden leading-relaxed">
                  <div className="absolute right-0 top-0 w-1/3 h-full bg-gradient-to-bl from-blue-50/40 to-transparent rounded-xl -z-10 pointer-events-none" />
                  
                  <div className="max-w-3xl space-y-3.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-bold rounded-md uppercase tracking-wider">
                      <GraduationCap className="w-3.5 h-3.5" />
                      Classroom Education Network
                    </span>
                    
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 leading-tight">
                      Free Peer-to-Peer Academic <span className="text-blue-600 text-semibold">Resource Sharing Hub</span>
                    </h1>
                    
                    <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed max-w-2xl">
                      Welcome to the study sharing platform where students upload, browse, and download relevant study guides, notes, reference pages, and lectures. Search materials below or upload files to join.
                    </p>

                    <div className="pt-2 flex flex-wrap gap-3">
                      <button
                        id="start-upload-hero-btn"
                        onClick={() => {
                          if (currentUser) {
                            setIsUploading(true);
                          } else {
                            setIsAuthOpen(true);
                            triggerNotification('You must register or log in first to contribute resources.', 'info');
                          }
                        }}
                        className="px-4.5 py-2.5 bg-blue-600 hover:bg-blue-750 text-white rounded-lg shadow-xs cursor-pointer transition-all font-bold text-xs uppercase tracking-wide flex items-center gap-1.5 border border-blue-700/20"
                      >
                        <Plus className="w-4 h-4" />
                        Upload Study Resource
                      </button>

                      {!currentUser && (
                        <button
                          id="register-profile-hero-btn"
                          onClick={() => setIsAuthOpen(true)}
                          className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold uppercase tracking-wide cursor-pointer transition-all flex items-center gap-1.5 shadow-xs"
                        >
                          Join StudyShare
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Interactive Search & Filtration Rails layout */}
                <div className="bg-white border border-slate-200/85 rounded-xl p-5 shadow-xs space-y-4">
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Search Field */}
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                      <input
                        id="search-input"
                        type="text"
                        placeholder="Search notes, textbooks, subjects (e.g. Mathematics, Quantum, calculus)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all text-slate-800 placeholder-slate-400 font-medium bg-slate-50/50"
                      />
                    </div>

                    {/* Format filter type */}
                    <div className="flex items-center gap-2 overflow-x-auto shrink-0 pb-1 md:pb-0">
                      <SlidersHorizontal className="w-4 h-4 text-slate-400 hidden md:block shrink-0" />
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setSelectedType('All')}
                          className={`px-3.5 py-2 rounded-lg text-[11px] uppercase tracking-wide font-bold transition-all whitespace-nowrap cursor-pointer border ${
                            selectedType === 'All'
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          All Formats
                        </button>
                        <button
                          onClick={() => setSelectedType('pdf')}
                          className={`px-3.5 py-2 rounded-lg text-[11px] uppercase tracking-wide font-bold transition-all whitespace-nowrap cursor-pointer border ${
                            selectedType === 'pdf'
                              ? 'bg-blue-50 border-blue-200 text-blue-700'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          PDF Docs
                        </button>
                        <button
                          onClick={() => setSelectedType('note')}
                          className={`px-3.5 py-2 rounded-lg text-[11px] uppercase tracking-wide font-bold transition-all whitespace-nowrap cursor-pointer border ${
                            selectedType === 'note'
                              ? 'bg-amber-50 border-amber-200 text-amber-850'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          Lecture Notes
                        </button>
                        <button
                          onClick={() => setSelectedType('link')}
                          className={`px-3.5 py-2 rounded-lg text-[11px] uppercase tracking-wide font-bold transition-all whitespace-nowrap cursor-pointer border ${
                            selectedType === 'link'
                              ? 'bg-emerald-50 border-emerald-250 text-emerald-800'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          References / Links
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Subject Badges Horizontal Row for speed filtering */}
                  <div className="border-t border-slate-100 pt-3 flex flex-wrap gap-1.5 items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-2">
                      Subjects:
                    </span>
                    <button
                      onClick={() => setSelectedSubject('All')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                        selectedSubject === 'All'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      All Subjects
                    </button>
                    {MOCK_SUBJECTS.map((sub) => (
                      <button
                        key={sub}
                        onClick={() => setSelectedSubject(sub)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                          selectedSubject === sub
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Materials Grid Listing layout */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xs font-bold tracking-widest uppercase text-slate-500 flex items-center gap-1.5">
                      <Grid className="w-4 h-4 text-slate-400" />
                      Browse Study resources ({filteredResources.length})
                    </h2>
                    {searchQuery || selectedSubject !== 'All' || selectedType !== 'All' ? (
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedSubject('All');
                          setSelectedType('All');
                        }}
                        className="text-xs text-blue-600 hover:text-blue-700 font-bold transition-all cursor-pointer"
                      >
                        Clear Filters
                      </button>
                    ) : null}
                  </div>

                  {filteredResources.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center shadow-sm max-w-xl mx-auto space-y-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center mx-auto border border-slate-150">
                        <Archive className="w-6 h-6 animate-pulse" />
                      </div>
                      <h3 className="text-base font-bold text-slate-800">No school resources found</h3>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed font-semibold">
                        We couldn't locate study sheets matching your selected parameters. Try widening your subject badges, formats, or search queries.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredResources.map((res) => (
                        <div key={res.id}>
                          <ResourceCard
                            resource={res}
                            currentUser={currentUser}
                            onOpen={handleOpenResource}
                            onDownload={handleDownloadResource}
                            onFlag={handleFlagResource}
                            onDeleteAdmin={handleDeleteResource}
                            onEdit={handleEditResource}
                            onDeleteOwner={handleDeleteOwner}
                            isBookmarked={bookmarkedIds.includes(res.id)}
                            onToggleBookmark={handleToggleBookmark}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* 4. Login Authentication Sliding Dialog */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* 5. Document Reading Workstation overlay Panel */}
      <ResourceViewer
        resource={selectedResource}
        currentUser={currentUser}
        onClose={() => setSelectedResource(null)}
        onDownload={handleDownloadResource}
      />
    </div>
  );
}
