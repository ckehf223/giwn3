// Only repository-owned product descriptions go here.
export default function RichText({ html, as: Tag = 'div', ...props }) {
  return <Tag {...props} dangerouslySetInnerHTML={{ __html: html }} />;
}
