import { useEffect, useRef, useState } from 'react';
import { desktopCopy, mobileCopy } from '../components/HomeCopy';
import Image, { imageProps } from '../components/Image';
import data from '../site-data.json';
import '../styles/home.css';

const panels = [
  { id: 'energy', label: 'Know Your Energy' },
  { id: 'balance', label: '기운을 읽고, 균형을 입다' },
  { id: 'element', label: 'Wear Your Balance' },
];

export default function HomePage() {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const sections = [...root.current.children];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5)
            setActive(sections.indexOf(entry.target));
      },
      { threshold: [0.5, 0.7] },
    );
    sections.forEach((section) => observer.observe(section));
    const onKey = (e) => {
      if (
        document.querySelector('dialog[open]') ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target.closest('input,textarea,select,button,a')
      )
        return;
      if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      let current = sections.findIndex(
        (section) => section.getBoundingClientRect().top >= -innerHeight / 2,
      );
      if (current < 0) current = sections.length - 1;
      const next =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? sections.length - 1
            : Math.max(0, Math.min(sections.length - 1, current + (/Down/.test(e.key) ? 1 : -1)));
      sections[next].scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    };
    document.addEventListener('keydown', onKey);
    return () => {
      observer.disconnect();
      document.removeEventListener('keydown', onKey);
    };
  }, []);
  return (
    <>
      <main ref={root} id="main" className="home-panels" tabIndex="-1">
        {panels.map((panel, index) => (
          <section
            className={`hero-panel home-panel-${index + 1}`}
            id={panel.id}
            aria-label={panel.label}
            key={panel.id}
          >
            <picture className="home-hero-picture">
              <source
                media="(max-width: 991px)"
                srcSet={imageProps(data.home.mobile[index].image).srcSet}
                sizes="100vw"
              />
              <Image
                className="hero-background"
                src={data.home.desktop[index].image}
                sizes="100vw"
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : 'auto'}
              />
            </picture>
            <div className="home-source-content home-desktop-content">
              <div className="home-source-text">
                <div className="home-source-copy">{desktopCopy[index]}</div>
              </div>
            </div>
            <div className="home-source-content home-mobile-content">
              <div className="home-source-text">
                <div className="home-source-copy">{mobileCopy[index]}</div>
              </div>
            </div>
          </section>
        ))}
      </main>
      <nav className="panel-nav" aria-label="메인 화면 선택">
        {panels.map((panel, index) => (
          <a
            key={panel.id}
            href={`#${panel.id}`}
            aria-label={`${['첫 번째', '두 번째', '세 번째'][index]} 화면`}
            aria-current={active === index ? 'true' : 'false'}
          />
        ))}
      </nav>
    </>
  );
}
