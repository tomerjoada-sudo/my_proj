export default function ErrorBanner({ error }) {
  if (!error) return null;
  return <p style={{ color: 'crimson', marginTop: 10 }}>{error}</p>;
}
