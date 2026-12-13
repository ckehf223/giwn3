const paths = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  application: (
    <>
      <path d="M14 3H5v18h14V8l-5-5Z" />
      <path d="M14 3v5h5M8 12h8M8 16h6" />
    </>
  ),
  object: (
    <>
      <path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" />
      <path d="m3 8 9 5 9-5M12 13v8" />
    </>
  ),
  home: (
    <>
      <path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3Z" />
    </>
  ),
  about: (
    <>
      <circle cx="12" cy="7" r="4" />
      <path d="M4 22v-3a8 8 0 0 1 16 0v3" />
    </>
  ),
  shop: (
    <>
      <path d="M4 8h16l1 13H3L4 8Z" />
      <path d="M8 8V6a4 4 0 0 1 8 0v2" />
    </>
  ),
  balance: (
    <>
      <path d="M12 3v18M4 6h16M7 6l-4 8h8L7 6Zm10 0-4 8h8l-4-8ZM7 21h10" />
    </>
  ),
  package: (
    <>
      <path d="m3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4M12 11v10M7 5l10 4" />
    </>
  ),
  review: (
    <>
      <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
    </>
  ),
  contact: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="m3 6 9 7 9-7" />
    </>
  ),
  notice: (
    <>
      <path d="M5 20V4h14v16H5Zm3-12h8M8 12h8M8 16h5" />
    </>
  ),
  qna: (
    <>
      <path d="M21 11a9 9 0 0 1-9 9H4l-3 2 2-7a9 9 0 1 1 18-4Z" />
      <path d="M9 8a3 3 0 1 1 4 2.8V13M12 16h.01" />
    </>
  ),
  exhibition: (
    <>
      <rect x="3" y="3" width="18" height="18" />
      <circle cx="8" cy="8" r="2" />
      <path d="m3 18 6-6 4 4 3-5 5 7" />
    </>
  ),
  close: <path d="m5 5 14 14M19 5 5 19" />,
  previous: <path d="m15 4-8 8 8 8" />,
  next: <path d="m9 4 8 8-8 8" />,
  share: (
    <>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="m8.2 10.7 7.6-4.4M8.2 13.3l7.6 4.4" />
    </>
  ),
  heart: (
    <path d="M20.3 4.7a5.5 5.5 0 0 0-7.8 0l-.5.5-.5-.5a5.5 5.5 0 0 0-7.8 7.8L12 21l8.3-8.5a5.5 5.5 0 0 0 0-7.8Z" />
  ),
  zoom: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="m15 15 6 6M7 10h6M10 7v6" />
    </>
  ),
  fullscreen: <path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5" />,
  inbox: (
    <path
      transform="translate(0 1008) scale(1 -1)"
      d="M36 108h1080v360h-281l-108 -108h-302l-108 108h-281v-360zM821 504h291l-198 396h-676l-198 -396h291l108 -108h274zM1152 504v-432h-1152v432l216 432h720z"
    />
  ),
};

export default function Icon({ name, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
