import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Image from '../components/Image';
import Icon from '../components/Icon';
import Dialog from '../components/Dialog';
import ProductOptions from '../components/ProductOptions';
import RichText from '../components/RichText';
import ShareDialog from '../components/ShareDialog';
import data from '../site-data.json';
import '../styles/product.css';

const money = (n) => `${n.toLocaleString('ko-KR')}원`;
export default function ProductPage({ addToCart, openAuth, notify }) {
  const [params] = useSearchParams();
  const p = data.products.find((p) => String(p.id) === params.get('idx'));
  const [imageIndex, setImageIndex] = useState(0);
  const [modal, setModal] = useState(null);
  const [shipping, setShipping] = useState('택배');
  const [photoOnly, setPhotoOnly] = useState(false);
  const [tab, setTab] = useState('detail');
  if (!p)
    return (
      <main id="main" className="message-page">
        <h1>상품을 찾을 수 없습니다.</h1>
        <Link className="button" to="/store/">
          Shop으로 돌아가기
        </Link>
      </main>
    );
  const share = (
    <button type="button" className="pf-share" aria-label="공유" onClick={() => setModal('share')}>
      <Icon name="share" />
    </button>
  );
  return (
    <main id="main" className="product-page" tabIndex="-1">
      <title>{p.name} : GIWN</title>
      <div className="product-fidelity">
        <div className="pf-top">
          <div className="pf-gallery">
            <Image
              id="product-main-image"
              src={p.images[imageIndex]}
              alt={p.name}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 991px) 100vw, 610px"
            />
            {p.images.length > 1 && (
              <div className="pf-thumbnails">
                {p.images.map((image, index) => (
                  <button
                    type="button"
                    key={image}
                    aria-label={`상품 이미지 ${index + 1}`}
                    aria-pressed={imageIndex === index}
                    onClick={() => setImageIndex(index)}
                  >
                    <Image src={image} sizes="70px" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="pf-info-column">
            <div className="pf-info">
              <header className="pf-header">
                <h1>
                  {p.name}
                  {p.originalPrice && <span className="pf-sale">SALE</span>}
                </h1>
                <div className="pf-pay">
                  <span className="pf-real-price">{money(p.price)}</span>
                  {p.originalPrice && <del>{money(p.originalPrice)}</del>}
                  <button
                    type="button"
                    className="pf-share pf-desktop-share"
                    aria-label="공유"
                    onClick={() => setModal('share')}
                  >
                    <Icon name="share" />
                  </button>
                </div>
              </header>
              <RichText className="pf-summary" html={p.summary} />
              <div className="pf-mobile-social">
                <button
                  type="button"
                  className="pf-wish"
                  aria-label="관심 상품"
                  onClick={() => openAuth('login')}
                >
                  <Icon name="heart" />
                  <span>0</span>
                </button>
                {share}
              </div>
              <div className="pf-delivery">
                <div className="pf-delivery-row pf-delivery-select">
                  <label htmlFor="shipping-method">배송 방법</label>
                  <select
                    id="shipping-method"
                    value={shipping}
                    onChange={(e) => setShipping(e.target.value)}
                  >
                    {['택배', '방문수령', '퀵 서비스'].map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </div>
                <div className="pf-delivery-row pf-delivery-select">
                  <label htmlFor="shipping-payment">배송비 결제</label>
                  <select id="shipping-payment">
                    <option>선결제</option>
                    <option>착불</option>
                  </select>
                </div>
                <div className="pf-delivery-row pf-delivery-note">
                  <span className="pf-delivery-title">배송</span>
                  <div>
                    <p>
                      {shipping} <span>·</span> 기본 무료
                    </p>
                    <p>0원 이상 구매 시 무료배송</p>
                  </div>
                </div>
              </div>
              <ProductOptions
                product={p}
                addToCart={addToCart}
                onAdded={() => setModal('cart')}
                openAuth={openAuth}
              />
            </div>
          </div>
        </div>
        <nav className="pf-tabs" aria-label="상품 정보">
          {[
            ['detail', '상세정보'],
            ['review', '구매평'],
            ['qna', 'Q&A'],
          ].map(([key, label]) => (
            <Link
              key={key}
              to={`#prod_detail_${key}`}
              className={tab === key ? 'is-active' : ''}
              onClick={() => setTab(key)}
            >
              {label}
              {key !== 'detail' && <span>0</span>}
            </Link>
          ))}
        </nav>
        <RichText as="section" id="prod_detail_detail" className="pf-detail" html={p.detail} />
        <section id="prod_detail_review" className="pf-reviews">
          <h2>
            구매평 <span>0</span>
          </h2>
          <div className="pf-review-guide">
            <p>
              구매평은 구매자만 작성할 수 있고, 삭제 전까지 기간 제한 없이 게시돼요.
              <br />
              별점은 5점 만점으로 표시돼요.
              <br />
              운영자가 뽑은 베스트 구매평은 배지와 함께 상단에, 워스트 구매평은 하단에 노출돼요.
              <br />
              포토 구매평이 일반 구매평보다 먼저 보일 수 있어요.
              <br />
              삭제 기준과 이의제기 절차는 운영사 내부 규칙을 따라요.
            </p>
          </div>
          <button
            className="pf-review-write pf-brand-button"
            type="button"
            onClick={() => openAuth('login')}
          >
            구매평 작성
          </button>
          <label className="pf-photo-filter">
            <input
              type="checkbox"
              checked={photoOnly}
              onChange={(e) => setPhotoOnly(e.target.checked)}
            />{' '}
            포토 구매평만 보기
          </label>
          <p className="pf-empty">등록된 {photoOnly ? '포토 ' : ''}구매평이 없습니다.</p>
        </section>
        <section id="prod_detail_qna" className="pf-qna">
          <h2>
            Q&amp;A <span>0</span>
          </h2>
          <p>구매하시려는 상품에 대해 궁금한 점이 있으면 문의주세요.</p>
          <button
            type="button"
            className="pf-qna-write pf-plain-button"
            onClick={() => openAuth('login')}
          >
            상품문의
          </button>{' '}
          <Link className="pf-plain-button" to="/contact/">
            1:1 문의
          </Link>
          <p className="pf-empty">등록된 문의가 없습니다.</p>
        </section>
        {modal === 'share' && (
          <ShareDialog product={p} onClose={() => setModal(null)} notify={notify} />
        )}
        {modal === 'cart' && (
          <Dialog
            className="pf-cart-dialog"
            aria-labelledby="pf-cart-title"
            onClose={() => setModal(null)}
          >
            <button
              className="pf-modal-close"
              type="button"
              aria-label="닫기"
              onClick={() => setModal(null)}
            >
              ×
            </button>
            <h2 id="pf-cart-title">장바구니에 상품을 담았습니다.</h2>
            <div>
              <button
                type="button"
                className="pf-continue pf-plain-button"
                onClick={() => setModal(null)}
              >
                계속 쇼핑하기
              </button>
              <Link className="pf-brand-button" to="/shop_cart/">
                장바구니 이동
              </Link>
            </div>
          </Dialog>
        )}
      </div>
    </main>
  );
}
