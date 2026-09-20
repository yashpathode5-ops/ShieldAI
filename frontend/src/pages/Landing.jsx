import { useNavigate } from "react-router-dom"

function Landing() {
    const navigate = useNavigate()

    const features = [
      {
        icon: "🌐",
        title: "URL Scanner",
        desc: "Passively scan any website for security misconfigurations, exposed files, SSL issues and missing headers."
      },
      {
        icon: "💻",
        title: "Code Analyzer",
        desc: "Paste code, describe your system or drop entire project folders — AI finds vulnerabilities instantly."
      },
      {
        icon: "🔍",
        title: "CVE Lookup",
        desc: "Search any CVE ID and get a plain English breakdown of the vulnerability, severity and fix."
      },
      {
        icon: "📄",
        title: "PDF Reports",
        desc: "Download professional security reports with findings, OWASP mappings and remediation steps."
      },
      {
        icon: "🧠",
        title: "AI Powered",
        desc: "Gemini AI reasons about your code and system like a real security analyst — not just pattern matching."
      },
      {
        icon: "🔒",
        title: "Privacy First",
        desc: "Your raw code never reaches the AI — our preprocessor extracts only security features before analysis."
      },
    ]

    const steps = [
      { step: "01", title: "Choose a tool", desc: "Pick URL Scanner, Code Analyzer or CVE Lookup" },
      { step: "02", title: "Give your input", desc: "Enter a URL, paste code, drop files or describe your system" },
      { step: "03", title: "AI analyzes", desc: "Our pipeline preprocesses your input and runs AI security analysis" },
      { step: "04", title: "Get your report", desc: "View findings with severity ratings, exploit scenarios and fixes" },
    ]

    return (
      <div className="min-h-screen bg-[#0f1117] text-white">

        {/* Navbar */}
        <nav className="border-b border-[#2a2f3d] px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🛡️</span>
            <span className="text-white font-bold text-lg">ShieldAI</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#features" className="text-gray-400 hover:text-white text-sm transition-all">Features</a>
            <a href="#how" className="text-gray-400 hover:text-white text-sm transition-all">How it works</a>
            <button
              onClick={() => navigate('/app')}
              className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all"
            >
              Launch App →
            </button>
          </div>
        </nav>

        {/* Hero */}
        <div className="text-center px-8 py-24 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[#1e2438] border border-[#2a2f3d] px-4 py-1.5 rounded-full text-xs text-blue-400 mb-6">
            <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
            AI-Powered Cybersecurity Platform
          </div>
          <h1 className="text-5xl font-bold text-white leading-tight mb-6">
            Find vulnerabilities before
            <span className="text-blue-400"> attackers do</span>
          </h1>
          <p className="text-gray-400 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
            ShieldAI analyzes your URLs, code and system descriptions using AI to identify security vulnerabilities, map them to OWASP standards and generate professional reports.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => navigate('/app')}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-3 rounded-lg transition-all text-sm"
            >
              🚀 Launch ShieldAI Free
            </button>
            
            <a  href="#how"
              className="bg-[#1e2438] hover:bg-[#2a2f3d] text-gray-300 font-semibold px-8 py-3 rounded-lg transition-all text-sm border border-[#2a2f3d]"
            >
              See how it works
            </a>
          </div>


          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-16 max-w-lg mx-auto">
            {[
              { value: "3", label: "Security Tools" },
              { value: "10+", label: "Vulnerability Types" },
              { value: "100%", label: "Privacy First" },
            ].map((stat, i) => (
              <div key={i} className="bg-[#161b27] border border-[#2a2f3d] rounded-xl p-4">
                <p className="text-blue-400 text-2xl font-bold">{stat.value}</p>
                <p className="text-gray-500 text-xs mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div id="features" className="px-8 py-20 max-w-6xl mx-auto">
          <p className="text-blue-400 text-xs font-semibold text-center mb-2">FEATURES</p>
          <h2 className="text-3xl font-bold text-center text-white mb-12">
            Everything you need to assess security
          </h2>
          <div className="grid grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="bg-[#161b27] border border-[#2a2f3d] rounded-xl p-6 hover:border-blue-800 transition-all">
                <span className="text-3xl mb-4 block">{f.icon}</span>
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div id="how" className="px-8 py-20 max-w-4xl mx-auto">
          <p className="text-blue-400 text-xs font-semibold text-center mb-2">HOW IT WORKS</p>
          <h2 className="text-3xl font-bold text-center text-white mb-12">
            Security analysis in 4 steps
          </h2>
          <div className="space-y-4">
            {steps.map((s, i) => (
              <div key={i} className="flex items-start gap-6 bg-[#161b27] border border-[#2a2f3d] rounded-xl p-6">
                <span className="text-blue-400 font-bold text-2xl">{s.step}</span>
                <div>
                  <h3 className="text-white font-semibold mb-1">{s.title}</h3>
                  <p className="text-gray-500 text-sm">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="px-8 py-20 text-center">
          <div className="bg-[#161b27] border border-[#2a2f3d] rounded-2xl p-12 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to secure your application?
            </h2>
            <p className="text-gray-400 text-sm mb-8">
              Start scanning for free — no signup required.
            </p>
            <button
              onClick={() => navigate('/app')}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-3 rounded-lg transition-all text-sm"
            >
              🚀 Launch ShieldAI Free
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#2a2f3d] px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>🛡️</span>
            <span className="text-gray-500 text-sm">ShieldAI v1.0</span>
          </div>
          <p className="text-gray-600 text-xs">
            AI-Based Vulnerability Detection and Assessment System — For educational use only
          </p>
        </div>

      </div>
    )
}

export default Landing