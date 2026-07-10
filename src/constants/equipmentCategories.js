export const PARENT_CATEGORIES = [
  { id: 'chemical', label: '화학장치' },
  { id: 'cases', label: '업체별시공실적' },
  { id: 'environment', label: '환경설비' },
  { id: 'cosmetic-food', label: '화장품 및 식품 제조 설비' },
]

export const EQUIPMENT_TYPES = {
  chemical: [
    { id: 'dissolver', label: '디졸버', name_en: 'Dissolver' },
    { id: 'kneader', label: '니더기', name_en: 'Kneader' },
    { id: 'homomixer', label: '호머믹서', name_en: 'Homomixer' },
    { id: 'reactor', label: 'PU,PE 반응기', name_en: 'PU/PE Reactor' },
    { id: 'deaerator', label: '고점도 탈포기', name_en: 'High-Viscosity Deaerator' },
    { id: 'dryer', label: '건조기(드럼,로터리)', name_en: 'Dryer (Drum, Rotary)' },
    { id: 'packer', label: '포장기(액상,분체)', name_en: 'Packer (Liquid, Powder)' },
    { id: 'smc', label: 'SMC & 방수시트설비', name_en: 'SMC & Waterproof Sheet Equipment' },
    { id: 'drum-lift', label: '드럼 & 유압리프트', name_en: 'Drum & Hydraulic Lift' },
    { id: 'heat-exchanger', label: '열교환기', name_en: 'Heat Exchanger' },
    { id: 'piping', label: '배관설비', name_en: 'Piping Systems' },
    { id: 'agitator', label: '교반기', name_en: 'Agitator' },
    { id: 'pressure-vessel', label: '압력용기', name_en: 'Pressure Vessel' },
    { id: 'storage', label: '저장소', name_en: 'Storage Tank' },
    { id: 'steel-structure', label: '철구조물', name_en: 'Steel Structure' },
  ],
  environment: [
    { id: 'odor-filter', label: '악취 오염 방지 시설(A/C필터장치)', name_en: 'Odor Control System (A/C Filter)' },
    { id: 'bag-filter', label: '대기 오염 방지 시설(백필터 장치)', name_en: 'Air Pollution Control (Bag Filter)' },
    { id: 'rto', label: 'RTO 시스템', name_en: 'RTO System' },
  ],
  'cosmetic-food': [
    { id: 'mixer', label: '혼합기', name_en: 'Mixer' },
    { id: 'emulsifier', label: '유화기', name_en: 'Emulsifier' },
    { id: 'homogenizer', label: '균질기', name_en: 'Homogenizer' },
    { id: 'filling-line', label: '충전 라인', name_en: 'Filling Line' },
  ],
  cases: [],
}

export function getParentCategoryLabel(categoryId) {
  return PARENT_CATEGORIES.find((item) => item.id === categoryId)?.label || categoryId
}

export function getEquipmentTypes(parentCategory) {
  return EQUIPMENT_TYPES[parentCategory] || []
}

export function getEquipmentTypeLabel(parentCategory, slug) {
  const types = getEquipmentTypes(parentCategory)
  return types.find((item) => item.id === slug)?.label || slug || '—'
}

export function getEquipmentType(parentCategory, slug) {
  return getEquipmentTypes(parentCategory).find((item) => item.id === slug)
}
