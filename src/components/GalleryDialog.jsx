import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Dialog from './Dialog';
import Icon from './Icon';
import Image, { imageProps } from './Image';

export default function GalleryDialog({ items, initialIndex, onClose }) {
  const [requested, setRequested] = useState({ index: initialIndex, id: 0 });
  const requestedRef = useRef(requested);
  const sequence = useRef(0);
  const [shown, setShown] = useState(null);
  const [errorId, setErrorId] = useState(null);
  const [zoom, setZoom] = useState(false);
  const stage = useRef(null);
  const start = useRef(null);
  const swiped = useRef(false);
  const ownsFullscreen = useRef(false);
  const index = shown?.index ?? initialIndex;
  const item = items[index];
  const loading = shown?.id !== requested.id && errorId !== requested.id;
  const failed = errorId === requested.id;
  const slides = shown && shown.id !== requested.id ? [shown, requested] : [requested];
  function select(target, retry = false) {
    // Keep every input, including clicks made while another image is decoding.
    const next = !retry && shown?.index === target
      ? shown
      : { index: target, id: ++sequence.current };
    requestedRef.current = next;
    setRequested(next);
    setErrorId(null);
    setZoom(false);
  }
  function show(direction) {
    select((requestedRef.current.index + direction + items.length) % items.length);
  }
  async function loaded(slide, image) {
    if (requestedRef.current.id !== slide.id) return;
    try {
      await image.decode?.();
      if (requestedRef.current.id !== slide.id || !image.isConnected) return;
      if (!image.complete || !image.naturalWidth) throw new Error('Image is unavailable');
      // The decoded image stays mounted when promoted to the visible slide.
      // Its caption and counter change in this same React update.
      setShown(slide);
      setErrorId(null);
    } catch {
      if (requestedRef.current.id === slide.id && image.isConnected) setErrorId(slide.id);
    }
  }
  useLayoutEffect(() => {
    stage.current.scrollTop = 0;
    stage.current.scrollLeft = 0;
  }, [shown?.id, zoom]);
  useEffect(() => {
    if (!shown) return;
    for (const direction of [-1, 1]) {
      const next = items[(shown.index + direction + items.length) % items.length];
      const props = imageProps(next.fullImage);
      const image = new window.Image();
      image.decoding = 'async';
      image.fetchPriority = 'low';
      image.sizes = '100vw';
      if (props.srcSet) image.srcset = props.srcSet;
      image.src = props.src;
      image.decode?.().catch(() => {});
    }
  }, [shown, items]);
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
          disabled={loading || failed || !shown}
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
        ref={stage}
        className="source-gallery-stage"
        aria-busy={loading}
        data-requested-index={requested.index + 1}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || zoom || e.target.closest('button')) return;
          swiped.current = false;
          start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          try { e.target.setPointerCapture?.(e.pointerId); } catch { /* Pointer may already be canceled. */ }
        }}
        onPointerUp={(e) => {
          const origin = start.current;
          start.current = null;
          if (!origin || origin.id !== e.pointerId || zoom) return;
          const x = e.clientX - origin.x,
            y = e.clientY - origin.y;
          if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5) {
            swiped.current = true;
            show(x < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => { start.current = null; }}
        onLostPointerCapture={() => { start.current = null; }}
        onClick={(e) => {
          if (swiped.current) return;
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {slides.map((slide) => {
          const visible = shown?.id === slide.id;
          return (
            <Image
              key={slide.id}
              className={`source-gallery-image ${visible ? 'is-current' : 'is-pending'}`}
              src={items[slide.index].fullImage}
              alt={items[slide.index].title}
              aria-hidden={!visible}
              data-gallery-index={slide.index + 1}
              loading="eager"
              sizes={zoom ? '1600px' : '100vw'}
              draggable="false"
              onLoad={(e) => loaded(slide, e.currentTarget)}
              onError={() => {
                if (requestedRef.current.id === slide.id) setErrorId(slide.id);
              }}
              onClick={() => {
                if (!swiped.current && visible && !loading && !failed) setZoom((value) => !value);
              }}
            />
          );
        })}
        {loading && (
          <div className="source-gallery-message" role="status">
            사진을 불러오는 중입니다.
          </div>
        )}
        {failed && (
          <div className="source-gallery-message is-error" role="status">
            <p>사진을 불러오지 못했습니다.</p>
            <button type="button" onClick={() => select(requestedRef.current.index, true)}>
              다시 시도
            </button>
          </div>
        )}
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
