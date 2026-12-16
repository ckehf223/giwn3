import { NavLink } from 'react-router-dom';
import RichText from '../components/RichText';
import policies from '../data/policies.json';
import privacyPolicy from '../data/privacy-policy.html?raw';
import '../styles/legal.css';

export default function LegalPage({ kind }) {
  const isTerms = kind === 'terms';
  return (
    <main id="main" className="legal-page" tabIndex="-1">
      <h1>{isTerms ? '이용약관' : '개인정보처리방침'}</h1>
      <nav className="legal-navigation" aria-label="약관 안내">
        <NavLink to="/terms/">이용약관</NavLink>
        <NavLink to="/privacy/">개인정보처리방침</NavLink>
      </nav>
      <RichText as="article" className="legal-content" html={isTerms ? policies[0] : privacyPolicy} />
    </main>
  );
}
