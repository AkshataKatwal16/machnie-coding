import { useState } from 'react';

const IMAGES = Array.from({ length: 9 }, (_, i) => ({
  id: i + 1,
  thumb: `https://picsum.photos/id/${i + 10}/300/200`,
  full: `https://picsum.photos/id/${i + 10}/1200/800`,
  caption: `Photo #${i + 1}`,
}));

export default function App() {
  const [openIndex, setOpenIndex] = useState(null);

  // TODO: next / prev / close + keyboard support (Escape, ArrowLeft, ArrowRight)

  return (
    <div>
      <h2>Gallery</h2>
      {/* TODO: thumbnail grid */}
      {/* TODO: modal when openIndex !== null */}
    </div>
  );
}
