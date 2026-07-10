import { useEffect, useMemo, useState } from 'react'
import { api } from '../../api/client'
import { getEquipmentType, getEquipmentTypes } from '../../constants/equipmentCategories'

const emptyForm = {
  name_ko: '',
  slug: '',
  imageFile: null,
  imagePreview: '',
}

function EquipmentFormModal({ open, mode, item, parentCategory, onClose, onSaved }) {
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const typeOptions = useMemo(
    () => getEquipmentTypes(parentCategory),
    [parentCategory],
  )

  const hasTypeOptions = typeOptions.length > 0

  useEffect(() => {
    if (!open) return

    setError('')
    if (mode === 'edit' && item) {
      setForm({
        name_ko: item.name_ko || '',
        slug: item.slug || '',
        imageFile: null,
        imagePreview: item.image_url || '',
      })
      return
    }

    setForm({
      ...emptyForm,
      slug: typeOptions[0]?.id || '',
    })
  }, [open, mode, item, typeOptions])

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setForm((prev) => ({
      ...prev,
      imageFile: file,
      imagePreview: URL.createObjectURL(file),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const name_ko = form.name_ko.trim()
    const slug = hasTypeOptions ? form.slug.trim() : `item-${Date.now()}`

    if (!name_ko) {
      setError('제목을 입력해 주세요.')
      return
    }
    if (hasTypeOptions && !slug) {
      setError('카테고리를 선택해 주세요.')
      return
    }
    if (mode === 'create' && !form.imageFile && !form.imagePreview) {
      setError('이미지를 등록해 주세요.')
      return
    }

    const typeMeta = getEquipmentType(parentCategory, slug)

    setSaving(true)
    try {
      let image_url = item?.image_url || ''

      if (form.imageFile) {
        const uploaded = await api.uploadImage(form.imageFile)
        image_url = uploaded.url
      }

      if (mode === 'edit' && item) {
        await api.updateEquipment(item.id, {
          name_ko,
          slug,
          image_url,
        })
      } else {
        await api.createEquipment({
          category: parentCategory,
          slug,
          name_ko,
          name_en: typeMeta?.name_en || '',
          image_url,
          sort_order: typeOptions.findIndex((type) => type.id === slug) + 1 || Date.now(),
        })
      }

      onSaved?.()
      onClose()
    } catch (err) {
      setError(err.message.includes('UNIQUE') ? '이미 등록된 카테고리입니다.' : err.message)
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
        aria-labelledby="admin-equipment-modal-title"
      >
        <div className="admin-modal-header">
          <h3 id="admin-equipment-modal-title">
            {mode === 'edit' ? '장비 수정' : '장비 등록'}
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
                value={form.name_ko}
                onChange={(e) => setForm((prev) => ({ ...prev, name_ko: e.target.value }))}
                placeholder="장비 제목"
                required
              />
            </label>

            {hasTypeOptions && (
              <label className="admin-field">
                <span>카테고리 *</span>
                <select
                  className="admin-input-field"
                  value={form.slug}
                  onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                  required
                >
                  {typeOptions.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="admin-field">
              <span>이미지 {mode === 'create' ? '*' : ''}</span>
              <label className="admin-image-upload">
                <input type="file" accept="image/*" onChange={handleImageChange} />
                {form.imagePreview ? (
                  <img src={form.imagePreview} alt="" className="admin-image-upload__preview" />
                ) : (
                  <span className="admin-image-upload__placeholder">클릭하여 이미지 선택</span>
                )}
              </label>
              {mode === 'edit' && (
                <p className="admin-field-hint">새 이미지를 선택하지 않으면 기존 이미지가 유지됩니다.</p>
              )}
            </div>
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

export default EquipmentFormModal
