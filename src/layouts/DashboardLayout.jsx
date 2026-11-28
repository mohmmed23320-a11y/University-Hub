
import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

function DashboardLayout({ children }) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => {
    setIsOpen(prev => !prev);
  };

  const closeSidebar = () => {
    setIsOpen(false);
  };

  return (
    <div className="app-layout">

      <Sidebar
        isOpen={isOpen}
        onClose={closeSidebar}
      />

      <div className="main-content">

        <Navbar
          onToggleSidebar={toggleSidebar}
        />

        <main className="page-content">
          {children}
        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;
