import Link from 'next/link'
import { useRouter } from 'next/router'
import { APP_NAME, NAV_ITEMS } from '../lib/constants'

export default function Layout({ children }) {
  const router = useRouter()

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-title">{APP_NAME}</span>
            <span className="brand-subtitle">전교인을 위한 말씀과 부서 운영 앱</span>
          </div>
          <nav className="nav desktop-nav">
            {NAV_ITEMS.map((item) => {
              const isActive = item.href === '/' ? router.pathname === '/' : router.pathname.startsWith(item.href)
              return (
                <Link key={item.href} href={item.href} className={isActive ? 'active' : ''}>
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>
      <main className="layout-shell app-main">{children}</main>
      <nav className="bottom-nav">
        {NAV_ITEMS.map((item) => {
          const isActive = item.href === '/' ? router.pathname === '/' : router.pathname.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href} className={isActive ? 'active' : ''}>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
