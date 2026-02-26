import React, { useEffect, useState, useRef, memo } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ServerUrl } from '../App'
import Navbar from '../components/Navbar'
import { setUserData } from '../redux/userSlice'
import { FaArrowLeft, FaUserAstronaut, FaCamera, FaPen } from 'react-icons/fa'
import { RiCopperCoinLine } from 'react-icons/ri'
import { BsCheckCircleFill, BsClockFill } from 'react-icons/bs'
import { HiOutlineMail, HiOutlineCalendar } from 'react-icons/hi'
import { motion, AnimatePresence } from 'motion/react'

const StatCard = memo(({ label, value, sub, color = 'text-violet-600' }) => (
  <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col gap-1'>
    <p className={`text-2xl font-black ${color}`}>{value}</p>
    <p className='text-xs font-semibold text-gray-600'>{label}</p>
    {sub && <p className='text-xs text-gray-400'>{sub}</p>}
  </div>
))

function Profile() {
  const { userData } = useSelector(s => s.user)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)

  // Edit modal state
  const [editOpen, setEditOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editPhotoFile, setEditPhotoFile] = useState(null)
  const [editPhotoPreview, setEditPhotoPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const photoInputRef = useRef(null)

  useEffect(() => {
    if (!userData) { navigate('/'); return; }
    axios.get(ServerUrl + '/api/interview/get-interview', { withCredentials: true })
      .then(r => setInterviews(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [userData, navigate])

  const openEdit = () => {
    setEditName(userData?.name || '')
    setEditPhotoFile(null)
    setEditPhotoPreview(null)
    setSaveError('')
    setEditOpen(true)
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setEditPhotoFile(file)
    setEditPhotoPreview(URL.createObjectURL(file))
  }

  const handleSave = async () => {
    if (!editName.trim()) { setSaveError('Name cannot be empty'); return }
    setSaving(true)
    setSaveError('')
    try {
      const formData = new FormData()
      formData.append('name', editName.trim())
      if (editPhotoFile) formData.append('photo', editPhotoFile)
      const res = await axios.patch(ServerUrl + '/api/user/update-profile', formData, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      dispatch(setUserData(res.data))
      setEditOpen(false)
    } catch (err) {
      setSaveError(err?.response?.data?.message || 'Failed to save. Try again.')
    } finally {
      setSaving(false)
    }
  }

  if (!userData) return null;

  const total     = interviews.length
  const completed = interviews.filter(i => i.status === 'completed').length
  const avgScore  = total > 0
    ? (interviews.reduce((s, i) => s + (i.finalScore || 0), 0) / total).toFixed(1)
    : 'â€”'
  const bestScore = total > 0 ? Math.max(...interviews.map(i => i.finalScore || 0)) : 'â€”'
  const hrCount   = interviews.filter(i => i.mode === 'HR').length
  const dsaCount  = interviews.filter(i => i.mode === 'DSA').length
  const joinDate  = new Date(userData.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })

  const recentInterviews = [...interviews]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  const currentPhoto = editPhotoPreview || userData.photo

  return (
    <div className='min-h-screen bg-[#f3f3f3]'>
      <Navbar />
      <div className='max-w-4xl mx-auto px-4 pt-24 pb-16'>

        {/* Back */}
        <button onClick={() => navigate(-1)}
          className='flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition mb-6'>
          <FaArrowLeft size={12} /> Back
        </button>

        {/* â”€â”€ Profile Card â”€â”€ */}
        <div className='bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden mb-6 relative'>

          {/* Gradient banner */}
          <div className='h-28 bg-gradient-to-r from-teal-400 via-cyan-400 to-violet-500' />

          {/* Edit button â€” top right of white section */}
          <button
            onClick={openEdit}
            className='absolute top-32 right-5 flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-teal-600 bg-white border border-gray-200 hover:border-teal-300 px-3 py-1.5 rounded-full shadow-sm transition'>
            <FaPen size={10} /> Edit Profile
          </button>

          <div className='px-6 pb-6'>
            {/* Avatar row â€” overlaps banner */}
            <div className='flex items-end gap-4 -mt-10 mb-3'>
              <div className='relative shrink-0'>
                <div className='w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-500 to-violet-600 flex items-center justify-center text-white text-3xl font-black shadow-lg ring-4 ring-white overflow-hidden'>
                  {userData.photo
                    ? <img src={userData.photo} alt={userData.name} className='w-full h-full object-cover' referrerPolicy='no-referrer' />
                    : <span>{userData.name.slice(0, 1).toUpperCase()}</span>}
                </div>
              </div>
              {/* Name + credits sit in white area beside/below avatar */}
              <div className='pb-1'>
                <h1 className='text-xl font-black text-gray-900 leading-tight'>{userData.name}</h1>
                <div className='flex items-center gap-1.5 text-xs text-gray-500 mt-1'>
                  <RiCopperCoinLine size={12} className='text-teal-500' />
                  <span className='font-semibold text-teal-600'>{userData.credits} credits remaining</span>
                </div>
              </div>
            </div>

            {/* Email + join date */}
            <div className='flex flex-wrap gap-4 text-sm text-gray-500 pt-1 border-t border-gray-100 mt-2'>
              <div className='flex items-center gap-1.5'>
                <HiOutlineMail size={14} />
                <span>{userData.email}</span>
              </div>
              {userData.createdAt && (
                <div className='flex items-center gap-1.5'>
                  <HiOutlineCalendar size={14} />
                  <span>Joined {joinDate}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* â”€â”€ Edit Modal â”€â”€ */}
        <AnimatePresence>
          {editOpen && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4'
              onClick={() => setEditOpen(false)}>
              <motion.div
                initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.93, opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={e => e.stopPropagation()}
                className='bg-white rounded-3xl shadow-2xl p-8 w-full max-w-sm'>

                <h2 className='text-lg font-black text-gray-800 mb-6 text-center'>Edit Profile</h2>

                {/* Photo preview + upload */}
                <div className='flex flex-col items-center mb-6'>
                  <div className='relative'>
                    <div className='w-24 h-24 rounded-2xl bg-gradient-to-br from-teal-500 to-violet-600 flex items-center justify-center text-white text-4xl font-black overflow-hidden shadow-md ring-4 ring-gray-100'>
                      {(editPhotoPreview || userData.photo)
                        ? <img src={editPhotoPreview || userData.photo} alt='preview' className='w-full h-full object-cover' referrerPolicy='no-referrer' />
                        : <span>{(editName || userData.name).slice(0, 1).toUpperCase()}</span>}
                    </div>
                    <button
                      onClick={() => photoInputRef.current?.click()}
                      className='absolute -bottom-2 -right-2 w-8 h-8 bg-teal-500 hover:bg-teal-600 text-white rounded-full flex items-center justify-center shadow-md transition'>
                      <FaCamera size={12} />
                    </button>
                  </div>
                  <input ref={photoInputRef} type='file' accept='image/*' className='hidden' onChange={handlePhotoChange} />
                  <p className='text-xs text-gray-400 mt-3'>Click the camera icon to change photo</p>
                </div>

                {/* Name input */}
                <div className='mb-4'>
                  <label className='text-xs font-semibold text-gray-600 mb-1.5 block'>
                    Full Name <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    placeholder='Enter your name'
                    className='w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-400 outline-none transition text-gray-800 text-sm'
                  />
                </div>

                {saveError && (
                  <p className='text-xs text-red-500 mb-3 text-center'>{saveError}</p>
                )}

                <div className='flex gap-3'>
                  <button
                    onClick={() => setEditOpen(false)}
                    className='flex-1 py-3 rounded-2xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition'>
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className='flex-1 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-violet-600 text-white font-semibold text-sm hover:opacity-90 transition disabled:opacity-50'>
                    {saving ? 'Savingâ€¦' : 'Save Changes'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats grid */}
        {loading ? (
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mb-6'>
            {[...Array(4)].map((_, i) => (
              <div key={i} className='bg-white rounded-2xl h-24 animate-pulse border border-gray-100' />
            ))}
          </div>
        ) : (
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mb-6'>
            <StatCard label='Total Sessions'  value={total}     sub='all time'                            color='text-violet-600' />
            <StatCard label='Completed'       value={completed} sub={`${total - completed} pending`}      color='text-emerald-600' />
            <StatCard label='Average Score'   value={avgScore !== 'â€”' ? `${avgScore}/10` : 'â€”'} sub='across sessions'   color='text-teal-600' />
            <StatCard label='Best Score'      value={bestScore !== 'â€”' ? `${bestScore}/10` : 'â€”'} sub='personal best' color='text-cyan-600' />
          </div>
        )}

        {/* Mode breakdown */}
        {!loading && total > 0 && (
          <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6'>
            <h2 className='text-sm font-bold text-gray-700 mb-3'>Interview Mode Breakdown</h2>
            <div className='flex gap-6'>
              <div className='flex items-center gap-2'>
                <div className='w-2.5 h-2.5 rounded-full bg-violet-500' />
                <span className='text-sm text-gray-600'><span className='font-bold text-gray-800'>{hrCount}</span> HR</span>
              </div>
              <div className='flex items-center gap-2'>
                <div className='w-2.5 h-2.5 rounded-full bg-teal-500' />
                <span className='text-sm text-gray-600'><span className='font-bold text-gray-800'>{dsaCount}</span> DSA</span>
              </div>
              <div className='flex items-center gap-2'>
                <div className='w-2.5 h-2.5 rounded-full bg-gray-300' />
                <span className='text-sm text-gray-600'><span className='font-bold text-gray-800'>{total - hrCount - dsaCount}</span> Other</span>
              </div>
            </div>
          </div>
        )}

        {/* Recent interviews */}
        <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-5'>
          <div className='flex items-center justify-between mb-4'>
            <h2 className='text-sm font-bold text-gray-700'>Recent Interviews</h2>
            <button onClick={() => navigate('/history')} className='text-xs text-teal-600 font-semibold hover:underline'>
              View all â†’
            </button>
          </div>

          {loading ? (
            <div className='space-y-3'>
              {[...Array(3)].map((_, i) => <div key={i} className='h-12 bg-gray-100 rounded-xl animate-pulse' />)}
            </div>
          ) : recentInterviews.length === 0 ? (
            <div className='flex flex-col items-center py-8 text-gray-400'>
              <FaUserAstronaut size={32} className='mb-2 opacity-30' />
              <p className='text-sm'>No interviews yet. Start your first one!</p>
              <button onClick={() => navigate('/interview')}
                className='mt-4 px-5 py-2 bg-gradient-to-r from-teal-500 to-violet-600 text-white text-sm font-semibold rounded-xl hover:opacity-90 transition'>
                Start Interview
              </button>
            </div>
          ) : (
            <div className='space-y-2'>
              {recentInterviews.map(item => (
                <div key={item._id}
                  onClick={() => navigate(`/report/${item._id}`)}
                  className='flex items-center justify-between px-4 py-3 rounded-xl hover:bg-gray-50 cursor-pointer transition group'>
                  <div className='flex items-center gap-3'>
                    {item.status === 'completed'
                      ? <BsCheckCircleFill size={14} className='text-emerald-500 shrink-0' />
                      : <BsClockFill size={14} className='text-amber-400 shrink-0' />}
                    <div>
                      <p className='text-sm font-semibold text-gray-800 group-hover:text-teal-700 transition'>{item.role}</p>
                      <p className='text-xs text-gray-400'>{item.mode} Â· {new Date(item.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className='text-sm font-bold text-violet-600 shrink-0'>{item.finalScore || 0}/10</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default Profile
