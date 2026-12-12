import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { examService } from '../../services/examService';
import {
  BarChart3,
  Users,
  TrendingUp,
  Award,
  CheckCircle2,
  Search,
  Download,
  Clock,
  ArrowUpDown,
  Inbox,
} from 'lucide-react';

const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

export default function ExamResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState(searchParams.get('examId') || '');
  const [participantsData, setParticipantsData] = useState(null);
  const [searchStudent, setSearchStudent] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'highest' | 'lowest'

  useEffect(() => {
    examService.getExams().then((res) => {
      const list = res.data.data || [];
      setExams(list);
      if (!selectedExamId && list.length > 0) {
        setSelectedExamId(list[0]._id);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedExamId) return;
    setSearchParams({ examId: selectedExamId });

    examService
      .getParticipants(selectedExamId)
      .then((res) => setParticipantsData({ ...res.data, examId: selectedExamId }))
      .catch(console.error);

    const socket = io(SOCKET_URL);
    socket.emit('exam:join_room', selectedExamId);

    socket.on('exam:new_submission', (newSub) => {
      setParticipantsData((prev) => {
        if (!prev || prev.examId !== newSub.examId) return prev;
        const exists = prev.results.some((r) => r.resultId === newSub.resultId);
        if (exists) return prev;
        return { ...prev, results: [newSub, ...prev.results] };
      });
    });

    return () => {
      socket.emit('exam:leave_room', selectedExamId);
      socket.disconnect();
    };
  }, [selectedExamId, setSearchParams]);

  const rawResults = participantsData?.results || [];

  // Thống kê tổng quan phòng thi (tự động cập nhật realtime)
  const stats = useMemo(() => {
    const total = rawResults.length;
    if (total === 0) {
      return { total: 0, avg: '—', highest: '—', passRate: '—' };
    }
    const scores = rawResults.map((r) => Number(r.score) || 0);
    const avg = (scores.reduce((a, b) => a + b, 0) / total).toFixed(1);
    const highest = Math.max(...scores).toFixed(1);
    const passed = scores.filter((s) => s >= 5).length;
    const passRate = `${Math.round((passed / total) * 100)}%`;
    return { total, avg, highest, passRate };
  }, [rawResults]);

  // Lọc và sắp xếp danh sách thí sinh
  const displayedResults = useMemo(() => {
    const keyword = searchStudent.trim().toLowerCase();
    const filtered = rawResults.filter(
      (r) =>
        !keyword ||
        r.studentName?.toLowerCase().includes(keyword) ||
        r.studentCode?.toLowerCase().includes(keyword)
    );

    if (sortBy === 'highest') {
      return [...filtered].sort((a, b) => Number(b.score) - Number(a.score));
    }
    if (sortBy === 'lowest') {
      return [...filtered].sort((a, b) => Number(a.score) - Number(b.score));
    }
    return filtered;
  }, [rawResults, searchStudent, sortBy]);

  const getScoreBadge = (score) => {
    const num = Number(score) || 0;
    if (num >= 8) return { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0' };
    if (num >= 5) return { bg: '#eef2ff', color: '#4f46e5', border: '#c7d2fe' };
    return { bg: '#fef2f2', color: '#dc2626', border: '#fecaca' };
  };

  // Xuất file CSV mở trực tiếp bằng Excel
  const handleExportCSV = () => {
    if (displayedResults.length === 0) return;
    const currentExam = exams.find((e) => e._id === selectedExamId);
    const header = ['STT', 'Ho ten sinh vien', 'Ma sinh vien', 'So cau dung', 'Tong so cau', 'Diem so', 'Thoi gian nop'];
    const rows = displayedResults.map((r, idx) => [
      idx + 1,
      `"${r.studentName || ''}"`,
      `"${r.studentCode || ''}"`,
      r.correctCount,
      r.totalQuestions,
      r.score,
      `"${new Date(r.submittedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}"`,
    ]);

    const csvContent = '\uFEFF' + [header.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Bang_diem_${currentExam?.roomCode || 'phong_thi'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Hàng 4 thẻ thống kê lớp học */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
        }}
      >
        <div
          className="surface-card"
          style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: '#eef2ff',
              color: '#4f46e5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Users size={22} />
          </div>
          <div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>
              Thí sinh đã nộp
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>
              {stats.total}
            </div>
          </div>
        </div>

        <div
          className="surface-card"
          style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: '#ecfdf5',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <TrendingUp size={22} />
          </div>
          <div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>
              Điểm trung bình lớp
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>
              {stats.avg}{' '}
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>/ 10</span>
            </div>
          </div>
        </div>

        <div
          className="surface-card"
          style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: '#fffbeb',
              color: '#f59e0b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Award size={22} />
          </div>
          <div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>
              Điểm cao nhất
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>
              {stats.highest}{' '}
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>/ 10</span>
            </div>
          </div>
        </div>

        <div
          className="surface-card"
          style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: '#f0fdf4',
              color: '#16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 600 }}>
              Tỷ lệ đạt (≥ 5.0)
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>
              {stats.passRate}
            </div>
          </div>
        </div>
      </div>

      {/* Khung bảng điểm chính */}
      <div className="surface-card">
        {/* Header chọn đề thi & trạng thái Live */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            paddingBottom: 16,
            marginBottom: 16,
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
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
              <BarChart3 size={18} />
            </div>
            <h3 style={{ margin: 0 }}>Bảng điểm trực tiếp</h3>
            <span
              className="live-badge"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: '#10b981',
                  display: 'inline-block',
                  animation: 'pulse 1.5s infinite',
                }}
              />
              LIVE REALTIME
            </span>
          </div>

          <select
            className="form-control"
            style={{ maxWidth: 360, fontWeight: 600 }}
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
          >
            {exams.map((ex) => (
              <option key={ex._id} value={ex._id}>
                {ex.title} (Mã phòng: {ex.roomCode})
              </option>
            ))}
          </select>
        </div>

        {/* Thanh công cụ: Tìm sinh viên, Sắp xếp & Xuất CSV */}
        {rawResults.length > 0 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 16,
            }}
          >
            <div style={{ position: 'relative', flex: 1, minWidth: 220, maxWidth: 340 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                className="form-control"
                style={{ paddingLeft: 36, fontSize: 13.5 }}
                placeholder="Tìm theo tên hoặc mã sinh viên..."
                value={searchStudent}
                onChange={(e) => setSearchStudent(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ArrowUpDown size={15} color="var(--text-muted)" />
                <select
                  className="form-control"
                  style={{ width: 'auto', fontSize: 13.5 }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Mới nộp nhất (Realtime)</option>
                  <option value="highest">Điểm cao nhất → thấp nhất</option>
                  <option value="lowest">Điểm thấp nhất → cao nhất</option>
                </select>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleExportCSV}
                style={{ padding: '9px 14px' }}
              >
                <Download size={15} /> Xuất Excel (.CSV)
              </button>
            </div>
          </div>
        )}

        {/* Danh sách kết quả thí sinh */}
        {participantsData && (
          <>
            {displayedResults.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '44px 20px',
                  background: '#f8fafc',
                  borderRadius: 12,
                  border: '1px dashed #cbd5e1',
                }}
              >
                <Inbox size={34} color="var(--text-muted)" style={{ marginBottom: 8 }} />
                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
                  {rawResults.length === 0
                    ? 'Chưa có sinh viên nào nộp bài cho phòng thi này'
                    : 'Không tìm thấy thí sinh phù hợp'}
                </div>
                <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
                  {rawResults.length === 0
                    ? 'Hệ thống đang lắng nghe trực tuyến — điểm số sẽ tự động hiển thị ngay khi thí sinh bấm nộp bài.'
                    : 'Thử nhập từ khóa tên hoặc mã sinh viên khác.'}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {displayedResults.map((r, idx) => {
                  const badge = getScoreBadge(r.score);
                  return (
                    <div
                      key={r.resultId}
                      className="item-card"
                      style={{
                        marginBottom: 0,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: '#f1f5f9',
                            color: 'var(--text-secondary)',
                            fontWeight: 800,
                            fontSize: 13,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          #{idx + 1}
                        </span>

                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <b style={{ fontSize: 15.5, color: 'var(--text-primary)' }}>
                              {r.studentName}
                            </b>
                            {r.studentCode && (
                              <span
                                style={{
                                  background: '#f1f5f9',
                                  color: 'var(--text-secondary)',
                                  padding: '2px 8px',
                                  borderRadius: 6,
                                  fontSize: 12,
                                  fontWeight: 600,
                                }}
                              >
                                {r.studentCode}
                              </span>
                            )}
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              fontSize: 12.5,
                              color: 'var(--text-secondary)',
                              marginTop: 4,
                            }}
                          >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <Clock size={13} />
                              Nộp lúc:{' '}
                              {new Date(r.submittedAt).toLocaleString('vi-VN', {
                                timeZone: 'Asia/Ho_Chi_Minh',
                              })}
                            </span>
                            <span>•</span>
                            <span>
                              Đúng <b>{r.correctCount}/{r.totalQuestions}</b> câu
                            </span>
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          background: badge.bg,
                          color: badge.color,
                          border: `1px solid ${badge.border}`,
                          padding: '7px 14px',
                          borderRadius: 10,
                          fontWeight: 800,
                          fontSize: 16,
                          minWidth: 96,
                          textAlign: 'center',
                        }}
                      >
                        {r.score} / 10
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}