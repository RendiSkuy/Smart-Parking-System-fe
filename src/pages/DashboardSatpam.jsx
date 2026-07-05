import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LayoutDashboard,
  History,
  Settings,
  Database,
  Search,
  RefreshCw,
  User,
  Clock,
  ShieldAlert,
  HelpCircle,
  X,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

export default function DashboardSatpam() {
  // State variables
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Satpam config
  const [satpamUserId, setSatpamUserId] = useState('satpam-1'); // Default seeded Satpam ID
  const [apiUrlBase] = useState('http://localhost:5000/api/parking');
  
  // Modal details
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [activeLog, setActiveLog] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [modalError, setModalError] = useState(null);

  // Manual Scan processing
  const [manualSlotCode, setManualSlotCode] = useState('');

  // Sidebar navigation active state
  const [activeNav, setActiveNav] = useState('dashboard');

  // Fetch all parking slots
  const fetchSlots = async (quiet = false) => {
    if (!quiet) setLoading(true);
    setErrorMessage(null);
    try {
      const response = await axios.get(`${apiUrlBase}/slots`);
      setSlots(response.data);
    } catch (err) {
      console.error("Fetch slots error:", err);
      setErrorMessage("Gagal terhubung ke backend server. Pastikan backend server Anda menyala.");
    } finally {
      if (!quiet) setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
    // Auto refresh every 5 seconds
    const interval = setInterval(() => {
      fetchSlots(true);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Fetch active log detail when a slot is clicked
  const handleSlotClick = async (slot) => {
    if (slot.status !== 'TERISI') {
      // If the slot is empty, we don't open a details modal
      return;
    }
    setSelectedSlot(slot);
    setModalLoading(true);
    setModalError(null);
    setActiveLog(null);
    try {
      const response = await axios.get(`${apiUrlBase}/slots/${slot.id}/active-log`);
      setActiveLog(response.data);
    } catch (err) {
      console.error("Fetch active log error:", err);
      setModalError("Gagal mengambil informasi log mahasiswa untuk slot ini.");
    } finally {
      setModalLoading(false);
    }
  };

  // Perform Force Check-Out
  const handleForceCheckOut = async (slotCode) => {
    setActionLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const response = await axios.post(`${apiUrlBase}/force-check-out`, {
        slot_code: slotCode,
        satpam_user_id: satpamUserId
      });
      
      setSuccessMessage(`Force check-out berhasil untuk slot ${slotCode}!`);
      // Close details modal if open
      setSelectedSlot(null);
      setActiveLog(null);
      // Reload slots list
      await fetchSlots(true);
      
      // Auto clear success message
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err) {
      console.error("Force check-out error:", err);
      const errorMsg = err.response?.data?.error || "Gagal melakukan force check-out.";
      if (selectedSlot) {
        setModalError(errorMsg);
      } else {
        setErrorMessage(errorMsg);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Trigger Database Seeder
  const triggerSeeder = async () => {
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const response = await axios.post(`${apiUrlBase}/seed`);
      setSuccessMessage(response.data.message || "Database seeded successfully!");
      await fetchSlots();
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err) {
      console.error("Seeding failed:", err);
      setErrorMessage("Gagal melakukan seeder database. Hubungkan backend PostgreSQL Anda.");
    } finally {
      setLoading(false);
    }
  };

  // Handle submit manual scan
  const handleManualScanSubmit = (e) => {
    e.preventDefault();
    if (!manualSlotCode.trim()) return;
    handleForceCheckOut(manualSlotCode.trim().toUpperCase());
    setManualSlotCode('');
  };

  // Filter slots based on search query
  const filteredSlots = slots.filter(slot => 
    slot.slot_code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
      
      {/* 1. SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between hidden md:flex">
        <div>
          {/* Sidebar Brand Header */}
          <div className="p-6 border-b border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h1 className="font-bold text-sm leading-tight text-white">POS Penjagaan</h1>
              <p className="text-[10px] text-slate-400">Smart Parking - ULBI</p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveNav('dashboard')}
              className={`w-full py-2.5 px-4 rounded-xl flex items-center gap-3 text-sm font-medium transition-all ${
                activeNav === 'dashboard'
                  ? 'bg-slate-800 text-emerald-400 border border-slate-700/50'
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
              }`}
            >
              <LayoutDashboard size={16} />
              Denah Parkir Real-Time
            </button>
            <button
              onClick={() => setActiveNav('logs')}
              className={`w-full py-2.5 px-4 rounded-xl flex items-center gap-3 text-sm font-medium transition-all ${
                activeNav === 'logs'
                  ? 'bg-slate-800 text-emerald-400 border border-slate-700/50'
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
              }`}
            >
              <History size={16} />
              Riwayat Transaksi
            </button>
            <button
              onClick={() => setActiveNav('settings')}
              className={`w-full py-2.5 px-4 rounded-xl flex items-center gap-3 text-sm font-medium transition-all ${
                activeNav === 'settings'
                  ? 'bg-slate-800 text-emerald-400 border border-slate-700/50'
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
              }`}
            >
              <Settings size={16} />
              Pengaturan Pos
            </button>
          </nav>
        </div>

        {/* Database Quick Utilities */}
        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800/60">
            <h4 className="text-xs font-bold text-slate-400 mb-2 flex items-center gap-1.5">
              <Database size={12} className="text-emerald-500" />
              Developer Tools
            </h4>
            <p className="text-[10px] text-slate-500 mb-3 leading-relaxed">
              Inisialisasi data slot A01-A12 dan akun uji coba mahasiswa ke database PostgreSQL Anda.
            </p>
            <button
              onClick={triggerSeeder}
              disabled={loading}
              className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-emerald-600/10"
            >
              <Database size={12} />
              Seed Mock Data
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN DASHBOARD CONTENT AREA */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="h-16 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between gap-4">
          {/* Header Search Field */}
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Cari kode slot parkir (Contoh: A03)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl pl-10 pr-4 py-2 text-xs text-white outline-none transition-all placeholder-slate-500"
            />
          </div>

          {/* Manual Card Scanner Simulation */}
          <form onSubmit={handleManualScanSubmit} className="flex items-center gap-2">
            <label className="text-xs text-slate-400 font-medium hidden lg:inline">
              Scan Fisik Pos:
            </label>
            <input
              type="text"
              placeholder="Slot Code (Contoh: A03)"
              value={manualSlotCode}
              onChange={(e) => setManualSlotCode(e.target.value)}
              className="bg-slate-950 border border-slate-850 focus:border-red-500 rounded-xl px-3 py-2 text-xs text-white outline-none w-36 uppercase font-semibold"
            />
            <button
              type="submit"
              className="bg-red-600 hover:bg-red-500 py-2 px-3 text-xs text-white font-semibold rounded-xl transition-all shadow-md active:scale-95"
            >
              Force Out
            </button>
          </form>

          {/* Quick Refresh Status */}
          <button
            onClick={() => fetchSlots()}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-white bg-slate-950 border border-slate-850 hover:border-slate-700 rounded-xl transition-all disabled:opacity-50"
            title="Refresh Manual"
          >
            <RefreshCw size={14} className={loading ? "animate-spin text-emerald-400" : ""} />
          </button>
        </header>

        {/* Dynamic Nav views */}
        <div className="p-6 space-y-6">
          {/* Notification Banners */}
          {errorMessage && (
            <div className="bg-red-950/40 border border-red-500/30 text-red-200 rounded-2xl p-4 flex gap-3 text-xs">
              <AlertTriangle size={18} className="text-red-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Eror Operasional:</span>
                <p className="text-red-300/80 mt-1">{errorMessage}</p>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 rounded-2xl p-4 flex gap-3 text-xs">
              <Clock size={18} className="text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Operasi Sukses:</span>
                <p className="text-emerald-300/80 mt-1">{successMessage}</p>
              </div>
            </div>
          )}

          {activeNav === 'dashboard' && (
            <>
              {/* Dashboard Meta Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Total Kapasitas</span>
                  <span className="text-3xl font-extrabold text-white mt-2 block">{slots.length}</span>
                  <span className="text-[10px] text-slate-500 block mt-1">Slot terdaftar dalam database</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Tersedia (KOSONG)</span>
                  <span className="text-3xl font-extrabold text-emerald-400 mt-2 block">
                    {slots.filter(s => s.status === 'KOSONG').length}
                  </span>
                  <span className="text-[10px] text-emerald-500/80 block mt-1">Siap ditempati kendaraan</span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
                  <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Terisi (TERISI)</span>
                  <span className="text-3xl font-extrabold text-red-400 mt-2 block">
                    {slots.filter(s => s.status === 'TERISI').length}
                  </span>
                  <span className="text-[10px] text-red-500/80 block mt-1">Menunggu pembayaran/check-out</span>
                </div>
              </div>

              {/* Real-time Parking Grid Map */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                  <div>
                    <h3 className="font-bold text-white text-md">Visualisasi Denah Slot Parkir</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Klik pada slot parkir berwarna merah untuk melihat rincian mahasiswa dan melakukan paksa keluar (Force Out).
                    </p>
                  </div>
                  {/* Legend */}
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/40"></span>
                      <span className="text-emerald-400">Kosong</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-red-500/20 border border-red-500/40"></span>
                      <span className="text-red-400">Terisi</span>
                    </div>
                  </div>
                </div>

                {/* Slots Grid */}
                {loading && slots.length === 0 ? (
                  <div className="py-16 text-center text-slate-500 text-sm">
                    <RefreshCw className="animate-spin inline-block mr-2 text-emerald-500" size={18} />
                    Menghubungi database server...
                  </div>
                ) : filteredSlots.length === 0 ? (
                  <div className="py-16 text-center text-slate-500 text-sm flex flex-col items-center gap-2">
                    <HelpCircle size={24} className="text-slate-600" />
                    <span>Tidak ada slot parkir yang cocok atau database belum terisi.</span>
                    <button 
                      onClick={triggerSeeder}
                      className="mt-3 py-1.5 px-4 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 font-bold border border-emerald-500/20 rounded-xl text-xs transition-colors"
                    >
                      Inisialisasi Database
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {filteredSlots.map((slot) => {
                      const isOccupied = slot.status === 'TERISI';
                      return (
                        <button
                          key={slot.id}
                          onClick={() => handleSlotClick(slot)}
                          className={`aspect-video p-4 rounded-2xl flex flex-col justify-between text-left transition-all duration-300 relative overflow-hidden group border ${
                            isOccupied
                              ? 'bg-red-950/20 hover:bg-red-950/40 border-red-500/40 hover:border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.05)] cursor-pointer'
                              : 'bg-emerald-950/10 hover:bg-emerald-950/20 border-emerald-500/20 hover:border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.02)] cursor-default'
                          }`}
                        >
                          {/* Inner glowing details */}
                          <div className={`absolute top-0 right-0 w-8 h-8 rounded-full blur-md opacity-30 ${
                            isOccupied ? 'bg-red-500' : 'bg-emerald-500'
                          }`}></div>

                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-lg text-white">
                              {slot.slot_code}
                            </span>
                            <span className={`text-[8px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border ${
                              isOccupied
                                ? 'bg-red-950/60 border-red-500/30 text-red-400 animate-pulse'
                                : 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400'
                            }`}>
                              {slot.status}
                            </span>
                          </div>

                          <div className="mt-3 text-[10px] text-slate-500 font-mono">
                            {isOccupied ? (
                              <span className="text-red-400/80 group-hover:underline">Detail Log &rarr;</span>
                            ) : (
                              <span>Tersedia</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {activeNav === 'logs' && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                <div>
                  <h3 className="font-bold text-white text-md flex items-center gap-2">
                    <FileSpreadsheet size={18} className="text-emerald-400" />
                    Riwayat Pencatatan Slot
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Halaman log pencatatan transaksi parkir yang dikirim melalui device mobile mahasiswa maupun paksa keluar dari Pos Penjagaan.
                  </p>
                </div>
              </div>
              <div className="py-12 text-center text-slate-500 text-sm">
                Fitur log historis lengkap sedang dalam tahap sinkronisasi dengan database utama.
              </div>
            </div>
          )}

          {activeNav === 'settings' && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl">
              <h3 className="font-bold text-white text-md border-b border-slate-800 pb-4 mb-6">
                Pengaturan Pos Penjagaan
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 tracking-wide uppercase block mb-1">
                    Petugas Satpam Aktif (User ID)
                  </label>
                  <input
                    type="text"
                    value={satpamUserId}
                    onChange={(e) => setSatpamUserId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
                  />
                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                    User ID ini harus terdaftar di tabel User database PostgreSQL dengan role SATPAM untuk memproses transaksi Force Check-Out.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* 3. ACTIVE SLOT DETAIL MODAL (POP-UP) */}
      {selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
            {/* Header decor */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 to-indigo-600"></div>

            {/* Close Button */}
            <button
              onClick={() => { setSelectedSlot(null); setActiveLog(null); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              Slot {selectedSlot.slot_code} - Informasi Check-In
            </h3>
            <p className="text-xs text-slate-400 border-b border-slate-800 pb-4 mb-4">
              Rincian data mahasiswa yang menempati slot parkir ini secara real-time.
            </p>

            {modalLoading ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                <RefreshCw className="animate-spin inline-block mr-2 text-red-500" size={16} />
                Memuat data log mahasiswa...
              </div>
            ) : modalError ? (
              <div className="py-6 text-center text-red-400 text-xs">
                <AlertTriangle className="inline-block mb-2" size={24} />
                <p>{modalError}</p>
                <button
                  onClick={() => handleSlotClick(selectedSlot)}
                  className="mt-3 text-[10px] text-slate-400 underline hover:text-white"
                >
                  Coba lagi
                </button>
              </div>
            ) : activeLog ? (
              <div className="space-y-4">
                {/* User Info card */}
                <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 space-y-3">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400 shrink-0">
                      <User size={18} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase font-bold tracking-wide text-slate-500 block">Identitas Mahasiswa</span>
                      <span className="text-sm font-bold text-white block truncate">{activeLog.user.nama}</span>
                      <span className="text-xs font-mono text-slate-400 block mt-0.5">NIM: {activeLog.user.nim_atau_nidn}</span>
                    </div>
                  </div>
                </div>

                {/* Log Time card */}
                <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-4 space-y-3">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center text-amber-400 shrink-0">
                      <Clock size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wide text-slate-500 block">Waktu Check-In</span>
                      <span className="text-sm font-semibold text-white block">
                        {new Date(activeLog.check_in_time).toLocaleDateString()} - {new Date(activeLog.check_in_time).toLocaleTimeString()}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        Log ID: <span className="font-mono text-slate-500">{activeLog.id}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Caution Panel */}
                <div className="bg-red-950/20 border border-red-500/20 rounded-2xl p-4 flex gap-3 text-xs leading-normal">
                  <AlertTriangle className="text-red-400 shrink-0 mt-0.5 animate-bounce" size={16} />
                  <div className="text-red-200">
                    <span className="font-bold block">SOP Kelalaian Mahasiswa</span>
                    Tombol Force Check-Out digunakan jika mahasiswa teledor atau lupa melakukan scan keluar sebelum meninggalkan area parkir.
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex gap-3">
                  <button
                    onClick={() => { setSelectedSlot(null); setActiveLog(null); }}
                    className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-750 text-white font-semibold rounded-xl text-xs transition-colors"
                  >
                    Tutup
                  </button>
                  <button
                    onClick={() => handleForceCheckOut(selectedSlot.slot_code)}
                    disabled={actionLoading}
                    className="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-red-600/10 disabled:opacity-50"
                  >
                    {actionLoading ? 'Mengeksekusi...' : 'Force Check-Out'}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
