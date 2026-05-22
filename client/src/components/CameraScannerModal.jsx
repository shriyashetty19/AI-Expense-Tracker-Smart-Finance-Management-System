import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, RefreshCw, CheckCircle2, ScanLine, AlertCircle, HelpCircle } from 'lucide-react';
import Tesseract from 'tesseract.js';

const CameraScannerModal = ({ isOpen, onClose, onScanComplete }) => {
  const [stream, setStream] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [statusText, setStatusText] = useState('Initializing camera...');
  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || '₹');
  const [error, setError] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const handleStorage = () => setCurrency(localStorage.getItem('currency') || '₹');
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const startCamera = async () => {
    stopCamera();
    setError(null);
    setIsChecking(true);
    
    // Brief delay to show "Checking" status
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      // Try back camera first
      let mediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
      } catch (e) {
        // Fallback to any camera (good for desktops)
        mediaStream = await navigator.mediaDevices.getUserMedia({ 
            video: true 
        });
      }
      setStream(mediaStream);
      setIsChecking(false);
      setStatusText('Ready to scan receipt');
    } catch (err) {
      console.error(err);
      setIsChecking(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('blocked');
        setStatusText('Camera access blocked. Please enable it in browser settings.');
      } else {
        setError('failed');
        setStatusText('Camera unavailable. Please check your device connections.');
      }
    }
  };

  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    if (isOpen) {
      startCamera();
      setScanResult(null);
      setIsScanning(false);
      setError(null);
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen]);

  const captureAndScan = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    stopCamera();
    setIsScanning(true);
    setStatusText('Analyzing document via OCR...');

    const imageDataUrl = canvas.toDataURL('image/png');

    try {
      const { data: { text } } = await Tesseract.recognize(imageDataUrl, 'eng', {
        logger: m => {
          if (m.status === 'recognizing text') {
             setStatusText(`Analyzing document: ${Math.round(m.progress * 100)}%`);
          }
        }
      });
      
      const textLines = text.split('\n');
      console.log('Scanned text:', text);
      
      // VALIDATION LAYER: Check if this is actually a receipt
      const financialKeywords = ['total', 'amount', 'tax', 'subtotal', 'date', 'receipt', 'invoice', 'visa', 'cash', 'paid', 'order'];
      const hasFinancialMarkers = financialKeywords.some(kw => text.toLowerCase().includes(kw));
      
      if (!hasFinancialMarkers) {
        setStatusText('No valid receipt detected. Please scan a financial document.');
        setError('invalid_doc');
        setIsScanning(false);
        return;
      }

      let bestAmount = 0;
      for (let line of textLines) {
        const amtMatch = line.match(/\$?\s*(\d+\.\d{2})/);
        if (amtMatch) {
          const val = parseFloat(amtMatch[1]);
          if (val > bestAmount) bestAmount = val;
        }
      }

      if (bestAmount > 0) {
        setStatusText(`Detected amount: ${currency}${bestAmount.toFixed(2)}`);
      } else {
        setStatusText(`Receipt detected, but could not isolate amount. Please review.`);
      }

      setScanResult({
        amount: bestAmount > 0 ? bestAmount : '',
        description: 'Scanned Receipt',
      });

    } catch (err) {
      console.error(err);
      setStatusText('OCR Failed. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleConfirm = () => {
    if (scanResult) {
      onScanComplete(scanResult);
      onClose();
    }
  };  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40"
          />
          <motion.div 
            initial={{ scale: 0.99, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.99, opacity: 0, y: 15 }}
            className="relative w-full max-w-lg bg-[var(--bg-card)] rounded-xl border border-[var(--border-color)] shadow-2xl p-10 overflow-hidden text-center"
          >
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
                Optical Assessment
              </h2>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--bg-primary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all">
                <X size={22} />
              </button>
            </div>

            <div className="relative w-full aspect-[4/3] bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)] overflow-hidden flex flex-col items-center justify-center mb-10 shadow-inner">
              {stream && (
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="w-full h-full object-cover"
                />
              )}
              
              {!stream && !scanResult && !error && (
                 <div className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em] animate-pulse px-8">
                   {isChecking ? "Establishing Node..." : statusText}
                 </div>
              )}

              {error && (
                <div className="flex flex-col items-center justify-center p-8 text-center space-y-6">
                  <div className={`w-16 h-16 bg-[var(--bg-primary)] border ${error === 'invalid_doc' ? 'border-[var(--accent-primary)]/20 text-[var(--accent-primary)]' : 'border-[var(--accent-red)]/10 text-[var(--accent-red)]'} rounded-full flex items-center justify-center mb-2`}>
                    {error === 'invalid_doc' ? <ScanLine size={28} strokeWidth={1.5} /> : <AlertCircle size={28} strokeWidth={1.5} />}
                  </div>
                  <div className="space-y-4">
                    <p className="text-[11px] font-bold text-[var(--text-primary)] uppercase tracking-[0.15em] leading-relaxed max-w-[240px]">
                      {error === 'invalid_doc' 
                        ? "Protocol Reject: No financial markers detected in visual stream." 
                        : "Hardware permissions required for document digitization."}
                    </p>
                    {error === 'invalid_doc' && (
                      <p className="text-[10px] text-[var(--text-secondary)] font-medium opacity-60">
                        Please align a valid receipt or invoice within the guide frame.
                      </p>
                    )}
                  </div>
                  <button 
                    disabled={isChecking}
                    onClick={startCamera}
                    className="px-8 py-3.5 bg-[var(--text-primary)] text-[var(--bg-primary)] text-[11px] font-bold rounded-xl uppercase tracking-[0.2em] hover:opacity-90 transition-all disabled:opacity-50 shadow-xl"
                  >
                    {isChecking ? "Re-initializing..." : "Retry Scan"}
                  </button>
                </div>
              )}

              {stream && (
                <>
                  <div className="absolute inset-0 border-[0.5px] border-[var(--accent-primary)]/40 m-8 rounded-xl pointer-events-none shadow-[0_0_0_100vmax_rgba(0,0,0,0.4)] z-10">
                    <motion.div 
                      initial={{ top: '0%' }}
                      animate={{ top: '100%' }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                      className="absolute left-0 w-full h-[2px] bg-[var(--accent-primary)] shadow-[0_0_15px_var(--accent-primary)] z-20"
                    />
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[var(--accent-primary)] rounded-tl-xl animate-pulse" />
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[var(--accent-primary)] rounded-tr-xl animate-pulse" />
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[var(--accent-primary)] rounded-bl-xl animate-pulse" />
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[var(--accent-primary)] rounded-br-xl animate-pulse" />
                  </div>
                  <div className="absolute top-10 left-10 flex items-center gap-2 z-20">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    <span className="text-[9px] font-bold text-white/50 uppercase tracking-[0.2em]">Live Stream</span>
                  </div>
                </>
              )}
              
              <canvas ref={canvasRef} className="hidden" />

              {isScanning && (
                <div className="absolute inset-0 bg-black/80 backdrop-blur-xl flex flex-col items-center justify-center z-50">
                   <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative w-24 h-24 flex items-center justify-center mb-8"
                   >
                      <div className="absolute inset-0 border-2 border-[var(--accent-primary)]/20 rounded-full" />
                      <div className="absolute inset-0 border-2 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
                      <ScanLine className="text-[var(--accent-primary)]" size={32} />
                   </motion.div>
                   <p className="text-[11px] font-bold text-white uppercase tracking-[0.3em] px-10 text-center leading-relaxed">
                    {statusText}
                   </p>
                   <div className="mt-8 flex gap-1">
                      {[1,2,3].map(i => (
                        <motion.div 
                          key={i}
                          animate={{ height: [4, 12, 4] }}
                          transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                          className="w-1 bg-[var(--accent-primary)] rounded-full"
                        />
                      ))}
                   </div>
                </div>
              )}

              {scanResult && !isScanning && (
                <div className="absolute inset-0 bg-[var(--bg-card)] flex flex-col items-center justify-center p-12 z-50">
                   <div className="p-5 bg-emerald-500/10 rounded-full border border-emerald-500/20 mb-8 relative">
                      <CheckCircle2 className="text-emerald-500" size={48} strokeWidth={1.5} />
                      <motion.div 
                        initial={{ scale: 0 }} animate={{ scale: 1.5, opacity: 0 }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="absolute inset-0 bg-emerald-500 rounded-full"
                      />
                   </div>
                   <div className="space-y-2 mb-12">
                     <p className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-[0.2em]">Digitization Success</p>
                     <p className="text-xl font-bold text-[var(--text-primary)] tracking-tight">{statusText}</p>
                   </div>
                   
                   <div className="w-full space-y-4">
                     <button onClick={handleConfirm} className="w-full py-5 bg-[var(--accent-primary)] text-white font-bold rounded-xl uppercase tracking-[0.2em] text-[11px] hover:opacity-90 transition-all shadow-[0_10px_30px_rgba(157,0,255,0.3)]">
                       Verify & Inject
                     </button>
                     <button onClick={startCamera} className="w-full py-5 border border-[var(--border-color)] text-[var(--text-tertiary)] font-bold rounded-xl uppercase tracking-[0.2em] text-[11px] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-all">
                       Discard Fragment
                     </button>
                   </div>
                </div>
              )}
            </div>

            {stream && (
              <button 
                onClick={captureAndScan}
                className="w-full py-6 bg-[var(--text-primary)] text-[var(--bg-primary)] font-bold uppercase tracking-[0.4em] text-[11px] rounded-xl flex items-center justify-center gap-4 hover:opacity-90 transition-all shadow-[0_20px_50px_rgba(0,0,0,0.2)] group"
              >
                <Camera size={20} strokeWidth={2} className="group-hover:scale-110 transition-transform" /> START SCAN SEQUENCE
              </button>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CameraScannerModal;
