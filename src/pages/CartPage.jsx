import { Link } from 'react-router-dom';
import { cartTotal, MAX_QUANTITY } from '../cart.mjs';
import Image from '../components/Image';
import data from '../site-data.json';

const money = (n) => `${n.toLocaleString('ko-KR')}원`;
export default function CartPage({ cart, saveCart, openAuth, notify }) {
  function changeQuantity(index, value) {
    const quantity = Number(value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      notify('수량은 1부터 99까지 선택해 주세요.');
      return;
    }
    saveCart(cart.map((item, i) => (i === index ? { ...item, quantity } : item)));
  }
  return (
    <main id="main" className="cart-page" tabIndex="-1">
      <h1>장바구니</h1>
      <div id="cart-content" aria-live="polite">
        {!cart.length ? (
          <div className="cart-empty">
            <p className="cart-empty-title">장바구니에 담긴 상품이 없어요</p>
            <p>원하는 상품을 담아보세요!</p>
            <Link className="button button-brand" to="/store/">
              상품 둘러보기
            </Link>
          </div>
        ) : (
          <>
            <table className="cart-table">
              <thead>
                <tr>
                  <th scope="col">상품 정보</th>
                  <th scope="col">수량</th>
                  <th scope="col">상품 금액</th>
                  <th scope="col">
                    <span className="visually-hidden">삭제</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item, i) => {
                  const p = data.products.find((p) => p.id === item.id);
                  return (
                    <tr key={`${item.id}:${item.option}`}>
                      <td>
                        <div className="cart-product">
                          <Link to={`/shop/?idx=${p.id}`}>
                            <Image src={p.images[0]} alt={p.name} sizes="90px" />
                          </Link>
                          <div>
                            <Link to={`/shop/?idx=${p.id}`}>{p.name}</Link>
                            {item.option && (
                              <small>
                                {p.optionName}: {item.option}
                              </small>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="quantity-control">
                          <button
                            type="button"
                            onClick={() => changeQuantity(i, Math.max(1, item.quantity - 1))}
                            aria-label={`${p.name} 수량 줄이기`}
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min="1"
                            max="99"
                            value={item.quantity}
                            onChange={(e) => changeQuantity(i, e.target.value)}
                            aria-label={`${p.name} 수량`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              changeQuantity(i, Math.min(MAX_QUANTITY, item.quantity + 1))
                            }
                            aria-label={`${p.name} 수량 늘리기`}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>{money(p.price * item.quantity)}</td>
                      <td>
                        <button
                          type="button"
                          className="cart-remove"
                          onClick={() => {
                            if (saveCart(cart.filter((_, index) => index !== i)))
                              notify('상품을 장바구니에서 삭제했습니다.');
                          }}
                          aria-label={`${p.name} 삭제`}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="cart-total">
              총 상품 금액 <strong>{money(cartTotal(cart, data.products))}</strong>
            </p>
            <div className="cart-actions">
              <Link className="button" to="/store/">
                계속 쇼핑하기
              </Link>
              <button
                type="button"
                className="button button-brand"
                onClick={() => openAuth('login')}
              >
                주문하기
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
