import '@/styles/app.css';

export const metadata = {
  title: 'Interview Practice: React + React Native + DSA',
  description: '50 React machine coding questions, 30 React Native questions and 100 DSA questions with a live editor, tests and progress tracking.',
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⚛️</text></svg>",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  );
}
