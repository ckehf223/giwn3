import images from '../image-manifest.json';

// Every page shares responsive sizing, lazy loading, and stable image dimensions.
export function imageProps(src) {
  const image = images[src];
  return image
    ? { src: image.src, srcSet: image.srcSet, width: image.width, height: image.height }
    : { src };
}

export default function Image({ src, alt = '', sizes = '100vw', loading = 'lazy', ...props }) {
  return (
    <img
      {...imageProps(src)}
      alt={alt}
      sizes={sizes}
      loading={loading}
      decoding="async"
      {...props}
    />
  );
}
