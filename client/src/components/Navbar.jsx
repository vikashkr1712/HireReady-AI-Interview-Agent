import React, { useState, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion, AnimatePresence } from "motion/react"
import { HiOutlineLogout, HiMenuAlt3, HiX } from "react-icons/hi";
import { FaUserAstronaut, FaHistory, FaChevronRight, FaBolt, FaUser } from "react-icons/fa";
import { RiCopperCoinLine } from "react-icons/ri";
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { ServerUrl } from '../App';
import { setUserData } from '../redux/userSlice';
import AuthModel from './AuthModel';

function Navbar() {
    const { userData } = useSelector((state) => state.user)
    const [showCreditPopup, setShowCreditPopup] = useState(false)
    const [showUserPopup, setShowUserPopup] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)
    const navigate = useNavigate()
    const location = useLocation()
    const dispatch = useDispatch()
    const [showAuth, setShowAuth] = useState(false);

    const handleLogout = useCallback(async () => {
        try {
            await axios.get(ServerUrl + "/api/auth/logout", { withCredentials: true })
            dispatch(setUserData(null))
            closeAll()
            navigate("/")
        } catch (error) { console.log(error) }
    }, [dispatch, navigate])

    const closeAll = useCallback(() => {
        setShowCreditPopup(false)
        setShowUserPopup(false)
        setMobileOpen(false)
    }, [])

    const navLinks = [
        { label: "Home", path: "/" },
        { label: "Pricing", path: "/pricing" },
        { label: "History", path: "/history" },
    ]

    const isActive = (path) => location.pathname === path

    return (
        <>
            <nav className='fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm' onClick={closeAll}>
                <div className='max-w-6xl mx-auto px-6 h-16 flex items-center justify-between' onClick={e => e.stopPropagation()}>

                    {/* LOGO */}
                    <div onClick={() => { navigate('/'); closeAll(); }} className='flex items-center gap-2.5 cursor-pointer'>
                        <div className='w-8 h-8 bg-gradient-to-br from-teal-400 to-violet-600 rounded-lg flex items-center justify-center shadow-md'>
                            <FaBolt size={14} className="text-white" />
                        </div>
                        <span className='font-extrabold text-gray-900 text-lg tracking-tight'>
                            Hire<span className='bg-gradient-to-r from-teal-500 to-violet-600 bg-clip-text text-transparent'>Ready</span>
                        </span>
                    </div>

                    {/* DESKTOP NAV LINKS */}
                    <div className='hidden md:flex items-center gap-1'>
                        {navLinks.map(link => (
                            <button key={link.path}
                                onClick={() => { navigate(link.path); closeAll(); }}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                                    isActive(link.path)
                                        ? 'bg-teal-50 text-teal-700'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                }`}>
                                {link.label}
                            </button>
                        ))}
                    </div>

                    {/* RIGHT SIDE */}
                    <div className='flex items-center gap-2'>

                        {/* CREDITS */}
                        <div className='relative'>
                            <button onClick={(e) => {
                                e.stopPropagation()
                                if (!userData) { setShowAuth(true); return; }
                                setShowCreditPopup(!showCreditPopup);
                                setShowUserPopup(false)
                            }} className='hidden sm:flex items-center gap-1.5 bg-teal-50 border border-teal-200 text-teal-700 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-teal-100 transition'>
                                <RiCopperCoinLine size={14} />
                                <span>{userData?.credits ?? 0}</span>
                            </button>

                            <AnimatePresence>
                                {showCreditPopup && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                                        transition={{ duration: 0.15 }}
                                        onClick={e => e.stopPropagation()}
                                        className='absolute right-0 mt-3 w-60 bg-white shadow-2xl border border-gray-100 rounded-2xl p-4 z-50'>
                                        <div className='flex items-center gap-3 mb-3'>
                                            <div className='bg-teal-50 text-teal-600 p-2 rounded-xl'><RiCopperCoinLine size={18} /></div>
                                            <div>
                                                <p className='text-xs text-gray-500'>Available Credits</p>
                                                <p className='text-2xl font-black bg-gradient-to-r from-teal-500 to-violet-600 bg-clip-text text-transparent'>{userData?.credits ?? 0}</p>
                                            </div>
                                        </div>
                                        <p className='text-xs text-gray-400 mb-3'>Each interview session costs 50 credits</p>
                                        <button onClick={() => { navigate("/pricing"); closeAll(); }}
                                            className='w-full bg-gradient-to-r from-teal-500 to-violet-600 hover:from-teal-400 hover:to-violet-500 text-white py-2 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2'>
                                            Buy Credits <FaChevronRight size={10} />
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* USER AVATAR */}
                        <div className='relative'>
                            <button onClick={(e) => {
                                e.stopPropagation()
                                if (!userData) { setShowAuth(true); return; }
                                setShowUserPopup(!showUserPopup);
                                setShowCreditPopup(false)
                            }} className='w-9 h-9 bg-gradient-to-br from-teal-400 to-violet-600 text-white rounded-full flex items-center justify-center font-bold text-sm shadow hover:shadow-teal-200 hover:shadow-md transition overflow-hidden'>
                                {userData ? (
                                  userData.photo
                                    ? <img src={userData.photo} alt={userData.name} className='w-full h-full object-cover' referrerPolicy="no-referrer" />
                                    : <span>{userData.name.slice(0, 1).toUpperCase()}</span>
                                ) : <FaUserAstronaut size={14} />}
                            </button>

                            <AnimatePresence>
                                {showUserPopup && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                                        transition={{ duration: 0.15 }}
                                        onClick={e => e.stopPropagation()}
                                        className='absolute right-0 mt-3 w-52 bg-white shadow-2xl border border-gray-100 rounded-2xl overflow-hidden z-50'>
                                        <div className='bg-gradient-to-br from-teal-500 to-violet-600 px-4 py-3'>
                                            <div className='w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-sm mb-1 overflow-hidden'>
                                                {userData?.photo
                                                  ? <img src={userData.photo} alt={userData?.name} className='w-full h-full object-cover' referrerPolicy="no-referrer" />
                                                  : userData?.name.slice(0, 1).toUpperCase()}
                                            </div>
                                            <p className='text-white font-semibold text-sm truncate'>{userData?.name}</p>
                                        </div>
                                        <div className='p-2'>
                                            <div className='flex items-center gap-2 px-3 py-2 text-xs text-violet-600 font-bold'>
                                                <RiCopperCoinLine size={13} /> {userData?.credits ?? 0} credits
                                            </div>
                                            <button onClick={() => { navigate("/profile"); closeAll(); }}
                                                className='w-full text-left text-sm px-3 py-2 rounded-xl hover:bg-teal-50 text-gray-700 hover:text-teal-700 flex items-center gap-3 transition group'>
                                                <FaUser size={13} className="text-gray-400 group-hover:text-teal-500" />
                                                <span>Profile</span>
                                                <FaChevronRight size={9} className="ml-auto text-gray-300 group-hover:text-violet-400" />
                                            </button>
                                            <button onClick={() => { navigate("/history"); closeAll(); }}
                                                className='w-full text-left text-sm px-3 py-2 rounded-xl hover:bg-teal-50 text-gray-700 hover:text-teal-700 flex items-center gap-3 transition group'>
                                                <FaHistory size={13} className="text-gray-400 group-hover:text-teal-500" />
                                                <span>Interview History</span>
                                                <FaChevronRight size={9} className="ml-auto text-gray-300 group-hover:text-violet-400" />
                                            </button>
                                            <div className='border-t border-gray-100 my-1' />
                                            <button onClick={handleLogout}
                                                className='w-full text-left text-sm px-3 py-2 rounded-xl hover:bg-red-50 text-gray-500 hover:text-red-600 flex items-center gap-3 transition'>
                                                <HiOutlineLogout size={14} /> Logout
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* MOBILE MENU TOGGLE */}
                        <button className='md:hidden p-2 rounded-lg hover:bg-gray-100 transition'
                            onClick={(e) => { e.stopPropagation(); setMobileOpen(!mobileOpen); }}>
                            {mobileOpen ? <HiX size={20} /> : <HiMenuAlt3 size={20} />}
                        </button>
                    </div>
                </div>

                {/* MOBILE MENU */}
                <AnimatePresence>
                    {mobileOpen && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                            className='md:hidden border-t border-gray-100 bg-white px-6 pb-4' onClick={e => e.stopPropagation()}>
                            {navLinks.map(link => (
                                <button key={link.path}
                                    onClick={() => { navigate(link.path); closeAll(); }}
                                    className={`w-full text-left px-3 py-3 rounded-xl text-sm font-medium transition mt-1 ${
                                        isActive(link.path) ? 'bg-teal-50 text-teal-700' : 'text-gray-600'
                                    }`}>
                                    {link.label}
                                </button>
                            ))}
                            {userData && (
                                <div className='flex items-center gap-2 px-3 py-2 text-xs text-teal-600 font-bold mt-1'>
                                    <RiCopperCoinLine size={13} /> {userData?.credits ?? 0} credits
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>

            {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
        </>
    )
}

export default Navbar
