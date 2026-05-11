'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function FloatingVideo() {
  const [videoUrl, setVideoUrl] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const fetchVideo = async () => {
      const { data } = await supabase
        .from('site_content')
        .select('content')
        .eq('id', 'floating_video_url')
        .single();
      
      if (data) {
        setVideoUrl(data.content);
      }
    };
    fetchVideo();
  }, []);

  if (!videoUrl || !isOpen) return null;

  return (
    <div className="floating-video-container">
      <div className="floating-video-wrapper">
        <button 
          className="floating-video-close"
          onClick={() => setIsOpen(false)}
          aria-label="Close video"
        >
          ✕
        </button>
        <video 
          src={videoUrl}
          autoPlay 
          muted={isMuted}
          loop 
          playsInline
          className="floating-video-player"
          onClick={() => setIsMuted(!isMuted)}
        />
        <div className="floating-video-hint">
          {isMuted ? '🔇 Click to Unmute' : '🔊 Playing Audio'}
        </div>
      </div>

      <style jsx>{`
        .floating-video-container {
          position: fixed;
          bottom: 30px;
          right: 30px;
          z-index: 9999;
          width: 180px;
          height: 280px;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0,0,0,0.3);
          border: 1px solid rgba(255,255,255,0.2);
          animation: slideIn 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideIn {
          from { transform: translateX(100px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }

        .floating-video-wrapper {
          position: relative;
          width: 100%;
          height: 100%;
          cursor: pointer;
        }

        .floating-video-player {
          width: 100%;
          height: 100%;
          object-fit: cover;
          background: #000;
        }

        .floating-video-close {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(0,0,0,0.5);
          color: white;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          cursor: pointer;
          z-index: 10;
          transition: 0.2s;
        }

        .floating-video-close:hover {
          background: rgba(0,0,0,0.8);
          transform: scale(1.1);
        }

        .floating-video-hint {
          position: absolute;
          bottom: 10px;
          left: 0;
          right: 0;
          text-align: center;
          color: white;
          font-size: 10px;
          font-weight: 600;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
          pointer-events: none;
          opacity: 0.8;
        }

        @media (max-width: 768px) {
          .floating-video-container {
            bottom: 20px;
            right: 20px;
            width: 120px;
            height: 180px;
          }
        }
      `}</style>
    </div>
  );
}
