import { Routes, Route } from 'react-router-dom'
import AdminLayout from './pages/admin/AdminLayout'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import EquipmentManager from './pages/admin/EquipmentManager'
import NoticeManager from './pages/admin/NoticeManager'

const MANAGERS = {
  chemical: {
    category: 'chemical',
    title: '화학장치 관리',
    addLabel: '장비 등록',
  },
  cases: {
    category: 'cases',
    title: '업체별시공실적 관리',
    addLabel: '실적 등록',
  },
  environment: {
    category: 'environment',
    title: '환경설비 관리',
    addLabel: '장비 등록',
  },
  'cosmetic-food': {
    category: 'cosmetic-food',
    title: '화장품 및 식품 제조 설비 관리',
    addLabel: '장비 등록',
  },
}

function ManagerRoute({ pageKey }) {
  const config = MANAGERS[pageKey]
  return <EquipmentManager {...config} />
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<AdminLogin />} />
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="chemical" element={<ManagerRoute pageKey="chemical" />} />
        <Route path="cases" element={<ManagerRoute pageKey="cases" />} />
        <Route path="environment" element={<ManagerRoute pageKey="environment" />} />
        <Route path="cosmetic-food" element={<ManagerRoute pageKey="cosmetic-food" />} />
        <Route path="notices" element={<NoticeManager />} />
      </Route>
    </Routes>
  )
}

export default App
