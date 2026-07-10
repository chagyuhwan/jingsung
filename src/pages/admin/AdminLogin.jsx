import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import './admin.css'

function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [apiOffline, setApiOffline] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/equipment?category=chemical', { credentials: 'include' })
      .catch(() => setApiOffline(true))
  }, [])

  useEffect(() => {
    api
      .checkAuth()
      .then(() => navigate('/', { replace: true }))
      .catch(() => {})
      .finally(() => setCheckingAuth(false))
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.login(username, password)
      navigate('/')
    } catch (err) {
      setError(err.message || '로그인에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  if (checkingAuth) {
    return (
      <div className="admin-login-page">
        <p className="admin-login-subtitle">확인 중...</p>
      </div>
    )
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <h1 className="admin-login-title">(주)진성플랜트</h1>
          <p className="admin-login-subtitle">관리자 로그인</p>
        </div>

        {apiOffline && (
          <p className="admin-login-offline">
            API 서버가 실행되지 않았습니다. 프로젝트 폴더에서{' '}
            <code>npm run dev</code> 를 실행한 뒤 다시 시도해 주세요.
          </p>
        )}

        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label className="admin-login-field">
            <span className="admin-login-label">아이디</span>
            <input
              type="text"
              className="admin-input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="관리자ID"
              autoComplete="username"
              required
            />
          </label>

          <label className="admin-login-field">
            <span className="admin-login-label">비밀번호</span>
            <input
              type="password"
              className="admin-input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호를 입력하세요"
              autoComplete="current-password"
              required
            />
          </label>

          {error && <p className="admin-login-error">{error}</p>}

          <button type="submit" className="admin-login-submit" disabled={loading || apiOffline}>
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default AdminLogin
