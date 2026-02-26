import React from 'react'
import { FaBolt } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'

function Footer() {
  const navigate = useNavigate()

  const columns = [
    {
      heading: "Platform",
      links: [
        { label: "Home", path: "/" },
        { label: "Pricing", path: "/pricing" },
        { label: "Interview History", path: "/history" },
      ]
    },
    {
      heading: "Interview Tracks",
      links: [
        { label: "DSA Interview", path: "/interview" },
        { label: "System Design", path: "/interview" },
        { label: "Frontend Dev", path: "/interview" },
        { label: "Cybersecurity", path: "/interview" },
        { label: "HR Interview", path: "/interview" },
      ]
    },
    {
      heading: "Features",
      links: [
        { label: "AI Evaluation", path: "/" },
        { label: "Resume Parsing", path: "/" },
        { label: "PDF Reports", path: "/" },
        { label: "Progress Analytics", path: "/" },
      ]
    }
  ]

  return (
    <footer className='bg-white border-t border-gray-200 text-gray-500'>
      <div className='max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-10'>

        {/* BRAND */}
        <div>
          <div className='flex items-center gap-2.5 mb-4'>
            <div className='w-8 h-8 bg-gradient-to-br from-teal-400 to-violet-600 rounded-lg flex items-center justify-center'>
              <FaBolt size={14} className="text-white" />
            </div>
            <span className='font-extrabold text-gray-900 text-lg tracking-tight'>
              Hire<span className='bg-gradient-to-r from-teal-500 to-violet-600 bg-clip-text text-transparent'>Ready</span>
            </span>
          </div>
          <p className='text-sm leading-relaxed text-gray-400 max-w-[220px]'>
            AI-powered mock interviews designed to build real-world confidence and get you hired.
          </p>
        </div>

        {/* COLUMNS */}
        {columns.map((col, i) => (
          <div key={i}>
            <h4 className='text-gray-800 font-semibold text-sm mb-4 uppercase tracking-wider'>{col.heading}</h4>
            <ul className='space-y-2.5'>
              {col.links.map((link, j) => (
                <li key={j}>
                  <button onClick={() => navigate(link.path)}
                    className='text-sm text-gray-400 hover:text-teal-600 transition'>
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* BOTTOM BAR */}
      <div className='border-t border-gray-100 px-6 py-5 bg-[#f3f3f3]'>
        <div className='max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-gray-400'>
          <span>© {new Date().getFullYear()} HireReady. All rights reserved.</span>
          <span className='bg-gradient-to-r from-teal-500 to-violet-600 bg-clip-text text-transparent font-medium'>Built with AI — Interview smarter, not harder.</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
