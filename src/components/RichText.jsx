// Only repository-owned editorial HTML (About and product descriptions) goes here.
export default function RichText({ html, as: Tag = 'div', ...props }) {
  return <Tag {...props} dangerouslySetInnerHTML={{ __html: html }} />;
}
