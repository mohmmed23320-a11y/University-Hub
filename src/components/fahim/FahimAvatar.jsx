export default function FahimAvatar({ size = 42 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" fill="none" aria-hidden="true" className="fh-avatar">
      <path d="M36 6C18 6 5 17 5 34c0 11 6 19 14 24l-2 9 15-6c20 2 35-10 35-27C67 18 54 6 36 6Z" fill="#08b9f5" />
      <path d="M15 36c0-9 6-14 15-12l6 2 6-2c9-2 15 3 15 12v5c0 9-10 13-21 13S15 50 15 41Z" fill="white" />
      <path d="M25 35v4m22-4v4m-15 5q4 5 8 0" stroke="#0a4562" strokeWidth="3.7" strokeLinecap="round" />
      <path d="m19 15 17-7 17 7-17 7Z" fill="#0b435d" />
      <path d="M52 16v8" stroke="#0b435d" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
