import React, { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useEffect } from 'react'
import axios from 'axios'
import { useDispatch } from 'react-redux'
import { setUserData } from './redux/userSlice'

// Lazy-load every page so the initial JS bundle is minimal
const Home            = lazy(() => import('./pages/Home'))
const Auth            = lazy(() => import('./pages/auth'))
const InterviewPage   = lazy(() => import('./pages/InterviewPage'))
const InterviewHistory= lazy(() => import('./pages/InterviewHistory'))
const Pricing         = lazy(() => import('./pages/Pricing'))
const InterviewReport = lazy(() => import('./pages/InterviewReport'))
const Profile         = lazy(() => import('./pages/Profile'))

export const ServerUrl = import.meta.env.VITE_SERVER_URL || "http://localhost:8000"

function App() {
  const dispatch = useDispatch()
  useEffect(() => {
    const getUser = async () => {
      try {
        const result = await axios.get(ServerUrl + "/api/user/current-user", { withCredentials: true })
        dispatch(setUserData(result.data))
      } catch {
        dispatch(setUserData(null))
      }
    }
    getUser()
  }, [dispatch])

  return (
    <Suspense fallback={<div className='min-h-screen flex items-center justify-center text-gray-400 text-sm'>Loading…</div>}>
      <Routes>
        <Route path='/'           element={<Home />} />
        <Route path='/auth'       element={<Auth />} />
        <Route path='/interview'  element={<InterviewPage />} />
        <Route path='/history'    element={<InterviewHistory />} />
        <Route path='/pricing'    element={<Pricing />} />
        <Route path='/report/:id' element={<InterviewReport />} />
        <Route path='/profile'    element={<Profile />} />
      </Routes>
    </Suspense>
  )
}

export default App
