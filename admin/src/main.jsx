import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { CurrencyProvider } from './context/CurrencyContext'

createRoot(document.getElementById('root')).render(
 <BrowserRouter>
   <LanguageProvider>
     <CurrencyProvider>
       <App />
     </CurrencyProvider>
   </LanguageProvider>
 </BrowserRouter>,
)
