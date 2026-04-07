import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine
} from 'recharts';
import {
  Bluetooth, BluetoothOff, Settings, Sun, Moon,
  AlertTriangle, Download, Play, Square, Activity, Waves
} from 'lucide-react';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';

// ==========================================
// 🎨 INJECTED CSS UNTUK STYLING MODERN (Mendukung Dark/Light Mode)
// ==========================================
const styles = `
  :root {
    --bg-main: #f0f4f8;
    --bg-card: #ffffff;
    --text-main: #1e293b;
    --text-muted: #64748b;
    --border-color: #e2e8f0;
    --primary: #3b82f6;
    --primary-hover: #2563eb;
    --success: #10b981;
    --warning: #f59e0b;
    --danger: #ef4444;
    --header-bg: #ffffff;
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.1);
    --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1);
    --shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.1);
  }

  .dark-mode {
    --bg-main: #0f172a;
    --bg-card: #1e293b;
    --text-main: #f8fafc;
    --text-muted: #94a3b8;
    --border-color: #334155;
    --header-bg: #1e293b;
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.5);
    --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.5);
    --shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.5);
  }

  * { box-sizing: border-box; margin: 0; padding: 0; transition: background-color 0.3s ease, color 0.3s ease; }
  body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background-color: #000; }
  
  .app-container {
    width: 100%;
    max-width: 480px;
    margin: 0 auto;
    height: 100vh;
    background-color: var(--bg-main);
    color: var(--text-main);
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
    box-shadow: 0 0 20px rgba(0,0,0,0.3);
  }

  /* HEADER */
  .header {
    background-color: var(--header-bg);
    padding: 12px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: var(--shadow-sm);
    z-index: 10;
  }
  .header-title h1 { font-size: 1.25rem; font-weight: 800; color: var(--primary); display: flex; align-items: center; gap: 8px;}
  .header-title p { font-size: 0.75rem; color: var(--text-muted); font-weight: 500; }
  .header-actions { display: flex; gap: 12px; }
  .icon-btn {
    background: transparent; border: none; color: var(--text-muted);
    cursor: pointer; padding: 8px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
  }
  .icon-btn:hover { background-color: var(--border-color); color: var(--text-main); }
  .icon-btn.active { color: var(--primary); background-color: rgba(59, 130, 246, 0.1); }

  /* SCROLLABLE CONTENT */
  .content { 
    flex: 1; 
    overflow-y: auto; 
    padding: 24px 20px; 
    /* Padding bawah ditingkatkan agar konten terakhir tidak tertutup bottom bar */
    padding-bottom: 120px; 
    display: flex; 
    flex-direction: column; 
    gap: 24px; 
    /* Mengaktifkan scroll halus */
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: touch;
  }

  /* CARD STYLE */
  .card { 
    background-color: var(--bg-card); 
    border-radius: 24px; 
    padding: 24px; 
    box-shadow: var(--shadow-md); 
    border: 1px solid var(--border-color); 
  }

  /* DASHBOARD WIDGET */
  .status-widget {
    margin-top: 10px;
    display: flex; 
    flex-direction: column; 
    align-items: center; 
    justify-content: center;
    padding: 40px 20px; 
    text-align: center; 
    position: relative;
    overflow: hidden; 
    min-height: 200px;
  }
  .status-NORMAL { border-bottom: 6px solid var(--success); }
  .status-WASPADA { border-bottom: 6px solid var(--warning); }
  .status-BAHAYA { border-bottom: 6px solid var(--danger); animation: dangerPulse 1.5s infinite; }
  
  @keyframes dangerPulse {
    0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
    70% { box-shadow: 0 0 0 20px rgba(239, 68, 68, 0); }
    100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
  }

  .status-badge {
    display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px;
    border-radius: 30px; font-weight: 800; font-size: 0.9rem; letter-spacing: 1px;
    background-color: var(--border-color); margin-bottom: 20px;
    text-transform: uppercase;
  }
  .status-NORMAL .status-badge { color: var(--success); background-color: rgba(16, 185, 129, 0.1); }
  .status-WASPADA .status-badge { color: var(--warning); background-color: rgba(245, 158, 11, 0.1); }
  .status-BAHAYA .status-badge { color: var(--danger); background-color: rgba(239, 68, 68, 0.1); }

  .level-display { 
    font-size: 4.5rem; 
    font-weight: 900; 
    line-height: 1; 
    color: var(--text-main); 
    white-space: nowrap; 
    display: flex;
    align-items: baseline;
    justify-content: center;
  }
  .level-unit { font-size: 1.75rem; font-weight: 600; color: var(--text-muted); margin-left: 8px; }
  .timestamp-text { font-size: 0.85rem; color: var(--text-muted); margin-top: 15px; font-weight: 500; }

  /* CHART AREA */
  .chart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
  .chart-title { font-weight: 700; font-size: 1.1rem; color: var(--text-main); display: flex; align-items: center; gap: 8px;}
  .chart-wrapper { width: 100%; height: 240px; }

  /* INFO BOX */
  .info-box { display: flex; align-items: flex-start; gap: 12px; padding: 18px; background-color: rgba(59, 130, 246, 0.05); border-radius: 16px; border: 1px solid rgba(59, 130, 246, 0.2); }
  .info-icon { color: var(--primary); margin-top: 2px; }
  .info-text h4 { font-size: 0.95rem; font-weight: 700; margin-bottom: 4px; }
  .info-text p { font-size: 0.85rem; color: var(--text-muted); line-height: 1.5; }

  /* BOTTOM NAVIGATION / ACTIONS */
  .bottom-bar {
    position: absolute; bottom: 0; left: 0; right: 0; background-color: var(--bg-card);
    padding: 12px 20px; display: flex; gap: 12px; border-top: 1px solid var(--border-color);
    box-shadow: 0 -4px 15px rgba(0,0,0,0.1); z-index: 10;
  }
  .btn {
    flex: 1; padding: 15px; border: none; border-radius: 14px; font-weight: 700;
    font-size: 0.95rem; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .btn-sim { background-color: var(--bg-main); color: var(--text-main); border: 1px solid var(--border-color); }
  .btn-sim.active { background-color: rgba(239, 68, 68, 0.1); color: var(--danger); border-color: rgba(239, 68, 68, 0.3); }
  .btn-primary { background-color: var(--primary); color: white; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); }

  /* MODALS & OVERLAYS */
  .modal-overlay {
    position: absolute; top: 0; left: 0; right: 0; bottom: 0;
    background-color: rgba(0,0,0,0.6); backdrop-filter: blur(6px);
    z-index: 100; display: flex; align-items: center; justify-content: center; padding: 24px;
  }
  .modal-content {
    background-color: var(--bg-card); width: 100%; border-radius: 28px; padding: 28px;
    box-shadow: var(--shadow-lg); border: 1px solid var(--border-color);
  }
  .modal-title { font-size: 1.25rem; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; }
  .form-group { margin-bottom: 20px; }
  .form-group label { display: block; font-size: 0.9rem; font-weight: 600; color: var(--text-muted); margin-bottom: 10px; }
  .form-group input {
    width: 100%; padding: 14px; border-radius: 12px; border: 1px solid var(--border-color);
    background-color: var(--bg-main); color: var(--text-main); font-size: 1rem; font-weight: 500;
  }
  
  /* DANGER ALERT MODAL FULLSCREEN */
  .alert-fullscreen {
    position: absolute; top: 0; left: 0; right: 0; bottom: 0; z-index: 200;
    background-color: rgba(220, 38, 38, 0.95); backdrop-filter: blur(10px);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    color: white; padding: 40px; text-align: center;
  }
  .alert-icon { animation: vibrate 0.3s infinite; margin-bottom: 25px; }
  @keyframes vibrate {
    0% { transform: translate(0); }
    20% { transform: translate(-3px, 3px); }
    40% { transform: translate(-3px, -3px); }
    60% { transform: translate(3px, 3px); }
    80% { transform: translate(3px, -3px); }
    100% { transform: translate(0); }
  }
  .alert-fullscreen h2 { font-size: 2.2rem; font-weight: 900; margin-bottom: 15px; letter-spacing: -1px; text-transform: uppercase; }
  .alert-fullscreen p { font-size: 1.1rem; line-height: 1.6; opacity: 0.9; margin-bottom: 40px; }
  .btn-dismiss {
    background-color: white; color: var(--danger); padding: 18px 40px;
    border-radius: 50px; font-weight: 800; font-size: 1.1rem; border: none; cursor: pointer;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
  }

  /* FLOATING BUTTON */
  .fab-trigger {
    position: absolute; bottom: 100px; right: 20px; z-index: 50;
    background-color: var(--danger); color: white; border: none;
    padding: 16px 28px; border-radius: 35px; font-weight: 700;
    box-shadow: 0 6px 20px rgba(239, 68, 68, 0.5); cursor: pointer;
    display: flex; align-items: center; gap: 10px; animation: dangerPulse 2s infinite;
  }

  /* RESPONSIVE FONT SCALE */
  @media (max-width: 380px) {
    .level-display { font-size: 3.5rem; }
  }
`;

// ==========================================
// 🚀 MAIN APPLICATION COMPONENT
// ==========================================
export default function App() {
  // --- APP STATES ---
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // --- DATA STATES ---
  const [currentLevel, setCurrentLevel] = useState(0);
  const [timestamp, setTimestamp] = useState('-');
  const [dataHistory, setDataHistory] = useState([]); // [{ time, level, timestampMs }]
  const [status, setStatus] = useState('NORMAL'); // NORMAL, WASPADA, BAHAYA
  const [isAlerting, setIsAlerting] = useState(false);

  // --- CONFIGURATIONS ---
  const [threshold, setThreshold] = useState(30); // Perbedaan elevasi dalam cm
  const [timeWindow, setTimeWindow] = useState(5); // Jendela waktu dalam detik
  const MAX_HISTORY = 60; // Maksimal titik pada grafik

  // --- REFS ---
  const audioCtxRef = useRef(null);
  const oscRef = useRef(null);
  const simIntervalRef = useRef(null);
  const simBaseLevel = useRef(150);
  const simIsTsunami = useRef(false);
  const deviceRef = useRef(null); // Ref untuk objek Bluetooth Device Native

  // ==========================================
  // 🔊 AUDIO & VIBRATION ENGINE
  // ==========================================
  const startAlarm = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if(AudioContext) audioCtxRef.current = new AudioContext();
    }
    
    if (audioCtxRef.current && !oscRef.current && audioCtxRef.current.state !== 'suspended') {
      const osc = audioCtxRef.current.createOscillator();
      const gainNode = audioCtxRef.current.createGain();
      
      osc.type = 'square';
      osc.frequency.setValueAtTime(600, audioCtxRef.current.currentTime);
      osc.frequency.setValueAtTime(1200, audioCtxRef.current.currentTime + 0.4);
      
      // Siren loop effect
      const interval = setInterval(() => {
        if(osc.frequency && audioCtxRef.current) {
          osc.frequency.setValueAtTime(600, audioCtxRef.current.currentTime);
          osc.frequency.setValueAtTime(1200, audioCtxRef.current.currentTime + 0.4);
        } else {
          clearInterval(interval);
        }
      }, 800);

      gainNode.gain.value = 0.5;
      osc.connect(gainNode);
      gainNode.connect(audioCtxRef.current.destination);
      osc.start();
      oscRef.current = osc;
    }

    if (navigator.vibrate) navigator.vibrate([500, 300, 500, 300, 500, 300]);
  }, []);

  const stopAlarm = useCallback(() => {
    if (oscRef.current) {
      oscRef.current.stop();
      oscRef.current.disconnect();
      oscRef.current = null;
    }
    if (navigator.vibrate) navigator.vibrate(0); // Stop vibration
    setIsAlerting(false);
  }, []);

  // ==========================================
  // 🧠 CORE LOGIC: TSUNAMI DETECTION
  // ==========================================
  useEffect(() => {
    if (dataHistory.length > 1) {
      const currentData = dataHistory[dataHistory.length - 1];
      const currentTimeMs = currentData.timestampMs;
      
      const pastData = dataHistory.find(d => (currentTimeMs - d.timestampMs) <= (timeWindow * 1000));
      
      if (pastData) {
        const diff = Math.abs(currentData.level - pastData.level);
        
        if (diff >= threshold) {
          if (status !== 'BAHAYA') {
            setStatus('BAHAYA');
            setIsAlerting(true);
            startAlarm();
          }
        } else if (diff >= threshold * 0.5 && status !== 'BAHAYA') {
          setStatus('WASPADA');
        } else if (status !== 'BAHAYA') {
          setStatus('NORMAL');
        }
      }
    }
  }, [dataHistory, threshold, timeWindow, status, startAlarm]);


  // ==========================================
  // 📡 BLUETOOTH / SERIAL HANDLER
  // ==========================================
  const handleIncomingData = (dataString) => {
  const parts = dataString.split(',');

  if (parts.length >= 2) {
    const level = parseFloat(parts[0]);
    const timeStr = parts[1].trim();
    const nowMs = Date.now();

    if (!isNaN(level)) {
      setCurrentLevel(level);
      setTimestamp(timeStr);

      setDataHistory(prev => {
        const newPoint = {
          time: timeStr,
          level: level,
          timestampMs: nowMs
        };

        const updated = [...prev, newPoint];

        if (updated.length > MAX_HISTORY) {
          return updated.slice(updated.length - MAX_HISTORY);
        }

        return updated;
      });
    }
  }
};

const toggleBluetooth = () => {

  // DISCONNECT
  if (isConnected) {
    window.bluetoothSerial.disconnect(
      () => {
        setIsConnected(false);
        alert("Disconnected");
      },
      (err) => {
        console.error(err);
        alert("Gagal disconnect");
      }
    );
    return;
  }

  // CEK BLUETOOTH
  window.bluetoothSerial.isEnabled(

    // SUDAH AKTIF
    () => {
      window.bluetoothSerial.list(
        (devices) => {
          console.log("Devices:", devices);
          alert(JSON.stringify(devices));

        const hc05 = devices.find(d => d.address);

        if (!hc05) {
          alert("Tidak ada device ditemukan");
          return;
        }

          // CONNECT
          window.bluetoothSerial.connect(
            hc05.address,

            () => {
              setIsConnected(true);
              alert("Connected");

              // LISTEN DATA
              window.bluetoothSerial.subscribe(
                '\n',
                (data) => {
                  console.log("DATA:", data);
                  handleIncomingData(data);
                },
                (err) => console.error(err)
              );
            },

            (err) => {
              console.error(err);
              alert("Gagal connect");
            }
          );
        },

        (err) => {
          console.error(err);
          alert("Gagal scan device");
        }
      );
    },

    // BELUM AKTIF
    () => {
      window.bluetoothSerial.enable(
        () => alert("Bluetooth diaktifkan, klik lagi"),
        () => alert("Bluetooth harus diaktifkan!")
      );
    }
  );
};

  // ==========================================
  // 🌊 SIMULATION ENGINE
  // ==========================================
  const toggleSimulation = () => {
    if (isSimulating) {
      clearInterval(simIntervalRef.current);
      setIsSimulating(false);
      setIsConnected(false);
      setStatus('NORMAL');
      stopAlarm();
    } else {
      setIsSimulating(true);
      setIsConnected(true);
      simIsTsunami.current = false;
      simBaseLevel.current = 150;
      setDataHistory([]);
      
      simIntervalRef.current = setInterval(() => {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('id-ID', { hour12: false });
        
        let level = simBaseLevel.current + Math.sin(now.getTime() / 3000) * 8 + (Math.random() * 3 - 1.5);
        
        if (simIsTsunami.current) {
           simBaseLevel.current -= 18;
           if (simBaseLevel.current < 20) {
              simBaseLevel.current = 350;
           }
        }

        handleIncomingData(`${level.toFixed(1)},${timeStr}`);
      }, 1000);
    }
  };

  // ==========================================
  // 💾 DATA EXPORT
  // ==========================================
  const exportToCSV = async () => {
    if (dataHistory.length === 0) {
      alert("Belum ada data.");
      return;
    }

    let csv = "Waktu,Tinggi_Air\n";

    dataHistory.forEach(row => {
      csv += `${row.time},${row.level}\n`;
    });

    const fileName = `data_pasang_surut_${Date.now()}.csv`;

    try {
      await Filesystem.requestPermissions();

      await Filesystem.writeFile({
        path: fileName,
        data: csv,
        directory: Directory.External, // 🔥 INI KUNCINYA
        encoding: Encoding.UTF8,
      });

      alert("Berhasil disimpan");

    } catch (error) {
      console.error(error);
      alert("Gagal export: " + JSON.stringify(error));
    }
  };

  const getChartColor = () => {
    if (status === 'BAHAYA') return '#ef4444';
    if (status === 'WASPADA') return '#f59e0b';
    return '#10b981';
  };

  return (
    <div className={isDarkMode ? 'dark-mode' : ''}>
      <style>{styles}</style>
      
      <div className="app-container">
        
        {/* HEADER */}
        <header className="header">
          <div className="header-title">
            <h1><Activity size={24} color="var(--primary)" /> Tsunode</h1>
            <p>Sistem Deteksi Tsunami</p>
          </div>
          <div className="header-actions">
            <button className="icon-btn" onClick={() => setIsDarkMode(!isDarkMode)}>
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="icon-btn" onClick={() => setShowSettings(true)}>
              <Settings size={20} />
            </button>
            <button className={`icon-btn ${isConnected ? 'active' : ''}`} onClick={toggleBluetooth}>
              {isConnected ? <Bluetooth size={20} /> : <BluetoothOff size={20} />}
            </button>
          </div>
        </header>

        {/* MAIN SCROLLABLE CONTENT */}
        <main className="content">
          
          {/* DASHBOARD CARD */}
          <div className={`card status-widget status-${status}`}>
            <div className="status-badge">
              {status === 'BAHAYA' ? <AlertTriangle size={18}/> : <Activity size={18}/>}
              STATUS: {status}
            </div>
            <div className="level-display">
              {currentLevel > 0 ? currentLevel.toFixed(1) : '0.0'}
              <span className="level-unit">cm</span>
            </div>
            <div className="timestamp-text">
              Update Terakhir: {timestamp}
            </div>
          </div>

          {/* REALTIME CHART */}
          <div className="card">
            <div className="chart-header">
              <h3 className="chart-title"><Waves size={20} /> Grafik Pasang Surut</h3>
              <span style={{fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600}}>Real-Time</span>
            </div>
            <div className="chart-wrapper">
              {dataHistory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataHistory} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                    <XAxis 
                      dataKey="time" 
                      tick={{ fontSize: 10, fill: 'var(--text-muted)' }} 
                      tickMargin={10}
                      minTickGap={25}
                    />
                    <YAxis 
                      domain={['auto', 'auto']} 
                      tick={{ fontSize: 10, fill: 'var(--text-muted)' }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="level" 
                      stroke={getChartColor()} 
                      strokeWidth={3.5} 
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div style={{height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.9rem'}}>
                  Menunggu data sensor...
                </div>
              )}
            </div>
          </div>

          {/* DEVICE INFO */}
          <div className="info-box">
            <Bluetooth className="info-icon" size={26} />
            <div className="info-text">
              <h4>Konektivitas Bluetooth</h4>
              <p>{isConnected ? "Perangkat terhubung." : "Hubungkan perangkat."}</p>
            </div>
          </div>

        </main>

        {/* BOTTOM ACTION BAR */}
        <div className="bottom-bar">
          <button className={`btn btn-sim ${isSimulating ? 'active' : ''}`} onClick={toggleSimulation}>
            {isSimulating ? <Square size={20}/> : <Play size={20}/>}
            {isSimulating ? 'Stop Simulasi' : 'Mulai Simulasi'}
          </button>
          <button className="btn btn-primary" onClick={exportToCSV}>
            <Download size={20}/> Export Data
          </button>
        </div>

        {/* SETTINGS MODAL */}
        {showSettings && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2 className="modal-title"><Settings size={24}/> Pengaturan Deteksi</h2>
              <div className="form-group">
                <label>Ambang Batas Perubahan (Δ cm)</label>
                <input 
                  type="number" 
                  value={threshold} 
                  onChange={(e) => setThreshold(Number(e.target.value))} 
                />
              </div>
              <div className="form-group">
                <label>Waktu Evaluasi (Detik)</label>
                <input 
                  type="number" 
                  value={timeWindow} 
                  onChange={(e) => setTimeWindow(Number(e.target.value))} 
                />
              </div>
              <button 
                className="btn btn-primary" 
                style={{width: '100%', marginTop: '10px'}} 
                onClick={() => setShowSettings(false)}
              >
                Terapkan Perubahan
              </button>
            </div>
          </div>
        )}

        {/* DANGER ALERT (FULLSCREEN RED) */}
        {isAlerting && (
          <div className="alert-fullscreen">
            <AlertTriangle className="alert-icon" size={100} color="white" />
            <h2>BAHAYA TSUNAMI!</h2>
            <p>
              Anomali ekstrem terdeteksi. Segera menjauh dari garis pantai
              dan cari tempat yang lebih tinggi (minimal 30 meter).
            </p>
            <button className="btn-dismiss" onClick={() => { setIsAlerting(false); stopAlarm(); }}>
              MATIKAN ALARM
            </button>
          </div>
        )}

        {/* SIMULATION TRIGGER (Floating Action Button) */}
        {isSimulating && status !== 'BAHAYA' && (
          <button className="fab-trigger" onClick={() => { simIsTsunami.current = true; }}>
            <Waves size={24} /> PICU ANOMALI
          </button>
        )}

      </div>
    </div>
  );
}