import { useEffect, useRef, useState } from 'react';

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

const formatSize = (bytes) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 ** 2 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 ** 2).toFixed(2)} MB`;

export default function App() {
  const [files, setFiles] = useState([]); // { id, file, url, progress }
  const [errors, setErrors] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);
  const filesRef = useRef(files);
  filesRef.current = files;

  // Revoke every object URL when the component unmounts
  useEffect(() => () => filesRef.current.forEach((f) => URL.revokeObjectURL(f.url)), []);

  const addFiles = (fileList) => {
    const accepted = [];
    const errs = [];
    for (const file of fileList) {
      if (!file.type.startsWith('image/')) errs.push(`${file.name}: not an image`);
      else if (file.size > MAX_SIZE) errs.push(`${file.name}: larger than 2 MB (${formatSize(file.size)})`);
      else accepted.push({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file), progress: 0 });
    }
    setErrors(errs);
    setFiles((prev) => [...prev, ...accepted]);
  };

  const remove = (id) =>
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.url); // free memory
      return prev.filter((f) => f.id !== id);
    });

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  // Fake upload: bump each file's progress every 200ms until 100%
  const timerRef = useRef(null);
  const upload = () => {
    setUploading(true);
    timerRef.current = setInterval(() => {
      setFiles((prev) => prev.map((f) => ({ ...f, progress: Math.min(100, f.progress + Math.random() * 25) })));
    }, 200);
  };

  // Stop the timer once every file reached 100% (keep side effects out of state updaters)
  useEffect(() => {
    if (uploading && files.every((f) => f.progress >= 100)) {
      clearInterval(timerRef.current);
      setUploading(false);
      console.log('Uploaded', files.map((f) => f.file.name));
    }
  }, [files, uploading]);

  useEffect(() => () => clearInterval(timerRef.current), []); // clear on unmount

  return (
    <div className="uploader">
      <h2>Upload images</h2>
      <div
        className={`dropzone ${dragging ? 'over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current.click()}
      >
        <p>📁 Drag & drop images here, or <u>browse</u></p>
        <small>PNG, JPG, GIF · max 2 MB each</small>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*"
          hidden
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = ''; // allow choosing the same file again
          }}
        />
      </div>

      {errors.length > 0 && (
        <ul className="errors">{errors.map((err) => <li key={err}>⚠️ {err}</li>)}</ul>
      )}

      <div className="previews">
        {files.map((f) => (
          <div key={f.id} className="preview">
            <img src={f.url} alt={f.file.name} />
            <div className="info">
              <span title={f.file.name}>{f.file.name}</span>
              <small>{formatSize(f.file.size)}</small>
              <div className="bar"><div style={{ width: `${f.progress}%` }} /></div>
            </div>
            <button className="remove" onClick={() => remove(f.id)} disabled={uploading}>✕</button>
          </div>
        ))}
      </div>

      <button onClick={upload} disabled={files.length === 0 || uploading}>
        {uploading ? 'Uploading…' : `Upload ${files.length || ''} file${files.length === 1 ? '' : 's'}`}
      </button>
    </div>
  );
}
