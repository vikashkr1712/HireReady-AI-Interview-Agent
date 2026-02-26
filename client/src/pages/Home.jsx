import React from 'react'
import Navbar from '../components/Navbar'
import { useSelector } from 'react-redux'
import { motion } from "motion/react";
import { HiSparkles, HiArrowRight } from "react-icons/hi";
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import AuthModel from '../components/AuthModel';
import Footer from '../components/Footer';
import { FaCode, FaShieldAlt, FaServer, FaLayerGroup, FaReact, FaDatabase, FaCloud, FaUserTie, FaBrain } from "react-icons/fa";
import { BsBarChart, BsFileEarmarkText, BsMicFill, BsClockFill, BsDownload } from "react-icons/bs";
import { RiRobot2Line } from "react-icons/ri";


function Home() {
  const { userData } = useSelector((state) => state.user)
  const [showAuth, setShowAuth] = useState(false);
  const navigate = useNavigate()

  const handleStart = () => {
    if (!userData) { setShowAuth(true); return; }
    navigate("/interview")
  }

  const interviewCategories = [
    { icon: <FaUserTie size={22} />, label: "HR Interview", desc: "Behavioral & communication", color: "from-blue-500 to-blue-700" },
    { icon: <FaCode size={22} />, label: "DSA Interview", desc: "Data structures & algorithms", color: "from-violet-500 to-violet-700" },
    { icon: <FaLayerGroup size={22} />, label: "System Design", desc: "Architecture & scalability", color: "from-purple-500 to-purple-700" },
    { icon: <FaReact size={22} />, label: "Frontend Dev", desc: "HTML / CSS / JS / React", color: "from-cyan-500 to-cyan-700" },
    { icon: <FaServer size={22} />, label: "Backend Dev", desc: "APIs, databases & Node.js", color: "from-emerald-500 to-emerald-700" },
    { icon: <FaShieldAlt size={22} />, label: "Cybersecurity", desc: "Security & network concepts", color: "from-red-500 to-red-700" },
    { icon: <FaBrain size={22} />, label: "Data Science / ML", desc: "Python & machine learning", color: "from-orange-500 to-orange-700" },
    { icon: <FaCloud size={22} />, label: "DevOps / Cloud", desc: "CI/CD, Docker, AWS", color: "from-sky-500 to-sky-700" },
    { icon: <FaDatabase size={22} />, label: "Technical General", desc: "Core CS fundamentals", color: "from-indigo-500 to-indigo-700" },
  ]

  const stats = [
    { value: "10–12", label: "Questions per session" },
    { value: "3", label: "Scoring dimensions" },
    { value: "9+", label: "Interview categories" },
    { value: "AI", label: "Powered evaluation" },
  ]

  const features = [
    { icon: <RiRobot2Line size={22} />, title: "AI Answer Evaluation", desc: "Your answers are scored for technical accuracy, communication clarity and confidence in real-time." },
    { icon: <BsFileEarmarkText size={22} />, title: "Resume-Based Questions", desc: "Upload your CV; the AI reads your projects and skills to generate targeted interview questions." },
    { icon: <BsDownload size={22} />, title: "Downloadable PDF Report", desc: "Every session produces a detailed report with strengths, weaknesses and actionable feedback." },
    { icon: <BsBarChart size={22} />, title: "History & Analytics", desc: "Track how you improve over time with per-topic score breakdowns and visual progress charts." },
    { icon: <BsMicFill size={22} />, title: "Voice Response Detection", desc: "Speak your answers naturally — the platform transcribes and analyses tone and fluency." },
    { icon: <BsClockFill size={22} />, title: "Timed Pressure Simulation", desc: "Per-question timers mirror real interview conditions so you build speed under pressure." },
  ]

  return (
    <div className='min-h-screen bg-[#f3f3f3] text-gray-900 flex flex-col'>
      <Navbar />

      {/* ── HERO ── */}
      <section className='relative overflow-hidden pt-32 pb-36 px-6 hero-water-bg'>
        {/* animated drifting water blobs */}
        <div className='blob-1 absolute -top-24 left-1/3 w-[520px] h-[520px] bg-teal-200/50 rounded-full blur-3xl pointer-events-none' />
        <div className='blob-2 absolute top-10 right-[-80px] w-72 h-72 bg-violet-300/40 rounded-full blur-3xl pointer-events-none' />
        <div className='blob-3 absolute bottom-10 left-[-60px] w-80 h-80 bg-cyan-200/50 rounded-full blur-3xl pointer-events-none' />
        <div className='blob-1 absolute bottom-[-40px] right-1/4 w-60 h-60 bg-purple-200/40 rounded-full blur-2xl pointer-events-none' style={{animationDelay:'-5s'}} />

        <div className='max-w-5xl mx-auto text-center relative z-10'>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className='inline-flex items-center gap-2 bg-gradient-to-r from-teal-50 to-violet-50 border border-teal-200 text-teal-700 text-sm px-4 py-2 rounded-full mb-8'>
            <HiSparkles size={15} className='text-teal-500' /> AI-Powered Interview Preparation
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className='text-5xl md:text-7xl font-black leading-tight tracking-tight mb-6 text-gray-900'>
            Ace Your Next
            <br />
            <span className='bg-gradient-to-r from-teal-400 via-cyan-400 to-violet-600 bg-clip-text text-transparent'>
              Job Interview
            </span>
          </motion.h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.2 }}
            className='text-gray-500 text-lg max-w-2xl mx-auto mb-10 leading-relaxed'>
            Practice with AI across 9 interview tracks — DSA, System Design, Cybersecurity, Frontend and more.
            Get scored, get feedback, land the job.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className='flex flex-wrap justify-center gap-4'>
            <button onClick={handleStart}
              className='bg-gradient-to-r from-teal-500 to-violet-600 hover:from-teal-400 hover:to-violet-500 text-white px-8 py-3.5 rounded-full font-semibold text-base transition flex items-center gap-2 shadow-lg shadow-violet-300/50'>
              Start Interview <HiArrowRight />
            </button>
            <button onClick={() => { if (!userData) { setShowAuth(true); return; } navigate("/history") }}
              className='border border-gray-300 hover:border-violet-400 text-gray-600 hover:text-violet-600 px-8 py-3.5 rounded-full font-semibold text-base transition bg-white'>
              View History
            </button>
          </motion.div>
        </div>

        {/* SVG Waves at bottom of hero — seamless looping */}
        <div className='absolute bottom-0 left-0 w-full overflow-hidden pointer-events-none' style={{height:'72px'}}>
          {/* back wave */}
          <div className='wave-anim-2 absolute bottom-0' style={{width:'200%'}}>
            <svg viewBox='0 0 2880 72' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'
              style={{width:'100%', height:'72px', display:'block'}}>
              <path d='M0,36 C120,58 240,14 360,36 C480,58 600,14 720,36 C840,58 960,14 1080,36 C1200,58 1320,14 1440,36 C1560,58 1680,14 1800,36 C1920,58 2040,14 2160,36 C2280,58 2400,14 2520,36 C2640,58 2760,14 2880,36 L2880,72 L0,72 Z'
                fill='rgba(153,246,228,0.40)' />
            </svg>
          </div>
          {/* front wave */}
          <div className='wave-anim-1 absolute bottom-0' style={{width:'200%'}}>
            <svg viewBox='0 0 2880 72' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'
              style={{width:'100%', height:'72px', display:'block'}}>
              <path d='M0,48 C160,20 320,68 480,48 C640,20 800,68 960,48 C1120,20 1280,68 1440,48 C1600,20 1760,68 1920,48 C2080,20 2240,68 2400,48 C2560,20 2720,68 2880,48 L2880,72 L0,72 Z'
                fill='rgba(94,234,212,0.35)' />
            </svg>
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className='border-y border-gray-200 bg-white py-8 px-6'>
        <div className='max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6'>
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className='text-center'>
              <p className='text-3xl font-black bg-gradient-to-r from-teal-500 to-violet-600 bg-clip-text text-transparent mb-1'>{s.value}</p>
              <p className='text-gray-500 text-sm'>{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── INTERVIEW CATEGORIES ── */}
      <section className='py-24 px-6 bg-[#f3f3f3]'>
        <div className='max-w-6xl mx-auto'>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className='text-center mb-14'>
            <h2 className='text-4xl md:text-5xl font-black mb-4 text-gray-900'>
              9 Interview <span className='bg-gradient-to-r from-teal-500 to-violet-600 bg-clip-text text-transparent'>Tracks</span>
            </h2>
            <p className='text-gray-500 max-w-xl mx-auto'>Pick the track that matches your target role. Each track has tailored questions at the right difficulty.</p>
          </motion.div>

          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {interviewCategories.map((c, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                whileHover={{ scale: 1.03, y: -4 }}
                onClick={handleStart}
                className='bg-white border border-gray-200 rounded-2xl p-6 flex items-center gap-4 cursor-pointer hover:border-teal-400 hover:shadow-lg transition group shadow-sm'>
                <div className={`bg-gradient-to-br ${c.color} w-12 h-12 rounded-xl flex items-center justify-center text-white flex-shrink-0 shadow-md`}>
                  {c.icon}
                </div>
                <div>
                  <h3 className='font-bold text-gray-800 group-hover:text-teal-700'>{c.label}</h3>
                  <p className='text-gray-500 text-sm mt-0.5'>{c.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className='py-24 px-6 bg-white border-t border-gray-200'>
        <div className='max-w-6xl mx-auto'>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className='text-center mb-14'>
            <h2 className='text-4xl md:text-5xl font-black mb-4 text-gray-900'>
              Built to <span className='bg-gradient-to-r from-teal-500 to-violet-600 bg-clip-text text-transparent'>Actually Help</span>
            </h2>
            <p className='text-gray-500 max-w-xl mx-auto'>Every feature is designed to replicate the real pressure of interviews and give you honest, actionable feedback.</p>
          </motion.div>

          <div className='grid sm:grid-cols-2 lg:grid-cols-3 gap-6'>
            {features.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className='bg-[#f3f3f3] border border-gray-200 rounded-2xl p-7 hover:border-teal-400 hover:shadow-md transition'>
                <div className='bg-gradient-to-br from-teal-50 to-violet-50 border border-teal-100 text-teal-600 w-11 h-11 rounded-xl flex items-center justify-center mb-5'>
                  {f.icon}
                </div>
                <h3 className='font-bold text-lg text-gray-800 mb-2'>{f.title}</h3>
                <p className='text-gray-500 text-sm leading-relaxed'>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className='py-24 px-6 bg-[#f3f3f3] border-t border-gray-200'>
        <motion.div initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}
          className='max-w-3xl mx-auto cta-water-gradient rounded-3xl p-12 text-center shadow-2xl shadow-teal-200'>
          <h2 className='text-4xl font-black mb-4 text-white'>Ready to get hired?</h2>
          <p className='text-white/80 mb-8'>Join thousands of candidates practising smarter with HireReady.</p>
          <button onClick={handleStart}
            className='bg-white text-teal-700 hover:bg-gray-50 px-8 py-3.5 rounded-full font-bold text-base transition flex items-center gap-2 mx-auto shadow-lg'>
            Start Free Interview <HiArrowRight />
          </button>
        </motion.div>
      </section>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
      <Footer />
    </div>
  )
}

export default Home
