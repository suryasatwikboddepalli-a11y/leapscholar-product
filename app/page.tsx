"use client"

import React, { useState, useEffect } from "react"
import {
  ArrowLeft, Clock, Hourglass, Pause, Play, MapPin,
  Coffee, Lock, Award, PlayCircle, Share2, Bookmark,
  User, Home, FileText, Settings, Zap, BarChart3, ChevronRight, X
} from "lucide-react"

// --- UI Components ---
const Button = ({ className, variant = "primary", ...props }: any) => {
  const base = "inline-flex items-center justify-center whitespace-nowrap rounded-2xl text-sm font-bold transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 active:scale-95"
  const variants = {
    primary: "bg-blue-600 text-white shadow-lg shadow-blue-200/50 hover:bg-blue-700",
    secondary: "bg-slate-100 text-slate-900 border border-slate-200 hover:bg-slate-200",
    outline: "border-2 border-slate-200 bg-transparent text-slate-700 hover:bg-slate-50",
    ghost: "hover:bg-slate-100 text-slate-600"
  }
  return <button className={`${base} ${variants[variant as keyof typeof variants] || variants.primary} ${className || ""}`} {...props} />
}

const Card = ({ className, ...props }: any) => (
  <div className={`rounded-3xl border border-slate-100 bg-white text-slate-950 shadow-sm ${className || ""}`} {...props} />
)

const Input = ({ className, ...props }: any) => (
  <input className={`flex h-14 w-full rounded-2xl border-2 border-slate-200 bg-transparent px-4 py-2 text-sm transition-colors placeholder:text-slate-400 focus-visible:outline-none focus-visible:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${className || ""}`} {...props} />
)

const ProgressBar = ({ progress }: { progress: number }) => (
  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
    <div className="h-full bg-blue-600 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
  </div>
)

// --- Types ---
type Screen = "goal-setting" | "app-layout" | "micro-sprint" | "grammar-lesson"
type Tab = "home" | "map" | "tests" | "profile"
type Country = "USA" | "UK" | "Canada" | "Australia"

// --- Main App Component ---
export default function LeapUnlock() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("goal-setting")
  const [activeTab, setActiveTab] = useState<Tab>("home")
  const [showRewardModal, setShowRewardModal] = useState(false)
  
  // User State
  const [xp, setXp] = useState(1250)
  const [streak, setStreak] = useState(14)
  const [unlockedItems, setUnlockedItems] = useState(1) 
  
  // Goal State
  const [targetCountry, setTargetCountry] = useState<Country>("USA")
  const [targetBand, setTargetBand] = useState<string>("7.0")

  const handleGoalSet = (country: Country, band: string) => {
    setTargetCountry(country)
    setTargetBand(band)
    setCurrentScreen("app-layout")
  }

  const handleTaskComplete = () => {
    setXp(prev => prev + 50)
    setUnlockedItems(prev => prev + 1)
    setShowRewardModal(true)
  }

  const handleRewardDone = () => {
    setShowRewardModal(false)
    setActiveTab("map") 
  }

  return (
    // MAIN WRAPPER: Centers app on desktop, fills screen on mobile
    <div className="flex h-[100dvh] w-full items-center justify-center bg-slate-100 text-slate-900">
      
      {/* PHONE FRAME */}
      <div className="relative flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-white shadow-2xl md:h-[95vh] md:rounded-[3rem] md:border-[8px] md:border-slate-900">
        
        {/* 1. GOAL SETTING SCREEN */}
        {currentScreen === "goal-setting" && (
            <GoalSettingScreen onContinue={handleGoalSet} />
        )}

        {/* 2. MAIN APP LAYOUT */}
        {currentScreen === "app-layout" && (
            <div className="flex h-full w-full flex-col relative">
                
                {/* CONTENT AREA 
                   If Map: Flex-1 (Takes remaining space) + Relative (Normal flow)
                   If Other: Flex-1 + Scrollable
                */}
                
                {activeTab === "map" ? (
                    <CityMapScreen country={targetCountry} unlockedCount={unlockedItems} />
                ) : (
                    <div className="flex-1 overflow-y-auto scrollbar-hide pb-24 bg-white">
                        {activeTab === "home" && (
                            <PulseCheckScreen 
                                onStartSprint={() => setCurrentScreen("micro-sprint")}
                                onStartLesson={() => setCurrentScreen("grammar-lesson")}
                                targetCountry={targetCountry}
                                streak={streak}
                            />
                        )}
                        {activeTab === "tests" && (
                            <MockTestScreen />
                        )}
                        {activeTab === "profile" && (
                            <ProfileScreen 
                                xp={xp} 
                                country={targetCountry} 
                                band={targetBand} 
                                onEdit={() => setCurrentScreen("goal-setting")}
                            />
                        )}
                    </div>
                )}
                
                {/* Floating Bottom Navigation - Always on top */}
                <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
            </div>
        )}
        
        {/* 3. FULL SCREEN OVERLAYS (Tasks) */}
        {currentScreen === "micro-sprint" && (
            <MicroSprintScreen onComplete={() => {
                setCurrentScreen("app-layout")
                handleTaskComplete()
            }} />
        )}
        
        {currentScreen === "grammar-lesson" && (
            <GrammarLessonScreen onComplete={() => {
                setCurrentScreen("app-layout")
                handleTaskComplete()
            }} />
        )}

        {showRewardModal && <RewardModal onDone={handleRewardDone} />}
      
      </div>
    </div>
  )
}

// --- Navigation ---
function BottomNav({ activeTab, onTabChange }: { activeTab: Tab, onTabChange: (t: Tab) => void }) {
  const tabs = [
    { id: "home", icon: Home, label: "Home" },
    { id: "map", icon: MapPin, label: "Map" },
    { id: "tests", icon: FileText, label: "Tests" },
    { id: "profile", icon: User, label: "Profile" },
  ]

  return (
    <div className="absolute bottom-6 left-4 right-4 z-50">
        <div className="flex items-center justify-between rounded-3xl bg-slate-900/95 px-8 py-4 shadow-2xl backdrop-blur-md">
            {tabs.map((tab) => (
            <button
                key={tab.id}
                onClick={() => onTabChange(tab.id as Tab)}
                className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${
                activeTab === tab.id ? "text-blue-400" : "text-slate-500"
                }`}
            >
                <tab.icon className={`h-6 w-6 ${activeTab === tab.id ? "fill-current" : ""}`} />
            </button>
            ))}
        </div>
    </div>
  )
}

// --- Screen 1: Goal Setting ---
function GoalSettingScreen({ onContinue }: { onContinue: (c: Country, b: string) => void }) {
  const [country, setCountry] = useState<Country>("USA")
  const [band, setBand] = useState("7.0")

  return (
    <div className="flex h-full flex-col bg-white px-6 pt-12 pb-6">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Set Your<br/>Target 🎯</h1>
        <p className="mt-2 text-lg text-slate-500">Customize your journey.</p>
      </div>

      <div className="flex-1 space-y-8 overflow-y-auto scrollbar-hide">
        <div>
          <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-slate-400">Dream Destination</label>
          <div className="grid grid-cols-2 gap-3">
            {[
                { id: "USA", name: "USA", emoji: "🇺🇸" },
                { id: "UK", name: "UK", emoji: "🇬🇧" },
                { id: "Canada", name: "Canada", emoji: "🇨🇦" },
                { id: "Australia", name: "Australia", emoji: "🇦🇺" },
            ].map((c) => (
              <button
                key={c.id}
                onClick={() => setCountry(c.id as Country)}
                className={`flex flex-col items-center justify-center gap-2 rounded-3xl border-2 p-4 transition-all ${
                  country === c.id 
                    ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100" 
                    : "border-slate-100 hover:border-blue-200"
                }`}
              >
                <span className="text-3xl">{c.emoji}</span>
                <span className="font-bold text-slate-700">{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-slate-400">Target Band</label>
          <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
            {["6.0", "6.5", "7.0", "7.5", "8.0+"].map((b) => (
              <button
                key={b}
                onClick={() => setBand(b)}
                className={`flex h-16 min-w-[70px] items-center justify-center rounded-2xl text-lg font-bold transition-all ${
                  band === b 
                    ? "bg-slate-900 text-white shadow-xl scale-105" 
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Button onClick={() => onContinue(country, band)} className="w-full py-5 text-lg">
        Begin Journey
      </Button>
    </div>
  )
}

// --- Tab: Home (Pulse Check) ---
function PulseCheckScreen({ onStartSprint, onStartLesson, targetCountry, streak }: any) {
  const [selectedTime, setSelectedTime] = useState<string | null>(null)

  return (
    <div className="flex min-h-full flex-col bg-white px-6 pt-10">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Destination: {targetCountry}</span>
          <h2 className="text-2xl font-black text-slate-900">Pulse Check</h2>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5">
          <Zap className="h-4 w-4 fill-current text-orange-500" />
          <span className="text-sm font-bold text-orange-600">{streak}</span>
        </div>
      </div>

      <div className="flex-1">
        <h1 className="mb-6 text-3xl font-bold leading-tight text-slate-900">
          How much time do<br/>you have right now?
        </h1>

        <div className="space-y-4">
          <button
            onClick={() => setSelectedTime("10")}
            className={`group relative w-full overflow-hidden rounded-[2rem] border-2 p-6 text-left transition-all duration-300 ${
              selectedTime === "10" ? "border-blue-600 bg-blue-50 shadow-blue-100" : "border-slate-100 hover:border-blue-200"
            }`}
          >
            <div className="relative z-10 flex flex-col gap-2">
               <div className="flex items-start justify-between">
                  <div className={`rounded-2xl p-3 ${selectedTime === "10" ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-600"}`}>
                    <Clock className="h-6 w-6" />
                  </div>
                  {selectedTime === "10" && <span className="rounded-full bg-blue-600 px-2 py-1 text-[10px] font-bold uppercase text-white">Selected</span>}
               </div>
              <span className="mt-2 text-xl font-bold text-slate-900">10 Minutes</span>
              <span className="text-sm font-medium text-slate-500">Quick vocab & speaking drill.</span>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setSelectedTime("30")}
              className={`w-full rounded-[2rem] border-2 p-5 text-center transition-all ${
                selectedTime === "30" ? "border-blue-600 bg-blue-50" : "border-slate-100 hover:border-blue-200"
              }`}
            >
              <Hourglass className="mx-auto mb-3 h-6 w-6 text-slate-400" />
              <span className="block text-lg font-bold text-slate-900">30 Mins</span>
            </button>

            <button
              onClick={() => setSelectedTime("60")}
              className={`w-full rounded-[2rem] border-2 p-5 text-center transition-all ${
                selectedTime === "60" ? "border-blue-600 bg-blue-50" : "border-slate-100 hover:border-blue-200"
              }`}
            >
              <FileText className="mx-auto mb-3 h-6 w-6 text-slate-400" />
              <span className="block text-lg font-bold text-slate-900">Mock Test</span>
            </button>
          </div>
        </div>
      </div>

      <div className="py-6">
        <Button
          onClick={selectedTime === "10" ? onStartSprint : onStartLesson}
          disabled={!selectedTime}
          className="w-full py-5 text-lg shadow-xl shadow-blue-600/20"
        >
          {selectedTime === "60" ? "Go to Mock Tests" : "Start Session"}
        </Button>
      </div>
    </div>
  )
}

// --- Tab: City Map (Robust Version) ---
function CityMapScreen({ country, unlockedCount }: { country: Country, unlockedCount: number }) {
  
  const getMapContent = () => {
      // Using highly reliable Unsplash Source URLs
      switch(country) {
          case "UK": return { city: "London", image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=800&auto=format&fit=crop" }
          case "Canada": return { city: "Toronto", image: "https://images.unsplash.com/photo-1517935706615-2717063c2225?q=80&w=800&auto=format&fit=crop" }
          case "Australia": return { city: "Sydney", image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?q=80&w=800&auto=format&fit=crop" }
          default: return { city: "Seattle", image: "https://images.unsplash.com/photo-1502159212845-f318834ceeed?q=80&w=800&auto=format&fit=crop" }
      }
  }

  const content = getMapContent()
  const fogIntensity = Math.max(0, 10 - (unlockedCount * 2)) 

  return (
    // FIX: Use flex-1 w-full relative to force it to fill the parent container
    // Added bg-gradient-to-b to ensure it's not "blank" even if image fails
    <div className="relative flex-1 h-full w-full overflow-hidden bg-slate-900 bg-gradient-to-b from-slate-800 to-slate-900">
      
      {/* Background Image */}
      <img 
        src={content.image} 
        className="absolute inset-0 h-full w-full object-cover opacity-80" 
        alt="City"
        onError={(e) => {
             // Fallback if image fails
             (e.target as HTMLImageElement).style.display = 'none'; 
        }}
      />

      {/* Fog Layer */}
      <div 
        className="pointer-events-none absolute inset-0 z-10 bg-slate-200/20 transition-all duration-1000 ease-in-out"
        style={{ backdropFilter: `blur(${fogIntensity}px)` }}
      />
      
      {/* UI Overlay */}
      <div className="relative z-20 flex h-full flex-col px-6 pt-16">
        <div className="text-center">
            <div className="mb-4 inline-flex items-center justify-center rounded-full border border-white/20 bg-black/40 p-3 backdrop-blur-md">
                <MapPin className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-5xl font-black tracking-tighter text-white drop-shadow-2xl">{content.city}</h1>
            <p className="mt-2 font-medium text-white/90 drop-shadow-md">
                {unlockedCount < 3 ? "Complete tasks to clear the fog." : "The view is clearing up!"}
            </p>
        </div>

        {/* Landmarks */}
        <div className="relative mt-12 h-full">
             {/* Unlocked Card */}
             <div className="absolute left-0 top-0 w-32 rotate-[-6deg] transform rounded-2xl bg-white p-2 shadow-2xl transition-transform hover:scale-110">
                <img src="https://images.unsplash.com/photo-1481437642641-2f0ae875f836?q=80&w=200" className="mb-2 h-20 w-full rounded-xl object-cover" alt="Market" />
                <div className="px-1 pb-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-green-600">Unlocked</div>
                    <div className="text-sm font-bold leading-tight text-slate-900">Central Market</div>
                </div>
             </div>

             {/* Locked Card */}
             <div className="absolute right-0 top-20 w-36 rounded-2xl border border-white/20 bg-white/10 p-3 shadow-xl backdrop-blur-md">
                <div className="mb-1 flex items-center gap-2 text-white">
                    <Coffee className="h-4 w-4" />
                    <span className="text-xs font-bold">Coffee Culture</span>
                </div>
                <div className="text-[10px] text-white/80">Unlock to discover local cafes.</div>
             </div>

             <div className="absolute bottom-48 left-8 flex flex-col items-center rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-xl">
                <Lock className="mb-2 h-6 w-6 text-white" />
                <span className="text-xs font-bold text-white">Waterfront</span>
             </div>
        </div>
      </div>
    </div>
  )
}

// --- Tab: Profile ---
function ProfileScreen({ xp, country, band, onEdit }: any) {
  return (
    <div className="flex min-h-full flex-col px-6 pt-12 pb-32">
        <div className="mb-8 flex items-center justify-between">
            <h1 className="text-3xl font-black text-slate-900">My Profile</h1>
            <Button variant="ghost" className="h-10 w-10 rounded-full p-0" onClick={onEdit}><Settings className="h-6 w-6" /></Button>
        </div>

        <Card className="mb-6 flex items-center gap-4 border-0 p-6 shadow-xl shadow-slate-200">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-3xl">😎</div>
            <div className="flex-1">
                <h2 className="text-lg font-bold text-slate-900">Student Aspirant</h2>
                <p className="text-sm text-slate-500">Level 5 • Scholar</p>
            </div>
            <div className="text-right">
                <div className="text-2xl font-black text-blue-600">{xp}</div>
                <div className="text-[10px] font-bold uppercase text-slate-400">Total XP</div>
            </div>
        </Card>

        <div className="mb-8 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">Current Targets</h3>
            <div className="grid grid-cols-2 gap-4">
                <Card className="border-0 bg-white p-4 shadow-sm">
                    <div className="mb-1 text-xs font-bold uppercase text-slate-400">Destination</div>
                    <div className="flex items-center gap-2 text-lg font-bold">
                        <MapPin className="h-5 w-5 text-blue-500" />
                        {country}
                    </div>
                </Card>
                <Card className="border-0 bg-white p-4 shadow-sm">
                    <div className="mb-1 text-xs font-bold uppercase text-slate-400">Band Score</div>
                    <div className="flex items-center gap-2 text-lg font-bold">
                        <Award className="h-5 w-5 text-purple-500" />
                        {band}
                    </div>
                </Card>
            </div>
        </div>

        <div className="flex-1">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-900">Skill Progress</h3>
            <div className="space-y-5 rounded-[2rem] bg-white p-6 shadow-sm">
                {[
                    { name: "Listening", val: 75, color: "bg-blue-500" },
                    { name: "Reading", val: 45, color: "bg-orange-500" },
                    { name: "Writing", val: 30, color: "bg-green-500" },
                    { name: "Speaking", val: 60, color: "bg-purple-500" }
                ].map(skill => (
                    <div key={skill.name}>
                        <div className="mb-2 flex justify-between text-sm font-bold">
                            <span>{skill.name}</span>
                            <span>{skill.val}%</span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                            <div className={`h-full rounded-full ${skill.color}`} style={{ width: `${skill.val}%` }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
  )
}

// --- Tab: Mock Tests ---
function MockTestScreen() {
    return (
        <div className="flex min-h-full flex-col px-6 pt-12 pb-32">
            <h1 className="mb-2 text-3xl font-black text-slate-900">Mock Tests</h1>
            <p className="mb-8 text-slate-500">Full-length practice exams.</p>
            
            <div className="space-y-4">
                {[
                    { title: "Full Mock Test #4", dur: "2h 45m", tag: "New", color: "bg-blue-600" },
                    { title: "Listening Section A", dur: "30m", tag: "Popular", color: "bg-slate-900" },
                    { title: "Reading: Academic", dur: "60m", tag: "Hard", color: "bg-slate-900" },
                ].map((test, i) => (
                    <Card key={i} className="flex overflow-hidden border-0 p-0 shadow-lg">
                        <div className={`w-2 ${test.color}`} />
                        <div className="flex-1 p-5">
                            <div className="mb-2 flex items-start justify-between">
                                <h3 className="text-lg font-bold text-slate-900">{test.title}</h3>
                                <span className="rounded bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-600">{test.tag}</span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-slate-500">
                                <div className="flex items-center gap-1"><Clock className="h-4 w-4" /> {test.dur}</div>
                                <div className="flex items-center gap-1"><BarChart3 className="h-4 w-4" /> Band 7+</div>
                            </div>
                        </div>
                        <div className="flex items-center pr-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50">
                                <ChevronRight className="h-5 w-5 text-slate-400" />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
            
            <div className="mt-8 rounded-[2rem] border border-blue-100 bg-blue-50 p-6 text-center">
                <h4 className="font-bold text-blue-900">Unlock Premium Tests</h4>
                <p className="mt-1 mb-4 text-sm text-blue-600">Get access to 20+ more mock tests with AI grading.</p>
                <Button className="w-full bg-blue-600 text-white shadow-none">View Plans</Button>
            </div>
        </div>
    )
}

// --- Task: Micro Sprint ---
function MicroSprintScreen({ onComplete }: { onComplete: () => void }) {
  const [timeLeft, setTimeLeft] = useState(299)
  const [isPlaying, setIsPlaying] = useState(true)

  useEffect(() => {
    if (!isPlaying || timeLeft <= 0) return
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000)
    return () => clearInterval(timer)
  }, [isPlaying, timeLeft])

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-white">
      <div className="flex items-center justify-between px-6 pt-12 pb-6">
        <Button variant="ghost" className="h-10 w-10 rounded-full p-0" onClick={onComplete}><X className="h-6 w-6" /></Button>
        <span className="text-lg font-bold">Micro-Sprint</span>
        <div className="w-10" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <Card className="w-full border-0 bg-blue-50 p-8 shadow-inner">
          <div className="mb-4 flex items-start justify-between">
             <h2 className="text-xl font-bold text-blue-900">Listening Drill</h2>
             <span className="rounded-full bg-green-500 px-2 py-1 text-xs font-bold text-white">Active</span>
          </div>
          <p className="leading-relaxed text-blue-800">
            Listen to the conversation about <strong>University Housing</strong>. Identify 3 key amenities mentioned.
          </p>
        </Card>

        <div className="my-16 text-center">
          <span className="font-mono text-8xl font-black tracking-tighter text-slate-900">
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
          </span>
        </div>

        <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-600 text-white shadow-2xl shadow-blue-300 transition-transform active:scale-95"
        >
            {isPlaying ? <Pause className="h-10 w-10 fill-current" /> : <Play className="ml-1 h-10 w-10 fill-current" />}
        </button>
      </div>
      <div className="p-6 pb-12"><Button onClick={onComplete} className="w-full py-6 text-xl">Complete Task</Button></div>
    </div>
  )
}

// --- Task: Grammar Lesson ---
function GrammarLessonScreen({ onComplete }: { onComplete: () => void }) {
    return (
        <div className="absolute inset-0 z-50 flex flex-col bg-white">
            <div className="flex items-center gap-4 border-b border-slate-100 bg-white px-6 pt-12 pb-4">
                 <Button variant="ghost" className="h-10 w-10 rounded-full p-0" onClick={onComplete}><ArrowLeft className="h-6 w-6" /></Button>
                 <div className="flex-1">
                     <div className="mb-1 flex justify-between text-xs font-bold text-slate-400">
                         <span>Lesson Progress</span>
                         <span className="text-blue-600">70%</span>
                     </div>
                     <ProgressBar progress={70} />
                 </div>
            </div>
            
            <div className="flex-1 space-y-8 overflow-y-auto px-6 py-8">
                <div>
                    <h2 className="mb-3 text-2xl font-bold text-slate-900">Reading: Skimming</h2>
                    <p className="leading-relaxed text-slate-600">The IELTS reading section requires speed. Learn to identify keywords without reading every single word.</p>
                </div>
                
                <div className="overflow-hidden rounded-3xl shadow-2xl">
                    <div className="relative flex h-56 items-center justify-center bg-slate-900">
                        <PlayCircle className="h-20 w-20 text-white opacity-90" />
                        <img src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=600" className="absolute inset-0 h-full w-full object-cover opacity-50" alt="Video" />
                    </div>
                    <div className="bg-slate-50 p-5">
                        <h3 className="font-bold text-slate-900">Video: The 3-Second Rule</h3>
                        <p className="mt-1 text-xs text-slate-500">4 min watch</p>
                    </div>
                </div>

                <div className="rounded-3xl border border-blue-100 bg-blue-50 p-6">
                    <h4 className="mb-2 font-bold text-blue-900">Quick Quiz</h4>
                    <p className="mb-4 text-sm text-blue-800">Which of these is NOT a skimming technique?</p>
                    <Input placeholder="Type your answer..." className="border-blue-200 bg-white" />
                </div>
            </div>
            <div className="border-t border-slate-100 bg-white p-6 pb-12"><Button onClick={onComplete} className="w-full py-6 text-lg">Finish Lesson</Button></div>
        </div>
    )
}

// --- Reward Modal ---
function RewardModal({ onDone }: { onDone: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-6 animate-in fade-in">
      <div className="w-full max-w-sm rounded-[2rem] bg-white p-6 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mb-4 inline-block animate-bounce rounded-full bg-yellow-100 p-4">
            <Award className="h-10 w-10 text-yellow-600" />
          </div>
          <h2 className="text-3xl font-black text-slate-900">Task Complete!</h2>
          <p className="mt-1 font-bold text-blue-600">+50 XP Earned</p>
        </div>

        <div className="group relative mb-6 overflow-hidden rounded-2xl shadow-lg">
          <img
            src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600"
            alt="Library"
            className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/90 to-transparent p-6">
            <div>
                 <span className="mb-2 inline-block rounded bg-blue-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">Fun Fact</span>
                 <p className="font-medium leading-snug text-white">
                  Many universities have 24/7 "Silent Zones" for exam prep.
                </p>
            </div>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3">
             <Button variant="secondary" className="w-full" onClick={() => alert("Saved!")}>
                <Bookmark className="mr-2 h-4 w-4" /> Save
              </Button>
              <Button variant="secondary" className="w-full" onClick={() => alert("Shared!")}>
                <Share2 className="mr-2 h-4 w-4" /> Share
              </Button>
        </div>
        <Button onClick={onDone} className="w-full py-5 text-lg">See My Progress</Button>
      </div>
    </div>
  )
}