import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import SubmitReport from './pages/SubmitReport';
import UserDashboard from './pages/UserDashboard';
import HandlerDashboard from './pages/HandlerDashboard';
import RoutingDashboard from './pages/RoutingDashboard';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import DFASimulator from './pages/DFASimulator';
import DispatchSimulator from './pages/DispatchSimulator';
import TestSuiteRunner from './pages/TestSuiteRunner';
import TrackReport from './pages/TrackReport';

function MainApp() {
  const [activeTab, setActiveTab] = useState('submit');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTrackId, setSelectedTrackId] = useState(null);

  function handleNavigateToTrack(trackingId) {
    setSelectedTrackId(trackingId);
    setActiveTab('track');
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex-1 flex">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            if (tab !== 'track') setSelectedTrackId(null);
          }}
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {activeTab === 'submit' && (
            <SubmitReport onNavigateToTrack={handleNavigateToTrack} />
          )}

          {activeTab === 'user-dashboard' && (
            <UserDashboard onSelectReportToTrack={handleNavigateToTrack} />
          )}

          {activeTab === 'handler-dashboard' && (
            <HandlerDashboard />
          )}

          {activeTab === 'routing-dashboard' && (
            <RoutingDashboard />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard />
          )}

          {activeTab === 'dfa-simulator' && (
            <DFASimulator />
          )}

          {activeTab === 'dispatch-simulator' && (
            <DispatchSimulator />
          )}

          {activeTab === 'test-suite' && (
            <TestSuiteRunner />
          )}

          {activeTab === 'track' && (
            <TrackReport initialTrackingId={selectedTrackId} />
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

