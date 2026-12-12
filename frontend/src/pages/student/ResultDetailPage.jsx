import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { examService } from '../../services/examService';
import {
  Trophy,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  MinusCircle,
  ClipboardList,
  Loader2,
  Check,
  Filter,
} from 'lucide-react';

export default function ResultDetailPage() {
  const { resultId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [result, setResult] = useState(location.state?.preloadedResult || null);
  const [loading, setLoading] = useState(!location.state?.preloadedResult);
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'wrong' | 'correct'

  useEffect(() => {
    if (result) return;
    examService
      .getResultDetail(resultId)
      .then((res) => setResult(res.data.result))
      .catch((err) => {
        alert(err.response?.data?.message || 'Không tìm thấy chi tiết bài làm');
        navigate('/student/dashboard');
      })
      .finally(() => setLoading(false));
  }, [resultId, result, navigate]);

  if (loading || !result) {
    return (
      <div
        className="surface-card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 20px',
          gap: 12,
          color: 'var(--text-secondary)',
        }}
      >
        <Loader2 size={32} color="var(--primary)" style={{ animation: 'spin 1s linear infinite' }} />
        <span style={{ fontWeight: 600 }}>Đang tải chi tiết bài làm...</span>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const scoreNum = Number(result.score) || 0;
  const wrongOrSkippedCount = (result.totalQuestions || 0) - (result.correctCount || 0);

  const getScoreTheme = (score) => {
    if (score >= 8) {
      return {
        gradient: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
        border: '#6ee7b7',
        accent: '#059669',
        badgeText: 'Xuất sắc',
      };
    }
    if (score >= 5) {
      return {
        gradient: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
        border: '#a5b4fc',
        accent: '#4f46e5',
        badgeText: 'Hoàn thành tốt',
      };
    }
    return {
      gradient: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
      border: '#fca5a5',
      accent: '#dc2626',
      badgeText: 'Cần cố gắng thêm',
    };
  };

  const theme = getScoreTheme(scoreNum);

  const filteredReview = (result.review || []).filter((item) => {
    if (filterMode === 'correct') return item.isCorrect;
    if (filterMode === 'wrong') return !item.isCorrect;
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Thanh điều hướng quay lại */}
      <div>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/student/dashboard')}>
          <ArrowLeft size={15} /> Quay về Phòng thi & Lịch sử
        </button>
      </div>

      {/* Thẻ tổng kết điểm số */}
      <div
        className="surface-card"
        style={{
          background: theme.gradient,
          border: `1.5px solid ${theme.border}`,
          textAlign: 'center',
          padding: '30px 24px',
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: '#fff',
            color: theme.accent,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
            boxShadow: '0 6px 16px rgba(15, 23, 42, 0.08)',
          }}
        >
          <Trophy size={28} />
        </div>

        <div style={{ marginBottom: 6 }}>
          <span
            style={{
              background: '#fff',
              color: theme.accent,
              fontSize: 12,
              fontWeight: 700,
              padding: '4px 12px',
              borderRadius: 99,
              border: `1px solid ${theme.border}`,
            }}
          >
            {theme.badgeText}
          </span>
        </div>

        <h2 style={{ margin: '8px 0 4px', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>
          {result.examTitle}
        </h2>

        <div
          style={{
            fontSize: 44,
            fontWeight: 800,
            color: theme.accent,
            lineHeight: 1.15,
            margin: '12px 0 18px',
            letterSpacing: '-0.02em',
          }}
        >
          {result.score}{' '}
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-secondary)' }}>/ 10 điểm</span>
        </div>

        {/* Thống kê số câu đúng / sai */}
        <div
          style={{
            display: 'inline-flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 12,
            background: 'rgba(255, 255, 255, 0.85)',
            padding: '10px 18px',
            borderRadius: 12,
            border: '1px solid rgba(255, 255, 255, 0.9)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
            <CheckCircle2 size={17} color="#10b981" />
            <span>
              Đúng: <b style={{ color: '#059669' }}>{result.correctCount}</b> câu
            </span>
          </div>
          <span style={{ color: '#cbd5e1' }}>|</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
            <XCircle size={17} color="#ef4444" />
            <span>
              Sai / Bỏ trống: <b style={{ color: '#dc2626' }}>{wrongOrSkippedCount}</b> câu
            </span>
          </div>
          <span style={{ color: '#cbd5e1' }}>|</span>
          <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            Tổng số: <b style={{ color: 'var(--text-primary)' }}>{result.totalQuestions}</b> câu
          </div>
        </div>
      </div>

      {/* Khu vực xem lại chi tiết từng câu hỏi */}
      <div className="surface-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            paddingBottom: 16,
            marginBottom: 18,
            borderBottom: '1px solid var(--border-color)',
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
              <ClipboardList size={18} />
            </div>
            <h3 style={{ margin: 0 }}>Chi tiết bài làm & Đáp án chuẩn</h3>
          </div>

          {/* Bộ lọc nhanh */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Filter size={15} color="var(--text-muted)" style={{ marginRight: 2 }} />
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`btn btn-sm ${filterMode === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            >
              Tất cả ({result.review?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('wrong')}
              className={`btn btn-sm ${filterMode === 'wrong' ? 'btn-danger' : 'btn-secondary'}`}
            >
              Câu sai ({wrongOrSkippedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('correct')}
              className={`btn btn-sm ${filterMode === 'correct' ? 'btn-success' : 'btn-secondary'}`}
            >
              Câu đúng ({result.correctCount || 0})
            </button>
          </div>
        </div>

        {filteredReview.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '32px 16px',
              background: '#f8fafc',
              borderRadius: 12,
              color: 'var(--text-secondary)',
              fontSize: 14,
            }}
          >
            Không có câu hỏi nào trong mục lọc này.
          </div>
        ) : (
          filteredReview.map((item) => {
            const originalIndex = (result.review || []).findIndex(
              (q) => q.questionId === item.questionId
            );

            return (
              <div
                key={item.questionId}
                className={`review-question ${item.isCorrect ? 'correct' : 'wrong'}`}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 12,
                    marginBottom: 12,
                  }}
                >
                  <div style={{ fontSize: 15.5, lineHeight: 1.5, color: 'var(--text-primary)' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        background: item.isCorrect ? 'var(--success-bg)' : 'var(--danger-bg)',
                        color: item.isCorrect ? '#065f46' : '#991b1b',
                        fontWeight: 700,
                        fontSize: 12.5,
                        padding: '2px 8px',
                        borderRadius: 6,
                        marginRight: 8,
                      }}
                    >
                      Câu {originalIndex + 1}
                    </span>
                    <b>{item.content}</b>
                  </div>

                  {item.isCorrect ? (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: 'var(--success-bg)',
                        color: '#059669',
                        border: '1px solid var(--success-border)',
                        padding: '4px 10px',
                        borderRadius: 99,
                        fontWeight: 700,
                        fontSize: 12,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <CheckCircle2 size={14} /> Đúng
                    </span>
                  ) : item.selectedOption ? (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: 'var(--danger-bg)',
                        color: '#dc2626',
                        border: '1px solid var(--danger-border)',
                        padding: '4px 10px',
                        borderRadius: 99,
                        fontWeight: 700,
                        fontSize: 12,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <XCircle size={14} /> Sai
                    </span>
                  ) : (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: '#f1f5f9',
                        color: '#475569',
                        border: '1px solid #cbd5e1',
                        padding: '4px 10px',
                        borderRadius: 99,
                        fontWeight: 700,
                        fontSize: 12,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <MinusCircle size={14} /> Bỏ trống
                    </span>
                  )}
                </div>

                <div className="option-list">
                  {item.options.map((opt) => {
                    const isCorrectOpt = opt.key === item.correctOption;
                    const isSelectedWrong = opt.key === item.selectedOption && !item.isCorrect;

                    let cls = 'review-option';
                    if (isCorrectOpt) cls += ' is-correct';
                    else if (isSelectedWrong) cls += ' is-wrong';

                    return (
                      <div
                        key={opt.key}
                        className={cls}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <div>
                          <b>{opt.key}.</b> {opt.text}
                        </div>

                        {isCorrectOpt && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: 12,
                              fontWeight: 700,
                              color: '#059669',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <CheckCircle2 size={14} /> Đáp án đúng
                          </span>
                        )}

                        {isSelectedWrong && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: 12,
                              fontWeight: 700,
                              color: '#dc2626',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <XCircle size={14} /> Bạn đã chọn
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <button
            className="btn btn-primary"
            style={{ padding: '12px 26px', fontSize: 15 }}
            onClick={() => navigate('/student/dashboard')}
          >
            <Check size={18} /> Đã xem xong & Quay về trang chính
          </button>
        </div>
      </div>
    </div>
  );
}