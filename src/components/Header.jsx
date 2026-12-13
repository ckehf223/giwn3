import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from './Icon';
import { instagramUrl } from '../links.mjs';

const navigation = [
  { label: 'Object', path: '/store/', icon: 'object' },
  {
    label: 'Balance',
    path: '/23/',
    icon: 'balance',
    children: [
      ['2019.2', '/work-201902/'],
      ['2018.2', '/work-201802/'],
    ],
  },
  { label: 'Package', path: '/27/', icon: 'package' },
  { label: 'Review', path: '/26/', icon: 'review' },
];
const mobileNavigation = [{ label: 'Home', path: '/', icon: 'home' }, ...navigation];
const boardNavigation = [
  ['Notice', '/notice/'],
  ['Q&A', '/qna/'],
  ['Exhibition', '/exhibition/'],
];

export default function Header() {
  const location = useLocation();
  const pathname = location.pathname.replace(/\/?$/, '/');
  const isHome = pathname === '/';
  const section = pathname.startsWith('/work-')
    ? 'Balance'
    : pathname.startsWith('/shop') && pathname !== '/shop_cart/'
      ? 'Object'
      : '';
  const sectionNavigation =
    pathname.startsWith('/work-') || pathname === '/23/'
      ? navigation.find((item) => item.label === 'Balance').children
      : boardNavigation.some(([, path]) => path === pathname)
        ? boardNavigation
        : [];
  return (
    <>
      <a className="skip-link" href="#main">
        본문 바로가기
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link
            className={`logo ${isHome ? 'logo-home' : 'logo-inner'}`}
            to="/"
            aria-label="GIWN 홈"
          >
            <img
              src={isHome ? '/assets/giwn-logo.png' : '/assets/giwn-logo-inner.png'}
              alt="GIWN"
              width="153"
              height="69"
            />
          </Link>
          <nav className="desktop-nav" aria-label="주 메뉴">
            <ul>
              {navigation.map((item) => (
                <li className="nav-item" key={item.label}>
                  <Link
                    to={item.path}
                    aria-current={
                      pathname === item.path || section === item.label ? 'page' : undefined
                    }
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <ul className="subnav">
                      {item.children.map(([label, path]) => (
                        <li key={path}>
                          <Link to={path}>{label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="header-actions">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="인스타그램 @giwn.object (새 창)"
            >
              <Icon name="instagram" />
              <span>Instagram</span>
            </a>
            <Link
              to="/apply/"
              aria-label="신청서"
              aria-current={pathname === '/apply/' ? 'page' : undefined}
            >
              <Icon name="application" />
              <span>신청서</span>
            </Link>
          </div>
        </div>
        <nav className="mobile-page-nav" aria-label="모바일 페이지 메뉴">
          {mobileNavigation.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              aria-current={pathname === item.path || section === item.label ? 'page' : undefined}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        {sectionNavigation.length > 0 && (
          <nav className="mobile-section-nav" aria-label="하위 페이지 메뉴">
            {sectionNavigation.map(([label, path]) => (
              <NavLink to={path} key={path}>
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
