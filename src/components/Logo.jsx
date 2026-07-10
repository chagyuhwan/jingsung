function Logo({ className = '' }) {
  return (
    <img
      src="/assets/images/logo.png"
      alt="(주)진성플랜트"
      className={`logo-image ${className}`.trim()}
    />
  )
}

export default Logo
