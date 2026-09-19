import { useState } from "react"
import URLScanner from "./components/URLScanner"
import CodeAnalyzer from "./components/CodeAnalyzer"
import CVELookup from "./components/CVELookup"

function App() {
  const [activeTab, setActiveTab] = useState("url")

  const navItems = [
    { id: "url",  label: "URL Scanner",   icon: "🌐" },
    { id: "code", label: "Code Analyzer", icon: "💻" },
    { id: "cve",  label: "CVE Lookup",    icon: "🔍" },
  ]

  return (
    <div className="flex min-h-screen bg-[#0f1117] text-white">

      {/* Sidebar */}
      <div className="w-48 min-h-screen bg-[#161b27] border-r border-[#2a2f3d] flex flex-col">

        {/* Logo */}
        <div className="p-4 border-b border-[#2a2f3d]">
          <div className="bg-[#1e2438] rounded-lg p-3">
            <p className="text-blue-400 font-bold text-sm">🛡️ ShieldAI</p>
            <p className="text-gray-500 text-xs">Security Platform</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          <p className="text-gray-600 text-xs px-2 py-2">TOOLS</p>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all flex items-center gap-2 ${
                activeTab === item.id
                  ? "bg-[#1e3a5f] text-blue-300 border-l-2 border-blue-400"
                  : "text-gray-500 hover:bg-[#1e2438] hover:text-gray-300"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#2a2f3d]">
          <p className="text-gray-600 text-xs text-center">ShieldAI v1.0</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">

        {/* Top bar */}
        <div className="bg-[#161b27] border-b border-[#2a2f3d] px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-xs">SECTION</p>
            <p className="text-white font-semibold text-base">
              {navItems.find(i => i.id === activeTab)?.label}
            </p>
          </div>
          <div className="flex items-center gap-2 bg-[#052e16] px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-green-400"></div>
            <span className="text-green-400 text-xs">Online</span>
          </div>
        </div>

        {/* Page content */}
        <div className="flex-1 p-6">
          {activeTab === "url"  && <URLScanner />}
          {activeTab === "code" && <CodeAnalyzer />}
          {activeTab === "cve"  && <CVELookup />}
        </div>

        {/* Bottom bar */}
        <div className="bg-[#161b27] border-t border-[#2a2f3d] px-6 py-2">
          <p className="text-gray-600 text-xs">
            ShieldAI v1.0 — AI-Based Vulnerability Detection and Assessment System
          </p>
        </div>

      </div>
    </div>
  )
}

export default App