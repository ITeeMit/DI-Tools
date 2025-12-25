import { Settings, X, CheckSquare, AlignLeft, LayoutDashboard, FileSpreadsheet, ChevronLeft, ChevronRight, Image as ImageIcon, FileText } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const Sidebar = () => {
  const { sidebarOpen, setSidebarOpen, options, updateOptions, activeView, setActiveView, sidebarCollapsed, setSidebarCollapsed } = useApp();

  const handleToggle = (key) => {
    updateOptions({ [key]: !options[key] });
  };

  return (
    <>
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50 bg-white border-r border-gray-200
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          flex flex-col
          w-72 ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-72'}
        `}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary-600" />
            <h2 className={`text-lg font-semibold text-gray-900 ${sidebarCollapsed ? 'hidden lg:block lg:sr-only' : ''}`}>Menu</h2>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-lg hover:bg-gray-100"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden lg:flex items-center p-1 rounded-lg hover:bg-gray-100"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-gray-500" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 border-b border-gray-200 space-y-2">
          <button
            onClick={() => { setActiveView('dashboard'); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${activeView === 'dashboard' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className={`${sidebarCollapsed ? 'hidden' : 'inline'}`}>Dashboard</span>
          </button>
          <button
            onClick={() => { setActiveView('excel'); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${activeView === 'excel' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className={`${sidebarCollapsed ? 'hidden' : 'inline'}`}>Excel to JSON</span>
          </button>
          <button
            onClick={() => { setActiveView('imageTools'); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${activeView === 'imageTools' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            <ImageIcon className="w-4 h-4" />
            <span className={`${sidebarCollapsed ? 'hidden' : 'inline'}`}>เครื่องมือแก้ไขรูป</span>
          </button>
          <button
            onClick={() => { setActiveView('pdfToPng'); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${activeView === 'pdfToPng' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            <FileText className="w-4 h-4" />
            <span className={`${sidebarCollapsed ? 'hidden' : 'inline'}`}>PDF to PNG</span>
          </button>
          <button
            onClick={() => { setActiveView('svgToPng'); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${activeView === 'svgToPng' ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            <ImageIcon className="w-4 h-4" />
            <span className={`${sidebarCollapsed ? 'hidden' : 'inline'}`}>SVG to PNG</span>
          </button>
        </nav>

        {/* Sidebar Content: keep simple message; options moved to main page */}
        <div className={`flex-1 overflow-y-auto p-4 space-y-6 ${sidebarCollapsed ? 'hidden lg:block lg:sr-only' : ''}`}>
          <div className="text-sm text-gray-600">
            เลือกเมนูจากด้านบนเพื่อดูข้อมูลหรือใช้งานเครื่องมือ
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
