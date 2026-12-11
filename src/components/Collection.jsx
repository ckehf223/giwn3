import { Link } from 'react-router-dom';
import Image from './Image';

export default function Collection({ item, index }) {
  const separator = item.title.indexOf(' —');
  const copy = (
    <div className="store-copy-column">
      <div className="store-copy-space store-space-30" aria-hidden="true" />
      <div className="store-collection-copy">
        <div>
          <h6>
            <strong>{item.title.slice(0, separator)}</strong>
            {item.title.slice(separator)}
          </h6>
          <p className="store-collection-description">{item.description}</p>
          <p>
            <br />
          </p>
          {index === 0 && (
            <p>
              <br />
            </p>
          )}
          <p className="store-collection-detail">
            <Link to={`/shop/?idx=${item.productId}`}>
              <u>view detail</u>
            </Link>
          </p>
        </div>
      </div>
      <div className="store-copy-space store-space-50" aria-hidden="true" />
    </div>
  );
  const image = (
    <div className="store-image-column">
      <div className="store-collection-image">
        <Image src={item.image} sizes="(max-width: 991px) calc(100vw - 60px), 290px" />
      </div>
    </div>
  );
  return (
    <section
      className={`store-collection-section ${index % 2 === 0 ? 'store-image-right' : 'store-image-left'}`}
    >
      <div className="store-inside">
        <div className="store-space-60" aria-hidden="true" />
        <div className="store-outer-row">
          <div className="store-edge-space store-space-30" aria-hidden="true" />
          <div className="store-collection-shell">
            <hr className="store-collection-line" />
            <div className="store-collection-row">
              {index % 2 === 0 ? (
                <>
                  {copy}
                  {image}
                </>
              ) : (
                <>
                  {image}
                  {copy}
                </>
              )}
            </div>
            <hr className="store-collection-line" />
          </div>
          <div className="store-edge-space store-space-30" aria-hidden="true" />
        </div>
        <div className="store-space-30" aria-hidden="true" />
      </div>
    </section>
  );
}
