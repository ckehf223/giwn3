import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import { CART_KEY, normalizeCart } from './cart.mjs';
import data from './site-data.json';

const StorePage = lazy(() => import('./pages/StorePage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const ApplicationPage = lazy(() => import('./pages/ApplicationPage'));
const BoardPage = lazy(() => import('./pages/BoardPage'));
const ArchivePage = lazy(() => import('./pages/ArchivePage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const AuthDialog = lazy(() => import('./components/AuthDialog'));

function readCart() {
  try {
    return normalizeCart(JSON.parse(localStorage.getItem(CART_KEY) || '[]'), data.products);
  } catch {
    return [];
  }
}

export default function App() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const isHome = location.pathname === '/';
  const legalMode = new URLSearchParams(location.search).get('mode');
  const [cart, setCart] = useState(readCart);
  const [message, setMessage] = useState('');
  const [auth, setAuth] = useState(null);
  const timer = useRef();
  const positions = useRef(new Map());
  const notify = useCallback((text) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(''), 3500);
  }, []);
  const saveCart = (next) => {
    try {
      const safe = normalizeCart(next, data.products);
      localStorage.setItem(CART_KEY, JSON.stringify(safe));
      setCart(safe);
      return true;
    } catch {
      notify('브라우저 저장 공간을 사용할 수 없습니다. 브라우저 설정을 확인해 주세요.');
      return false;
    }
  };
  useEffect(() => {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const sync = (e) => {
      if (e.key === CART_KEY || e.key === null) setCart(readCart());
    };
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('storage', sync);
      clearTimeout(timer.current);
      history.scrollRestoration = restoration;
    };
  }, []);
  useLayoutEffect(() => {
    document.body.classList.toggle('home-page', isHome);
    document.documentElement.classList.toggle('home-scroll', isHome);
  }, [isHome]);
  useLayoutEffect(() => {
    // Browser back/forward restores position; ordinary page links start at the top.
    const target = navigationType === 'POP' ? positions.current.get(location.key) || 0 : 0;
    let ready = false;
    const scroll = () => {
      if (ready || document.querySelector('#page-content .loading-message')) return;
      const anchor =
        location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (location.hash && !anchor) return;
      if (anchor) anchor.scrollIntoView();
      else window.scrollTo({ top: target, behavior: 'instant' });
      ready = true;
      observer.disconnect();
    };
    const frame = requestAnimationFrame(scroll);
    const savePosition = () => {
      // A lazy page can change the URL before React finishes replacing the page.
      // Ignore the scroll clamp from that incoming page for the previous URL.
      const url = window.location;
      if (
        ready &&
        url.pathname === location.pathname &&
        url.search === location.search &&
        url.hash === location.hash
      ) {
        positions.current.set(location.key, window.scrollY);
      }
    };
    window.addEventListener('scroll', savePosition, { passive: true });
    const observer = new MutationObserver(scroll);
    observer.observe(document.getElementById('page-content'), { childList: true });
    setAuth(null);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', savePosition);
    };
  }, [location.key, location.hash, navigationType]);
  const names = {
    '/store/': 'Object',
    '/23/': 'Balance',
    '/27/': 'Package',
    '/26/': 'Review',
    '/apply/': '신청서',
    '/notice/': 'Notice',
    '/qna/': 'Q&A',
    '/exhibition/': 'Exhibition',
    '/shop_cart/': '장바구니',
    '/terms/': '이용약관',
    '/privacy/': '개인정보처리방침',
  };
  const title =
    names[location.pathname.replace(/\/?$/, '/')] ||
    (location.pathname.startsWith('/work-') ? 'Work' : 'GIWN');
  return (
    <>
      <title>{title === 'GIWN' ? 'GIWN' : `${title} — GIWN`}</title>
      <Header />
      <div id="page-content">
        <Suspense
          fallback={
            <main id="main" className="loading-message" aria-live="polite">
              페이지를 불러오는 중입니다.
            </main>
          }
        >
          <Routes>
            <Route path="/" element={
              legalMode === 'policy' || legalMode === 'privacy'
                ? <Navigate replace to={legalMode === 'policy' ? '/terms/' : '/privacy/'} />
                : <HomePage />
            } />
            <Route path="/terms" element={<LegalPage kind="terms" />} />
            <Route path="/privacy" element={<LegalPage kind="privacy" />} />
            <Route path="/artist" element={<Navigate replace to="/" />} />
            <Route path="/store" element={<StorePage />} />
            <Route
              path="/shop"
              element={
                <ProductPage
                  key={location.search}
                  addToCart={(item) => saveCart([...cart, item])}
                  openAuth={setAuth}
                  notify={notify}
                />
              }
            />
            <Route
              path="/shop_view"
              element={<Navigate replace to={`/shop/${location.search}`} />}
            />
            <Route
              path="/shop_cart"
              element={
                <CartPage cart={cart} saveCart={saveCart} openAuth={setAuth} notify={notify} />
              }
            />
            <Route path="/apply" element={<ApplicationPage />} />
            <Route path="/contact" element={<Navigate replace to="/apply/" />} />
            <Route path="/21" element={<Navigate replace to="/notice/" />} />
            {['notice', 'qna', 'exhibition'].map((kind) => (
              <Route
                key={kind}
                path={`/${kind}`}
                element={<BoardPage kind={kind} openAuth={setAuth} />}
              />
            ))}
            {['201902', '201802'].map((year) => (
              <Route
                key={year}
                path={`/work-${year}`}
                element={<ArchivePage key={year} year={year === '201902' ? '2019.2' : '2018.2'} />}
              />
            ))}
            {['23', '27', '26'].map((slug, index) => (
              <Route
                key={slug}
                path={`/${slug}`}
                element={
                  <main
                    id="main"
                    className="empty-page"
                    aria-label={['Balance', 'Package', 'Review'][index]}
                    tabIndex="-1"
                  />
                }
              />
            ))}
            <Route
              path="*"
              element={
                <main id="main" className="message-page" tabIndex="-1">
                  <h1>Page not found.</h1>
                  <p>요청하신 페이지를 찾을 수 없습니다.</p>
                  <Link className="button" to="/">
                    홈으로 돌아가기
                  </Link>
                </main>
              }
            />
          </Routes>
        </Suspense>
      </div>
      <Footer />
      {auth && (
        <Suspense fallback={null}>
          <AuthDialog kind={auth} setKind={setAuth} onClose={() => setAuth(null)} notify={notify} />
        </Suspense>
      )}
      <Toast message={message} />
    </>
  );
}
