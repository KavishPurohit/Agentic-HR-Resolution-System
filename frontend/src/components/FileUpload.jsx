import React, { useState, useRef } from 'react';
import { agentService } from '../services/api';
import { Upload, File, CheckCircle, AlertCircle, Loader } from 'lucide-react';

const FileUpload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | uploading | success | error
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setStatus('error');
        setErrorMsg('Only PDF files are supported.');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setStatus('idle');
      setErrorMsg('');
      setProgress(0);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setStatus('uploading');
    setProgress(0);
    
    try {
      const result = await agentService.uploadDocument(file, (percent) => {
        setProgress(percent);
      });
      setStatus('success');
      setFile(null);
      if (onUploadSuccess) {
        onUploadSuccess(result);
      }
      
      // Auto clear success message after 4 seconds
      setTimeout(() => {
        setStatus('idle');
      }, 4000);
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.response?.data?.detail || 'Upload failed. Please try again.');
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-4">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".pdf"
        className="hidden"
      />
      
      {/* File Ingestion Drop Area */}
      {!file ? (
        <div
          onClick={triggerFileInput}
          className="border-2 border-dashed border-zinc-850 hover:border-zinc-600 hover:bg-zinc-850/20 cursor-pointer rounded-xl p-6 text-center transition-all duration-200 flex flex-col items-center justify-center gap-2 group"
        >
          <Upload className="w-8 h-8 text-zinc-550 group-hover:text-white transition-colors duration-200" />
          <span className="text-sm font-semibold text-zinc-300 group-hover:text-white">
            Upload PDF Document
          </span>
          <span className="text-xs text-zinc-500 font-medium">Click to select files</span>
        </div>
      ) : (
        <div className="bg-zinc-850/80 border border-zinc-800 rounded-xl p-3 flex items-center justify-between gap-3 shadow-inner">
          <div className="flex items-center gap-2 overflow-hidden">
            <File className="w-5 h-5 text-white flex-shrink-0" />
            <span className="text-sm font-medium text-zinc-200 truncate">{file.name}</span>
          </div>
          {status !== 'uploading' && (
            <button
              onClick={() => setFile(null)}
              className="text-xs font-semibold text-zinc-400 hover:text-red-400 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      )}

      {/* Uploading progress tracker */}
      {status === 'uploading' && (
        <div className="space-y-2 animate-fade-in">
          <div className="flex justify-between text-xs text-zinc-400 font-semibold">
            <span className="flex items-center gap-1.5">
              <Loader className="w-3.5 h-3.5 animate-spin text-white" />
              Ingesting database...
            </span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-white h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Success Notification */}
      {status === 'success' && (
        <div className="flex items-center gap-2 text-green-400 text-xs bg-green-950/20 border border-green-900/30 p-3 rounded-xl animate-fade-in">
          <CheckCircle className="w-4.5 h-4.5 flex-shrink-0" />
          <span>Document parsed & saved to Qdrant!</span>
        </div>
      )}

      {/* Error Notification */}
      {status === 'error' && (
        <div className="flex items-center gap-2 text-red-400 text-xs bg-red-950/20 border border-red-900/30 p-3 rounded-xl animate-fade-in">
          <AlertCircle className="w-4.5 h-4.5 flex-shrink-0" />
          <span className="truncate">{errorMsg}</span>
        </div>
      )}

      {/* Trigger Button */}
      {file && status !== 'uploading' && (
        <button
          onClick={handleUpload}
          className="w-full py-2.5 bg-white hover:bg-zinc-200 text-black rounded-xl text-sm font-bold transition-all duration-200 shadow-md active:scale-[0.98]"
        >
          Index Document
        </button>
      )}
    </div>
  );
};

export default FileUpload;
