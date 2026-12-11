import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

const money = (n) => `${n.toLocaleString('ko-KR')}원`;
export default function ProductOptions({ product: p, addToCart, onAdded, openAuth }) {
  const [option, setOption] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(() => matchMedia('(max-width:991px)').matches);
  const form = useRef(null);
  useEffect(() => {
    const media = matchMedia('(max-width:991px)');
    const onChange = () => {
      setMobile(media.matches);
      setOpen(false);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    const previous = document.activeElement;
    document.body.style.overflow = 'hidden';
    form.current.querySelector('.pf-option-close').focus();
    return () => {
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);
  function submit(e) {
    e.preventDefault();
    if (mobile && !open) {
      setOpen(true);
      return;
    }
    if (!e.currentTarget.reportValidity()) return;
    if (e.nativeEvent.submitter?.value === 'buy') {
      setOpen(false);
      openAuth('login');
      return;
    }
    if (addToCart({ id: p.id, option, quantity })) {
      setOpen(false);
      onAdded();
    }
  }
  function onKeyDown(e) {
    if (!open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
    if (e.key === 'Tab') {
      const controls = [...form.current.querySelectorAll('button,select,input')].filter(
        (el) => !el.disabled && el.tabIndex !== -1 && el.getClientRects().length,
      );
      const first = controls[0],
        last = controls.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }
  return (
    <form
      ref={form}
      className={`pf-form ${open ? 'is-open' : ''}`}
      data-product-id={p.id}
      onSubmit={submit}
      noValidate
      onKeyDown={onKeyDown}
    >
      <button
        className="pf-option-backdrop"
        type="button"
        aria-label="옵션 닫기"
        tabIndex="-1"
        onClick={() => setOpen(false)}
      />
      <div
        className="pf-option-panel"
        aria-label="상품 옵션"
        role={open ? 'dialog' : undefined}
        aria-modal={open ? 'true' : undefined}
        aria-hidden={mobile && !open}
      >
        <button
          type="button"
          className="pf-option-close"
          aria-label="옵션 닫기"
          onClick={() => setOpen(false)}
        >
          <span />
        </button>
        <div className="pf-goods-wrap">
          {p.hasOption && (
            <>
              <label className="pf-option-label" htmlFor="product-option">
                {p.optionName} <span>*</span>
              </label>
              <select
                id="product-option"
                name="option"
                required
                value={option}
                onChange={(e) => setOption(e.target.value)}
              >
                <option value="">{p.optionName} (필수)</option>
                {p.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </>
          )}
          <div
            className={`pf-quantity-row ${p.hasOption && !option ? 'pf-option-pending' : ''}`}
            id="quantity-row"
          >
            <label htmlFor="product-quantity">수량</label>
            <div className="pf-quantity-control">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                aria-label="수량 줄이기"
              >
                −
              </button>
              <input
                type="number"
                id="product-quantity"
                name="quantity"
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Math.min(99, Math.floor(Number(e.target.value) || 1))))
                }
                min="1"
                max="99"
                step="1"
                required
              />
              <button
                type="button"
                onClick={() => setQuantity(Math.min(99, quantity + 1))}
                aria-label="수량 늘리기"
              >
                +
              </button>
            </div>
            <output id="product-subtotal">{money(p.price * quantity)}</output>
          </div>
        </div>
      </div>
      <div className="pf-actions">
        <button type="submit" value="buy" className="pf-buy">
          구매하기
        </button>
        <button type="submit" value="cart" className="pf-cart">
          장바구니
        </button>
        <button
          type="button"
          className="pf-wish"
          aria-label="관심 상품"
          onClick={() => openAuth('login')}
        >
          <Icon name="heart" />
          <span>0</span>
        </button>
      </div>
      <div className="pf-mobile-actions">
        <button type="submit" value="cart">
          장바구니
        </button>
        <button type="submit" value="buy" className="pf-buy">
          구매하기
        </button>
      </div>
    </form>
  );
}
