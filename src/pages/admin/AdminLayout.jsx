import { useEffect, useState } from 'react'
import { Navigate, Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import Logo from '../../components/Logo'
import CloseIcon from '../../components/icons/CloseIcon'
import AdminAccountModal from '../../components/admin/AdminAccountModal'
import './admin.css'

const NAV_ITEMS = [
  {
    label: '대시보드',
    to: '/',
    match: (path) => path === '/',
  },
  {
    label: '화학장치 관리',
    to: '/chemical',
    match: (path) => path.startsWith('/chemical'),
  },
  {
    label: '업체별시공실적 관리',
    to: '/cases',
    match: (path) => path.startsWith('/cases'),
  },
  {
    label: '환경설비 관리',
    to: '/environment',
    match: (path) => path.startsWith('/environment'),
  },
  {
    label: '화장품 및 식품 제조 설비 관리',
    to: '/cosmetic-food',
    match: (path) => path.startsWith('/cosmetic-food'),
  },
  {
    label: '공지사항 관리',
    to: '/notices',
    match: (path) => path.startsWith('/notices'),
  },
]

function AdminLayout() {
  const [authed, setAuthed] = useState(null)
  const [username, setUsername] = useState('')
  const [accountModalOpen, setAccountModalOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    api
      .checkAuth()
      .then((data) => {
        setAuthed(true)
        setUsername(data.username || '')
      })
      .catch(() => setAuthed(false))
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  if (authed === null) {
    return <div className="admin-loading">확인 중...</div>
  }

  if (!authed) {
    return <Navigate to="/login" replace />
  }

  const handleLogout = async () => {
    try {
      await api.logout()
    } catch (err) {
      alert(err.message || '로그아웃 중 오류가 발생했습니다.')
    } finally {
      navigate('/login')
    }
  }

  const isDashboard = location.pathname === '/'
  const closeMenu = () => setMenuOpen(false)

  return (
    <div className={`admin-app${isDashboard ? ' admin-app--dashboard' : ''}`}>
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <Link to="/" className="admin-logo" aria-label="관리자 대시보드">
            <Logo className="logo-admin-sidebar" />
          </Link>
          <p className="admin-sidebar-caption">관리자 페이지</p>
        </div>

        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => {
            const active = item.match(location.pathname)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`admin-nav-link${active ? ' active' : ''}`}
              >
                <span>{item.label}</span>
              </Link>
            )
          })}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-nav-link admin-nav-link--external"
          >
            ← 사이트로 이동
          </a>
        </nav>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="admin-sidebar-user"
            onClick={() => setAccountModalOpen(true)}
          >
            <span className="admin-sidebar-user-avatar" aria-hidden="true">
              {(username || 'A').charAt(0).toUpperCase()}
            </span>
            <span className="admin-sidebar-user-info">
              <span className="admin-sidebar-user-label">로그인 계정</span>
              <span className="admin-sidebar-user-name">{username || '관리자'}</span>
            </span>
          </button>
        </div>
      </aside>

      <AdminAccountModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        onUpdated={(nextUsername) => setUsername(nextUsername)}
      />

      <div className="admin-body">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <Link to="/" className="admin-logo" aria-label="관리자 대시보드">
              <Logo className="logo-admin-mobile" />
            </Link>
          </div>
          <button
            type="button"
            className={`admin-mobile-menu-btn${menuOpen ? ' open' : ''}`}
            aria-label="메뉴"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
          <button type="button" onClick={handleLogout} className="admin-logout-btn admin-logout-btn--desktop">
            로그아웃
          </button>
        </header>

        <main className={`admin-main${isDashboard ? '' : ' admin-page-content'}`}>
          <Outlet />
        </main>
      </div>

      <div
        className={`admin-mobile-overlay${menuOpen ? ' open' : ''}`}
        onClick={closeMenu}
        aria-hidden={!menuOpen}
      />

      <nav
        className={`admin-mobile-drawer${menuOpen ? ' open' : ''}`}
        aria-hidden={!menuOpen}
        aria-label="관리자 메뉴"
      >
        <div className="admin-mobile-drawer-header">
          <span className="admin-mobile-drawer-title">관리자 메뉴</span>
          <button type="button" className="admin-mobile-drawer-close" aria-label="메뉴 닫기" onClick={closeMenu}>
            <CloseIcon />
          </button>
        </div>

        <div className="admin-mobile-drawer-links">
          {NAV_ITEMS.map((item) => {
            const active = item.match(location.pathname)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`admin-mobile-drawer-link${active ? ' active' : ''}`}
                onClick={closeMenu}
              >
                <span>{item.label}</span>
              </Link>
            )
          })}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-mobile-drawer-link admin-mobile-drawer-link--external"
            onClick={closeMenu}
          >
            ← 사이트로 이동
          </a>
        </div>

        <div className="admin-mobile-drawer-footer">
          <button type="button" className="admin-mobile-drawer-user" onClick={() => { closeMenu(); setAccountModalOpen(true) }}>
            <span className="admin-sidebar-user-avatar" aria-hidden="true">
              {(username || 'A').charAt(0).toUpperCase()}
            </span>
            <span className="admin-sidebar-user-info">
              <span className="admin-sidebar-user-label">로그인 계정</span>
              <span className="admin-sidebar-user-name">{username || '관리자'}</span>
            </span>
          </button>
          <button type="button" className="admin-mobile-drawer-logout" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </nav>
    </div>
  )
}

export default AdminLayout
