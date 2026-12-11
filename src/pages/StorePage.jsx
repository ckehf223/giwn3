import StoreCarousel from '../components/StoreCarousel';
import Collection from '../components/Collection';
import data from '../site-data.json';
import '../styles/store.css';

export default function StorePage() {
  return (
    <main id="main" className="store-page" tabIndex="-1">
      <div className="store-desktop-space" aria-hidden="true" />
      <section className="store-carousel-section">
        <div className="store-inside">
          <StoreCarousel images={data.carousel} />
        </div>
      </section>
      {data.collections.map((item, index) => (
        <Collection key={item.image} item={item} index={index} />
      ))}
      <div className="store-end-space" aria-hidden="true" />
    </main>
  );
}
