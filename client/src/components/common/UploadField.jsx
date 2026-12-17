import { useRef, useState } from 'react';
import { IconUpload } from './Icons';
import { api } from '../../services/api';
import { mediaUrl } from '../../services/api';

export default function UploadField({
  label, endpoint, field = 'cover', value, onChange, maxMB = 5, previewRatio = '16/9', hint,
}) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(file) {
    if (!file) return;

    setError('');

    let allowed = ['image/jpeg', 'image/png', 'image/webp'];
    let typeOk = false;
    for (let i = 0; i < allowed.length; i++) {
      if (allowed[i] === file.type) {
        typeOk = true;
        break;
      }
    }
    if (!typeOk) {
      setError('Only JPEG, PNG or WebP images are allowed.');
      return;
    }

    if (file.size > maxMB * 1024 * 1024) {
      setError(`That file is too large (max ${maxMB}MB).`);
      return;
    }

    setBusy(true);
    try {
      let form = new FormData();
      form.append(field, file);
      let res = await api.upload(endpoint, form);
      onChange(res.data.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }

  return (
    <div className="form-group">
      <label className="form-label">{label}</label>

      <div className="flex gap-2" style={{ alignItems: 'center', marginBottom: 8 }}>
        <button type="button" className="btn btn-sm btn-outline" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? 'Uploading…' : (<><IconUpload /> Upload image</>)}
        </button>
        <span className="small muted">max {maxMB}MB · JPEG/PNG/WebP</span>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      <input
        className="form-input"
        placeholder="…or paste an image URL"
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <div className="form-hint">{hint}</div>}
      {error && <div className="form-error">{error}</div>}

      {value && (
        <img
          src={mediaUrl(value)}
          alt="Preview"
          style={{ marginTop: 10, borderRadius: 8, aspectRatio: previewRatio, objectFit: 'cover', width: '100%', background: 'var(--paper-sunk)' }}
          onError={(e) => { e.currentTarget.style.opacity = 0.15; }}
        />
      )}
    </div>
  );
}
