import { useEffect, useRef, useState } from 'react';
import Dialog from './Dialog';
import Icon from './Icon';
import Image from './Image';

export default function GalleryDialog({ items, initialIndex, onClose }) {
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(false);
  const start = useRef(null);
  const swiped = useRef(false);
  const ownsFullscreen = useRef(false);
  const item = items[index];
  function show(direction) {
    setIndex((value) => (value + direction + items.length) % items.length);
    setZoom(false);
  }
  useEffect(
    () => () => {
      if (ownsFullscreen.current && document.fullscreenElement)
        document.exitFullscreen?.().catch(() => {});
    },
    [],
  );
  async function fullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        ownsFullscreen.current = false;
      } else {
        await document.documentElement.requestFullscreen?.();
        ownsFullscreen.current = !!document.fullscreenElement;
      }
    } catch {
      /* Some mobile browsers do not support fullscreen. */
    }
  }
  return (
    <Dialog
      className={`source-gallery-dialog ${zoom ? 'is-zoomed' : ''}`}
      onClose={onClose}
      aria-label="작품 갤러리"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          show(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <div className="source-gallery-toolbar">
        <span className="source-gallery-counter" aria-live="polite">
          {index + 1} / {items.length}
        </span>
        <button
          className="source-gallery-tool"
          type="button"
          aria-label={zoom ? '축소' : '확대'}
          aria-pressed={zoom}
          onClick={() => setZoom(!zoom)}
        >
          <Icon name="zoom" />
        </button>
        <button
          className="source-gallery-tool"
          type="button"
          aria-label="전체 화면"
          onClick={fullscreen}
        >
          <Icon name="fullscreen" />
        </button>
        <button className="source-gallery-tool" type="button" aria-label="닫기" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      <div
        className="source-gallery-stage"
        onPointerDown={(e) => {
          swiped.current = false;
          start.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (!start.current || zoom) return;
          const x = e.clientX - start.current.x,
            y = e.clientY - start.current.y;
          if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5) {
            swiped.current = true;
            show(x < 0 ? 1 : -1);
          }
          start.current = null;
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <Image
          className="source-gallery-image"
          src={item.fullImage}
          alt={item.title}
          loading="eager"
          sizes={zoom ? '1600px' : '100vw'}
          draggable="false"
          onClick={() => {
            if (!swiped.current) setZoom(!zoom);
          }}
        />
      </div>
      <button
        className="source-gallery-arrow source-gallery-previous"
        type="button"
        aria-label="이전 작품"
        onClick={() => show(-1)}
      >
        <Icon name="previous" />
      </button>
      <button
        className="source-gallery-arrow source-gallery-next"
        type="button"
        aria-label="다음 작품"
        onClick={() => show(1)}
      >
        <Icon name="next" />
      </button>
      <div className="source-gallery-caption">
        <h2>{item.title}</h2>
        <p>{item.body}</p>
      </div>
    </Dialog>
  );
}
