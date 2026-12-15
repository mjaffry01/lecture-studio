import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import LectureStudio from './LectureStudio.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {window.location.pathname.endsWith('/water-states-lecture.html') ? <App /> : <LectureStudio />}
  </React.StrictMode>
);
