import React, { useState, useRef, useEffect, useCallback } from 'react'
import maleVideo from "../assets/videos/male-ai.mp4"
import femaleVideo from "../assets/videos/female-ai.mp4"
import Timer from './Timer'
import { motion } from "motion/react"
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa";
import axios from "axios"
import { ServerUrl } from '../App'
import { BsArrowRight } from 'react-icons/bs'

function Step2Interview({ interviewData, onFinish }) {
  const { interviewId, questions, userName, mode } = interviewData;
  const [isIntroPhase, setIsIntroPhase] = useState(true);

  const [isMicOn, setIsMicOn] = useState(true);
  const recognitionRef = useRef(null);
  const [isAIPlaying, setIsAIPlaying] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [timeLeft, setTimeLeft] = useState(
    questions[0]?.timeLimit || 60
  );
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [voiceGender, setVoiceGender] = useState("female");
  const [subtitle, setSubtitle] = useState("");
  const [silenceCountdown, setSilenceCountdown] = useState(null);
  const [autoSubmitTrigger, setAutoSubmitTrigger] = useState(0);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [micBlocked, setMicBlocked] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const videoRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  // Stable refs so closures always see current values
  const isMicOnRef = useRef(true);
  const isAIPlayingRef = useRef(false);
  const isSubmittingRef = useRef(false);
  const feedbackRef = useRef("");
  const answerRef = useRef("");
  const currentIndexRef = useRef(0);
  const timeLeftRef = useRef(questions[0]?.timeLimit || 60);
  const hasRecognitionWorkedRef = useRef(false); // flips true on first onresult
  const interimRef = useRef(""); // tracks current uncommitted interim text
  const recVersionRef = useRef(0); // increments each time a new recognition is created

  // Keep all refs in sync with state
  useEffect(() => { isMicOnRef.current = isMicOn; }, [isMicOn]);
  useEffect(() => { isAIPlayingRef.current = isAIPlaying; }, [isAIPlaying]);
  useEffect(() => { isSubmittingRef.current = isSubmitting; }, [isSubmitting]);
  useEffect(() => { feedbackRef.current = feedback; }, [feedback]);
  useEffect(() => { answerRef.current = answer; }, [answer]);
  useEffect(() => { currentIndexRef.current = currentIndex; }, [currentIndex]);
  useEffect(() => { timeLeftRef.current = timeLeft; }, [timeLeft]);

  const currentQuestion = questions[currentIndex];


  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return;

      // Try known female voices first
      const femaleVoice =
        voices.find(v =>
          v.name.toLowerCase().includes("zira") ||
          v.name.toLowerCase().includes("samantha") ||
          v.name.toLowerCase().includes("female")
        );

      if (femaleVoice) {
        setSelectedVoice(femaleVoice);
        setVoiceGender("female");
        return;
      }

      // Try known male voices
      const maleVoice =
        voices.find(v =>
          v.name.toLowerCase().includes("david") ||
          v.name.toLowerCase().includes("mark") ||
          v.name.toLowerCase().includes("male")
        );

      if (maleVoice) {
        setSelectedVoice(maleVoice);
        setVoiceGender("male");
        return;
      }

      // Fallback: first voice (assume female)
      setSelectedVoice(voices[0]);
      setVoiceGender("female");
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

  }, [])

  const videoSource = voiceGender === "male" ? maleVideo : femaleVideo;

  // Update video src without remounting the element (avoids blank flash & lag)
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.src = videoSource;
      videoRef.current.load();
      setVideoError(false);
    }
  }, [videoSource]);


  /* ---------------- SPEAK FUNCTION ---------------- */
  const speakText = (text) => {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || !selectedVoice) {
        resolve();
        return;
      }

      window.speechSynthesis.cancel();

      // Add natural pauses after commas and periods
      const humanText = text
        .replace(/,/g, ", ... ")
        .replace(/\./g, ". ... ");

      const utterance = new SpeechSynthesisUtterance(humanText);

      utterance.voice = selectedVoice;

      // Human-like pacing
      utterance.rate = 0.92;     // slightly slower than normal
      utterance.pitch = 1.05;    // small warmth
      utterance.volume = 1;

      utterance.onstart = () => {
        setIsAIPlaying(true);
        isAIPlayingRef.current = true;
        // Abort current recognition so its onend does NOT fire during AI speech
        // (isMicOnRef stays true so utterance.onend knows to restart after)
        if (recognitionRef.current) {
          try { recognitionRef.current.abort(); } catch {}
          recognitionRef.current = null;
        }
        stopSilenceDetection();
        videoRef.current?.play();
      };

      utterance.onend = () => {
        videoRef.current?.pause();
        videoRef.current.currentTime = 0;
        setIsAIPlaying(false);
        isAIPlayingRef.current = false;

        // Always restart mic after AI finishes — isMicOnRef still reflects user's choice
        if (isMicOnRef.current) {
          startMic();
        }
        setTimeout(() => {
          setSubtitle("");
          resolve();
        }, 300);
      };


      setSubtitle(text);

      window.speechSynthesis.speak(utterance);
    });
  };


  useEffect(() => {
    if (!selectedVoice) {
      return;
    }
    const runIntro = async () => {
      if (isIntroPhase) {
          await speakText(`Hi ${userName}! Great to have you here. I'm your AI interviewer today. Take a deep breath — you've got this. Let's begin!`);
          setIsIntroPhase(false);
        } else if (currentQuestion) {
          await new Promise(r => setTimeout(r, 400));
          await speakText(currentQuestion.question);
          // utterance.onend already calls startMic() — no duplicate call here
        }
    };
    runIntro();

  }, [selectedVoice, isIntroPhase, currentIndex])



  useEffect(() => {
    if (isIntroPhase) return;
    if (!currentQuestion) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          return 0;
        }
        return prev - 1

      })
    }, 1000);

    return () => clearInterval(timer)

  }, [isIntroPhase, currentIndex])

  useEffect(() => {
  if (!isIntroPhase && currentQuestion) {
    setTimeLeft(currentQuestion.timeLimit || 60);
  }
}, [currentIndex]);


  // -------- SPEECH RECOGNITION — fresh instance each start --------
  // Reusing a single SpeechRecognition instance across questions causes "stuck silent" bugs
  // on Chrome/Windows. Creating a new instance every startMic() call is the most reliable fix.

  const buildRecognition = (version) => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) return null;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = 'en-US';
    rec.continuous = true;      // KEEP LISTENING through pauses — no restart loop needed
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      if (recVersionRef.current !== version) return;
      setMicBlocked(false);
      hasRecognitionWorkedRef.current = true;
      let interim = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += t;
        else interim += t;
      }
      // Show live interim text immediately
      setInterimTranscript(interim);
      interimRef.current = interim;
      // Commit final segments and clear interim
      if (finalText.trim()) {
        setAnswer(prev => {
          const u = (prev.trimEnd() + ' ' + finalText.trim()).trim();
          answerRef.current = u;
          return u;
        });
        setInterimTranscript('');
        interimRef.current = '';
      }
      startSilenceDetection();
    };

    // onend only fires if recognition stops unexpectedly (e.g. network drop)
    // With continuous=true it does NOT fire on speech pauses — that's the whole point
    rec.onend = () => {
      if (recVersionRef.current !== version) return;
      // Commit any dangling interim text
      if (interimRef.current.trim()) {
        setAnswer(prev => {
          const u = (prev.trimEnd() + ' ' + interimRef.current.trim()).trim();
          answerRef.current = u;
          return u;
        });
        interimRef.current = '';
      }
      setInterimTranscript('');
      // Unexpected stop — restart only if mic should still be on
      if (isMicOnRef.current && !isAIPlayingRef.current && !isSubmittingRef.current) {
        setTimeout(() => {
          if (recVersionRef.current === version) startMic();
        }, 200);
      }
    };

    rec.onerror = (e) => {
      if (recVersionRef.current !== version) return;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setIsMicOn(false);
        isMicOnRef.current = false;
        setMicBlocked(true);
      }
      // no-speech with continuous=true just means a brief quiet period — ignore it
      // aborted/network: onend will fire next and handle restart
    };

    return rec;
  };

  // No longer need the one-time useEffect to set up recognition —
  // every startMic() creates a fresh instance.

  // Brave-browser silent-block detection (unchanged)
  useEffect(() => {
    if (!isMicOn || isAIPlaying || micBlocked) return;
    const timer = setTimeout(() => {
      if (!hasRecognitionWorkedRef.current && isMicOnRef.current) setMicBlocked(true);
    }, 10000);
    return () => clearTimeout(timer);
  }, [isMicOn, isAIPlaying]);


  /* -------- SILENCE DETECTION -------- */
  const stopSilenceDetection = () => {
    clearTimeout(silenceTimerRef.current);
    clearInterval(countdownIntervalRef.current);
    silenceTimerRef.current = null;
    countdownIntervalRef.current = null;
    setSilenceCountdown(null);
  };

  const startSilenceDetection = () => {
    stopSilenceDetection();
    // 5 s of silence → start 7→0 countdown
    silenceTimerRef.current = setTimeout(() => {
      let count = 7;
      setSilenceCountdown(count);
      countdownIntervalRef.current = setInterval(() => {
        count -= 1;
        setSilenceCountdown(count);
        if (count <= 0) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
          setSilenceCountdown(null);
          setAutoSubmitTrigger(t => t + 1); // triggers submitAnswer via useEffect
        }
      }, 1000);
    }, 5000);
  };

  const startMic = () => {
    if (isAIPlayingRef.current) return; // never start while AI is talking
    // Bump version FIRST — any in-flight onend from the old instance will see the mismatch and abort
    const version = ++recVersionRef.current;
    // Abort & discard old instance
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
      recognitionRef.current = null;
    }
    isMicOnRef.current = true;
    setIsMicOn(true);
    const rec = buildRecognition(version);
    if (!rec) return;
    recognitionRef.current = rec;
    try { rec.start(); } catch {}
  };

  const stopMic = () => {
    isMicOnRef.current = false; // set BEFORE abort so onend doesn’t restart
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
      recognitionRef.current = null;
    }
    interimRef.current = '';
    setInterimTranscript('');
    stopSilenceDetection();
  };
  const toggleMic = () => {
    if (isMicOn) {
      stopMic();
    } else {
      startMic();
    }
    setIsMicOn(!isMicOn);
  };


  const submitAnswer = async () => {
    if (isSubmittingRef.current || feedbackRef.current) return;
    stopMic();
    setIsSubmitting(true);
    isSubmittingRef.current = true;

    const currentIdx = currentIndexRef.current;
    const currentQ = questions[currentIdx];
    const currentTimeLeft = timeLeftRef.current;

    let currentAnswer = answerRef.current;

    try {
      const result = await axios.post(ServerUrl + '/api/interview/submit-answer', {
        interviewId,
        questionIndex: currentIdx,
        answer: currentAnswer,
        timeTaken: currentQ.timeLimit - currentTimeLeft,
      }, { withCredentials: true });

      setFeedback(result.data.feedback);
      feedbackRef.current = result.data.feedback;
      speakText(result.data.feedback);
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    } catch (error) {
      console.log(error);
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  const handleNext = async () => {
    // Kill mic immediately so no stale recognition fires during transition
    stopMic();
    setAnswer("");
    setFeedback("");
    setInterimTranscript("");
    answerRef.current = "";
    feedbackRef.current = "";
    interimRef.current = "";
    isSubmittingRef.current = false;

    if (currentIndex + 1 >= questions.length) {
      finishInterview();
      return;
    }

    // Keep mic off during transition phrase — useEffect will restart it after question is spoken
    // Temporarily mark mic as desired-on so utterance.onend restarts it
    isMicOnRef.current = true;
    await speakText("Alright, let's move to the next question.");
    setCurrentIndex(currentIndex + 1);
  }

  const finishInterview = async () => {
    stopMic()
    setIsMicOn(false)
    try {
      const result = await axios.post(ServerUrl+ "/api/interview/finish" , { interviewId} , {withCredentials:true})

      console.log(result.data)
      onFinish(result.data)
    } catch (error) {
      console.log(error)
    }
  }


   useEffect(() => {
    if (isIntroPhase) return;
    if (!currentQuestion) return;
    if (timeLeft === 0 && !isSubmittingRef.current && !feedbackRef.current) {
      submitAnswer();
    }
  }, [timeLeft]);

  // Silence countdown hit 0 → auto-submit
  useEffect(() => {
    if (autoSubmitTrigger > 0 && !isSubmittingRef.current && !feedbackRef.current) {
      submitAnswer();
    }
  }, [autoSubmitTrigger]);

  useEffect(() => {
    return () => {
      isMicOnRef.current = false;
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
        recognitionRef.current = null;
      }
      stopSilenceDetection();
      window.speechSynthesis.cancel();
    };
  }, []);







  return (
    <div className='min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-100 flex items-center justify-center p-4 sm:p-6'>
      <div className='w-full max-w-350 min-h-[80vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col lg:flex-row overflow-hidden'>

        {/* End Interview confirmation overlay */}
        {confirmEnd && (
          <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm'>
            <div className='bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center'>
              <div className='text-5xl mb-4'>⚠️</div>
              <h3 className='text-xl font-bold text-gray-800 mb-2'>End Interview Early?</h3>
              <p className='text-gray-500 text-sm mb-6'>You still have questions remaining. Your progress so far will be scored and saved.</p>
              <div className='flex gap-3'>
                <button
                  onClick={() => setConfirmEnd(false)}
                  className='flex-1 py-3 rounded-2xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition'>
                  Continue
                </button>
                <button
                  onClick={() => { setConfirmEnd(false); finishInterview(); }}
                  className='flex-1 py-3 rounded-2xl bg-red-500 text-white font-semibold hover:bg-red-600 transition'>
                  End & Score
                </button>
              </div>
            </div>
          </div>
        )}

        {/* video section */}
        <div className='w-full lg:w-[35%] bg-white flex flex-col items-center p-6 space-y-6 border-r border-gray-200'>
          <div className='w-full max-w-md rounded-2xl overflow-hidden shadow-xl bg-gray-100'>
            {videoError ? (
              /* Fallback avatar when video fails to load */
              <div className='w-full aspect-video flex flex-col items-center justify-center bg-gradient-to-br from-emerald-100 to-teal-200'>
                <div className='w-24 h-24 rounded-full bg-emerald-500 flex items-center justify-center text-white text-5xl shadow-lg'>🤖</div>
                <p className='text-emerald-700 font-semibold mt-3 text-sm'>AI Interviewer</p>
              </div>
            ) : (
              <video
                ref={videoRef}
                muted
                playsInline
                preload="metadata"
                onError={() => setVideoError(true)}
                className="w-full h-auto object-cover"
              />
            )}
          </div>

          {/* subtitle */}
          {subtitle && (
            <div className='w-full max-w-md bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm'>
              <p className='text-gray-700 text-sm sm:text-base font-medium text-center leading-relaxed'>{subtitle}</p>
            </div>
          )}


          {/* timer Area */}
          <div className='w-full max-w-md bg-white border border-gray-200 rounded-2xl shadow-md p-6 space-y-5'>
            <div className='flex justify-between items-center'>
              <span className='text-sm text-gray-500'>
                Interview Status
              </span>
              {isAIPlaying && <span className='text-sm font-semibold text-emerald-600'>
                {isAIPlaying ? "AI Speaking" : ""}
              </span>}
            </div>

            <div className="h-px bg-gray-200"></div>

            <div className='flex justify-center'>

              <Timer timeLeft={timeLeft} totalTime={currentQuestion?.timeLimit} />
            </div>

            <div className="h-px bg-gray-200"></div>

            <div className='grid grid-cols-2 gap-6 text-center'>
              <div>
                <p className='text-2xl font-bold text-emerald-600'>{currentIndex + 1}</p>
                <p className='text-xs text-gray-400'>Current Question</p>
              </div>
              <div>
                <p className='text-2xl font-bold text-emerald-600'>{questions.length}</p>
                <p className='text-xs text-gray-400'>Total Questions</p>
              </div>
            </div>

            <div className="h-px bg-gray-200"></div>

            {/* End Interview button */}
            <button
              onClick={() => setConfirmEnd(true)}
              disabled={isSubmitting}
              className='w-full py-2.5 rounded-xl border-2 border-red-200 text-red-500 font-semibold text-sm hover:bg-red-50 hover:border-red-400 transition disabled:opacity-40'>
              ⏹ End Interview
            </button>

          </div>
        </div>

        {/* Text section */}

        <div className='flex-1 flex flex-col p-4 sm:p-6 md:p-8 relative'>
          <h2 className='text-xl sm:text-2xl font-bold text-emerald-600 mb-6'>
            AI Smart Interview
          </h2>


          {!isIntroPhase && (<div className='relative mb-4 bg-gray-50 p-4 sm:p-6 rounded-2xl border border-gray-200 shadow-sm'>
            <p className='text-xs sm:text-sm text-gray-400 mb-2'>
              Question {currentIndex + 1} of {questions.length}
            </p>
            <div className='text-base sm:text-lg font-semibold text-gray-800 leading-relaxed'>
              {currentQuestion?.question}
            </div>
          </div>)
          }

          <div className="relative flex-1 flex flex-col">
            {/* Browser mic blocked warning */}
            {micBlocked && (
              <div className="mb-3 bg-red-50 border border-red-300 rounded-2xl px-4 py-3 text-sm text-red-700">
                <strong>Microphone blocked.</strong> Please allow microphone access in your browser settings, then refresh the page. If you are using <strong>Brave</strong>, go to Settings → Privacy → turn off "Block fingerprinting" for this site, or use <strong>Chrome</strong> for best speech recognition support.
              </div>
            )}
            <textarea
              placeholder={
                micBlocked
                  ? 'Mic access blocked — type your answer manually'
                  : isMicOn && !isAIPlaying
                    ? (interimTranscript ? `🎙️ ${interimTranscript}…` : '🎙️ Listening… speak now')
                    : 'Type your answer here, or click the mic button to speak...'
              }
              onChange={(e) => {
                // Strip off any interim suffix before saving manual edit
                setAnswer(e.target.value);
                answerRef.current = e.target.value;
                setInterimTranscript('');
                interimRef.current = '';
              }}
              value={answer + (interimTranscript ? (answer ? ' ' : '') + interimTranscript : '')}
              className={`flex-1 bg-gray-100 p-4 rounded-2xl resize-none outline-none border border-gray-200 focus:ring-2 focus:ring-emerald-500 transition text-gray-800 min-h-[140px]`} />
          </div>


         {!feedback ? (
          <div className='flex flex-col gap-3 mt-6'>

            {/* Silence countdown warning */}
            {silenceCountdown !== null && (
              <div className='flex items-center gap-3 bg-amber-50 border border-amber-300 rounded-2xl px-4 py-2 shadow-sm'>
                <div className='w-9 h-9 flex items-center justify-center rounded-full bg-amber-500 text-white text-lg font-extrabold animate-pulse shrink-0'>
                  {silenceCountdown}
                </div>
                <p className='text-amber-700 text-sm font-medium'>
                  No speech detected — auto-submitting in <span className='font-bold'>{silenceCountdown}s</span>…
                </p>
              </div>
            )}

            <div className='flex items-center gap-4'>
              <div className='relative'>
                <motion.button
                  onClick={toggleMic}
                  whileTap={{ scale: 0.9 }}
                  className={`w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center rounded-full text-white shadow-lg transition-colors ${
                    isMicOn && !isAIPlaying ? 'bg-emerald-500' : 'bg-black'
                  }`}>
                  {isMicOn ? <FaMicrophone size={20} /> : <FaMicrophoneSlash size={20}/>}
                </motion.button>
                {/* Pulsing ring when mic is actively listening */}
                {isMicOn && !isAIPlaying && (
                  <span className='absolute inset-0 rounded-full bg-emerald-400 opacity-40 animate-ping pointer-events-none' />
                )}
                {/* Small badge showing countdown on mic button */}
                {silenceCountdown !== null && (
                  <span className='absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white'>
                    {silenceCountdown}
                  </span>
                )}
              </div>

              <motion.button
              onClick={submitAnswer}
              disabled={isSubmitting}
                whileTap={{ scale: 0.95 }}
                className='flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 sm:py-4 rounded-2xl shadow-lg hover:opacity-90 transition font-semibold disabled:bg-gray-500'>
                {isSubmitting?"Submitting...":"Submit Answer"}
              </motion.button>
            </div>
          </div>):(
            <motion.div 
             initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            className='mt-6 bg-emerald-50 border border-emerald-200 p-5 rounded-2xl shadow-sm'>
              <p className='text-emerald-700 font-medium mb-4'>{feedback}</p>

              <button
              onClick={handleNext}

               className='w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center gap-1'>
                Next Question <BsArrowRight size={18}/>
              </button>

            </motion.div>
          )}
        </div>
      </div>

    </div>
  )
}

export default Step2Interview
