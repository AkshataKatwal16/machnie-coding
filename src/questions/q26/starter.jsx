import { useState } from 'react';

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

export default function App() {
  const [files, setFiles] = useState([]); // { id, file, url, progress }
  const [errors, setErrors] = useState([]);

  // TODO: addFiles(fileList) -> validate type + size, create preview URLs
  // TODO: remove(id) -> revoke the object URL
  // TODO: drag & drop handlers
  // TODO: simulated upload with progress

  return (
    <div>
      <h2>Upload images</h2>
      <input type="file" multiple accept="image/*" />
      {/* TODO: drop zone, errors, previews, Upload button */}
    </div>
  );
}
