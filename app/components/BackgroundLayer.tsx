export default function BackgroundLayer() {
  return (
    <div className="fixed inset-0 -z-20 hero-bg">
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/80" />
    </div>
  );
}
