export default function BrandLogo({ size = 20 }) {
  return (
    <img
      src="/brandpitch-logo.png"
      width={size}
      height={size}
      alt="BrandPitch logo"
      style={{ objectFit: "contain" }}
    />
  );
}
