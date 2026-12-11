import RichText from '../components/RichText';
import Image from '../components/Image';
import data from '../site-data.json';
import '../styles/inner-pages.css';

export default function AboutPage() {
  const blocks = data.about.blocks;
  return (
    <main id="main" className="about-page source-inner" tabIndex="-1">
      <RichText className="about-heading" html={blocks[0]} />
      <RichText className="about-intro" html={blocks[1]} />
      <div className="artist-image-frame">
        <Image
          className="artist-image"
          src={data.about.image}
          sizes="(max-width: 991px) calc(100vw - 30px), 610px"
          loading="eager"
        />
      </div>
      <RichText className="about-heading about-philosophy" html={blocks[2]} />
      <RichText className="about-quote" html={blocks[3]} />
      <div className="about-separator" aria-hidden="true">
        <hr />
      </div>
      <RichText className="about-heading about-exhibition" html={blocks[4]} />
      <RichText className="about-exhibitions" html={blocks[5]} />
      <div className="about-links">
        <a>Work &gt;</a>
        <a>Store &gt;</a>
      </div>
    </main>
  );
}
