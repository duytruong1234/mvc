import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import Login from './components/Login'
import Dashboard from './pages/Dashboard'
import Orders from './pages/Orders'
import Profile from './pages/Profile'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'

function App() {
  const [token, setToken] = useState(localStorage.getItem('shipperToken') || '')
  const [shipperData, setShipperData] = useState(null)

  useEffect(() => {
    if (token) {
      localStorage.setItem('shipperToken', token)
    } else {
      localStorage.removeItem('shipperToken')
    }
  }, [token])

  const logout = () => {
    setToken('')
    setShipperData(null)
    localStorage.removeItem('shipperToken')
  }

  return (
    <>
      {token === '' ? (
        <>
          <Login setToken={setToken} setShipperData={setShipperData} />
          <ToastContainer position="top-right" />
        </>
      ) : (
        <Router>
          <div className="bg-gray-50 min-h-screen">
            <ToastContainer position="top-right" />
            <Sidebar />
            <Navbar shipperData={shipperData} logout={logout} />
            
            <div className="md:ml-64">
              <main className="p-6">
                <Routes>
                  <Route path="/" element={<Dashboard token={token} shipperData={shipperData} setShipperData={setShipperData} />} />
                  <Route path="/orders" element={<Orders token={token} />} />
                  <Route path="/profile" element={<Profile token={token} shipperData={shipperData} setShipperData={setShipperData} />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </div>
        </Router>
      )}
    </>
  )
}

export default App