import React, { useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import AuditLogsView from '../components/AuditLogsView';

const Dashboard = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerAuditRefresh = () => {
    // Increments state counter to force child event stream refetches
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 overflow-hidden">
      {/* Top Header */}
      <Header />
      
      {/* Main Workspace Panels */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Policy Ingestion */}
        <Sidebar onUploadSuccess={triggerAuditRefresh} />
        
        {/* Center Panel: Multi-Agent Chat Console */}
        <ChatWindow onQueryExecuted={triggerAuditRefresh} />
        
        {/* Right Side: Event Stream Tracker */}
        <AuditLogsView refreshTrigger={refreshTrigger} />
      </div>
    </div>
  );
};

export default Dashboard;
