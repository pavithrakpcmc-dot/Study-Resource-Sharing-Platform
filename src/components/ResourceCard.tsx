/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  FilePlus, FileText, Link as LinkIcon, Download, 
  Eye, Flag, Trash2, Calendar, FileType, Edit, Star 
} from 'lucide-react';
import { Resource, User } from '../types';

interface ResourceCardProps {
  resource: Resource;
  currentUser: User | null;
  onOpen: (res: Resource) => void;
  onDownload: (res: Resource) => void;
  onFlag: (res: Resource) => void;
  onDeleteAdmin?: (id: string) => void;
  onEdit?: (res: Resource) => void;
  onDeleteOwner?: (id: string) => void;
  isBookmarked?: boolean;
  onToggleBookmark?: (id: string) => void;
}

export default function ResourceCard({
  resource,
  currentUser,
  onOpen,
  onDownload,
  onFlag,
  onDeleteAdmin,
  onEdit,
  onDeleteOwner,
  isBookmarked = false,
  onToggleBookmark
}: ResourceCardProps) {
  
  // Custom theme colors based on Subject for visual rhythmic excitement
  const getSubjectColorSet = (sub: string) => {
    const s = sub.toLowerCase();
    if (s.includes('computer') || s.includes('code') || s.includes('programming')) {
      return {
        bg: 'bg-blue-50 text-blue-700 border-blue-100',
        dot: 'bg-blue-500',
        gradient: 'from-blue-500/5 to-cyan-500/5'
      };
    }
    if (s.includes('math') || s.includes('calc') || s.includes('algebra')) {
      return {
        bg: 'bg-sky-50 text-sky-700 border-sky-100',
        dot: 'bg-sky-500',
        gradient: 'from-sky-500/5 to-blue-500/5'
      };
    }
    if (s.includes('physic') || s.includes('quantum') || s.includes('mechanic')) {
      return {
        bg: 'bg-amber-50 text-amber-850 border-amber-100',
        dot: 'bg-amber-500',
        gradient: 'from-amber-500/5 to-orange-500/5'
      };
    }
    if (s.includes('chem') || s.includes('bond') || s.includes('periodic')) {
      return {
        bg: 'bg-teal-50 text-teal-700 border-teal-100',
        dot: 'bg-teal-500',
        gradient: 'from-teal-500/5 to-emerald-500/5'
      };
    }
    if (s.includes('biolog') || s.includes('cell') || s.includes('gene')) {
      return {
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        dot: 'bg-emerald-500',
        gradient: 'from-emerald-500/5 to-teal-500/5'
      };
    }
    // Default fallback study materials color
    return {
      bg: 'bg-slate-50 text-slate-700 border-slate-200',
      dot: 'bg-slate-500',
      gradient: 'from-slate-500/5 to-neutral-500/5'
    };
  };

  const colors = getSubjectColorSet(resource.subject);

  const formatDate = (isoStr: string) => {
    return new Date(isoStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div 
      className={`relative flex flex-col justify-between bg-white rounded-xl border border-slate-200/90 hover:border-blue-400 shadow-xs hover:shadow-xs transition-all duration-300 group`}
    >
      {/* Decorative colored top block */}
      <div className={`p-4 bg-gradient-to-br ${colors.gradient} flex-grow`}>
        <div className="flex justify-between items-start mb-3">
          {/* Format indicator badge */}
          <span className="flex items-center gap-1 text-[10px] font-bold tracking-wide uppercase px-2 py-0.5 rounded bg-white shadow-xs ring-1 ring-slate-150 text-slate-600">
            {resource.type === 'pdf' ? (
              <>
                <FileType className="w-3.5 h-3.5 text-red-500" />
                <span>PDF Document</span>
              </>
            ) : resource.type === 'note' ? (
              <>
                <FileText className="w-3.5 h-3.5 text-violet-500" />
                <span>Lecture Notes</span>
              </>
            ) : (
              <>
                <LinkIcon className="w-3.5 h-3.5 text-sky-500" />
                <span>Reference Link</span>
              </>
            )}
          </span>

          <div className="flex items-center gap-1.5 ml-2">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark(resource.id);
                }}
                className={`p-1 rounded-md border focus:outline-none transition-all cursor-pointer ${
                  isBookmarked 
                    ? 'bg-amber-100 border-amber-200 text-amber-600' 
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
                }`}
                title={isBookmarked ? "Remove Bookmark" : "Add to Study Bookmarks"}
              >
                <Star className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
              </button>
            )}
            {/* Subject tag */}
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors ${colors.bg}`}>
              {resource.subject}
            </span>
          </div>
        </div>

        {/* Title & Description */}
        <h3 
          onClick={() => onOpen(resource)}
          className="text-sm font-bold text-slate-900 group-hover:text-blue-600 cursor-pointer line-clamp-2 leading-snug transition-colors pr-2"
        >
          {resource.title}
        </h3>
        
        <p className="text-xs text-slate-500 font-medium mt-1.5 line-clamp-3 leading-relaxed mb-3">
          {resource.description}
        </p>
      </div>

      {/* Footer metadata information of card */}
      <div className="p-4 bg-slate-50 border-t border-slate-200/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6.5 h-6.5 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-700 font-bold text-xs uppercase shadow-xs shrink-0">
              {resource.uploaderName.charAt(0)}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-bold text-slate-800 truncate max-w-[125px]">
                {resource.uploaderName}
              </span>
              <span className="text-[9px] text-slate-400 font-medium flex items-center gap-0.5">
                <Calendar className="w-2.5 h-2.5" />
                {formatDate(resource.createdAt)}
              </span>
            </div>
          </div>

          {/* Download metrics counter */}
          <div className="text-right flex flex-col justify-end text-slate-505 shrink-0">
            <span className="text-xs font-bold text-slate-800 block leading-tight">
              {resource.downloadsCount}
            </span>
            <span className="text-[9px] text-slate-400 font-bold tracking-wider uppercase block leading-none">
              Views
            </span>
          </div>
        </div>

        {/* Interactive primary action items */}
        <div className="flex gap-2 border-t border-slate-200/60 pt-3">
          <button
            onClick={() => onOpen(resource)}
            className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold uppercase tracking-wide rounded-lg shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Open
          </button>

          {resource.type !== 'link' && (
            <button
              onClick={() => onDownload(resource)}
              title="Download to computer"
              className="px-2.5 py-1.5 bg-white hover:bg-blue-50 border border-slate-200 text-slate-650 hover:text-blue-600 rounded-lg flex items-center justify-center transition-all cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Student flag button */}
          <button
            onClick={() => onFlag(resource)}
            title="Flag inappropriate or outdated resource"
            className="px-2.5 py-1.5 bg-white hover:bg-red-50 border border-slate-200 text-slate-650 hover:text-red-600 hover:border-red-200 rounded-lg flex items-center justify-center transition-all cursor-pointer shadow-xs"
          >
            <Flag className="w-3.5 h-3.5" />
          </button>

          {/* Edit own resource */}
          {currentUser && (currentUser.id === resource.uploaderId || currentUser.role === 'admin') && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(resource)}
              title="Edit study material"
              className="px-2.5 py-1.5 bg-white hover:bg-indigo-50 border border-slate-200 text-slate-650 hover:text-indigo-650 hover:border-indigo-200 rounded-lg flex items-center justify-center transition-all cursor-pointer shadow-xs"
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Owner delete actions */}
          {currentUser && currentUser.id === resource.uploaderId && currentUser.role !== 'admin' && onDeleteOwner && (
            <button
              type="button"
              onClick={() => onDeleteOwner(resource.id)}
              title="Delete your uploaded resource"
              className="px-2.5 py-1.5 bg-white hover:bg-red-50 border border-slate-200 text-red-600 hover:border-red-200 rounded-lg flex items-center justify-center transition-all cursor-pointer shadow-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Admin delete actions */}
          {onDeleteAdmin && currentUser?.role === 'admin' && (
            <button
              onClick={() => onDeleteAdmin(resource.id)}
              title="Faculty Override: Delete Resource"
              className="px-2.5 py-1.5 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-slate-200 hover:border-red-600 rounded-lg flex items-center justify-center transition-all cursor-pointer shadow-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
