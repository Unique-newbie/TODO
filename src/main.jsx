import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Error Trap
window.onerror = function (message, source, lineno, colno, error) {
  alert('Error: ' + message + '\nAt: ' + source + ':' + lineno + ':' + colno);
};
window.onunhandledrejection = function (event) {
  alert('Unhandled Rejection: ' + event.reason);
};

import App from './App.jsx'

// Register service worker for PWA
// if ('serviceWorker' in navigator) {
//   window.addEventListener('load', () => {
//     navigator.serviceWorker.register('/sw.js')
//       .then((registration) => {
//         console.log('SW registered:', registration.scope);
//       })
//       .catch((error) => {
//         console.log('SW registration failed:', error);
//       });
//   });
// }

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
