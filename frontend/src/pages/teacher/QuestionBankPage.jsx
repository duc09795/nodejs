import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { questionService } from '../../services/questionService';
import {
  PlusCircle,
  Plus,
  BookOpen,
  HelpCircle,
  CheckCircle2,
  Trash2,
  Search,
  Database,
  Sparkles,
  FileSpreadsheet,
  FileText,
  Upload,
  Download,
  X,
  AlertCircle,
} from 'lucide-react';

// Cấu hình worker đọc PDF cho Vite
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export default function QuestionBankPage() {
  const [questions, setQuestions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [saving, setSaving] = useState(false);

  // State cho Modal Import (Excel, Word, PDF)
  const [showImportModal, setShowImportModal] = useState(false);
  const [formatTab, setFormatTab] = useState('EXCEL'); // 'EXCEL' | 'WORD_PDF'
  const [importSubject, setImportSubject] = useState('Lập trình Web');
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const fileInputRef = useRef(null);

  const [qForm, setQForm] = useState({
    content: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctOption: 'A',
    subject: 'Lập trình Web',
  });

  const loadQuestions = () => {
    questionService
      .getQuestions()
      .then((res) => setQuestions(res.data.data || []))
      .catch(console.error);
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await questionService.createQuestion({
        content: qForm.content,
        options: [
          { key: 'A', text: qForm.optA },
          { key: 'B', text: qForm.optB },
          { key: 'C', text: qForm.optC },
          { key: 'D', text: qForm.optD },
        ],
        correctOption: qForm.correctOption,
        subject: qForm.subject,
      });
      setQForm((prev) => ({
        content: '',
        optA: '',
        optB: '',
        optC: '',
        optD: '',
        correctOption: 'A',
        subject: prev.subject,
      }));
      loadQuestions();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi lưu câu hỏi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa câu hỏi này khỏi ngân hàng?')) return;
    const backup = [...questions];
    setQuestions((prev) => prev.filter((q) => q._id !== id));
    try {
      await questionService.deleteQuestion(id);
    } catch (err) {
      setQuestions(backup);
      alert(err.response?.data?.message || 'Lỗi xóa câu hỏi');
    }
  };

  // Tải file Excel mẫu chuẩn 7 cột: id | question | a | b | c | d | correct answer
  const handleDownloadSample = () => {
    const sampleData = [
      {
        id: 1,
        question: 'HTML là viết tắt của cụm từ nào sau đây?',
        a: 'HyperText Markup Language',
        b: 'HighText Machine Language',
        c: 'Hyperlink and Text Markup Language',
        d: 'Home Tool Markup Language',
        'correct answer': 'A',
      },
      {
        id: 2,
        question: 'Thẻ HTML nào dùng để tạo tiêu đề lớn nhất?',
        a: '<head>',
        b: '<h6>',
        c: '<h1>',
        d: '<heading>',
        'correct answer': 'C',
      },
    ];
    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'DanhSachCauHoi');
    XLSX.writeFile(workbook, 'Mau_Import_Cau_Hoi.xlsx');
  };

  // Hàm bóc tách danh sách câu hỏi từ nội dung văn bản (Word / PDF)
  const parseQuestionsFromText = (rawText) => {
    // Tách theo từng khối bắt đầu bằng "Câu 1:", "Câu 2.", "Question 1:" hoặc "1."
    const blocks = rawText
      .split(/(?=(?:^|\n)\s*(?:(?:Câu|Question)\s*\d+\s*[:.)]|\d+\s*[.)]\s+))/i)
      .map((b) => b.trim())
      .filter(Boolean);

    const parsed = [];

    for (const block of blocks) {
      const lines = block
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length < 3) continue;

      // Dòng đầu tiên là nội dung câu hỏi (xóa tiền tố "Câu 1:" hoặc "1.")
      let questionText = lines[0]
        .replace(/^(?:(?:Câu|Question)\s*\d+\s*[:.)]|\d+\s*[.)])\s*/i, '')
        .trim();
      let optA = '';
      let optB = '';
      let optC = '';
      let optD = '';
      let correctOption = 'A';

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (/^A[.)]\s*/i.test(line)) {
          optA = line.replace(/^A[.)]\s*/i, '').trim();
        } else if (/^B[.)]\s*/i.test(line)) {
          optB = line.replace(/^B[.)]\s*/i, '').trim();
        } else if (/^C[.)]\s*/i.test(line)) {
          optC = line.replace(/^C[.)]\s*/i, '').trim();
        } else if (/^D[.)]\s*/i.test(line)) {
          optD = line.replace(/^D[.)]\s*/i, '').trim();
        } else if (/^(?:Đáp án|Dap an|Correct answer|Answer)\s*[:.]?\s*([A-D])/i.test(line)) {
          const match = line.match(/^(?:Đáp án|Dap an|Correct answer|Answer)\s*[:.]?\s*([A-D])/i);
          if (match) correctOption = match[1].toUpperCase();
        } else if (!optA) {
          questionText += ' ' + line;
        }
      }

      if (questionText && optA && optB) {
        parsed.push({
          content: questionText,
          optA,
          optB,
          optC: optC || 'Phương án C',
          optD: optD || 'Phương án D',
          correctOption,
        });
      }
    }

    return parsed;
  };

  // Trích xuất văn bản theo từng dòng từ file PDF
  const extractTextFromPdf = async (buffer) => {
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    let fullText = '';

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      let lastY = null;
      let pageText = '';

      for (const item of content.items) {
        const currentY = item.transform[5];
        if (lastY !== null && Math.abs(currentY - lastY) > 5) {
          pageText += '\n';
        } else if (pageText && !pageText.endsWith(' ') && !pageText.endsWith('\n')) {
          pageText += ' ';
        }
        pageText += item.str;
        lastY = currentY;
      }
      fullText += pageText + '\n';
    }

    return fullText;
  };

  // Xử lý đọc file .xlsx, .docx, .pdf và lưu lên server
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase();
    setImporting(true);
    setImportStatus(null);

    try {
      let itemsToCreate = [];

      if (ext === 'xlsx' || ext === 'xls') {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

        for (const row of rows) {
          const normalized = {};
          Object.keys(row).forEach((k) => {
            normalized[k.trim().toLowerCase()] = row[k];
          });

          const content = String(normalized['question'] || '').trim();
          const optA = String(normalized['a'] || '').trim();
          const optB = String(normalized['b'] || '').trim();
          const optC = String(normalized['c'] || '').trim();
          const optD = String(normalized['d'] || '').trim();
          const rawCorrect = String(normalized['correct answer'] || 'A')
            .trim()
            .toUpperCase();
          const correctOption = ['A', 'B', 'C', 'D'].includes(rawCorrect) ? rawCorrect : 'A';

          if (content && optA && optB) {
            itemsToCreate.push({
              content,
              optA,
              optB,
              optC: optC || 'Phương án C',
              optD: optD || 'Phương án D',
              correctOption,
            });
          }
        }
      } else if (ext === 'docx') {
        const buffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer: buffer });
        itemsToCreate = parseQuestionsFromText(result.value);
      } else if (ext === 'pdf') {
        const buffer = await file.arrayBuffer();
        const rawText = await extractTextFromPdf(buffer);
        itemsToCreate = parseQuestionsFromText(rawText);
      } else {
        setImportStatus({
          type: 'error',
          text: 'Định dạng không hợp lệ! Vui lòng chọn file .xlsx, .docx hoặc .pdf.',
        });
        setImporting(false);
        return;
      }

      if (!itemsToCreate.length) {
        setImportStatus({
          type: 'error',
          text: 'Không tìm thấy câu hỏi hợp lệ trong file. Hãy kiểm tra lại đúng định dạng mẫu bên trên!',
        });
        setImporting(false);
        return;
      }

      let successCount = 0;
      let failCount = 0;

      for (const item of itemsToCreate) {
        try {
          await questionService.createQuestion({
            content: item.content,
            options: [
              { key: 'A', text: item.optA },
              { key: 'B', text: item.optB },
              { key: 'C', text: item.optC },
              { key: 'D', text: item.optD },
            ],
            correctOption: item.correctOption,
            subject: importSubject.trim() || 'Chung',
          });
          successCount++;
        } catch {
          failCount++;
        }
      }

      loadQuestions();
      setImportStatus({
        type: successCount > 0 ? 'success' : 'error',
        text: `Đã nhập thành công ${successCount} câu hỏi từ file .${ext}${
          failCount > 0 ? ` (${failCount} câu lỗi/thiếu dữ liệu bị bỏ qua)` : ''
        }.`,
      });
    } catch (err) {
      console.error(err);
      setImportStatus({
        type: 'error',
        text: 'Lỗi khi đọc file. Hãy đảm bảo file không bị khóa mật khẩu hoặc hỏng định dạng!',
      });
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const optionFields = [
    { key: 'A', field: 'optA', placeholder: 'Nhập nội dung phương án A...' },
    { key: 'B', field: 'optB', placeholder: 'Nhập nội dung phương án B...' },
    { key: 'C', field: 'optC', placeholder: 'Nhập nội dung phương án C...' },
    { key: 'D', field: 'optD', placeholder: 'Nhập nội dung phương án D...' },
  ];

  const uniqueSubjects = Array.from(
    new Set(questions.map((q) => q.subject).filter(Boolean))
  );

  const filteredQuestions = questions.filter((q) => {
    const matchesSubject = subjectFilter === 'ALL' || q.subject === subjectFilter;
    const matchesKeyword =
      !searchTerm.trim() ||
      q.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.options?.some((o) => o.text?.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSubject && matchesKeyword;
  });

  return (
    <div className="dashboard-grid">
      {/* Cột trái: Form thêm câu hỏi mới */}
      <div className="surface-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            marginBottom: 6,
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
              <PlusCircle size={19} />
            </div>
            <h3 style={{ margin: 0 }}>Thêm câu hỏi mới</h3>
          </div>

          {/* Ô vuông có icon dấu + mở modal Import Excel / Word / PDF */}
          <button
            type="button"
            onClick={() => {
              setImportSubject(qForm.subject || 'Lập trình Web');
              setImportStatus(null);
              setShowImportModal(true);
            }}
            title="Import danh sách câu hỏi từ file Excel (.xlsx), Word (.docx), PDF (.pdf)"
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              border: '1.5px dashed var(--primary)',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              flexShrink: 0,
            }}
          >
            <Plus size={20} strokeWidth={2.5} />
          </button>
        </div>

        <p style={{ margin: '0 0 18px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Soạn câu hỏi thủ công bên dưới hoặc bấm vào <b>ô dấu +</b> góc phải để nhập nhanh từ file Excel, Word, PDF.
        </p>

        <form onSubmit={handleSave} className="form-stack">
          <div>
            <label className="form-label">Môn học / Chuyên đề</label>
            <div style={{ position: 'relative' }}>
              <BookOpen
                size={16}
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
                style={{ paddingLeft: 38 }}
                placeholder="VD: Lập trình Web, Cơ sở dữ liệu..."
                required
                value={qForm.subject}
                onChange={(e) => setQForm({ ...qForm, subject: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="form-label">Nội dung câu hỏi</label>
            <textarea
              className="form-control"
              style={{ minHeight: 84, resize: 'vertical' }}
              placeholder="Nhập đề bài câu hỏi tại đây..."
              required
              value={qForm.content}
              onChange={(e) => setQForm({ ...qForm, content: e.target.value })}
            />
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 6,
              }}
            >
              <label className="form-label" style={{ marginBottom: 0 }}>
                Các phương án trả lời
              </label>
              <span style={{ fontSize: 12, color: '#059669', fontWeight: 600 }}>
                Đang chọn đúng: <b>{qForm.correctOption}</b>
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {optionFields.map(({ key, field, placeholder }) => {
                const isCorrect = qForm.correctOption === key;
                return (
                  <div
                    key={key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setQForm({ ...qForm, correctOption: key })}
                      title={`Đặt ${key} làm đáp án đúng`}
                      style={{
                        width: 38,
                        height: 40,
                        borderRadius: 10,
                        border: isCorrect ? '2px solid #10b981' : '1.5px solid #cbd5e1',
                        background: isCorrect ? '#10b981' : '#f8fafc',
                        color: isCorrect ? '#fff' : 'var(--text-secondary)',
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: 'pointer',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {key}
                    </button>
                    <input
                      className="form-control"
                      style={{
                        borderColor: isCorrect ? '#6ee7b7' : undefined,
                        backgroundColor: isCorrect ? '#f0fdf4' : undefined,
                      }}
                      placeholder={placeholder}
                      required
                      value={qForm[field]}
                      onChange={(e) => setQForm({ ...qForm, [field]: e.target.value })}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={saving}
            style={{ marginTop: 6, padding: '12px 20px', fontSize: 14.5 }}
          >
            <Sparkles size={17} />
            {saving ? 'Đang lưu vào ngân hàng...' : 'Lưu câu hỏi vào ngân hàng'}
          </button>
        </form>
      </div>

      {/* Cột phải: Danh sách Ngân hàng câu hỏi */}
      <div className="surface-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 14,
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
              <Database size={18} />
            </div>
            <h3 style={{ margin: 0 }}>Ngân hàng câu hỏi</h3>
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
            {filteredQuestions.length} / {questions.length} câu
          </span>
        </div>

        {/* Thanh tìm kiếm & lọc theo môn học */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: uniqueSubjects.length > 0 ? '1fr 170px' : '1fr',
            gap: 10,
            marginBottom: 16,
          }}
        >
          <div style={{ position: 'relative' }}>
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
              placeholder="Tìm nhanh nội dung câu hỏi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {uniqueSubjects.length > 0 && (
            <select
              className="form-control"
              style={{ fontSize: 13.5 }}
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              <option value="ALL">Tất cả môn học</option>
              {uniqueSubjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Danh sách câu hỏi */}
        {filteredQuestions.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 20px',
              background: '#f8fafc',
              borderRadius: 12,
              border: '1px dashed #cbd5e1',
            }}
          >
            <HelpCircle size={32} color="var(--text-muted)" style={{ marginBottom: 8 }} />
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
              {questions.length === 0
                ? 'Ngân hàng câu hỏi đang trống'
                : 'Không tìm thấy câu hỏi phù hợp'}
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
              {questions.length === 0
                ? 'Hãy tạo câu hỏi trắc nghiệm đầu tiên ở biểu mẫu bên trái.'
                : 'Thử thay đổi từ khóa tìm kiếm hoặc chọn lại môn học.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredQuestions.map((q, index) => (
              <div key={q._id} className="item-card" style={{ marginBottom: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                    marginBottom: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        background: 'var(--primary-light)',
                        color: 'var(--primary)',
                        fontWeight: 700,
                        fontSize: 12,
                        padding: '2px 8px',
                        borderRadius: 6,
                      }}
                    >
                      Câu {index + 1}
                    </span>
                    {q.subject && (
                      <span
                        style={{
                          background: '#f1f5f9',
                          color: 'var(--text-secondary)',
                          fontSize: 11.5,
                          fontWeight: 600,
                          padding: '2px 9px',
                          borderRadius: 99,
                        }}
                      >
                        {q.subject}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(q._id)}
                    title="Xóa câu hỏi"
                    style={{ padding: '5px 10px' }}
                  >
                    <Trash2 size={14} /> Xóa
                  </button>
                </div>

                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 15,
                    color: 'var(--text-primary)',
                    marginBottom: 12,
                    lineHeight: 1.45,
                  }}
                >
                  {q.content}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 8,
                  }}
                >
                  {q.options.map((o) => {
                    const isCorrect = o.key === q.correctOption;
                    return (
                      <div
                        key={o.key}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          padding: '8px 12px',
                          borderRadius: 8,
                          fontSize: 13.5,
                          background: isCorrect ? 'var(--success-bg)' : '#f8fafc',
                          border: isCorrect
                            ? '1px solid var(--success-border)'
                            : '1px solid var(--border-color)',
                          color: isCorrect ? '#065f46' : 'var(--text-secondary)',
                          fontWeight: isCorrect ? 600 : 400,
                        }}
                      >
                        <span>
                          <b>{o.key}.</b> {o.text}
                        </span>
                        {isCorrect && (
                          <CheckCircle2 size={15} color="#10b981" style={{ flexShrink: 0 }} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Import danh sách câu hỏi (.xlsx, .docx, .pdf) */}
      {showImportModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999,
            padding: 16,
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 16,
              width: '100%',
              maxWidth: 600,
              padding: 24,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
              maxHeight: '92vh',
              overflowY: 'auto',
            }}
          >
            {/* Header Modal */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FileSpreadsheet size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 17 }}>Import danh sách câu hỏi</h3>
                  <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    Hỗ trợ Excel (.xlsx), Word (.docx) và PDF (.pdf)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  borderRadius: 8,
                  width: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Tab chuyển đổi xem hướng dẫn định dạng Excel vs Word/PDF */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <button
                type="button"
                onClick={() => setFormatTab('EXCEL')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 14px',
                  borderRadius: 9,
                  border: formatTab === 'EXCEL' ? '1.5px solid var(--primary)' : '1px solid #cbd5e1',
                  background: formatTab === 'EXCEL' ? 'var(--primary-light)' : '#fff',
                  color: formatTab === 'EXCEL' ? 'var(--primary-hover)' : '#475569',
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                <FileSpreadsheet size={15} /> Định dạng Excel (.xlsx)
              </button>

              <button
                type="button"
                onClick={() => setFormatTab('WORD_PDF')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 14px',
                  borderRadius: 9,
                  border: formatTab === 'WORD_PDF' ? '1.5px solid var(--primary)' : '1px solid #cbd5e1',
                  background: formatTab === 'WORD_PDF' ? 'var(--primary-light)' : '#fff',
                  color: formatTab === 'WORD_PDF' ? 'var(--primary-hover)' : '#475569',
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                <FileText size={15} /> Định dạng Word (.docx) & PDF (.pdf)
              </button>
            </div>

            {/* Khung thông báo định dạng tương ứng */}
            {formatTab === 'EXCEL' ? (
              <div
                style={{
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 16,
                  fontSize: 13,
                  color: '#064e3b',
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertCircle size={16} /> Thông báo định dạng file .xlsx bắt buộc:
                </div>
                <p style={{ margin: '0 0 10px', lineHeight: 1.45 }}>
                  Dòng đầu tiên trong sheet Excel phải gồm đúng các cột: <b>id</b>, <b>question</b>, <b>a</b>, <b>b</b>, <b>c</b>, <b>d</b> và cột <b>correct answer</b> (chứa chữ cái A, B, C hoặc D).
                </p>

                <div style={{ overflowX: 'auto', marginBottom: 10 }}>
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      background: '#fff',
                      fontSize: 12,
                      textAlign: 'left',
                    }}
                  >
                    <thead>
                      <tr style={{ background: '#d1fae5', color: '#065f46' }}>
                        <th style={{ padding: '6px 8px', border: '1px solid #a7f3d0' }}>id</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #a7f3d0' }}>question</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #a7f3d0' }}>a</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #a7f3d0' }}>b</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #a7f3d0' }}>c</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #a7f3d0' }}>d</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #a7f3d0' }}>correct answer</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ color: '#334155' }}>
                        <td style={{ padding: '6px 8px', border: '1px solid #e2e8f0' }}>1</td>
                        <td style={{ padding: '6px 8px', border: '1px solid #e2e8f0' }}>Nội dung câu hỏi...</td>
                        <td style={{ padding: '6px 8px', border: '1px solid #e2e8f0' }}>Đáp án A</td>
                        <td style={{ padding: '6px 8px', border: '1px solid #e2e8f0' }}>Đáp án B</td>
                        <td style={{ padding: '6px 8px', border: '1px solid #e2e8f0' }}>Đáp án C</td>
                        <td style={{ padding: '6px 8px', border: '1px solid #e2e8f0' }}>Đáp án D</td>
                        <td style={{ padding: '6px 8px', border: '1px solid #e2e8f0', fontWeight: 700 }}>A</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadSample}
                  style={{
                    background: '#fff',
                    border: '1px solid #6ee7b7',
                    color: '#047857',
                    padding: '6px 12px',
                    borderRadius: 8,
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Download size={14} /> Tải file Excel mẫu (.xlsx)
                </button>
              </div>
            ) : (
              <div
                style={{
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 16,
                  fontSize: 13,
                  color: '#064e3b',
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertCircle size={16} /> Thông báo định dạng file .docx & .pdf bắt buộc:
                </div>
                <p style={{ margin: '0 0 8px', lineHeight: 1.45 }}>
                  Mỗi câu hỏi trong file Word (<code>.docx</code>) hoặc PDF (<code>.pdf</code>) cần trình bày xuống dòng theo đúng mẫu sau:
                </p>
                <pre
                  style={{
                    background: '#fff',
                    border: '1px solid #a7f3d0',
                    borderRadius: 8,
                    padding: 10,
                    margin: 0,
                    fontSize: 12,
                    color: '#1e293b',
                    lineHeight: 1.5,
                    overflowX: 'auto',
                  }}
                >{`Câu 1: Nội dung câu hỏi số 1?
A. Đáp án A
B. Đáp án B
C. Đáp án C
D. Đáp án D
Đáp án: A`}</pre>
              </div>
            )}

            {/* Nhập tên môn học áp dụng */}
            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Áp dụng cho Môn học / Chuyên đề</label>
              <input
                className="form-control"
                value={importSubject}
                onChange={(e) => setImportSubject(e.target.value)}
                placeholder="VD: Lập trình Web..."
              />
            </div>

            {/* Khu vực chọn file .xlsx, .docx, .pdf */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.docx,.pdf"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />

            <button
              type="button"
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
              style={{
                width: '100%',
                padding: '18px 16px',
                borderRadius: 12,
                border: '2px dashed #6ee7b7',
                background: '#f7faf8',
                color: 'var(--text-primary)',
                fontWeight: 600,
                fontSize: 14,
                cursor: importing ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Upload size={22} color="var(--primary)" />
              <span>
                {importing
                  ? 'Đang đọc file và lưu câu hỏi...'
                  : 'Chọn file Excel (.xlsx), Word (.docx) hoặc PDF (.pdf)'}
              </span>
            </button>

            {/* Thông báo kết quả sau khi import */}
            {importStatus && (
              <div
                style={{
                  marginTop: 14,
                  padding: '10px 14px',
                  borderRadius: 10,
                  fontSize: 13.5,
                  fontWeight: 600,
                  background: importStatus.type === 'success' ? '#ecfdf5' : '#fef2f2',
                  color: importStatus.type === 'success' ? '#065f46' : '#b91c1c',
                  border:
                    importStatus.type === 'success'
                      ? '1px solid #a7f3d0'
                      : '1px solid #fecaca',
                }}
              >
                {importStatus.text}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}