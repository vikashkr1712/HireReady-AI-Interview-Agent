import React from 'react'
import { motion, AnimatePresence } from "motion/react"
import {
    FaUserTie,
    FaBriefcase,
    FaFileUpload,
    FaMicrophoneAlt,
    FaChartLine,
    FaCode,
    FaShieldAlt,
    FaServer,
    FaLayerGroup,
    FaReact,
    FaDatabase,
    FaCloud,
    FaBrain,
    FaHandshake,
    FaChevronRight,
    FaTrash,
} from "react-icons/fa";
import { MdBusinessCenter, MdOutlineManageAccounts } from "react-icons/md";
import { useState } from 'react';
import axios from "axios"
import { ServerUrl } from '../App';
import { useDispatch, useSelector } from 'react-redux';
import { setUserData } from '../redux/userSlice';
function Step1SetUp({ onStart }) {
    const {userData}= useSelector((state)=>state.user)
    const dispatch = useDispatch()
    const [role, setRole] = useState("");
    const [experience, setExperience] = useState("");
    const [category, setCategory] = useState("");   // HR | Technical | Managerial | Business
    const [mode, setMode] = useState("");            // final value sent to server
    const [resumeFile, setResumeFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [projects, setProjects] = useState([]);
    const [skills, setSkills] = useState([]);
    const [resumeText, setResumeText] = useState("");
    const [analysisDone, setAnalysisDone] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [error, setError] = useState("");

    const showError = (msg) => {
        setError(msg);
        setTimeout(() => setError(""), 6000);
    };

    const handleDeleteResume = () => {
        setResumeFile(null);
        setAnalysisDone(false);
        setProjects([]);
        setSkills([]);
        setResumeText("");
        setError("");
        const input = document.getElementById("resumeUpload");
        if (input) input.value = "";
    };


    const handleUploadResume = async () => {
        if (!resumeFile || analyzing) return;
        setAnalyzing(true)

        const formdata = new FormData()
        formdata.append("resume", resumeFile)

        try {
            const result = await axios.post(ServerUrl + "/api/interview/resume", formdata, { withCredentials: true })

            console.log(result.data)

            setRole(result.data.role || "");
            setExperience(result.data.experience || "");
            setProjects(result.data.projects || []);
            setSkills(result.data.skills || []);
            setResumeText(result.data.resumeText || "");
            setAnalysisDone(true);

            setAnalyzing(false);

        } catch (error) {
            console.log(error);
            showError(error?.response?.data?.message || "Resume analysis failed. Please try again.");
            setAnalyzing(false);
        }
    }

    const handleStart = async () => {
        setLoading(true)
        try {
           const result = await axios.post(ServerUrl + "/api/interview/generate-questions" , {role, experience, mode , resumeText, projects, skills } , {withCredentials:true}) 
           console.log(result.data)
           if(userData){
            dispatch(setUserData({...userData , credits:result.data.creditsLeft}))
           }
           setLoading(false)
           onStart(result.data)

        } catch (error) {
            console.log(error);
            showError(error?.response?.data?.message || "Failed to start interview. Please try again.");
            setLoading(false);
        }
    }

    const mainCategories = [
        {
            key: "HR",
            label: "HR Interview",
            icon: <FaUserTie size={20}/>,
            desc: "Behavioral & communication",
            color: "from-blue-400 to-blue-600",
        },
        {
            key: "Technical",
            label: "Technical",
            icon: <FaCode size={20}/>,
            desc: "DSA, System Design & more",
            color: "from-teal-400 to-violet-500",
        },
        {
            key: "Managerial",
            label: "Managerial Round",
            icon: <MdOutlineManageAccounts size={22}/>,
            desc: "Leadership & team management",
            color: "from-orange-400 to-orange-600",
        },
        {
            key: "Business",
            label: "Business Round",
            icon: <MdBusinessCenter size={20}/>,
            desc: "Strategy & business sense",
            color: "from-emerald-400 to-emerald-600",
        },
    ]

    const techSubOptions = [
        { key: "Technical",    label: "General",         icon: <FaCode size={14}/> },
        { key: "DSA",          label: "DSA",             icon: <FaLayerGroup size={14}/> },
        { key: "System Design",label: "System Design",   icon: <FaDatabase size={14}/> },
        { key: "Frontend",     label: "Frontend",        icon: <FaReact size={14}/> },
        { key: "Backend",      label: "Backend",         icon: <FaServer size={14}/> },
        { key: "Full Stack",   label: "Full Stack",      icon: <FaLayerGroup size={14}/> },
        { key: "Cybersecurity",label: "Cybersecurity",   icon: <FaShieldAlt size={14}/> },
        { key: "Data Science", label: "Data Science/ML", icon: <FaBrain size={14}/> },
        { key: "DevOps",       label: "DevOps/Cloud",    icon: <FaCloud size={14}/> },
        { key: "Mobile",       label: "Mobile (iOS/Android)", icon: <FaCode size={14}/> },
        { key: "AI Engineer",  label: "AI Engineering",  icon: <FaBrain size={14}/> },
        { key: "Database",     label: "Database/SQL",    icon: <FaDatabase size={14}/> },
    ]
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className='min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-white to-violet-50 px-4'>

            <div className='w-full max-w-6xl bg-white rounded-3xl shadow-2xl grid md:grid-cols-2 overflow-hidden'>

                <motion.div
                    initial={{ x: -80, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.7 }}
                    className='relative bg-gradient-to-br from-teal-50 via-cyan-50 to-violet-100 p-12 flex flex-col justify-center'>

                    <h2 className="text-4xl font-bold text-gray-800 mb-6">
                        Start Your AI Interview
                    </h2>

                    <p className="text-gray-600 mb-10">
                        Practice real interview scenarios powered by AI.
                        Improve communication, technical skills, and confidence.
                    </p>

                    <div className='space-y-5'>

                        {
                            [
                                {
                                    icon: <FaUserTie className="text-teal-500 text-xl" />,
                                    text: "Choose Role & Experience",
                                },
                                {
                                    icon: <FaMicrophoneAlt className="text-violet-500 text-xl" />,
                                    text: "Smart Voice Interview",
                                },
                                {
                                    icon: <FaChartLine className="text-teal-600 text-xl" />,
                                    text: "Performance Analytics",
                                },
                            ].map((item, index) => (
                                <motion.div key={index}
                                    initial={{ y: 30, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.3 + index * 0.15 }}
                                    whileHover={{ scale: 1.03 }}
                                    className='flex items-center space-x-4 bg-white p-4 rounded-xl shadow-sm cursor-pointer'>
                                    {item.icon}
                                    <span className='text-gray-700 font-medium'>{item.text}</span>

                                </motion.div>
                            ))
                        }
                    </div>



                </motion.div>



                <motion.div
                    initial={{ x: 80, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.7 }}
                    className="p-12 bg-white">

                    <h2 className='text-3xl font-bold text-gray-800 mb-8'>
                        Interview SetUp
                    </h2>


                    <div className='space-y-6'>

                        {/* Error banner */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                className='flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl'>
                                <span className='font-bold mt-0.5'>⚠</span>
                                <span>{error}</span>
                            </motion.div>
                        )}

                        <div>
                            <label className='text-xs font-semibold text-gray-600 mb-1.5 flex items-center gap-1'>
                                Job Role <span className='text-red-500'>*</span>
                            </label>
                            <div className='relative'>
                                <FaUserTie className='absolute top-4 left-4 text-gray-400' />
                                <input type='text' placeholder='e.g. Software Engineer'
                                    className='w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-400 outline-none transition'
                                    onChange={(e) => setRole(e.target.value)} value={role} />
                            </div>
                        </div>


                        <div>
                            <label className='text-xs font-semibold text-gray-600 mb-1.5 flex items-center gap-1'>
                                Experience <span className='text-red-500'>*</span>
                            </label>
                            <div className='relative'>
                                <FaBriefcase className='absolute top-4 left-4 text-gray-400' />
                                <input type='text' placeholder='e.g. 2 years'
                                    className='w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-400 outline-none transition'
                                    onChange={(e) => setExperience(e.target.value)} value={experience} />
                            </div>
                        </div>

                        {/* ── MODE SELECTOR ── */}
                        <div>
                            <p className='text-sm font-semibold text-gray-600 mb-3 flex items-center gap-1'>Interview Type <span className='text-red-500'>*</span></p>
                            <div className='grid grid-cols-2 gap-3'>
                                {mainCategories.map(cat => (
                                    <button
                                        key={cat.key}
                                        type='button'
                                        onClick={() => {
                                            setCategory(cat.key)
                                            if (cat.key !== 'Technical') setMode(cat.key)
                                            else setMode('Technical')
                                        }}
                                        className={`flex items-center gap-3 p-3 rounded-xl border-2 transition text-left ${
                                            category === cat.key
                                                ? 'border-teal-500 bg-gradient-to-r from-teal-50 to-violet-50'
                                                : 'border-gray-200 hover:border-teal-300 bg-white'
                                        }`}>
                                        <div className={`bg-gradient-to-br ${cat.color} w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0`}>
                                            {cat.icon}
                                        </div>
                                        <div>
                                            <p className={`text-sm font-semibold leading-tight ${ category === cat.key ? 'text-teal-700' : 'text-gray-700'}`}>{cat.label}</p>
                                            <p className='text-xs text-gray-400 mt-0.5 leading-tight'>{cat.desc}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            {/* Technical sub-options */}
                            <AnimatePresence>
                            {category === 'Technical' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className='overflow-hidden'>
                                    <p className='text-xs font-semibold text-gray-500 mt-4 mb-2 uppercase tracking-wider'>Choose technical track</p>
                                    <div className='flex flex-wrap gap-2'>
                                        {techSubOptions.map(sub => (
                                            <button
                                                key={sub.key}
                                                type='button'
                                                onClick={() => setMode(sub.key)}
                                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                                                    mode === sub.key
                                                        ? 'bg-gradient-to-r from-teal-500 to-violet-600 text-white border-transparent'
                                                        : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400 hover:text-teal-600'
                                                }`}>
                                                {sub.icon} {sub.label}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                            </AnimatePresence>
                        </div>

                        {!analysisDone && (
                            <div>
                                <motion.div
                                    whileHover={{ scale: 1.01 }}
                                    onClick={() => document.getElementById("resumeUpload").click()}
                                    className='border-2 border-dashed border-teal-300 rounded-xl p-6 text-center cursor-pointer hover:border-violet-400 hover:bg-gradient-to-br hover:from-teal-50 hover:to-violet-50 transition'>

                                    <div className='w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-br from-teal-400 to-violet-500 flex items-center justify-center'>
                                        <FaFileUpload className='text-white text-xl' />
                                    </div>

                                    <input type="file"
                                        accept="application/pdf"
                                        id="resumeUpload"
                                        className='hidden'
                                        onChange={(e) => setResumeFile(e.target.files[0])} />

                                    <p className='text-gray-600 font-medium text-sm'>
                                        {resumeFile ? resumeFile.name : "Click to upload resume (Optional)"}
                                    </p>
                                    {!resumeFile && <p className='text-xs text-gray-400 mt-1'>PDF format supported</p>}
                                </motion.div>

                                {resumeFile && (
                                    <div className='flex gap-2 mt-3'>
                                        <motion.button
                                            whileTap={{ scale: 0.95 }}
                                            onClick={handleUploadResume}
                                            className='flex-1 bg-gradient-to-r from-teal-500 to-violet-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition shadow-sm'>
                                            {analyzing ? "Analyzing..." : "Analyze Resume"}
                                        </motion.button>
                                        <motion.button
                                            whileTap={{ scale: 0.95 }}
                                            onClick={handleDeleteResume}
                                            title="Remove resume"
                                            className='w-10 h-10 flex items-center justify-center rounded-xl bg-red-50 border border-red-200 text-red-500 hover:bg-red-100 transition'>
                                            <FaTrash size={14}/>
                                        </motion.button>
                                    </div>
                                )}
                            </div>
                        )}

                        {analysisDone && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className='bg-gradient-to-br from-teal-50 to-violet-50 border border-teal-200 rounded-xl p-5 space-y-4'>
                                <div className='flex items-center justify-between'>
                                    <h3 className='text-base font-semibold text-gray-800'>Resume Analysis Result</h3>
                                    <motion.button
                                        whileTap={{ scale: 0.9 }}
                                        onClick={handleDeleteResume}
                                        title="Delete resume & re-upload"
                                        className='flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg transition font-medium'>
                                        <FaTrash size={11}/> Delete Resume
                                    </motion.button>
                                </div>

                                {projects.length > 0 && (
                                    <div>
                                        <p className='font-medium text-gray-700 mb-1'>
                                            Projects:</p>

                                        <ul className='list-disc list-inside text-gray-600 space-y-1'>
                                            {projects.map((p, i) => (
                                                <li key={i}>{p}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {skills.length > 0 && (
                                    <div>
                                        <p className='font-medium text-gray-700 mb-1'>
                                            Skills:</p>

                                        <div className='flex flex-wrap gap-2'>
                                            {skills.map((s, i) => (
                                                <span key={i} className='bg-gradient-to-r from-teal-100 to-violet-100 text-teal-800 px-3 py-1 rounded-full text-xs font-medium border border-teal-200'>{s}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            </motion.div>
                        )}


                        <motion.button
                        onClick={handleStart}
                            disabled={!role || !experience || !mode || loading}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.95 }}
                            className='w-full disabled:bg-gray-400 bg-gradient-to-r from-teal-500 to-violet-600 hover:from-teal-400 hover:to-violet-500 text-white py-3 rounded-full text-lg font-semibold transition duration-300 shadow-md'>
                            Start Interview
                        </motion.button>
                        <p className='text-center text-xs text-gray-400 -mt-2'><span className='text-red-500'>*</span> Required fields must be filled before starting</p>

                        {/* Full-screen loading overlay */}
                        <AnimatePresence>
                        {loading && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className='fixed inset-0 z-50 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-6'>
                            <div className='relative w-20 h-20'>
                              <div className='absolute inset-0 rounded-full border-4 border-teal-200' />
                              <div className='absolute inset-0 rounded-full border-4 border-t-teal-500 border-r-violet-500 animate-spin' />
                            </div>
                            <div className='text-center'>
                              <p className='text-xl font-bold bg-gradient-to-r from-teal-500 to-violet-600 bg-clip-text text-transparent'>
                                Preparing your interview…
                              </p>
                              <p className='text-gray-400 text-sm mt-1'>AI is generating your questions</p>
                            </div>
                          </motion.div>
                        )}
                        </AnimatePresence>
                    </div>

                </motion.div>
            </div>

        </motion.div>
    )
}

export default Step1SetUp
