import { useEffect, useMemo, useState } from 'react'
import { api } from '../../api/client'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import NoticeFormModal from '../../components/admin/NoticeFormModal'
import './admin.css'

function NoticeManager() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [editingItem, setEditingItem] = useState(null)

  const load = () => {
    setLoading(true)
    api
      .getAdminNotices()
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return items

    return items.filter((item) => {
      const statusLabel = item.is_published ? '게시' : '미게시'
      const searchable = [item.id, item.title, item.content, statusLabel, item.date]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      const terms = query.split(/\s+/).filter(Boolean)
      return terms.every((term) => searchable.includes(term))
    })
  }, [items, searchQuery])

  const openCreateForm = () => {
    setFormMode('create')
    setEditingItem(null)
    setFormOpen(true)
  }

  const openEditForm = (item) => {
    setFormMode('edit')
    setEditingItem(item)
    setFormOpen(true)
  }

  const handleDelete = async (item) => {
    if (!confirm(`"${item.title}" 공지를 삭제하시겠습니까?`)) return
    try {
      await api.deleteNotice(item.id)
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        title="공지사항 관리"
        action={
          <button type="button" className="admin-btn-primary" onClick={openCreateForm}>
            + 공지 등록
          </button>
        }
      />

      <NoticeFormModal
        open={formOpen}
        mode={formMode}
        item={editingItem}
        onClose={() => setFormOpen(false)}
        onSaved={load}
      />

      {loading && <p>불러오는 중...</p>}
      {error && <p className="admin-error">{error}</p>}

      {!loading && !error && (
        <>
          <div className="admin-list-toolbar">
            <label className="admin-list-search">
              <span className="admin-sr-only">검색</span>
              <input
                type="search"
                className="admin-input-field admin-list-search-input"
                placeholder="제목, 내용, 등록일, 상태로 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>
            {searchQuery.trim() && (
              <p className="admin-list-search-meta">검색 결과 {filteredItems.length}건</p>
            )}
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>제목</th>
                  <th>중요</th>
                  <th>상태</th>
                  <th>등록일</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td className="admin-table-title">{item.title}</td>
                    <td>
                      {item.is_important ? (
                        <span className="admin-badge important">중요</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <span className={`admin-badge ${item.is_published ? 'published' : 'draft'}`}>
                        {item.is_published ? '게시' : '미게시'}
                      </span>
                    </td>
                    <td>{item.date || '—'}</td>
                    <td className="admin-table-actions">
                      <button type="button" className="admin-btn-sm" onClick={() => openEditForm(item)}>
                        수정
                      </button>
                      <button
                        type="button"
                        className="admin-btn-sm danger"
                        onClick={() => handleDelete(item)}
                      >
                        삭제
                      </button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin-empty">
                      등록된 공지가 없습니다.
                    </td>
                  </tr>
                )}
                {items.length > 0 && filteredItems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin-empty">
                      검색 결과가 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

export default NoticeManager
