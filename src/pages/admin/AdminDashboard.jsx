import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import './admin-dashboard.css'

const CATEGORY_LABELS = {
  chemical: '화학 장치',
  environment: '환경 설비',
  'cosmetic-food': '화장품 및 식품 제조 설비',
  cases: '업체별시공실적',
}

const CATEGORY_ROUTES = {
  chemical: '/chemical',
  environment: '/environment',
  'cosmetic-food': '/cosmetic-food',
  cases: '/cases',
}

const SHORTCUTS = [
  { label: '화학장치 관리', to: '/chemical' },
  { label: '환경설비 관리', to: '/environment' },
  { label: '업체별시공실적 관리', to: '/cases' },
  { label: '공지사항 관리', to: '/notices' },
]

function StatCard({ label, value }) {
  return (
    <div className="admin-stat-card">
      <p className="admin-stat-label">{label}</p>
      <p className="admin-stat-value">{value}</p>
    </div>
  )
}

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api
      .getAdminEquipment()
      .then((items) => {
        const equipmentItems = items.filter((item) => !item.is_external_link)
        const withImage = equipmentItems.filter((item) => item.image_url)
        const withoutImage = equipmentItems.filter((item) => !item.image_url)
        const byCategory = equipmentItems.reduce((acc, item) => {
          acc[item.category] = (acc[item.category] || 0) + 1
          return acc
        }, {})
        const pendingItems = withoutImage
          .sort((a, b) => {
            const categoryOrder = Object.keys(CATEGORY_LABELS)
            const categoryDiff =
              categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category)
            if (categoryDiff !== 0) return categoryDiff
            return (a.sort_order || 0) - (b.sort_order || 0)
          })
          .slice(0, 5)

        setStats({
          total: equipmentItems.length,
          withImage: withImage.length,
          withoutImage: withoutImage.length,
          categories: Object.keys(CATEGORY_LABELS).length,
          byCategory,
          pendingItems,
        })
      })
      .catch(() => {
        setStats({
          total: 0,
          withImage: 0,
          withoutImage: 0,
          categories: 3,
          byCategory: {},
          pendingItems: [],
        })
      })
      .finally(() => setLoading(false))
  }, [])

  const handleLogout = async () => {
    try {
      await api.logout()
    } catch (err) {
      alert(err.message || '로그아웃 중 오류가 발생했습니다.')
    } finally {
      navigate('/login')
    }
  }

  return (
    <div className="admin-dashboard">
      <section className="admin-hero" aria-labelledby="admin-dashboard-title">
        <div className="admin-hero-bg" aria-hidden="true" />
        <div className="admin-hero-dim" aria-hidden="true" />
        <div className="admin-hero-fade" aria-hidden="true" />
        <div className="admin-hero-actions">
          <button type="button" className="admin-hero-logout" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
        <div className="admin-hero-content">
          <p className="admin-hero-sub">(주)진성플랜트 관리자</p>
          <h1 id="admin-dashboard-title" className="admin-hero-title">
            Dashboard
          </h1>
          <div className="admin-hero-rule" aria-hidden="true" />
        </div>
      </section>

      <div className="admin-dashboard-body">
        {loading ? (
          <p className="admin-muted">불러오는 중...</p>
        ) : (
          <>
            <div className="admin-stat-grid">
              <StatCard label="전체 설비" value={stats.total} />
              <StatCard label="이미지 등록" value={stats.withImage} />
              <StatCard label="이미지 미등록" value={stats.withoutImage} />
              <StatCard label="관리 카테고리" value={stats.categories} />
            </div>

            <div className="admin-panel-grid">
              <div className="admin-panel">
                <h2 className="admin-panel-title">이미지 미등록 설비</h2>
                {stats.pendingItems.length === 0 ? (
                  <p className="admin-muted">모든 설비에 이미지가 등록되어 있습니다.</p>
                ) : (
                  <ul className="admin-panel-list">
                    {stats.pendingItems.map((item) => (
                      <li key={item.id} className="admin-panel-list-item">
                        <div className="admin-panel-list-main">
                          <Link
                            to={CATEGORY_ROUTES[item.category] || '/chemical'}
                            className="admin-panel-item-name"
                          >
                            {item.name_ko || item.slug}
                          </Link>
                          <span className="admin-muted admin-panel-item-meta">
                            {CATEGORY_LABELS[item.category] || item.category}
                          </span>
                        </div>
                        <div className="admin-panel-list-side">
                          <span className="admin-badge new">미등록</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <Link to="/chemical" className="admin-panel-link">
                  전체 보기 →
                </Link>
              </div>

              <div className="admin-panel">
                <h2 className="admin-panel-title">빠른 관리</h2>
                <div className="admin-shortcut-grid admin-shortcut-grid--dashboard">
                  {SHORTCUTS.map((item) =>
                    item.external ? (
                      <a
                        key={item.href}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-shortcut-link"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link key={item.to} to={item.to} className="admin-shortcut-link">
                        {item.label}
                      </Link>
                    ),
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard
