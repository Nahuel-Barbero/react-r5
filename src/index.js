import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // Importa el CSS principal
import App from './App';

// Renderiza la app en el div root
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);