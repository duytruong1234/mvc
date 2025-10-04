import React, { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { Routes, Route } from 'react-router-dom'
import Add from './pages/Add'
import List from './pages/List'
import Orders from './pages/Orders'
// import Dashboard from './pages/Dashboard'
// import NewDashboard from './pages/NewDashboard'
import SimpleDashboard from './pages/SimpleDashboard'
import InventoryManagement from './pages/InventoryManagement'
import ShipperManagementNew from './pages/ShipperManagementNew'
import NewsletterManagement from './pages/NewsletterManagement'
import ContactManagement from './pages/ContactManagement'
import ReviewManagement from './pages/ReviewManagement'
import CouponManagement from './pages/CouponManagement'
import UserManagement from './components/UserManagement'
import Login from './components/login'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

const App = () => {
  const [token, setToken] = useState(localStorage.getItem("token")? localStorage.getItem("token") : "")

  useEffect(() => {
    localStorage.setItem('token', token)
  }, [token])

  return (
    <div className='bg-gray-50 min-h-screen'>
      <ToastContainer />
      {token === "" ? (
        <Login setToken={setToken} />
      ) : (
        <>
          <Navbar setToken={setToken} />
          <hr />
          <div className='flex w-full'>
            <Sidebar />
            <div className='flex-1 md:ml-64 mx-auto my-8 text-gray-600 text-base max-w-full px-4 sm:px-6 lg:px-8'>
              <Routes>
                <Route path='/' element={<SimpleDashboard/>} />
                <Route path='/dashboard' element={<SimpleDashboard/>} />
                {/* <Route path='/old-dashboard' element={<Dashboard/>} /> */}
                <Route path='/add' element={<Add token={token} />} />
                <Route path='/list' element={<List token={token} />} />
                <Route path='/orders' element={<Orders token={token} />} />
                <Route path='/inventory' element={<InventoryManagement token={token} />} />
                <Route path='/shipper-management' element={<ShipperManagementNew token={token} />} />
                <Route path='/newsletter-management' element={<NewsletterManagement token={token} />} />
                <Route path='/contact-management' element={<ContactManagement token={token} />} />
                <Route path='/review-management' element={<ReviewManagement token={token} />} />
                <Route path='/coupon-management' element={<CouponManagement token={token} />} />
                <Route path='/user-management' element={<UserManagement token={token} />} />
              </Routes>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default App
 