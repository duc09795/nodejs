import React, { useState, useEffect, useRef } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

const ExamTimer = React.memo(function ExamTimer({ expiresAt, serverOffsetMs, isLocked, onExpire }) {
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const now = Date.now() + serverOffsetMs;
    const target = new Date(expiresAt).getTime();
    if (Number.isNaN(target)) return 900;
    return Math.max(0, Math.ceil((target - now) / 1000));
  });

  const expiredTriggered = useRef(false);

  useEffect(() => {
    if (isLocked) return;

    const tick = () => {
      const serverNow = Date.now() + serverOffsetMs;
      const target = new Date(expiresAt).getTime();
      if (Number.isNaN(target)) return;

      const diffSec = Math.max(0, Math.ceil((target - serverNow) / 1000));
      setSecondsLeft(diffSec);

      if (diffSec === 0 && !expiredTriggered.current) {
        expiredTriggered.current = true;
        onExpire();
      }
    };

    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [expiresAt, serverOffsetMs, isLocked, onExpire]);

  const h = Math.floor(secondsLeft / 3600);
  const m = Math.floor((secondsLeft % 3600) / 60);
  const s = secondsLeft % 60;

  const isUrgent = secondsLeft <= 30;
  const isWarning = !isUrgent && secondsLeft <= 120;

  const formatTime = () => {
    const mm = `${m < 10 && h > 0 ? '0' : ''}${m}`;
    const ss = `${s < 10 ? '0' : ''}${s}`;
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  };

  return (
    <div
      className={`exam-timer ${isUrgent ? 'urgent' : ''}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 15px',
        borderRadius: 10,
        fontSize: 17,
        fontWeight: 800,
        letterSpacing: '0.5px',
        fontVariantNumeric: 'tabular-nums',
        background: isUrgent
          ? '#dc2626'
          : isWarning
          ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
          : 'rgba(255, 255, 255, 0.14)',
        border: isUrgent
          ? '1px solid #fca5a5'
          : isWarning
          ? '1px solid #fde68a'
          : '1px solid rgba(255, 255, 255, 0.25)',
        color: '#fff',
        boxShadow: isUrgent
          ? '0 0 16px rgba(239, 68, 68, 0.5)'
          : '0 2px 8px rgba(15, 23, 42, 0.15)',
      }}
      title="Thời gian làm bài còn lại"
    >
      {isUrgent ? <AlertTriangle size={18} /> : <Clock size={18} />}
      <span>{formatTime()}</span>
    </div>
  );
});

export default ExamTimer;