import React, { useState, useEffect } from 'react';
import { CalendarClock, Hourglass, Play } from 'lucide-react';

const StartExamButton = React.memo(function StartExamButton({ startTime, serverOffsetMs, onStart }) {
  const [msRemaining, setMsRemaining] = useState(() => {
    if (!startTime) return 0;
    return Math.max(0, new Date(startTime).getTime() - (Date.now() + serverOffsetMs));
  });

  useEffect(() => {
    if (!startTime) return;
    const interval = setInterval(() => {
      const diff = Math.max(0, new Date(startTime).getTime() - (Date.now() + serverOffsetMs));
      setMsRemaining(diff);
      if (diff === 0) clearInterval(interval);
    }, 500);
    return () => clearInterval(interval);
  }, [startTime, serverOffsetMs]);

  const isNotYetOpen = msRemaining > 0;

  const formatCountdown = (ms) => {
    const totalSec = Math.ceil(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) return `${h} giờ ${m} phút ${s < 10 ? '0' : ''}${s} giây`;
    return `${m} phút ${s < 10 ? '0' : ''}${s} giây`;
  };

  const vnFormattedTime = startTime
    ? new Date(startTime).toLocaleString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : '';

  return (
    <div style={{ marginTop: 12 }}>
      {startTime && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            margin: '0 0 12px 0',
            padding: '8px 12px',
            borderRadius: 8,
            background: isNotYetOpen ? '#fffbeb' : '#ecfdf5',
            border: `1px solid ${isNotYetOpen ? '#fde68a' : '#a7f3d0'}`,
            fontSize: 13.5,
            color: isNotYetOpen ? '#92400e' : '#065f46',
          }}
        >
          <CalendarClock size={16} style={{ flexShrink: 0 }} />
          <span>
            Thời gian mở đề (Giờ VN): <b>{vnFormattedTime}</b>
          </span>
        </div>
      )}

      <button
        disabled={isNotYetOpen}
        onClick={onStart}
        className={`btn ${isNotYetOpen ? 'btn-secondary' : 'btn-success'}`}
        style={{
          width: '100%',
          padding: '12px 24px',
          fontSize: 15,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {isNotYetOpen ? (
          <>
            <Hourglass size={17} />
            <span>Chưa đến giờ thi (Mở sau: {formatCountdown(msRemaining)})</span>
          </>
        ) : (
          <>
            <Play size={17} fill="currentColor" />
            <span>Bắt đầu làm bài ngay</span>
          </>
        )}
      </button>
    </div>
  );
});

export default StartExamButton;