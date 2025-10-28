import { Menu, RefreshCw, FileSpreadsheet, ChartLine, Image as ImageIcon, FileText } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const Header = () => {
  const { sidebarOpen, setSidebarOpen, reset, file, activeView } = useApp();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors lg:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5 text-gray-700" />
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              {activeView === 'dashboard' ? (
                <ChartLine className="w-5 h-5 text-white" />
              ) : activeView === 'excel' ? (
                <FileSpreadsheet className="w-5 h-5 text-white" />
              ) : activeView === 'imageTools' ? (
                <ImageIcon className="w-5 h-5 text-white" />
              ) : activeView === 'pdfToPng' ? (
                <FileText className="w-5 h-5 text-white" />
              ) : (
                <ImageIcon className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                {activeView === 'dashboard' ? 'Dashboard' : activeView === 'excel' ? 'Excel to JSON' : activeView === 'imageTools' ? 'เครื่องมือแก้ไขรูป' : activeView === 'pdfToPng' ? 'PDF to PNG' : 'เครื่องมือแก้ไขรูป'}
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">
                {activeView === 'dashboard' ? 'Today overview' : activeView === 'excel' ? 'High-performance converter' : activeView === 'imageTools' ? 'อัปโหลด • ตัดภาพ • ปรับขนาด ' : activeView === 'pdfToPng' ? 'Convert PDF to PNG and PNG to PDF' : 'อัปโหลด • ตัดภาพ • ปรับขนาด '}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeView !== 'dashboard' && file && (
            <button
              onClick={reset}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Reset application"
            >
              <RefreshCw className="w-4 h-4" />
              Reset
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
