import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  UserPlus,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Hash,
  GraduationCap,
  BookOpen,
  AlertCircle,
} from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'student',
    studentCode: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await register(form);
      alert('Đăng ký thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: 460 }}>
        {/* Logo & Tiêu đề */}
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 14,
              boxShadow: '0 8px 20px rgba(79, 70, 229, 0.28)',
            }}
          >
            <UserPlus size={26} />
          </div>
          <h2 style={{ margin: '0 0 6px', fontSize: 23, fontWeight: 800 }}>
            Tạo tài khoản mới
          </h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Tham gia Hệ thống Thi Trực Tuyến ngay hôm nay
          </p>
        </div>

        {/* Thông báo lỗi inline */}
        {errorMsg && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--danger-bg)',
              border: '1px solid var(--danger-border)',
              color: '#b91c1c',
              fontSize: 13,
              fontWeight: 500,
              marginBottom: 16,
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          {/* Chọn vai trò trực quan */}
          <div>
            <label className="form-label">Bạn tham gia với vai trò</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                type="button"
                onClick={() => setForm({ ...form, role: 'student' })}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '11px 12px',
                  borderRadius: 10,
                  border: form.role === 'student' ? '2px solid var(--primary)' : '1.5px solid #cbd5e1',
                  background: form.role === 'student' ? 'var(--primary-light)' : '#f8fafc',
                  color: form.role === 'student' ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <GraduationCap size={18} /> Sinh viên
              </button>

              <button
                type="button"
                onClick={() => setForm({ ...form, role: 'teacher' })}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '11px 12px',
                  borderRadius: 10,
                  border: form.role === 'teacher' ? '2px solid var(--primary)' : '1.5px solid #cbd5e1',
                  background: form.role === 'teacher' ? 'var(--primary-light)' : '#f8fafc',
                  color: form.role === 'teacher' ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: 700,
                  fontSize: 13.5,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <BookOpen size={18} /> Giảng viên
              </button>
            </div>
          </div>

          {/* Họ và tên */}
          <div>
            <label className="form-label">Họ và tên</label>
            <div style={{ position: 'relative' }}>
              <User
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
                style={{ paddingLeft: 40 }}
                placeholder="Nguyễn Văn A"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
          </div>

          {/* Mã sinh viên (chỉ hiện khi chọn Sinh viên) */}
          {form.role === 'student' && (
            <div>
              <label className="form-label">Mã số sinh viên</label>
              <div style={{ position: 'relative' }}>
                <Hash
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
                  style={{ paddingLeft: 40 }}
                  placeholder="Ví dụ: 2311557825"
                  value={form.studentCode}
                  onChange={(e) => setForm({ ...form, studentCode: e.target.value })}
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="form-label">Địa chỉ Email</label>
            <div style={{ position: 'relative' }}>
              <Mail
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
                style={{ paddingLeft: 40 }}
                type="email"
                placeholder="name@example.com"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          {/* Mật khẩu */}
          <div>
            <label className="form-label">Mật khẩu</label>
            <div style={{ position: 'relative' }}>
              <Lock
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
                style={{ paddingLeft: 40, paddingRight: 40 }}
                type={showPassword ? 'text' : 'password'}
                placeholder="Tạo mật khẩu bảo mật"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={loading}
            style={{ width: '100%', marginTop: 6, padding: '12px 20px', fontSize: 15 }}
          >
            {loading ? (
              'Đang tạo tài khoản...'
            ) : (
              <>
                <UserPlus size={18} /> Tạo tài khoản ngay
              </>
            )}
          </button>
        </form>

        {/* Footer chuyển sang trang Đăng nhập */}
        <div
          style={{
            marginTop: 22,
            paddingTop: 16,
            borderTop: '1px solid var(--border-color)',
            textAlign: 'center',
            fontSize: 13.5,
            color: 'var(--text-secondary)',
          }}
        >
          Đã có tài khoản?{' '}
          <Link to="/login" className="btn-link" style={{ marginTop: 0 }}>
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    </div>
  );
}