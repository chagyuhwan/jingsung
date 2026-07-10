function AdminPageHeader({ title, description, action }) {
  return (
    <div className="admin-page-header">
      <div>
        <h1>{title}</h1>
        {description && <p className="admin-page-header__desc">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export default AdminPageHeader
