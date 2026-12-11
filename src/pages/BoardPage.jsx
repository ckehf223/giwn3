import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import '../styles/inner-pages.css';

const links = [
  ['Notice', '/notice/'],
  ['Q&A', '/qna/'],
  ['Exhibition', '/exhibition/'],
  ['Contact', '/contact/'],
];
export default function BoardPage({ kind, openAuth }) {
  const title = { notice: 'Notice', qna: 'Q&A', exhibition: 'Exhibition' }[kind];
  return (
    <main id="main" className={`board-page source-inner board-${kind}`} tabIndex="-1">
      <div className="inner-heading">
        <h1>{title}</h1>
      </div>
      {kind === 'exhibition' && (
        <nav className="board-submenu" aria-label="Contact 하위 메뉴">
          <ul>
            {links.map(([label, path]) => (
              <li key={path} className={label === title ? 'active' : ''}>
                <Link to={path} aria-current={label === title ? 'page' : undefined}>
                  - {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="board-empty">
        <div className="board-empty-content">
          <p className="board-symbol">
            <Icon name="inbox" viewBox="0 0 1152 1008" />
          </p>
          <p className="board-empty-message">게시물이 없습니다.</p>
        </div>
        <div className="board-write-wrap">
          <button type="button" className="button board-write" onClick={() => openAuth('login')}>
            글쓰기
          </button>
        </div>
      </div>
    </main>
  );
}
