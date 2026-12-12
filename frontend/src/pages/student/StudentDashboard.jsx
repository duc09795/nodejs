import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { examService } from '../../services/examService';
import StartExamButton from '../../components/student/StartExamButton';
import {
  Search,
  KeyRound,
  User,
  Clock,
  HelpCircle,
  History,
  FileCheck2,
  Award,
  TrendingUp,
  Eye,
  AlertCircle,
  CheckCircle2,
  Calendar,
} from 'lucide-react';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [searchCode, setSearchCode] = useState('001');
  const [foundExam, setFoundExam] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [searching, setSearching] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    examService
      .getMyHistory()
      .then((res) => setHistory(res.data.data || []))
      .catch(console.error);
  }, []);

  const handleSearchRoom = async (e) => {
    e.preventDefault();
    setSearchError('');
    setSearching(true);
    try {
      const res = await examService.getExamByRoom(searchCode.trim());
      const serverOffsetMs = res.data.serverTime ? res.data.serverTime - Date.now() : 0;
      setFoundExam({ ...res.data.data, serverOffsetMs });
    } catch (err) {
      setFoundExam(null);
      setSearchError(err.response?.data?.message || 'Không tìm thấy phòng thi với mã này.');
    } finally {
      setSearching(false);
    }
  };

  // Tính toán thống kê nhanh từ lịch sử làm bài
  const totalExams = history.length;
  const avgScore =
    totalExams > 0
      ? (history.reduce((sum, item) => sum + (Number(item.score) || 0), 0) / totalExams).toFixed(1)
      : '—';
  const highestScore =
    totalExams > 0
      ? Math.max(...history.map((item) => Number(item.score) || 0)).toFixed(1)
      : '—';

  const getScoreBadgeStyle = (score) => {
    const num = Number(score) || 0;
    if (num >= 8) {
      return { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0' };
    }
    if (num >= 5) {
      return { bg: '#eef2ff', color: '#4f46e5', border: '#c7d2fe' };
    }
    return { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Hàng thẻ thống kê tổng quan */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
        }}
      >
        <div
          className="surface-card"
          style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 16 }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: '#eef2ff',
              color: '#4f46e5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FileCheck2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
              Bài thi đã hoàn thành
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>
              {totalExams}
            </div>
          </div>
        </div>

        <div
          className="surface-card"
          style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 16 }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: '#ecfdf5',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <TrendingUp size={24} />
          </div>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
              Điểm trung bình
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>
              {avgScore} <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>/ 10</span>
            </div>
          </div>
        </div>

        <div
          className="surface-card"
          style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 16 }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: '#fffbeb',
              color: '#f59e0b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Award size={24} />
          </div>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
              Điểm cao nhất
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>
              {highestScore} <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>/ 10</span>
            </div>
          </div>
        </div>
      </div>

      {/* Khu vực nội dung chính 2 cột */}
      <div className="dashboard-grid">
        {/* Cột trái: Tra cứu & Vào phòng thi */}
        <div className="surface-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <KeyRound size={18} />
            </div>
            <h3 style={{ margin: 0 }}>Tra cứu & Vào Phòng Thi</h3>
          </div>
          <p style={{ margin: '0 0 16px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Nhập mã phòng do giảng viên cung cấp để kiểm tra thông tin và bắt đầu làm bài.
          </p>

          <form onSubmit={handleSearchRoom} style={{ display: 'flex', gap: 10 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search
                size={17}
                style={{
                  position: 'absolute',
                  left: 13,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                className="form-control"
                style={{
                  paddingLeft: 40,
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase',
                }}
                placeholder="Nhập mã phòng (VD: 001)"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={searching}
              style={{ whiteSpace: 'nowrap' }}
            >
              <Search size={16} />
              {searching ? 'Đang tìm...' : 'Tìm phòng'}
            </button>
          </form>

          {/* Thông báo lỗi tìm phòng */}
          {searchError && (
            <div
              style={{
                marginTop: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--danger-bg)',
                border: '1px solid var(--danger-border)',
                color: '#b91c1c',
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{searchError}</span>
            </div>
          )}

          {/* Thẻ kết quả phòng thi tìm thấy */}
          {foundExam && (
            <div
              style={{
                marginTop: 18,
                padding: 20,
                borderRadius: 14,
                background: 'linear-gradient(180deg, #ecfdf5 0%, #f8fafc 100%)',
                border: '1.5px solid #6ee7b7',
                boxShadow: '0 6px 16px rgba(16, 185, 129, 0.1)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    background: '#10b981',
                    color: '#fff',
                    fontSize: 11.5,
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: 99,
                  }}
                >
                  <CheckCircle2 size={13} /> Phòng thi hợp lệ
                </span>
                <span className="room-badge">Mã: {foundExam.roomCode || searchCode}</span>
              </div>

              <h4 style={{ margin: '6px 0', color: '#065f46', fontSize: 18, fontWeight: 800 }}>
                {foundExam.title}
              </h4>

              {foundExam.description && (
                <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  {foundExam.description}
                </p>
              )}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  padding: '10px 12px',
                  background: '#fff',
                  borderRadius: 10,
                  border: '1px solid #d1fae5',
                  marginBottom: 16,
                  fontSize: 12.5,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                  <User size={15} color="#059669" />
                  <span>
                    GV: <b style={{ color: 'var(--text-primary)' }}>{foundExam.teacherName}</b>
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                  <Clock size={15} color="#059669" />
                  <span>
                    <b style={{ color: 'var(--text-primary)' }}>{foundExam.durationMinutes}</b> phút
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                  <HelpCircle size={15} color="#059669" />
                  <span>
                    <b style={{ color: 'var(--text-primary)' }}>{foundExam.questionCount}</b> câu hỏi
                  </span>
                </div>
              </div>

              <StartExamButton
                startTime={foundExam.startTime}
                serverOffsetMs={foundExam.serverOffsetMs || 0}
                onStart={() => navigate(`/student/exam/${foundExam._id}`)}
              />
            </div>
          )}
        </div>

        {/* Cột phải: Lịch sử làm bài & Xem lại chi tiết */}
        <div className="surface-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <History size={18} />
              </div>
              <h3 style={{ margin: 0 }}>Lịch sử bài thi đã nộp</h3>
            </div>
            <span
              style={{
                background: '#f1f5f9',
                color: 'var(--text-secondary)',
                padding: '4px 10px',
                borderRadius: 99,
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {history.length} bài thi
            </span>
          </div>

          {history.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '36px 20px',
                background: '#f8fafc',
                borderRadius: 12,
                border: '1px dashed #cbd5e1',
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: '#eef2ff',
                  color: 'var(--primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 10,
                }}
              >
                <FileCheck2 size={24} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
                Chưa có bài thi nào được nộp
              </div>
              <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
                Hãy nhập mã phòng thi ở cột bên trái để bắt đầu bài kiểm tra đầu tiên của bạn.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {history.map((h) => {
                const badge = getScoreBadgeStyle(h.score);
                return (
                  <div key={h._id} className="item-card" style={{ marginBottom: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 12,
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <b style={{ fontSize: 15.5, color: 'var(--text-primary)' }}>
                            {h.examId?.title || 'Đề thi'}
                          </b>
                          <span className="room-badge">Mã: {h.examId?.roomCode || 'N/A'}</span>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 12,
                            fontSize: 12.5,
                            color: 'var(--text-secondary)',
                            marginTop: 8,
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <CheckCircle2 size={14} color="#10b981" />
                            Đúng <b style={{ color: 'var(--text-primary)' }}>{h.correctCount}/{h.totalQuestions}</b> câu
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Calendar size={14} />
                            {new Date(h.createdAt || h.submittedAt).toLocaleString('vi-VN', {
                              timeZone: 'Asia/Ho_Chi_Minh',
                            })}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div
                          style={{
                            background: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                            padding: '6px 12px',
                            borderRadius: 10,
                            fontWeight: 800,
                            fontSize: 15,
                            minWidth: 76,
                            textAlign: 'center',
                          }}
                        >
                          {h.score} / 10
                        </div>

                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => navigate(`/student/result/${h._id}`)}
                          style={{ fontWeight: 600 }}
                        >
                          <Eye size={15} /> Xem lại
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}