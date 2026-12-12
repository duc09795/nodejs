import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  UserCheck,
  BookOpen,
} from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('student1@demo.com');
  const [password, setPassword] = useState('Password123!');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'teacher' ? '/teacher/questions' : '/student/dashboard');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Email hoặc mật khẩu không chính xác. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setErrorMsg('');
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {/* Logo & Tiêu đề */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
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
            <GraduationCap size={28} />
          </div>
          <h2 style={{ margin: '0 0 6px', fontSize: 23, fontWeight: 800 }}>
            Chào mừng trở lại
          </h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Đăng nhập vào Hệ thống Thi Trực Tuyến
          </p>
        </div>

        {/* Hộp điền nhanh tài khoản Demo */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid var(--border-color)',
            borderRadius: 12,
            padding: '10px 12px',
            marginBottom: 20,
          }}
        >
          <div
            style={{
              fontSize: 11.5,
              fontWeight: 700,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
              marginBottom: 8,
            }}
          >
            Điền nhanh tài khoản trải nghiệm:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              onClick={() => fillDemoAccount('teacher@demo.com')}
              className="btn btn-secondary btn-sm"
              style={{
                justifyContent: 'center',
                background: email === 'teacher@demo.com' ? 'var(--primary-light)' : '#fff',
                borderColor: email === 'teacher@demo.com' ? 'var(--primary)' : '#cbd5e1',
                color: email === 'teacher@demo.com' ? 'var(--primary)' : 'var(--text-primary)',
              }}
            >
              <BookOpen size={14} /> Giảng viên
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('student1@demo.com')}
              className="btn btn-secondary btn-sm"
              style={{
                justifyContent: 'center',
                background: email === 'student1@demo.com' ? 'var(--primary-light)' : '#fff',
                borderColor: email === 'student1@demo.com' ? 'var(--primary)' : '#cbd5e1',
                color: email === 'student1@demo.com' ? 'var(--primary)' : 'var(--text-primary)',
              }}
            >
              <UserCheck size={14} /> Sinh viên
            </button>
          </div>
        </div>

        {/* Thông báo lỗi nếu đăng nhập thất bại */}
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

        {/* Form Đăng nhập */}
        <form onSubmit={handleSubmit} className="form-stack">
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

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
                placeholder="Nhập mật khẩu"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            style={{ width: '100%', marginTop: 4, padding: '12px 20px', fontSize: 15 }}
          >
            {loading ? (
              'Đang xác thực...'
            ) : (
              <>
                <LogIn size={18} /> Đăng nhập ngay
              </>
            )}
          </button>
        </form>

        {/* Footer chuyển sang trang Đăng ký */}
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
          Chưa có tài khoản?{' '}
          <Link to="/register" className="btn-link" style={{ marginTop: 0 }}>
            Đăng ký tài khoản mới
          </Link>
        </div>
      </div>
    </div>
  );
}