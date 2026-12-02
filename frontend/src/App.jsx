import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ChatWorkspace from './components/ChatWorkspace';
import FileUploadModal from './components/FileUploadModal';
import AuthModal from './components/AuthModal';
import AdminModal from './components/AdminModal';
import { checkHealth, fetchDocuments, getCurrentUser, logoutUser } from './services/api';

export default function App() {
  const [isConnected, setIsConnected] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [loadingDocs, setLoadingDocs] = useState(true);

  // Responsive Sidebar state (default open on desktop, closed on mobile)
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth >= 768;
  });

  // Authentication state
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  // Admin Console state
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadInitialData = useCallback(async () => {
    setLoadingDocs(true);
    try {
      const health = await checkHealth();
      setIsConnected(!!health);

      const user = await getCurrentUser();
      setCurrentUser(user);

      if (user) {
        const docs = await fetchDocuments();
        setDocuments(docs || []);
      } else {
        setDocuments([]);
      }
    } catch (err) {
      console.warn('Initial data load warning:', err);
      setIsConnected(false);
    } finally {
      setLoadingDocs(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();

    const interval = setInterval(async () => {
      const health = await checkHealth();
      setIsConnected(!!health);
    }, 10000);

    return () => clearInterval(interval);
  }, [loadInitialData]);

  const handleUploadSuccess = async () => {
    await loadInitialData();
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setDocuments([]);
    setSelectedDoc(null);
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    loadInitialData();
  };

  const handleToggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  return (
    <div className="app-container">
      <Navbar
        isConnected={isConnected}
        docCount={documents.length}
        onOpenUpload={() => setIsUploadOpen(true)}
        onRefreshDocs={loadInitialData}
        selectedDoc={selectedDoc}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        onOpenAdmin={() => setIsAdminOpen(true)}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={handleToggleSidebar}
      />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
        <Sidebar
          documents={documents}
          selectedDoc={selectedDoc}
          onSelectDoc={(doc) => {
            setSelectedDoc(doc);
            if (window.innerWidth < 768) {
              setIsSidebarOpen(false);
            }
          }}
          onOpenUpload={() => setIsUploadOpen(true)}
          loading={loadingDocs}
          currentUser={currentUser}
          onRefreshDocs={loadInitialData}
          onUploadSuccess={handleUploadSuccess}
          onRequireAuth={() => handleOpenAuth('login')}
          isOpen={isSidebarOpen}
          onCloseSidebar={() => setIsSidebarOpen(false)}
        />

        <ChatWorkspace
          selectedDoc={selectedDoc}
          onClearFilter={() => setSelectedDoc(null)}
          documents={documents}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          currentUser={currentUser}
          onOpenAuth={handleOpenAuth}
        />
      </div>

      <FileUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={handleUploadSuccess}
        currentUser={currentUser}
        onRequireAuth={() => handleOpenAuth('login')}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialMode={authMode}
      />

      <AdminModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        documents={documents}
        currentUser={currentUser}
        onRefreshDocs={loadInitialData}
      />
    </div>
  );
}
