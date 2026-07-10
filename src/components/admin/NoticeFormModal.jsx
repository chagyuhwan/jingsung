import { useEffect, useState } from 'react'
import { api } from '../../api/client'

const emptyForm = {
  title: '',
  content: '',
  is_published: true,
  is_important: false,
}

function NoticeFormModal({ open, mode, item, onClose, onSaved }) {
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (mode === 'edit' && item) {
      setForm({
        title: item.title || '',
        content: item.content || '',
        is_published: item.is_published !== false,
        is_important: Boolean(item.is_important),
      })
      return
    }
    setForm(emptyForm)
  }, [open, mode, item])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const title = form.title.trim()
    if (!title) {
      setError('제목을 입력해 주세요.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        title,
        content: form.content.trim(),
        is_published: form.is_published,
        is_important: form.is_important,
      }
      if (mode === 'edit' && item) {
        await api.updateNotice(item.id, payload)
      } else {
        await api.createNotice(payload)
      }
      onSaved?.()
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div
        className="admin-modal admin-equipment-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="admin-notice-modal-title"
      >
        <div className="admin-modal-header">
          <h3 id="admin-notice-modal-title">
            {mode === 'edit' ? '공지 수정' : '공지 등록'}
          </h3>
          <button type="button" className="admin-modal-close" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="admin-modal-body">
            {error && <p className="admin-form-error">{error}</p>}

            <label className="admin-field">
              <span>제목 *</span>
              <input
                type="text"
                className="admin-input-field"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="공지 제목"
                required
              />
            </label>

            <label className="admin-field">
              <span>내용</span>
              <textarea
                className="admin-input-field admin-textarea"
                rows={8}
                value={form.content}
                onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                placeholder="공지 내용"
              />
            </label>

            <label className="admin-field admin-field--inline">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm((prev) => ({ ...prev, is_published: e.target.checked }))}
              />
              <span>게시</span>
            </label>

            <label className="admin-field admin-field--inline">
              <input
                type="checkbox"
                checked={form.is_important}
                onChange={(e) => setForm((prev) => ({ ...prev, is_important: e.target.checked }))}
              />
              <span>중요 공지</span>
            </label>
          </div>

          <div className="admin-modal-actions">
            <button type="button" className="admin-btn-secondary" onClick={onClose}>
              취소
            </button>
            <button type="submit" className="admin-btn-primary" disabled={saving}>
              {saving ? '저장 중...' : mode === 'edit' ? '수정 저장' : '등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NoticeFormModal
