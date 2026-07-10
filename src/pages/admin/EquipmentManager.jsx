import { useEffect, useMemo, useRef, useState } from 'react'

import { api } from '../../api/client'

import AdminPageHeader from '../../components/admin/AdminPageHeader'

import EquipmentFormModal from '../../components/admin/EquipmentFormModal'

import { getEquipmentTypeLabel } from '../../constants/equipmentCategories'

import './admin.css'



function EquipmentManager({ category, title, addLabel = '장비 등록' }) {

  const [items, setItems] = useState([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState(null)

  const [searchQuery, setSearchQuery] = useState('')

  const [uploadingId, setUploadingId] = useState(null)

  const [formOpen, setFormOpen] = useState(false)

  const [formMode, setFormMode] = useState('create')

  const [editingItem, setEditingItem] = useState(null)

  const fileInputRefs = useRef({})



  const load = () => {

    setLoading(true)

    api

      .getAdminEquipment(category)

      .then(setItems)

      .catch((e) => setError(e.message))

      .finally(() => setLoading(false))

  }



  useEffect(load, [category])



  const editableItems = useMemo(

    () => items.filter((item) => !item.is_external_link),

    [items],

  )



  const filteredItems = useMemo(() => {

    const query = searchQuery.trim().toLowerCase()

    if (!query) return editableItems



    return editableItems.filter((item) => {

      const statusLabel = item.image_url ? '게시' : '미등록'

      const searchable = [

        item.id,

        item.slug,

        item.name_ko,

        item.name_en,

        item.category,

        getEquipmentTypeLabel(item.category, item.slug),

        statusLabel,

        item.created_at?.slice(0, 10),

      ]

        .filter(Boolean)

        .join(' ')

        .toLowerCase()



      const terms = query.split(/\s+/).filter(Boolean)

      return terms.every((term) => searchable.includes(term))

    })

  }, [editableItems, searchQuery])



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



  const handleUpload = async (item, file) => {

    if (!file) return

    setUploadingId(item.id)

    try {

      const { url } = await api.uploadImage(file)

      await api.updateEquipment(item.id, { image_url: url })

      load()

    } catch (err) {

      alert(err.message)

    } finally {

      setUploadingId(null)

      if (fileInputRefs.current[item.id]) {

        fileInputRefs.current[item.id].value = ''

      }

    }

  }



  const handleDelete = async (item) => {

    if (!confirm(`"${item.name_ko}" 항목을 삭제하시겠습니까?`)) return

    try {

      await api.deleteEquipment(item.id)

      load()

    } catch (err) {

      alert(err.message)

    }

  }



  return (

    <div className="admin-page">

      <AdminPageHeader

        title={title}

        action={

          <button type="button" className="admin-btn-primary" onClick={openCreateForm}>

            + {addLabel}

          </button>

        }

      />



      <EquipmentFormModal

        open={formOpen}

        mode={formMode}

        item={editingItem}

        parentCategory={category}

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

                placeholder="제목, ID, 카테고리, 등록일, 상태로 검색"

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

                  <th>카테고리</th>

                  <th>이미지</th>

                  <th>상태</th>

                  <th>등록일</th>

                  <th>관리</th>

                </tr>

              </thead>

              <tbody>

                {filteredItems.map((item) => (

                  <tr key={item.id}>

                    <td>{item.id}</td>

                    <td className="admin-table-title">{item.name_ko}</td>

                    <td>{getEquipmentTypeLabel(item.category, item.slug)}</td>

                    <td>

                      <button

                        type="button"

                        className="admin-table-thumb-btn"

                        disabled={uploadingId === item.id}

                        onClick={() => fileInputRefs.current[item.id]?.click()}

                        title={item.image_url ? '이미지 변경' : '이미지 등록'}

                      >

                        {item.image_url ? (

                          <img src={item.image_url} alt="" className="admin-table-thumb" />

                        ) : (

                          <span className="admin-table-thumb-empty">

                            {uploadingId === item.id ? '업로드 중' : '이미지 등록'}

                          </span>

                        )}

                      </button>

                    </td>

                    <td>

                      <span className={`admin-badge ${item.image_url ? 'published' : 'draft'}`}>

                        {item.image_url ? '게시' : '미등록'}

                      </span>

                    </td>

                    <td>{item.created_at?.slice(0, 10) || '—'}</td>

                    <td className="admin-table-actions">

                      <input

                        ref={(el) => { fileInputRefs.current[item.id] = el }}

                        type="file"

                        accept="image/*"

                        hidden

                        onChange={(e) => handleUpload(item, e.target.files?.[0])}

                      />

                      <button

                        type="button"

                        className="admin-btn-sm"

                        onClick={() => openEditForm(item)}

                      >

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

                {editableItems.length === 0 && (

                  <tr>

                    <td colSpan={7} className="admin-empty">

                      등록된 항목이 없습니다.

                    </td>

                  </tr>

                )}

                {editableItems.length > 0 && filteredItems.length === 0 && (

                  <tr>

                    <td colSpan={7} className="admin-empty">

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



export default EquipmentManager

