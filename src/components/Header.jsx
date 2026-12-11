import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from './Icon';

const navigation = [
  { label: 'About', path: '/artist/', icon: 'about' },
  { label: 'Shop', path: '/store/', icon: 'shop' },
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
  {
    label: 'Contact',
    path: '/contact/',
    icon: 'contact',
    children: [
      ['Notice', '/notice/'],
      ['Q&A', '/qna/'],
      ['Exhibition', '/exhibition/'],
      ['Contact', '/contact/'],
    ],
  },
];
const mobileNavigation = [{ label: 'Home', path: '/', icon: 'home' }, ...navigation];

export default function Header({ count, openAuth }) {
  const location = useLocation();
  const pathname = location.pathname.replace(/\/?$/, '/');
  const isHome = pathname === '/';
  const section = pathname.startsWith('/work-')
    ? 'Balance'
    : ['/notice/', '/qna/', '/exhibition/'].includes(pathname)
      ? 'Contact'
      : pathname.startsWith('/shop') && pathname !== '/shop_cart/'
        ? 'Shop'
        : '';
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
          <div className="account-nav">
            <button type="button" onClick={() => openAuth('login')}>
              Login
            </button>
            <span>/</span>
            <button type="button" onClick={() => openAuth('join')}>
              Join
            </button>
            <span>/</span>
            <Link to="/shop_cart/">
              Cart
              <span className="cart-count" hidden={!count}>
                {count}
              </span>
            </Link>
          </div>
          <div className="mobile-account-links">
            <button onClick={() => openAuth('login')} type="button" aria-label="로그인">
              <Icon name="about" />
            </button>
            <Link to="/shop_cart/" aria-label="장바구니">
              <Icon name="shop" />
              <span className="mobile-cart-count" hidden={!count}>
                {count}
              </span>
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
        {!isHome && (
          <nav className="mobile-section-nav" aria-label="하위 페이지 메뉴">
            {pathname.startsWith('/work-') || pathname.startsWith('/23')
              ? navigation[2].children.map(([label, path]) => (
                  <NavLink to={path} key={path}>
                    {label}
                  </NavLink>
                ))
              : ['/contact/', '/notice/', '/qna/', '/exhibition/'].includes(pathname)
                ? navigation[5].children.map(([label, path]) => (
                    <NavLink to={path} key={path}>
                      <Icon name={label === 'Q&A' ? 'qna' : label.toLowerCase()} />
                      {label}
                    </NavLink>
                  ))
                : null}
          </nav>
        )}
      </header>
    </>
  );
}
