import React from 'react';
import FileUpload from './FileUpload';
import { BookOpen, FileText, CheckCircle } from 'lucide-react';

const Sidebar = ({ onUploadSuccess }) => {
  return (
    <aside className="w-80 bg-zinc-950 border-r border-zinc-800 flex flex-col h-full flex-shrink-0">
      {/* File Ingestion */}
      <div className="p-6 border-b border-zinc-850">
        <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Ingest Policies</h2>
        <FileUpload onUploadSuccess={onUploadSuccess} />
      </div>
      
      {/* Information Panel */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div>
          <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Capabilities</h2>
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="bg-zinc-905 p-1.5 h-fit rounded-lg border border-zinc-800">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <div className="text-sm">
                <h3 className="font-semibold text-zinc-200">Semantic Search</h3>
                <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">FastAPI queries Qdrant index using OpenAI Embeddings.</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <div className="bg-zinc-905 p-1.5 h-fit rounded-lg border border-zinc-800">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div className="text-sm">
                <h3 className="font-semibold text-zinc-200">Page-Level Citations</h3>
                <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">Every retrieved answer links directly back to PDF source pages.</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <div className="bg-zinc-905 p-1.5 h-fit rounded-lg border border-zinc-800">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
              <div className="text-sm">
                <h3 className="font-semibold text-zinc-200">Secure Sessions</h3>
                <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">Uploads and vector additions require verified session JWT tokens.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
