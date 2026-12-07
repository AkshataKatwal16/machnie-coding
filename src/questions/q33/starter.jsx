import { useRef, useState } from 'react';

function OtpInput({ length = 6, onComplete }) {
  const [values, setValues] = useState(Array(length).fill(''));
  const inputsRef = useRef([]);

  // TODO: handleChange(index, e), handleKeyDown(index, e), handlePaste(e)

  return (
    <div className="otp">
      {values.map((v, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          value={v}
          maxLength={1}
          onChange={() => { /* TODO */ }}
        />
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div>
      <h2>Enter OTP</h2>
      <OtpInput length={6} onComplete={(code) => console.log('OTP:', code)} />
    </div>
  );
}
