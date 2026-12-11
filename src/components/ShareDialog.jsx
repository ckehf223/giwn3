import Dialog from './Dialog';

export default function ShareDialog({ product, onClose, notify }) {
  const url = location.href;
  const encoded = encodeURIComponent(url);
  const links = [
    ['line', 'LINE', '라인', `https://social-plugins.line.me/lineit/share?url=${encoded}`],
    [
      'band',
      'b',
      '밴드',
      `https://band.us/plugin/share?body=${encodeURIComponent(`${product.name} ${url}`)}&route=${encoded}`,
    ],
    [
      'naver',
      'N',
      '네이버',
      `https://share.naver.com/web/shareView?url=${encoded}&title=${encodeURIComponent(product.name)}`,
    ],
    ['facebook', 'f', '페이스북', `https://www.facebook.com/sharer/sharer.php?u=${encoded}`],
    [
      'twitter',
      '𝕏',
      'X',
      `https://twitter.com/intent/tweet?url=${encoded}&text=${encodeURIComponent(product.name)}`,
    ],
  ];
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      notify('URL이 복사되었습니다.');
    } catch {
      const input = document.querySelector('.pf-url-field input');
      input.focus();
      input.select();
      notify('주소를 선택했습니다. 복사해 주세요.');
    }
  }
  return (
    <Dialog className="pf-share-dialog" onClose={onClose} aria-labelledby="pf-share-title">
      <button className="pf-modal-close" type="button" aria-label="닫기" onClick={onClose}>
        ×
      </button>
      <h2 id="pf-share-title">공유하기</h2>
      <div className="pf-sns-links">
        <button
          type="button"
          onClick={async () => {
            if (navigator.share) {
              try {
                await navigator.share({ title: product.name, url });
              } catch {
                /* Dismissed. */
              }
            } else await copy();
          }}
        >
          <span className="pf-sns-icon pf-kakao">●</span>카카오톡
        </button>
        {links.map(([name, symbol, label, href]) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer">
            <span className={`pf-sns-icon pf-${name}`}>{symbol}</span>
            {label}
          </a>
        ))}
      </div>
      <div className="pf-url-field">
        <input readOnly value={url} aria-label="공유할 주소" />
        <button type="button" className="pf-copy" onClick={copy}>
          복사
        </button>
      </div>
    </Dialog>
  );
}
