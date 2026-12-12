import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { questionService } from '../../services/questionService';
import { examService } from '../../services/examService';
import {
  FilePlus2,
  Clock,
  KeyRound,
  CalendarClock,
  ShieldCheck,
  Shuffle,
  Eye,
  EyeOff,
  ListChecks,
  Search,
  Dices,
  CheckCircle2,
  BarChart3,
  Trash2,
  FolderOpen,
  HelpCircle,
  Repeat,
  Copy,
  Check,
} from 'lucide-react';

export default function CreateExamPage() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [exams, setExams] = useState([]);
  const [selectedQIds, setSelectedQIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');

  // Bộ lọc & Sinh đề ngẫu nhiên
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [randomCount, setRandomCount] = useState(5);

  // Form cấu hình đề thi chuẩn quốc tế
  const [examForm, setExamForm] = useState({
    title: '',
    description: '',
    durationMinutes: 15,
    roomCode: '',
    startTime: '',
    endTime: '',
    maxAttempts: 1,
    shuffleQuestions: true,
    shuffleOptions: true,
    showResultReview: true,
  });

  const loadData = () => {
    Promise.all([questionService.getQuestions(), examService.getExams()])
      .then(([qRes, eRes]) => {
        setQuestions(qRes.data.data || []);
        setExams(eRes.data.data || []);
      })
      .catch(console.error);
  };

  useEffect(() => {
    loadData();
  }, []);

  const subjects = useMemo(() => {
    const set = new Set(questions.map((q) => q.subject || 'Khác'));
    return ['ALL', ...Array.from(set)];
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchSub = subjectFilter === 'ALL' || (q.subject || 'Khác') === subjectFilter;
      const matchKey = q.content.toLowerCase().includes(searchKeyword.toLowerCase());
      return matchSub && matchKey;
    });
  }, [questions, subjectFilter, searchKeyword]);

  const handlePickRandom = () => {
    if (filteredQuestions.length === 0) return alert('Không có câu hỏi nào trong bộ lọc!');
    const count = Math.min(Math.max(1, Number(randomCount)), filteredQuestions.length);
    const shuffled = [...filteredQuestions].sort(() => 0.5 - Math.random());
    const pickedIds = shuffled.slice(0, count).map((q) => q._id);
    setSelectedQIds(pickedIds);
  };

  const handleToggleSelectAll = () => {
    const filteredIds = filteredQuestions.map((q) => q._id);
    const allSelected = filteredIds.length > 0 && filteredIds.every((id) => selectedQIds.includes(id));
    if (allSelected) {
      setSelectedQIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedQIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (selectedQIds.length === 0) return alert('Vui lòng chọn ít nhất 1 câu hỏi cho đề thi!');

    setSubmitting(true);
    try {
      await examService.createExam({
        ...examForm,
        startTime: examForm.startTime ? `${examForm.startTime}:00+07:00` : new Date().toISOString(),
        endTime: examForm.endTime ? `${examForm.endTime}:00+07:00` : null,
        questions: selectedQIds,
      });
      alert('Tạo đề thi thành công!');
      setExamForm({
        title: '',
        description: '',
        durationMinutes: 15,
        roomCode: '',
        startTime: '',
        endTime: '',
        maxAttempts: 1,
        shuffleQuestions: true,
        shuffleOptions: true,
        showResultReview: true,
      });
      setSelectedQIds([]);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi tạo đề thi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExam = async (examId, title) => {
    if (!window.confirm(`Bạn chắc chắn muốn xóa đề thi "${title}"?`)) return;
    try {
      await examService.deleteExam(examId);
      setExams((prev) => prev.filter((ex) => ex._id !== examId));
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xóa đề thi');
    }
  };

  const handleCopyRoomCode = (code) => {
    if (!code) return;
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const sectionBoxStyle = {
    background: '#f8fafc',
    padding: 16,
    borderRadius: 12,
    border: '1px solid var(--border-color)',
  };

  const stepBadgeStyle = {
    width: 22,
    height: 22,
    borderRadius: 6,
    background: 'var(--primary)',
    color: '#fff',
    fontSize: 12,
    fontWeight: 800,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  return (
    <div className="dashboard-grid">
      {/* CỘT TRÁI: FORM TẠO ĐỀ THI */}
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
            <FilePlus2 size={19} />
          </div>
          <h3 style={{ margin: 0 }}>Thiết lập Đề Thi Mới</h3>
        </div>
        <p style={{ margin: '0 0 18px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Cấu hình thông tin phòng thi, quy chế chống gian lận và chọn bộ câu hỏi từ ngân hàng.
        </p>

        <form onSubmit={handleCreateExam} className="form-stack">
          {/* BƯỚC 1: THÔNG TIN CƠ BẢN */}
          <div style={sectionBoxStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={stepBadgeStyle}>1</span>
              <b style={{ fontSize: 13, color: 'var(--primary)', letterSpacing: '0.3px' }}>
                THÔNG TIN CƠ BẢN
              </b>
            </div>

            <div className="form-stack">
              <div>
                <label className="form-label">Tên kỳ thi / Đề thi *</label>
                <input
                  className="form-control"
                  style={{ backgroundColor: '#fff' }}
                  placeholder="VD: Kiểm tra giữa kỳ Lập trình Web"
                  required
                  value={examForm.title}
                  onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Hướng dẫn làm bài / Mô tả ngắn</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: 62, backgroundColor: '#fff', resize: 'vertical' }}
                  placeholder="Ghi chú nội quy hoặc phạm vi kiến thức cho thí sinh..."
                  value={examForm.description}
                  onChange={(e) => setExamForm({ ...examForm, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="form-label">Thời lượng (phút) *</label>
                  <div style={{ position: 'relative' }}>
                    <Clock
                      size={15}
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
                      style={{ paddingLeft: 34, backgroundColor: '#fff' }}
                      type="number"
                      min="1"
                      required
                      value={examForm.durationMinutes}
                      onChange={(e) =>
                        setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Mã phòng thi (Tùy chọn)</label>
                  <div style={{ position: 'relative' }}>
                    <KeyRound
                      size={15}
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
                      style={{
                        paddingLeft: 34,
                        backgroundColor: '#fff',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                      }}
                      placeholder="Tự động sinh mã"
                      value={examForm.roomCode}
                      onChange={(e) =>
                        setExamForm({ ...examForm, roomCode: e.target.value.toUpperCase() })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BƯỚC 2: LỊCH TỔ CHỨC THI */}
          <div style={sectionBoxStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={stepBadgeStyle}>2</span>
              <CalendarClock size={16} color="var(--primary)" />
              <b style={{ fontSize: 13, color: 'var(--primary)', letterSpacing: '0.3px' }}>
                LỊCH TỔ CHỨC THI (GIỜ VN UTC+7)
              </b>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label className="form-label">Giờ mở phòng (Trống = mở ngay)</label>
                <input
                  className="form-control"
                  style={{ backgroundColor: '#fff', fontSize: 13 }}
                  type="datetime-local"
                  value={examForm.startTime}
                  onChange={(e) => setExamForm({ ...examForm, startTime: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Hạn chót đóng phòng (Tùy chọn)</label>
                <input
                  className="form-control"
                  style={{ backgroundColor: '#fff', fontSize: 13 }}
                  type="datetime-local"
                  value={examForm.endTime}
                  onChange={(e) => setExamForm({ ...examForm, endTime: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* BƯỚC 3: QUY CHẾ KHẢO THÍ & CHỐNG GIAN LẬN */}
          <div style={sectionBoxStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={stepBadgeStyle}>3</span>
              <ShieldCheck size={16} color="var(--primary)" />
              <b style={{ fontSize: 13, color: 'var(--primary)', letterSpacing: '0.3px' }}>
                QUY CHẾ KHẢO THÍ & CHỐNG GIAN LẬN
              </b>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label className="form-label">Số lượt thi tối đa cho mỗi sinh viên</label>
              <select
                className="form-control"
                style={{ backgroundColor: '#fff' }}
                value={examForm.maxAttempts}
                onChange={(e) => setExamForm({ ...examForm, maxAttempts: Number(e.target.value) })}
              >
                <option value={1}>1 lần duy nhất (Thi chính thức)</option>
                <option value={2}>Tối đa 2 lần</option>
                <option value={3}>Tối đa 3 lần</option>
                <option value={99}>Không giới hạn (Luyện tập / Thi thử)</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: '#fff',
                  border: '1px solid var(--border-color)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={examForm.shuffleQuestions}
                  onChange={(e) =>
                    setExamForm({ ...examForm, shuffleQuestions: e.target.checked })
                  }
                />
                <Shuffle size={15} color="var(--primary)" />
                <span>Đảo ngẫu nhiên thứ tự câu hỏi cho từng thí sinh</span>
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: '#fff',
                  border: '1px solid var(--border-color)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={examForm.shuffleOptions}
                  onChange={(e) => setExamForm({ ...examForm, shuffleOptions: e.target.checked })}
                />
                <Dices size={15} color="var(--primary)" />
                <span>Đảo ngẫu nhiên thứ tự đáp án (A, B, C, D)</span>
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: '#fff',
                  border: '1px solid var(--border-color)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={examForm.showResultReview}
                  onChange={(e) =>
                    setExamForm({ ...examForm, showResultReview: e.target.checked })
                  }
                />
                <Eye size={15} color="var(--primary)" />
                <span>Cho phép thí sinh xem lại đáp án đúng/sai sau khi nộp</span>
              </label>
            </div>
          </div>

          {/* BƯỚC 4: CẤU TRÚC CÂU HỎI */}
          <div style={sectionBoxStyle}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={stepBadgeStyle}>4</span>
                <ListChecks size={16} color="var(--primary)" />
                <b style={{ fontSize: 13, color: 'var(--primary)', letterSpacing: '0.3px' }}>
                  CHỌN CÂU HỎI ({selectedQIds.length} ĐÃ CHỌN)
                </b>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleToggleSelectAll}
              >
                Chọn / Bỏ chọn tất cả
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 8, marginBottom: 8 }}>
              <select
                className="form-control"
                style={{ backgroundColor: '#fff', fontSize: 13 }}
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
              >
                {subjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub === 'ALL' ? 'Tất cả môn học' : `Môn: ${sub}`}
                  </option>
                ))}
              </select>

              <div style={{ position: 'relative' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 11,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  className="form-control"
                  style={{ paddingLeft: 34, backgroundColor: '#fff', fontSize: 13 }}
                  placeholder="Tìm nội dung câu hỏi..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
              <input
                className="form-control"
                type="number"
                min="1"
                max={filteredQuestions.length || 100}
                style={{ width: 80, backgroundColor: '#fff', fontSize: 13, fontWeight: 700 }}
                value={randomCount}
                onChange={(e) => setRandomCount(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handlePickRandom}
                style={{ background: '#fff' }}
              >
                <Dices size={15} color="var(--primary)" /> Lấy ngẫu nhiên {randomCount} câu
              </button>
            </div>

            <div
              style={{
                maxHeight: 240,
                overflowY: 'auto',
                background: '#fff',
                border: '1px solid #cbd5e1',
                padding: 8,
                borderRadius: 10,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              {filteredQuestions.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '12px 0', textAlign: 'center' }}>
                  Không tìm thấy câu hỏi phù hợp trong ngân hàng.
                </p>
              ) : (
                filteredQuestions.map((q, idx) => {
                  const isChecked = selectedQIds.includes(q._id);
                  return (
                    <label
                      key={q._id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 8,
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: isChecked ? '1px solid #a5b4fc' : '1px solid transparent',
                        background: isChecked ? 'var(--primary-light)' : '#f8fafc',
                        fontSize: 13,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        style={{ marginTop: 3 }}
                        onChange={() =>
                          setSelectedQIds((prev) =>
                            prev.includes(q._id) ? prev.filter((i) => i !== q._id) : [...prev, q._id]
                          )
                        }
                      />
                      <span style={{ lineHeight: 1.4 }}>
                        <span
                          style={{
                            color: 'var(--primary)',
                            fontWeight: 700,
                            fontSize: 11.5,
                            marginRight: 6,
                          }}
                        >
                          [{q.subject || 'Chung'}]
                        </span>
                        <b>Câu {idx + 1}:</b> {q.content}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={submitting}
            style={{ padding: '12px 20px', fontSize: 15 }}
          >
            <CheckCircle2 size={18} />
            {submitting ? 'Đang xuất bản đề thi...' : `Xuất bản Đề thi (${selectedQIds.length} câu)`}
          </button>
        </form>
      </div>

      {/* CỘT PHẢI: DANH SÁCH ĐỀ THI ĐÃ XUẤT BẢN */}
      <div className="surface-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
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
              <FolderOpen size={18} />
            </div>
            <h3 style={{ margin: 0 }}>Danh sách Đề thi đã tạo</h3>
          </div>
          <span
            style={{
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              padding: '4px 12px',
              borderRadius: 99,
              fontSize: 12.5,
              fontWeight: 700,
            }}
          >
            {exams.length} đề thi
          </span>
        </div>

        {exams.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '44px 20px',
              background: '#f8fafc',
              borderRadius: 12,
              border: '1px dashed #cbd5e1',
            }}
          >
            <FilePlus2 size={32} color="var(--text-muted)" style={{ marginBottom: 8 }} />
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
              Chưa có đề thi nào được xuất bản
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
              Hãy hoàn thiện cấu hình ở cột bên trái để mở phòng thi cho sinh viên.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {exams.map((ex) => (
              <div key={ex._id} className="item-card" style={{ marginBottom: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                    marginBottom: 10,
                  }}
                >
                  <b style={{ fontSize: 16, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                    {ex.title}
                  </b>

                  <button
                    type="button"
                    onClick={() => handleCopyRoomCode(ex.roomCode)}
                    className="room-badge"
                    title="Bấm để sao chép mã phòng"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span>Mã: {ex.roomCode}</span>
                    {copiedCode === ex.roomCode ? (
                      <Check size={13} color="#059669" />
                    ) : (
                      <Copy size={12} />
                    )}
                  </button>
                </div>

                {/* Thông số đề thi */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    fontSize: 13,
                    color: 'var(--text-secondary)',
                    marginBottom: 10,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={14} color="var(--primary)" />
                    <b>{ex.durationMinutes}</b> phút
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <HelpCircle size={14} color="var(--primary)" />
                    <b>{ex.questionCount}</b> câu
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Repeat size={14} color="var(--primary)" />
                    Tối đa <b>{ex.maxAttempts || 1}</b> lượt
                  </span>
                </div>

                {/* Huy hiệu quy chế */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                  {ex.shuffleQuestions && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: '#f1f5f9',
                        color: 'var(--text-secondary)',
                        padding: '3px 9px',
                        borderRadius: 6,
                        fontSize: 11.5,
                        fontWeight: 600,
                      }}
                    >
                      <Shuffle size={12} /> Trộn câu
                    </span>
                  )}
                  {ex.shuffleOptions && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: '#f1f5f9',
                        color: 'var(--text-secondary)',
                        padding: '3px 9px',
                        borderRadius: 6,
                        fontSize: 11.5,
                        fontWeight: 600,
                      }}
                    >
                      <Dices size={12} /> Đảo đáp án
                    </span>
                  )}
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      background: ex.showResultReview !== false ? 'var(--success-bg)' : '#fef2f2',
                      color: ex.showResultReview !== false ? '#065f46' : '#991b1b',
                      padding: '3px 9px',
                      borderRadius: 6,
                      fontSize: 11.5,
                      fontWeight: 600,
                    }}
                  >
                    {ex.showResultReview !== false ? (
                      <>
                        <Eye size={12} /> Xem đáp án
                      </>
                    ) : (
                      <>
                        <EyeOff size={12} /> Khóa đáp án
                      </>
                    )}
                  </span>
                </div>

                {/* Thời gian mở / đóng phòng */}
                {(ex.startTime || ex.endTime) && (
                  <div
                    style={{
                      fontSize: 12.5,
                      color: 'var(--text-secondary)',
                      background: '#f8fafc',
                      padding: '8px 12px',
                      borderRadius: 8,
                      border: '1px solid var(--border-color)',
                      marginBottom: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    {ex.startTime && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: '#10b981',
                            display: 'inline-block',
                          }}
                        />
                        <span>
                          Mở đề:{' '}
                          <b style={{ color: 'var(--text-primary)' }}>
                            {new Date(ex.startTime).toLocaleString('vi-VN', {
                              timeZone: 'Asia/Ho_Chi_Minh',
                              hour: '2-digit',
                              minute: '2-digit',
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                            })}
                          </b>
                        </span>
                      </div>
                    )}
                    {ex.endTime && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: '#ef4444',
                            display: 'inline-block',
                          }}
                        />
                        <span>
                          Đóng phòng:{' '}
                          <b style={{ color: 'var(--text-primary)' }}>
                            {new Date(ex.endTime).toLocaleString('vi-VN', {
                              timeZone: 'Asia/Ho_Chi_Minh',
                              hour: '2-digit',
                              minute: '2-digit',
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                            })}
                          </b>
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate(`/teacher/results?examId=${ex._id}`)}
                  >
                    <BarChart3 size={14} /> Xem bảng điểm (Realtime)
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDeleteExam(ex._id, ex.title)}
                  >
                    <Trash2 size={14} /> Xóa đề
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}