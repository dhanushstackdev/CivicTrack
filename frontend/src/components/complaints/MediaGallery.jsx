import { useEffect, useState } from 'react';
import apiClient from '../../services/apiClient';

function AuthenticatedImage({ media, onClick }) {
  const [src, setSrc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let objectUrl = null;
    setLoading(true);
    setError('');

    const endpoint = media.url?.startsWith('/api/') ? media.url.slice(4) : media.url;
    apiClient
      .get(endpoint, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(res.data);
        setSrc(objectUrl);
      })
      .catch(() => {
        if (active) setError('Unable to load image');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [media.url]);

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center bg-light rounded" style={{ height: 120 }}>
        <div className="spinner-border spinner-border-sm text-ct-teal" role="status" />
      </div>
    );
  }

  if (error || !src) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center bg-light rounded text-danger small p-2 text-center" style={{ height: 120 }}>
        <i className="bi bi-exclamation-triangle mb-1" />
        <span>{error || 'Image unavailable'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={media.fileName}
      className="img-fluid rounded"
      style={{ height: 120, width: '100%', objectFit: 'cover', cursor: 'pointer' }}
      onClick={() => onClick(src, media)}
    />
  );
}

export default function MediaGallery({ media = [] }) {
  const [preview, setPreview] = useState(null);

  if (!media || media.length === 0) {
    return <div className="small text-muted">No photographs attached.</div>;
  }

  return (
    <>
      <div className="d-flex flex-wrap gap-3">
        {media.map((m) => (
          <div key={m.id} className="border rounded p-2 bg-white shadow-sm" style={{ width: 180 }}>
            <AuthenticatedImage media={m} onClick={(src, item) => setPreview({ src, item })} />
            <div className="d-flex justify-content-between align-items-center mt-1">
              <span className="badge bg-light text-dark border" style={{ fontSize: '0.7rem' }}>
                {m.mediaStage?.replace('_', ' ')}
              </span>
              <span className="small text-muted text-truncate ms-1" style={{ maxWidth: 85 }} title={m.fileName}>
                {m.fileName}
              </span>
            </div>
          </div>
        ))}
      </div>

      {preview && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.75)' }}
          onClick={() => setPreview(null)}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header py-2">
                <h6 className="modal-title fw-bold text-ct-navy">
                  {preview.item.fileName} ({preview.item.mediaStage?.replace('_', ' ')})
                </h6>
                <button type="button" className="btn-close" onClick={() => setPreview(null)} />
              </div>
              <div className="modal-body text-center bg-dark p-2">
                <img src={preview.src} alt={preview.item.fileName} className="img-fluid rounded" style={{ maxHeight: '75vh' }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
