import React, { useState } from 'react'
import ScannerComponent from './components/ScannerComponent'
import DashboardSatpam from './pages/DashboardSatpam'
import { QrCode, ShieldAlert } from 'lucide-react'
import './App.css'

function App() {
  const [view, setView] = useState('student'); // 'student' or 'satpam'

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* 1. VIEW SWITCHER NAVIGATION BAR (Hidden during active mobile camera scanning) */}
      <header className="hide-on-scan bg-slate-900 border-b border-slate-800 py-3 px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
            SP
          </div>
          <span className="font-bold text-sm text-slate-100 tracking-wide hidden sm:inline">
            Smart Parking System
          </span>
        </div>

        {/* Navigation toggles */}
        <div className="flex gap-2">
          <button
            onClick={() => setView('student')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              view === 'student'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <QrCode size={14} />
            Student App
          </button>
          <button
            onClick={() => setView('satpam')}
            className={`py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              view === 'satpam'
                ? 'bg-emerald-600 text-slate-950 shadow-md'
                : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert size={14} />
            Satpam Dashboard
          </button>
        </div>
      </header>

      {/* 2. BODY CONTENT AREA */}
      <div className="flex-1 flex flex-col justify-center">
        {view === 'student' ? (
          <div className="py-12 flex items-center justify-center relative flex-1">
            {/* Visual background details */}
            <div className="absolute top-[10%] left-[10%] w-[40%] h-[40%] bg-violet-900/10 rounded-full blur-[120px] pointer-events-none hide-on-scan"></div>
            <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none hide-on-scan"></div>

            <div className="w-full max-w-md relative z-10 px-4">
              <ScannerComponent />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col">
            <DashboardSatpam />
          </div>
        )}
      </div>
    </div>
  )
}

export default App
