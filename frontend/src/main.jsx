import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import ShopContextProvider from "./context/ShopContext";
import WishlistContextProvider from "./context/WishlistContext";
import { LanguageProvider } from "./context/LanguageContext";
import { CurrencyProvider } from "./context/CurrencyContext";
import { ToastProvider } from './components/ToastProvider';
import {GoogleOAuthProvider} from '@react-oauth/google'
import { HelmetProvider } from 'react-helmet-async';

ReactDOM.createRoot(document.getElementById("root")).render(
  <HelmetProvider>
    <BrowserRouter>
      <LanguageProvider>
        <CurrencyProvider>
          <ToastProvider>
            <ShopContextProvider>
              <WishlistContextProvider>
                <GoogleOAuthProvider clientId={import.meta.env.VITE_GG_CLIENT_ID}>
                  <App />
                </GoogleOAuthProvider>
              </WishlistContextProvider>
            </ShopContextProvider>
          </ToastProvider>
        </CurrencyProvider>
      </LanguageProvider>
    </BrowserRouter>
  </HelmetProvider>
);
  