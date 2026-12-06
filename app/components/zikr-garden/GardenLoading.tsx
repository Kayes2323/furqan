// GardenLoading — placeholder shown while the 3D garden chunk loads
// (next/dynamic loading state). Plain inline styles so it renders
// correctly even before the app theme is applied.
'use client';

export default function GardenLoading() {
  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        background: '#dcead2',
        color: '#33502a',
        fontSize: 14,
      }}
      role="status"
      aria-label="বাগান লোড হচ্ছে"
    >
      <span
        aria-hidden="true"
        style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          border: '3px solid #a9c79b',
          borderTopColor: '#33502a',
          animation: 'garden-spin 1s linear infinite',
        }}
      />
      <span>বাগান লোড হচ্ছে…</span>
      <style>{`@keyframes garden-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
