import React, { useState, useEffect } from 'react';
import { agentService } from '../services/api';
import { RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';

const AuditLogsView = ({ refreshTrigger }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await agentService.getAuditLogs();
      setLogs(response);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [refreshTrigger]);

  const formatTime = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="w-80 bg-zinc-950 border-l border-zinc-800 flex flex-col h-full flex-shrink-0">
      {/* Header */}
      <div className="p-6 border-b border-zinc-850 flex items-center justify-between">
        <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Audit Event Stream</h2>
        <button
          onClick={fetchLogs}
          disabled={loading}
          className="text-zinc-400 hover:text-white transition-all p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 active:scale-95"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Log Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {logs.length === 0 ? (
          <div className="text-center py-12 text-zinc-550 text-xs font-medium leading-relaxed max-w-[180px] mx-auto">
            No transitions recorded. Ask questions to capture agent state audits.
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 transition-colors rounded-xl p-3.5 space-y-2 text-xs"
            >
              <div className="flex justify-between items-center">
                <span className="font-bold text-zinc-200 truncate pr-2">{log.action}</span>
                <span className="text-[10px] text-zinc-500 font-semibold flex-shrink-0">{formatTime(log.timestamp)}</span>
              </div>

              <div className="flex justify-between items-center text-zinc-450">
                <span className="flex items-center gap-1 font-medium">
                  User: <span className="text-zinc-350 font-bold">{log.username}</span>
                </span>
                {log.agent && (
                  <span className="bg-white/10 border border-zinc-750 px-2 py-0.5 rounded text-[9px] text-white font-bold">
                    {log.agent}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-850">
                <span className="text-[9px] text-zinc-500 font-medium">ID: {log.id.slice(0, 8)}</span>
                <span className="flex items-center gap-1 font-bold">
                  {log.status === 'success' ? (
                    <span className="text-white flex items-center gap-1 text-[10px]">
                      <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" /> Approved
                    </span>
                  ) : log.status === 'escalated' ? (
                    <span className="text-zinc-400 flex items-center gap-1 text-[10px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-zinc-500" /> Escalated
                    </span>
                  ) : (
                    <span className="text-zinc-500 flex items-center gap-1 text-[10px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-zinc-600" /> Flagged
                    </span>
                  )}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AuditLogsView;
