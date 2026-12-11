import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from './Image';
import Icon from './Icon';

export default function StoreCarousel({ images }) {
  const root = useRef(null);
  const pointer = useRef(null);
  const total = images.length;
  const [index, setIndex] = useState(total);
  const [width, setWidth] = useState(() => Math.min(1250, window.innerWidth - 30));
  const [instant, setInstant] = useState(false);
  const moving = useRef(false);
  const cardWidth = width <= 960 ? Math.min(width * 0.7, 400) : 342;
  const gap = width <= 960 ? width * 0.04 : 30;
  const margin = cardWidth * 0.075;
  function navigate(direction) {
    if (moving.current) return;
    moving.current = true;
    setIndex((value) => value + direction);
  }
  useLayoutEffect(() => {
    const measure = () => {
      const measured = root.current.getBoundingClientRect().width;
      if (measured > 0) setWidth(measured);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) navigate(1);
    }, 3000);
    return () => {
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (index >= total * 2 || index < total) {
        setInstant(true);
        setIndex((value) => (((value % total) + total) % total) + total);
      }
      moving.current = false;
    }, 650);
    return () => clearTimeout(timer);
  }, [index, total]);
  useEffect(() => {
    if (!instant) return;
    let secondFrame;
    const frame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setInstant(false));
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(secondFrame);
    };
  }, [instant]);
  // Use three short sets for looping, and load only cards close to the viewport.
  return (
    <div
      ref={root}
      className="store-carousel"
      aria-label="이미지 슬라이드"
      tabIndex="0"
      style={{
        '--card-w': `${cardWidth}px`,
        '--card-gap': `${gap}px`,
        '--center-margin': `${margin}px`,
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          navigate(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <div className="store-carousel-viewport">
        <div
          className="store-carousel-track"
          data-transition={instant ? 'off' : undefined}
          style={{
            transform: `translateX(${-index * (cardWidth + gap) - margin + width / 2 - cardWidth / 2}px)`,
            touchAction: 'pan-y',
          }}
          onPointerDown={(e) => {
            pointer.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            if (!pointer.current) return;
            const x = e.clientX - pointer.current.x;
            const y = e.clientY - pointer.current.y;
            if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) navigate(x > 0 ? -1 : 1);
            pointer.current = null;
          }}
          onPointerCancel={() => {
            pointer.current = null;
          }}
        >
          {Array.from({ length: total * 3 }, (_, i) => (
            <div className="store-carousel-link" key={i}>
              <article
                className="store-carousel-card"
                data-center={i === index ? 'on' : undefined}
                data-transition={instant ? 'off' : undefined}
              >
                <div className="store-carousel-image">
                  {Math.abs(i - index) <= (width <= 960 ? 1 : 2) && (
                    <Image
                      src={images[i % total]}
                      sizes="(max-width: 600px) 80vw, 400px"
                      loading="eager"
                      fetchPriority={i === index ? 'high' : 'auto'}
                      draggable="false"
                    />
                  )}
                </div>
                {i % total > 3 && <div className="store-carousel-shade" />}
              </article>
            </div>
          ))}
        </div>
      </div>
      <button
        className="store-carousel-nav store-carousel-prev"
        type="button"
        aria-label="이전"
        onClick={() => navigate(-1)}
      >
        <Icon className="store-carousel-arrow" name="next" />
      </button>
      <button
        className="store-carousel-nav store-carousel-next"
        type="button"
        aria-label="다음"
        onClick={() => navigate(1)}
      >
        <Icon className="store-carousel-arrow" name="next" />
      </button>
    </div>
  );
}
