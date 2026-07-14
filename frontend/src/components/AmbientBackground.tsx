export default function AmbientBackground() {
  return (
    <div className="ambient" aria-hidden="true">
      <div className="ambient__blobs">
        <div className="ambient__blob ambient__blob--primary" />
        <div className="ambient__blob ambient__blob--secondary" />
        <div className="ambient__blob ambient__blob--tertiary" />
      </div>
      <div className="ambient__grain" />
      <div className="ambient__chrome">
        <span className="ambient__chrome-shine" />
      </div>
      <div className="ambient__vignette" />
    </div>
  );
}
