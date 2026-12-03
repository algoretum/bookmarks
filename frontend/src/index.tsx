import React from 'react';
//import ReactDOM = require('react-dom');
import { createRoot } from 'react-dom/client'; // Note: 'client' subpath in React 18
import { Provider } from 'react-redux'
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

import store from './store'
import { bookmarksSlice } from './components/bookmarks/bookmarksSlice'

store.dispatch(bookmarksSlice.endpoints.getBookmarks.initiate('0'));


const root = createRoot(document.getElementById('root'));
root.render(<Provider store={store}>
    <React.StrictMode>
      <App />
    </React.StrictMode>
  </Provider>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
