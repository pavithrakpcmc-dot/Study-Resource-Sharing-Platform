/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Trash2, Eye, ShieldAlert, Sparkles, Database, FileText, CheckCircle2,
  TrendingUp, Download, EyeOff, Check, AlertTriangle, Users 
} from 'lucide-react';
import { Resource, User } from '../types';

interface AdminPanelProps {
  resources: Resource[];
  users: User[];
  onDeleteResource: (id: string) => void;
  onClearFlags: (id: string) => void;
  onPreviewResource: (res: Resource) => void;
}

export default function AdminPanel({
  resources,
  users,
  onDeleteResource,
  onClearFlags,
  onPreviewResource
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'resources' | 'reports'>('resources');
  
  // Calculate analytics metric sums
  const totalDownloads = resources.reduce((acc, curr) => acc + curr.downloadsCount, 0);
  const flaggedItems = resources.filter(res => res.flagCount > 0);
  
  // Group resources by Subject for statistical metrics
  const subjectGroups = resources.reduce((acc: { [key: string]: { count: number; downloads: number } }, curr) => {
    if (!acc[curr.subject]) {
      acc[curr.subject] = { count: 0, downloads: 0 };
    }
    acc[curr.subject].count += 1;
    acc[curr.subject].downloads += curr.downloadsCount;
    return acc;
  }, {});

  const subjectStats = Object.keys(subjectGroups).map(sub => ({
    subject: sub,
    count: subjectGroups[sub].count,
    downloads: subjectGroups[sub].downloads
  })).sort((a, b) => b.downloads - a.downloads);

  // Group resources by type PDF vs Note vs Link
  const typeCounts = resources.reduce((acc: { pdf: number; note: number; link: number }, curr) => {
    if (curr.type === 'pdf') acc.pdf += 1;
    else if (curr.type === 'note') acc.note += 1;
    else if (curr.type === 'link') acc.link += 1;
    return acc;
  }, { pdf: 0, note: 0, link: 0 });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 rounded-xl p-5 text-white border border-slate-950 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1 rounded bg-blue-500/15 border border-blue-500/25 text-blue-400">
              <Database className="w-4 h-4" />
            </span>
            <span className="text-[10px] font-bold tracking-widest uppercase text-blue-300">
              Faculty Command Terminal
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight uppercase">
            Administrative Control Board
          </h2>
          <p className="text-xs text-slate-350 mt-0.5 max-w-2xl font-medium">
            Review uploaded learning material safety, clear system reports, and inspect platform downloading performance.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('resources')}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide transition-all border ${
              activeTab === 'resources'
                ? 'bg-white text-slate-900 border-white shadow-xs'
                : 'bg-slate-800 hover:bg-slate-750 text-slate-350 border-slate-700/80'
            }`}
          >
            All Resources ({resources.length})
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide transition-all border flex items-center gap-1.5 ${
              activeTab === 'reports'
                ? 'bg-amber-500 text-slate-950 border-amber-500 shadow shadow-amber-500/10'
                : 'bg-slate-800 hover:bg-slate-750 text-slate-350 border-slate-700/80'
            }`}
          >
            reported Items ({flaggedItems.length})
            {flaggedItems.length > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            )}
          </button>
        </div>
      </div>

      {/* 2. Key Statistical Insights Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Metric Card 1 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/85 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Total Database size
            </span>
            <span className="block text-2xl font-bold text-slate-900 mt-1">
              {resources.length}
            </span>
            <span className="text-[10px] text-slate-400 font-semibold block mt-1">
              Activated Study Materials
            </span>
          </div>
          <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-blue-600">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        {/* Metric Card 2 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/85 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Total Resource Views
            </span>
            <span className="block text-2xl font-bold text-slate-900 mt-1">
              {totalDownloads}
            </span>
            <span className="text-[10px] text-emerald-650 font-bold flex items-center gap-0.5 mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Dynamic traffic rate
            </span>
          </div>
          <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-600">
            <Download className="w-5 h-5" />
          </div>
        </div>

        {/* Metric Card 3 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/85 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Inappropriate Flags
            </span>
            <span className={`block text-2xl font-bold mt-1 ${flaggedItems.length > 0 ? 'text-amber-500' : 'text-slate-900'}`}>
              {flaggedItems.length}
            </span>
            <span className="text-[10px] text-slate-400 font-semibold block mt-1">
              File integrity indicators
            </span>
          </div>
          <div className={`p-3 rounded-lg border ${flaggedItems.length > 0 ? 'bg-amber-50 border-amber-100 text-amber-550' : 'bg-slate-50 border-slate-200/80 text-slate-400'}`}>
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        {/* Metric Card 4 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/85 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Registered Accounts
            </span>
            <span className="block text-2xl font-bold text-slate-900 mt-1">
              {users.length}
            </span>
            <span className="text-[10px] text-slate-400 font-semibold block mt-1">
              Active student base
            </span>
          </div>
          <div className="p-3 bg-sky-50 border border-sky-100 rounded-lg text-sky-600">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

       {/* 3. Rendered Content Body */}
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         
         {/* MAIN PANEL CONTENT table/list columns */}
         <div className="lg:col-span-2 space-y-6">
           <div className="bg-white rounded-xl border border-slate-200/85 shadow-xs overflow-hidden">
             <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
               <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                 {activeTab === 'resources' ? 'Master Registry Index' : 'Active Content Flag Reports'}
               </h3>
               <span className="text-[10px] bg-blue-50 border border-blue-105 font-bold px-2.5 py-0.5 rounded text-blue-700 uppercase tracking-wider">
                 {activeTab === 'resources' ? `${resources.length} files` : `${flaggedItems.length} reports`}
               </span>
             </div>
 
             <div className="divide-y divide-slate-100">
              {activeTab === 'resources' ? (
                resources.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 text-xs font-semibold">
                    No resources uploaded yet. Seed resources can be added.
                  </div>
                ) : (
                  resources.map(res => (
                    <div key={res.id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded shrink-0">
                            {res.type}
                          </span>
                          <span className="text-xs font-bold text-blue-600 px-2 py-0.5 bg-blue-50/40 rounded border border-blue-100 shrink-0">
                            {res.subject}
                          </span>
                          {res.flagCount > 0 && (
                            <span className="text-[10px] bg-amber-50 text-amber-700 rounded px-1.5 border border-amber-200 font-bold flex items-center gap-1 leading-none shrink-0 py-0.5 uppercase tracking-wide">
                              <AlertTriangle className="w-3 h-3 text-amber-500" />
                              {res.flagCount} flags
                            </span>
                          )}
                        </div>
                        <h4 className="text-xs font-bold text-slate-950 block truncate pr-4">
                          {res.title}
                        </h4>
                        <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold">
                          <span>By: {res.uploaderName}</span>
                          <span>•</span>
                          <span>Views: {res.downloadsCount}</span>
                        </div>
                      </div>

                      {/* Interactive Controls */}
                      <div className="flex items-center gap-1.5 self-end md:self-center">
                        <button
                          onClick={() => onPreviewResource(res)}
                          className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-xs uppercase tracking-wider"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                        {res.flagCount > 0 && (
                          <button
                            onClick={() => onClearFlags(res.id)}
                            className="px-2.5 py-1.5 bg-emerald-50 border border-emerald-100 hover:bg-emerald-600 text-emerald-600 hover:text-white text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-xs uppercase tracking-wider"
                            title="Reset reporting to 0 flags"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Dismiss
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteResource(res.id)}
                          className="px-2.5 py-1.5 bg-red-50 hover:bg-red-600 text-red-650 hover:text-white border border-slate-200 hover:border-red-650 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-xs uppercase tracking-wider"
                          title="Remove file forever"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )
              ) : (
                flaggedItems.length === 0 ? (
                  <div className="p-10 text-center text-slate-400 font-medium text-xs">
                    🙌 Outstanding! Healthy database environment: Zero content flags currently active on the platform.
                  </div>
                ) : (
                  flaggedItems.map(res => (
                    <div key={res.id} className="p-5 bg-amber-50/10 border-l-4 border-amber-500 space-y-3">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-55 border border-amber-200 uppercase tracking-widest px-1.5 py-0.5 rounded">
                              🚨 Flag Count: {res.flagCount} Times
                            </span>
                            <span className="text-xs font-semibold text-slate-400 capitalize">subject: {res.subject}</span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-900">{res.title}</h4>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onPreviewResource(res)}
                            className="px-2.5 py-1.5 bg-white hover:bg-slate-50 text-slate-600 text-[10px] font-bold rounded-lg border border-slate-200 cursor-pointer shadow-xs uppercase tracking-wider"
                          >
                            Read Content
                          </button>
                          <button
                            onClick={() => onClearFlags(res.id)}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg cursor-pointer shadow-xs uppercase tracking-wider"
                          >
                            Approve & Clear
                          </button>
                          <button
                            onClick={() => onDeleteResource(res.id)}
                            className="px-2.5 py-1.5 bg-red-650 hover:bg-red-700 text-white text-[10px] font-bold rounded-lg cursor-pointer shadow-xs uppercase tracking-wider"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-605 leading-relaxed max-w-2xl bg-white border border-slate-150 p-2.5 rounded-lg shadow-xs/30">
                        <strong>Overview Description:</strong> {res.description}
                      </p>
                      <div className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider flex justify-between">
                        <span>Submitted by: {res.uploaderName} ({res.uploaderEmail})</span>
                        <span>Views prior reporting: {res.downloadsCount}</span>
                      </div>
                    </div>
                  ))
                )
              )}
            </div>
          </div>
        </div>

        {/* SIDE BAR statistics visualization widget block */}
        <div className="space-y-6">
          
          {/* Format Breakdown card */}
          <div className="bg-white rounded-xl border border-slate-200/85 p-5 shadow-xs">
            <h3 className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-4">
              📈 Study Resources Format Ratio
            </h3>
            <div className="space-y-4">
              {/* PDF percentage bar */}
              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                  <span>PDF Publications (.pdf)</span>
                  <span className="text-slate-800">{typeCounts.pdf} files</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-blue-600 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${resources.length ? (typeCounts.pdf / resources.length) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Note percentage bar */}
              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                  <span>Structured Notes Text (Markdown)</span>
                  <span className="text-slate-800">{typeCounts.note} files</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-amber-550 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${resources.length ? (typeCounts.note / resources.length) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Web link ratio bar */}
              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600 mb-1">
                  <span>Digital URLs & Links</span>
                  <span className="text-slate-800">{typeCounts.link} files</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${resources.length ? (typeCounts.link / resources.length) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Download distribution metrics card */}
          <div className="bg-white rounded-xl border border-slate-200/85 p-5 shadow-xs">
            <h3 className="text-[10px] font-bold tracking-widest text-slate-400 uppercase mb-4">
              🎓 Traffic metrics by subject
            </h3>
            <div className="divide-y divide-slate-100">
              {subjectStats.slice(0, 5).map((stat, idx) => (
                <div key={stat.subject} className="py-2.5 flex items-center justify-between text-xs font-bold">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 text-[10px] flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <span className="text-slate-750 truncate text-[11px]">{stat.subject}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-slate-800">{stat.downloads} Views</span>
                    <span className="block text-[9px] text-slate-400 leading-none mt-0.5">{stat.count} materials</span>
                  </div>
                </div>
              ))}
              {subjectStats.length === 0 && (
                <div className="text-center p-4 text-xs text-slate-400">
                  No stats available yet.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
