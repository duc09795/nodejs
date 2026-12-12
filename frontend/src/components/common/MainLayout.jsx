import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  GraduationCap,
  LogOut,
  Database,
  FilePlus2,
  BarChart3,
  LayoutDashboard,
  UserCheck,
  BookOpen,
} from 'lucide-react';

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isTeacher = user?.role === 'teacher';

  return (
    <div className="app-container">
      {/* Header dùng chung */}
      <header className="app-header" style={{ flexWrap: 'wrap', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.35)',
              flexShrink: 0,
            }}
          >
            <GraduationCap size={24} />
          </div>

          <div>
            <h2 className="header-title">Online Exam Platform</h2>
            <div className="header-subtitle" style={{ flexWrap: 'wrap' }}>
              <span>
                Xin chào, <b style={{ color: '#fff' }}>{user?.fullName}</b>
              </span>
              <span
                className="role-badge"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                {isTeacher ? <BookOpen size={11} /> : <UserCheck size={11} />}
                {isTeacher ? 'GIẢNG VIÊN' : 'SINH VIÊN'}
              </span>
            </div>
          </div>
        </div>

        <button
          className="btn btn-danger btn-sm"
          onClick={handleLogout}
          style={{ padding: '9px 15px', fontSize: 13.5 }}
        >
          <LogOut size={15} /> Đăng xuất
        </button>
      </header>

      {/* Thanh điều hướng các phân hệ */}
      <nav className="nav-tabs">
        {isTeacher ? (
          <>
            <NavLink
              to="/teacher/questions"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
              className={({ isActive }) => `nav-tab ${isActive ? 'active' : ''}`}
            >
              <Database size={16} />
              <span>1. Ngân hàng Câu hỏi</span>
            </NavLink>
            <NavLink
              to="/teacher/exams"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
              className={({ isActive }) => `nav-tab ${isActive ? 'active' : ''}`}
            >
              <FilePlus2 size={16} />
              <span>2. Tạo & Quản lý Đề thi</span>
            </NavLink>
            <NavLink
              to="/teacher/results"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
              className={({ isActive }) => `nav-tab ${isActive ? 'active' : ''}`}
            >
              <BarChart3 size={16} />
              <span>3. Bảng điểm lớp (Realtime)</span>
            </NavLink>
          </>
        ) : (
          <NavLink
            to="/student/dashboard"
            style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8 }}
            className={({ isActive }) => `nav-tab ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={16} />
            <span>Phòng Thi & Lịch Sử Làm Bài</span>
          </NavLink>
        )}
      </nav>

      <main>
        <Outlet />
      </main>
    </div>
  );
}