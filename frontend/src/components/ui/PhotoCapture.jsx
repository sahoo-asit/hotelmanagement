import { useState, useRef, useEffect } from 'react';
import { Camera, RotateCcw, Check, X, SwitchCamera } from 'lucide-react';

export default function PhotoCapture({ onCapture, onClose, title = 'Capture Photo' }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [facingMode, setFacingMode] = useState('user'); // 'user' = front, 'environment' = back
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Start camera
  const startCamera = async (mode = facingMode) => {
    setLoading(true);
    setError(null);
    
    // Stop existing stream
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: mode,
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }
    } catch (err) {
      console.error('Camera error:', err);
      setError('Camera not available. Please allow camera access.');
    } finally {
      setLoading(false);
    }
  };

  // Initialize camera on mount
  useEffect(() => {
    startCamera();
    
    return () => {
      // Cleanup: stop all tracks
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Switch camera (front/back)
  const switchCamera = () => {
    const newMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(newMode);
    startCamera(newMode);
  };

  // Capture photo
  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    
    // Mirror image if using front camera
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    
    ctx.drawImage(video, 0, 0);
    
    // Get image data
    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImage(imageDataUrl);
    
    // Stop camera while previewing
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  // Retake photo
  const handleRetake = () => {
    setCapturedImage(null);
    startCamera();
  };

  // Confirm photo
  const handleConfirm = async () => {
    if (!capturedImage) return;
    
    // Convert data URL to blob/file
    const response = await fetch(capturedImage);
    const blob = await response.blob();
    const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
    
    onCapture(file, capturedImage);
  };

  // Close/cancel
  const handleClose = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/50">
        <button onClick={handleClose} className="text-white p-2">
          <X className="w-6 h-6" />
        </button>
        <h2 className="text-white font-semibold">{title}</h2>
        <div className="w-10" /> {/* Spacer */}
      </div>

      {/* Camera/Preview Area */}
      <div className="flex-1 relative flex items-center justify-center bg-gray-900">
        {loading && !capturedImage && (
          <div className="text-white text-center">
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-2" />
            <p className="text-sm">Starting camera...</p>
          </div>
        )}

        {error && (
          <div className="text-white text-center p-4">
            <p className="text-red-400 mb-4">{error}</p>
            <button 
              onClick={() => startCamera()} 
              className="bg-white text-black px-4 py-2 rounded-lg font-medium"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Live Video */}
        {!capturedImage && !error && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`max-h-full max-w-full ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
          />
        )}

        {/* Captured Image Preview */}
        {capturedImage && (
          <img 
            src={capturedImage} 
            alt="Captured" 
            className="max-h-full max-w-full object-contain"
          />
        )}

        {/* Hidden canvas for capture */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Camera frame guide */}
        {!capturedImage && !error && !loading && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-48 h-60 border-2 border-white/50 rounded-2xl" />
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-6 bg-black/50">
        {!capturedImage ? (
          /* Capture Mode */
          <div className="flex items-center justify-center gap-8">
            {/* Switch Camera */}
            <button
              onClick={switchCamera}
              disabled={loading || error}
              className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white disabled:opacity-50"
            >
              <SwitchCamera className="w-5 h-5" />
            </button>

            {/* Capture Button */}
            <button
              onClick={handleCapture}
              disabled={loading || error}
              className="w-20 h-20 rounded-full bg-white flex items-center justify-center disabled:opacity-50"
            >
              <div className="w-16 h-16 rounded-full border-4 border-gray-800" />
            </button>

            {/* Placeholder for symmetry */}
            <div className="w-12 h-12" />
          </div>
        ) : (
          /* Preview Mode */
          <div className="flex items-center justify-center gap-6">
            {/* Retake */}
            <button
              onClick={handleRetake}
              className="flex flex-col items-center gap-1 text-white"
            >
              <div className="w-14 h-14 rounded-full bg-red-500 flex items-center justify-center">
                <RotateCcw className="w-6 h-6" />
              </div>
              <span className="text-xs">Retake</span>
            </button>

            {/* Confirm */}
            <button
              onClick={handleConfirm}
              className="flex flex-col items-center gap-1 text-white"
            >
              <div className="w-14 h-14 rounded-full bg-green-500 flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <span className="text-xs">Confirm</span>
            </button>
          </div>
        )}

        {/* Instructions */}
        <p className="text-white/60 text-xs text-center mt-4">
          {capturedImage 
            ? 'Review the photo. Retake or confirm to continue.'
            : 'Position face in the frame and tap capture'}
        </p>
      </div>
    </div>
  );
}
