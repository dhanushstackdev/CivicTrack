import { useEffect } from 'react';

export default function SplashScreen({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="ct-splash px-3 text-center">
      <div className="ct-splash-logo mb-3">
        <i className="bi bi-building-check fs-1 text-white" />
      </div>
      <h1 className="fw-bold display-6 mb-1 ct-splash-title">CivicTrack</h1>
      <p className="text-white-50 mb-0 ct-splash-tagline">Smart Cities. Better Communities.</p>
      <div className="ct-splash-bar">
        <div className="ct-splash-bar-fill" />
      </div>
    </div>
  );
}
