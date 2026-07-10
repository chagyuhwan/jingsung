import { useEffect, useState } from 'react'
import { api } from '../../api/client'

function AdminAccountModal({ open, onClose, onUpdated }) {
  const [username, setUsername] = useState('')
  const [newUsername, setNewUsername] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    if (!open) return

    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setMessage(null)
    setLoading(true)

    api
      .getAdminAccount()
      .then((data) => {
        setUsername(data.username || '')
        setNewUsername(data.username || '')
      })
      .catch((e) => setMessage({ type: 'error', text: e.message }))
      .finally(() => setLoading(false))
  }, [open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)

    if (newPassword && newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: '새 비밀번호가 일치하지 않습니다.' })
      return
    }

    setSaving(true)
    try {
      const result = await api.updateAdminAccount({
        current_password: currentPassword,
        new_username: newUsername.trim() !== username ? newUsername.trim() : undefined,
        new_password: newPassword || undefined,
      })
      setUsername(result.username)
      setNewUsername(result.username)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setMessage({ type: 'success', text: '계정 정보가 변경되었습니다.' })
      onUpdated?.(result.username)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div
        className="admin-modal admin-account-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="admin-account-modal-title"
      >
        <div className="admin-modal-header">
          <h3 id="admin-account-modal-title">계정 설정</h3>
          <button type="button" className="admin-modal-close" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </div>

        {loading ? (
          <p className="admin-modal-body admin-modal-status">불러오는 중...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="admin-modal-body">
              {message && (
                <p
                  className={`admin-account-message${
                    message.type === 'error' ? ' admin-account-message--error' : ''
                  }`}
                >
                  {message.text}
                </p>
              )}

              <p className="admin-account-note">
                아이디 또는 비밀번호를 변경하려면 현재 비밀번호를 입력해야 합니다.
              </p>

              <label className="admin-field">
                <span>현재 아이디</span>
                <input type="text" value={username} readOnly className="admin-input-field" />
              </label>

              <label className="admin-field">
                <span>새 아이디</span>
                <input
                  type="text"
                  className="admin-input-field"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="변경하지 않으면 현재 아이디 유지"
                  autoComplete="username"
                />
              </label>

              <label className="admin-field">
                <span>현재 비밀번호 *</span>
                <input
                  type="password"
                  className="admin-input-field"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="현재 비밀번호"
                  autoComplete="current-password"
                  required
                />
              </label>

              <label className="admin-field">
                <span>새 비밀번호</span>
                <input
                  type="password"
                  className="admin-input-field"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="6자 이상 (변경 시에만 입력)"
                  autoComplete="new-password"
                  minLength={6}
                />
              </label>

              <label className="admin-field">
                <span>새 비밀번호 확인</span>
                <input
                  type="password"
                  className="admin-input-field"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="새 비밀번호 다시 입력"
                  autoComplete="new-password"
                />
              </label>
            </div>

            <div className="admin-modal-actions">
              <button type="button" className="admin-btn-secondary" onClick={onClose}>
                취소
              </button>
              <button type="submit" className="admin-btn-primary" disabled={saving}>
                {saving ? '저장 중...' : '변경 저장'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default AdminAccountModal
