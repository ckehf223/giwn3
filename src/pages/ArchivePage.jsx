import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import GalleryDialog from '../components/GalleryDialog';
import Image from '../components/Image';
import data from '../site-data.json';
import '../styles/inner-pages.css';

export default function ArchivePage({ year }) {
  const grid = useRef(null);
  const [index, setIndex] = useState(null);
  useEffect(() => {
    const element = grid.current;
    let frame;
    const layout = () => {
      const style = getComputedStyle(element);
      const left = parseFloat(style.paddingLeft) || 0,
        right = parseFloat(style.paddingRight) || 0;
      const gap = parseFloat(style.getPropertyValue('--gallery-gutter')) || 15;
      const width = (element.clientWidth - left - right - gap) / 2;
      if (width <= 0) return;
      const heights = [0, 0];
      element.classList.add('is-masonry');
      [...element.children].forEach((card) => {
        card.style.width = `${width}px`;
        const column = heights[0] <= heights[1] ? 0 : 1;
        card.style.transform = `translate(${left + column * (width + gap)}px, ${heights[column]}px)`;
        heights[column] += card.getBoundingClientRect().height + gap;
      });
      element.style.height = `${Math.max(...heights) - gap}px`;
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(layout);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    element.addEventListener('load', schedule, true);
    let mounted = true;
    document.fonts.ready.then(() => {
      if (mounted) schedule();
    });
    schedule();
    return () => {
      mounted = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.removeEventListener('load', schedule, true);
    };
  }, []);
  return (
    <main id="main" className="archive-page source-inner" tabIndex="-1">
      <nav className="archive-nav" aria-label="작업 연도">
        <Link to="/work-201902/" aria-current={year === '2019.2' ? 'page' : undefined}>
          - 2019.2
        </Link>
        <Link to="/work-201802/" aria-current={year === '2018.2' ? 'page' : undefined}>
          - 2018.2
        </Link>
      </nav>
      <div ref={grid} className="archive-grid">
        {data.gallery.map((item, i) => (
          <article className="archive-card" key={item.image}>
            <button
              type="button"
              className="archive-image"
              aria-label={`${item.title} 크게 보기`}
              onClick={() => setIndex(i)}
            >
              <Image
                src={item.image}
                sizes="(max-width: 991px) 45vw, 460px"
                loading={i < 2 ? 'eager' : 'lazy'}
              />
            </button>
            <div className="archive-caption">
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </div>
          </article>
        ))}
      </div>
      {index !== null && (
        <GalleryDialog items={data.gallery} initialIndex={index} onClose={() => setIndex(null)} />
      )}
    </main>
  );
}
