import { Link } from 'react-router-dom';
import { instagramUrl } from '../links.mjs';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="mobile-footer">
        <div className="mobile-footer-widget mobile-footer-rule" aria-hidden="true">
          <hr />
        </div>
        <div className="mobile-footer-spacer footer-spacer-top" aria-hidden="true"></div>
        <div className="mobile-footer-widget social-links">
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a>
          <span>Behance</span>
          <Link to="/#">Vimeo</Link>
        </div>
        <div className="mobile-footer-widget">
          <p>
            GIWN / CEO: 신민경
            <br />
            Business License: 000-00-00000
            <br />
            Communication Sales Business Report: 0000-Seoul-0000
            <br />
            Address: Seoul, Korea
          </p>
        </div>
        <div className="mobile-footer-widget">
          <p>
            <strong>
              CS: +82 (0)0-000-0000
              <br />
              (AM10 - PM5, Lunch PM1 - PM2,&nbsp;
              <br />
              Weedend and Holiday Off)
            </strong>
          </p>
        </div>
        <div className="mobile-footer-widget">
          <p>
            All Photo by ⓒ Tom Crew on Unsplash{' '}
            <a
              href="https://unsplash.com/@tomcrewceramics"
              target="_blank"
              rel="noopener noreferrer"
            >
              <u>view</u>
            </a>
          </p>
        </div>
        <div className="mobile-footer-widget mobile-footer-legal">
          <p>
            <Link to="/terms/">Terms of Use</Link> ㅣ{' '}
            <Link to="/privacy/">Privacy</Link>
          </p>
        </div>
        <div className="mobile-footer-spacer footer-spacer-bottom" aria-hidden="true"></div>
      </div>
      <div className="footer-bottom source-footer">
        <div className="footer-inner">
          <div className="footer-column">
            <div className="footer-empty-social" aria-hidden="true">
              <div></div>
            </div>
            <div className="footer-custom">
              <div className="footer-custom-text" aria-hidden="true">
                <div></div>
              </div>
              <div className="footer-policy">
                <ul>
                  <li>
                    <Link to="/terms/">이용약관</Link>
                  </li>
                  <li className="footer-privacy">
                    <Link to="/privacy/">개인정보처리방침</Link>
                  </li>
                </ul>
              </div>
              <div className="footer-company">
                <p>
                  <span>대표자 이메일: tlsduds2144@gmail.com</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
