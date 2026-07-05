import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  QrCode, 
  Wifi, 
  User, 
  Server, 
  AlertCircle, 
  CheckCircle2, 
  CameraOff, 
  X, 
  Smartphone,
  Info
} from 'lucide-react';
import { BarcodeScanner } from '@capacitor-community/barcode-scanner';

export default function ScannerComponent() {
  // Input fields state
  const [userId, setUserId] = useState('c6a4a9d-c8af-416c-bf7f-0f3cf8e3a91e'); // Default dummy User ID
  const [backendUrl, setBackendUrl] = useState('http://localhost:5000/api/parking/check-in');
  const [simulateCampusIp, setSimulateCampusIp] = useState(true);

  // Scanner & Request state
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isNative, setIsNative] = useState(false);
  
  // Desktop simulated scan input
  const [mockSlotCode, setMockSlotCode] = useState('A01');
  const [showMockModal, setShowMockModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if running on a native Capacitor platform
    const isCapacitor = typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform();
    setIsNative(!!isCapacitor);
  }, []);

  // Handle barcode scanner lifecycle on unmount
  useEffect(() => {
    return () => {
      if (isScanning && isNative) {
        stopScanning();
      }
    };
  }, [isScanning, isNative]);

  // Request camera permission
  const checkCameraPermission = async () => {
    try {
      const status = await BarcodeScanner.checkPermission({ force: true });
      if (status.granted) {
        return true;
      } else if (status.denied) {
        setErrorMessage("Akses kamera ditolak. Silakan aktifkan izin kamera untuk aplikasi ini di pengaturan perangkat Anda.");
        return false;
      }
      return false;
    } catch (err) {
      console.error("Camera permission check failed:", err);
      setErrorMessage("Gagal memeriksa izin kamera. Pastikan Capacitor berjalan dengan benar.");
      return false;
    }
  };

  // Start scanning QR code
  const startScanning = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setScanResult(null);

    // If running in browser, open mock dialog fallback
    if (!isNative) {
      setShowMockModal(true);
      return;
    }

    const hasPermission = await checkCameraPermission();
    if (!hasPermission) return;

    try {
      // Hides webview background to show camera view behind it
      document.body.classList.add('qr-scanner-active');
      setIsScanning(true);
      await BarcodeScanner.hideBackground();

      const result = await BarcodeScanner.startScan();

      if (result.hasContent) {
        setScanResult(result.content);
        await handleCheckIn(result.content);
      } else {
        setErrorMessage("QR Code tidak mengandung data valid.");
        stopScanning();
      }
    } catch (err) {
      console.error("Scanning failed:", err);
      setErrorMessage("Terjadi kesalahan saat mengaktifkan kamera.");
      stopScanning();
    }
  };

  // Cancel/Stop Scanning
  const stopScanning = async () => {
    document.body.classList.remove('qr-scanner-active');
    setIsScanning(false);
    if (isNative) {
      try {
        await BarcodeScanner.showBackground();
        await BarcodeScanner.stopScan();
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
    }
  };

  // API Check-in handler
  const handleCheckIn = async (slotCode) => {
    setLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    
    // Stop active scanning UI
    await stopScanning();

    try {
      const headers = {
        'Content-Type': 'application/json',
      };
      
      // Inject simulation IP header if requested
      if (simulateCampusIp) {
        headers['X-Forwarded-For'] = '180.252.10.25';
      }

      const response = await axios.post(backendUrl, {
        user_id: userId,
        slot_code: slotCode
      }, { headers });

      setStatusMessage({
        message: response.data.message || "Check-in berhasil!",
        details: response.data.data
      });
    } catch (err) {
      console.error("API error details:", err);
      if (err.response && err.response.data && err.response.data.error) {
        setErrorMessage(err.response.data.error);
      } else {
        setErrorMessage("Gagal menghubungi server. Pastikan URL server benar dan server sedang berjalan.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Desktop simulated scan submit
  const handleMockScanSubmit = (e) => {
    e.preventDefault();
    setShowMockModal(false);
    if (mockSlotCode.trim()) {
      handleCheckIn(mockSlotCode.trim().toUpperCase());
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 flex flex-col items-center">
      {/* 1. NATIVE SCANNING WINDOW OVERLAY */}
      {isScanning && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-transparent p-6 pointer-events-none">
          {/* Target Scanner Border Overlay */}
          <div className="mt-28 flex flex-col items-center">
            <h2 className="text-white text-lg font-semibold tracking-wide drop-shadow-md mb-2">
              Pindai QR Code Kartu Parkir
            </h2>
            <p className="text-gray-200 text-xs text-center drop-shadow px-6 mb-8">
              Posisikan QR Code di belakang kartu Anda dalam kotak pemindaian
            </p>

            <div className="relative w-64 h-64 border-2 border-cyan-400 rounded-2xl flex items-center justify-center overflow-hidden shadow-[0_0_15px_rgba(34,211,238,0.5)]">
              {/* Laser beam line */}
              <div className="absolute left-0 right-0 h-0.5 bg-cyan-400 opacity-85 shadow-[0_0_8px_rgba(34,211,238,1)] scanner-laser"></div>
              
              {/* Corner frames */}
              <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-cyan-400 rounded-tl-lg"></div>
              <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-cyan-400 rounded-tr-lg"></div>
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-cyan-400 rounded-bl-lg"></div>
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-cyan-400 rounded-br-lg"></div>
            </div>
          </div>

          {/* Action button overlay */}
          <button
            onClick={stopScanning}
            className="mb-12 py-3 px-8 bg-red-600/90 active:bg-red-700 hover:bg-red-600 text-white rounded-full font-medium tracking-wide flex items-center gap-2 shadow-lg backdrop-blur-sm pointer-events-auto border border-red-500/30 transition-all duration-200"
          >
            <X size={18} />
            Batal Pemindaian
          </button>
        </div>
      )}

      {/* 2. REGULAR MOBILE APPLICATION UI (Hidden during active scan) */}
      <div className="w-full hide-on-scan bg-slate-800/60 border border-slate-700/50 rounded-3xl p-6 shadow-2xl backdrop-blur-md">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6 text-center border-b border-slate-700/50 pb-4">
          <div className="w-12 h-12 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/20 mb-3 text-white">
            <QrCode size={24} />
          </div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-violet-200 via-slate-100 to-indigo-200 bg-clip-text text-transparent">
            Smart Parking Student Check-In
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Universitas Logistik dan Bisnis Internasional
          </p>
        </div>

        {/* Configurations Panel */}
        <div className="space-y-4 mb-6">
          {/* User ID Form */}
          <div>
            <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase block mb-1.5 flex items-center gap-1.5">
              <User size={12} className="text-violet-400" />
              User ID (NIM / UUID)
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Masukkan NIM atau User ID"
              className="w-full bg-slate-900/50 border border-slate-700 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 transition-all outline-none"
            />
          </div>

          {/* Backend API Endpoint Form */}
          <div>
            <label className="text-xs font-semibold text-slate-400 tracking-wider uppercase block mb-1.5 flex items-center gap-1.5">
              <Server size={12} className="text-violet-400" />
              Backend Target API Url
            </label>
            <input
              type="text"
              value={backendUrl}
              onChange={(e) => setBackendUrl(e.target.value)}
              placeholder="http://localhost:5000/api/parking/check-in"
              className="w-full bg-slate-900/50 border border-slate-700 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 rounded-xl px-4 py-2.5 text-sm text-white font-mono placeholder-slate-500 transition-all outline-none"
            />
          </div>

          {/* Wi-Fi Simulation Mode Toggle */}
          <div className="flex items-center justify-between p-3 bg-slate-900/40 rounded-xl border border-slate-700/40">
            <div className="flex flex-col pr-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Wifi size={14} className={simulateCampusIp ? "text-emerald-400 animate-pulse" : "text-slate-400"} />
                Simulasikan Wi-Fi Kampus
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5">
                Mengirimkan IP Kampus {simulateCampusIp ? '180.252.10.25' : 'seluler (akses ditolak)'}
              </span>
            </div>
            <button
              onClick={() => setSimulateCampusIp(!simulateCampusIp)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                simulateCampusIp ? 'bg-violet-600' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  simulateCampusIp ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div className="mb-6 bg-red-950/40 border border-red-500/30 rounded-xl p-4 flex gap-3 text-red-200">
            <AlertCircle size={20} className="text-red-400 shrink-0 mt-0.5" />
            <div className="flex flex-col text-xs leading-relaxed">
              <span className="font-bold">Gagal Mengunci Slot</span>
              <span className="text-red-300/90 mt-1">{errorMessage}</span>
            </div>
          </div>
        )}

        {/* Success Notification */}
        {statusMessage && (
          <div className="mb-6 bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-4 flex gap-3 text-emerald-200">
            <CheckCircle2 size={20} className="text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex flex-col text-xs leading-relaxed">
              <span className="font-bold">{statusMessage.message}</span>
              <div className="mt-2 space-y-1 text-emerald-300/80 font-mono text-[10px] border-t border-emerald-800/40 pt-1.5">
                <div>Slot: <span className="text-white font-bold">{statusMessage.details.slot.slot_code}</span> ({statusMessage.details.slot.status})</div>
                <div>Log ID: <span className="text-white">{statusMessage.details.log_id}</span></div>
                <div>User: <span className="text-white">{statusMessage.details.user.nama}</span></div>
                <div>Check-in: <span className="text-white">{new Date(statusMessage.details.check_in_time).toLocaleTimeString()}</span></div>
              </div>
            </div>
          </div>
        )}

        {/* Action Scan Trigger Button */}
        <button
          onClick={startScanning}
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.98] text-white font-semibold tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-violet-600/10 hover:shadow-violet-600/20 disabled:opacity-50 disabled:pointer-events-none transition-all duration-200"
        >
          <QrCode size={18} />
          {loading ? 'Memproses...' : 'Pindai QR Kartu Parkir'}
        </button>

        {/* Environment Info Footer */}
        <div className="mt-6 flex items-center gap-2 justify-center text-[10px] text-slate-500 border-t border-slate-700/30 pt-4">
          {isNative ? (
            <>
              <Smartphone size={10} className="text-emerald-500" />
              <span className="text-emerald-400 font-medium">Platform: Android/iOS Hybrid App</span>
            </>
          ) : (
            <>
              <Info size={10} className="text-amber-500" />
              <span className="text-amber-400/90 font-medium">Platform: Browser (Simulasi Diaktifkan)</span>
            </>
          )}
        </div>
      </div>

      {/* 3. SIMULATED BROWSER SCAN MODAL */}
      {showMockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowMockModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex flex-col items-center text-center mb-5">
              <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-500 mb-3">
                <CameraOff size={20} />
              </div>
              <h3 className="text-md font-bold text-white">Browser Simulator Mode</h3>
              <p className="text-xs text-slate-400 mt-1">
                Kamera native Capacitor tidak dapat dijalankan di browser web biasa. Silakan masukkan data manual untuk simulasi hasil QR.
              </p>
            </div>

            <form onSubmit={handleMockScanSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide block mb-1.5">
                  Slot Parkir Code (Hasil scan QR)
                </label>
                <input
                  type="text"
                  value={mockSlotCode}
                  onChange={(e) => setMockSlotCode(e.target.value)}
                  placeholder="Contoh: A01"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition-all uppercase"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-sm transition-colors shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20"
              >
                Kirim Hasil Simulasi QR
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
