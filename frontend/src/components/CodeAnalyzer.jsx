import { useState } from "react"

function CodeAnalyzer() {
  const [inputText, setInputText] = useState("")
  const [inputType, setInputType] = useState("code")
  const [result, setResult]       = useState(null)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)
  const [dragOver, setDragOver]   = useState(false)
  const [droppedFiles, setDroppedFiles] = useState([])
  const [fileError, setFileError] = useState(null)

  const SUPPORTED = ['.js','.jsx','.ts','.tsx','.py','.php','.java','.c','.cpp','.cs','.go','.rb','.html','.css','.sql','.env','.config']

const readFiles = (files) => {
    const readers = []
    const results = []
    setFileError(null)

    Array.from(files).forEach(file => {
      const ext = '.' + file.name.split('.').pop().toLowerCase()
      if (!SUPPORTED.includes(ext)) return

      const reader = new FileReader()
      readers.push(new Promise(resolve => {
        reader.onload = (e) => {
          results.push({ name: file.name, content: e.target.result })
          resolve()
        }
        reader.readAsText(file)
      }))
    })

    Promise.all(readers).then(() => {
  if (results.length === 0) {
    setFileError("No supported files found. Supported: JS, PHP, Python, Java, SQL etc.")
    return
  }
  setDroppedFiles(prev => {
    const existing = prev.map(f => f.name)
    const newFiles = results.filter(f => !existing.includes(f.name))
    const combined = [...prev, ...newFiles]
    if (combined.length > 20) {
      setFileError(`Too many files — keeping first 20.`)
      return combined.slice(0, 20)
    }
    return combined
  })
})
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const items = e.dataTransfer.items
    const files = []

    if (items) {
      Array.from(items).forEach(item => {
        if (item.kind === 'file') {
          files.push(item.getAsFile())
        }
      })
    }
    readFiles(files)
  }

  const handleFolderSelect = (e) => {
    readFiles(e.target.files)
  }

  const handleAnalyzeFiles = async () => {
    if (droppedFiles.length === 0) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch("http://127.0.0.1:5000/api/ai/analyze-files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: droppedFiles })
      })
      const data = await response.json()
      if (data.error) setError(data.error)
      else setResult(data)
    } catch {
      setError("Could not connect to backend")
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyze = async () => {
    if (!inputText) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch("http://127.0.0.1:5000/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input_text: inputText, input_type: inputType })
      })
      const data = await response.json()
      if (data.error) setError(data.error)
      else setResult(data)
    } catch {
      setError("Could not connect to backend")
    } finally {
      setLoading(false)
    }
  }

  const severityColor = (severity) => {
    switch (severity?.toUpperCase()) {
      case "CRITICAL": return "text-red-400 bg-[#450a0a] border-red-900"
      case "HIGH":     return "text-orange-400 bg-[#431407] border-orange-900"
      case "MEDIUM":   return "text-yellow-400 bg-[#422006] border-yellow-900"
      case "LOW":      return "text-green-400 bg-[#052e16] border-green-900"
      default:         return "text-gray-400 bg-[#1e2438] border-gray-700"
    }
  }

  const barColor = (severity) => {
    switch (severity?.toUpperCase()) {
      case "CRITICAL": return "border-red-500"
      case "HIGH":     return "border-orange-500"
      case "MEDIUM":   return "border-yellow-500"
      case "LOW":      return "border-green-500"
      default:         return "border-gray-500"
    }
  }

  const tips = {
    code: [
      "💡 Paste real code — the more complete it is, the better the analysis",
      "🔍 Works with PHP, Python, JavaScript, Java, SQL and more",
      "⚠️ Remove any real passwords or API keys before pasting",
      "📌 Focus on security-critical parts — login, database queries, file uploads",
    ],
    description: [
      "💡 Describe your system naturally — no technical jargon needed",
      "📋 Mention tech stack, features, user roles and data handled",
      "🔍 The more detail you give, the more vulnerabilities we can find",
      "📌 Example: 'PHP app with login, file uploads, MySQL database, admin panel'",
    ],
    files: [
      "💡 Drop your most security-critical files — auth, routes, database, config",
      "📁 Use Select Folder to upload an entire project at once",
      "⚠️ Files are preprocessed locally — only security features are sent to AI",
      "📌 Supported: JS, PHP, Python, Java, SQL, HTML, CSS, config files",
    ]
  }

  return (
    <div className="max-w-3xl">

      {/* Toggle */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setInputType("code")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            inputType === "code"
              ? "bg-blue-600 text-white"
              : "bg-[#1e2438] text-gray-400 hover:text-white"
          }`}
        >
          💻 Paste Code
        </button>
        <button
          onClick={() => setInputType("description")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            inputType === "description"
              ? "bg-blue-600 text-white"
              : "bg-[#1e2438] text-gray-400 hover:text-white"
          }`}
        >
          📝 Describe System
        </button>
        <button
          onClick={() => { setInputType("files"); setResult(null) }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            inputType === "files"
              ? "bg-blue-600 text-white"
              : "bg-[#1e2438] text-gray-400 hover:text-white"
          }`}
        >
          📁 Drop Files
        </button>
      </div>

      {/* Tips Section */}
      <div className="bg-[#161b27] border border-[#2a2f3d] rounded-xl p-4 mb-4">
        <p className="text-gray-500 text-xs mb-3">
          💬 TIPS FOR BETTER RESULTS
        </p>
        <div className="grid grid-cols-2 gap-2">
          {tips[inputType].map((tip, i) => (
            <div key={i} className="flex items-start gap-2">
              <p className="text-gray-400 text-xs leading-relaxed">{tip}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Drop Zone — only show on files tab */}
      {inputType === "files" && (
      <div className="mb-3">

    {/* Drop Area */}
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-xl p-10 text-center transition-all mb-3 ${
        dragOver
          ? "border-blue-500 bg-blue-500/10"
          : "border-[#2a2f3d] bg-[#1e2438] hover:border-blue-600"
      }`}
    >
      <p className="text-4xl mb-3">📁</p>
      <p className="text-gray-300 text-sm font-medium">
        Drag & drop your project files here
      </p>
      <p className="text-gray-600 text-xs mt-1">
        JS, PHP, Python, Java, SQL, HTML, CSS and more
      </p>
    </div>

    {/* Folder Select Button */}
    <label className="flex items-center justify-center gap-2 bg-[#1e2438] hover:bg-[#2a2f3d] border border-[#2a2f3d] text-gray-400 hover:text-white text-sm px-4 py-2.5 rounded-lg cursor-pointer transition-all mb-3">
      📂 Select Folder
      <input
        type="file"
        webkitdirectory="true"
        multiple
        onChange={handleFolderSelect}
        className="hidden"
      />
    </label>

    {/* File error */}
    {fileError && (
      <div className="bg-[#450a0a] border border-red-900 text-red-400 px-4 py-2 rounded-lg text-sm mb-3">
        ❌ {fileError}
      </div>
    )}

    {/* Dropped files list */}
    {droppedFiles.length > 0 && (
      <div className="bg-[#161b27] border border-[#2a2f3d] rounded-xl overflow-hidden mb-3">
        <div className="px-4 py-2 border-b border-[#2a2f3d] flex items-center justify-between">
          <p className="text-gray-400 text-xs">{droppedFiles.length} FILE(S) READY</p>
          <button
            onClick={() => { setDroppedFiles([]); setResult(null) }}
            className="text-gray-600 hover:text-red-400 text-xs"
          >
            Clear
          </button>
        </div>
        <div className="divide-y divide-[#2a2f3d] max-h-48 overflow-y-auto">
          {droppedFiles.map((f, i) => (
            <div key={i} className="px-4 py-2 flex items-center gap-2">
              <span className="text-blue-400 text-xs">📄</span>
              <span className="text-gray-300 text-xs font-mono">{f.name}</span>
              <span className="text-gray-600 text-xs ml-auto">
                {(f.content.length / 1024).toFixed(1)} KB
              </span>
            </div>
          ))}
        </div>
      </div>
    )}

    {/* Analyze button */}
    <button
      onClick={handleAnalyzeFiles}
      disabled={loading || droppedFiles.length === 0}
      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg transition-all disabled:opacity-50 text-sm"
    >
      {loading ? "Analyzing..." : `🔍 Analyze ${droppedFiles.length} File(s)`}
    </button>

  </div>
)}

      {/* Input */}
    {inputType !== "files" && (
      <>
      <textarea
        rows={10}
        placeholder={
          inputType === "code"
            ? "Paste your code here — PHP, Python, JavaScript, Java..."
            : "Describe your system — tech stack, features, how it works, what data it handles..."
        }
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        className="w-full bg-[#1e2438] border border-[#2a2f3d] rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 text-sm font-mono mb-3 resize-none"
      />

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg transition-all disabled:opacity-50 text-sm mb-6"
      >
        {loading ? "Analyzing..." : "🔍 Analyze for Vulnerabilities"}
      </button>
      </>
    )}

      {/* Error */}
      {error && (
        <div className="bg-[#450a0a] border border-red-900 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">
          ❌ {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">

          {/* Summary Card */}
          <div className="bg-[#161b27] border border-[#2a2f3d] rounded-xl p-5">
            <div className="flex items-start justify-between mb-3">
              <p className="text-gray-500 text-xs">ASSESSMENT SUMMARY</p>
              <div className={`px-3 py-1 rounded-lg border text-xs font-bold ${severityColor(result.risk_level)}`}>
                {result.risk_level} — {result.risk_score}/10
              </div>
            </div>
            <p className="text-gray-200 text-sm leading-relaxed">{result.summary}</p>
          </div>

          {/* Download Report Button */}
          <button
            onClick={async () => {
              const response = await fetch("http://127.0.0.1:5000/api/ai/generate-report", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...result, report_type: inputType })
              })
              const blob = await response.blob()
              const url  = window.URL.createObjectURL(blob)
              const a    = document.createElement('a')
              a.href     = url
              a.download = 'ShieldAI_Report.pdf'
              a.click()
            }}
            className="w-full bg-[#1e3a5f] hover:bg-[#1d4ed8] border border-blue-900 text-blue-300 font-semibold py-3 rounded-lg transition-all text-sm mb-4 flex items-center justify-center gap-2"
          >
            📄 Download PDF Report
          </button>

          {/* Vulnerabilities */}
          {result.vulnerabilities?.length > 0 && (
            <div>
              <p className="text-gray-500 text-xs mb-3">
                IDENTIFIED VULNERABILITIES ({result.vulnerabilities.length})
              </p>
              <div className="space-y-3">
                {result.vulnerabilities.map((vuln, i) => (
                  <div key={i} className={`bg-[#161b27] border border-[#2a2f3d] border-l-4 ${barColor(vuln.severity)} rounded-xl p-5 space-y-3`}>

                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <p className="text-white font-semibold text-sm">{vuln.name}</p>
                      <span className={`text-xs px-2 py-1 rounded border ${severityColor(vuln.severity)}`}>
                        {vuln.severity}
                      </span>
                    </div>

                    {/* Location */}
                    <div>
                      <p className="text-gray-500 text-xs mb-1">LOCATION</p>
                      <p className="text-gray-300 text-sm font-mono">{vuln.location}</p>
                    </div>

                    {/* Description */}
                    <div>
                      <p className="text-gray-500 text-xs mb-1">DESCRIPTION</p>
                      <p className="text-gray-300 text-sm">{vuln.description}</p>
                    </div>

                    {/* Exploit Scenario */}
                    <div className="bg-[#1e2438] rounded-lg p-3">
                      <p className="text-gray-500 text-xs mb-1">⚔️ EXPLOIT SCENARIO</p>
                      <p className="text-gray-300 text-sm">{vuln.exploit_scenario}</p>
                    </div>

                    {/* OWASP */}
                    <div>
                      <p className="text-gray-500 text-xs mb-1">OWASP MAPPING</p>
                      <span className="bg-[#1e3a5f] text-blue-300 text-xs px-2 py-1 rounded">
                        {vuln.owasp}
                      </span>
                    </div>

                    {/* Fix */}
                    <div className="bg-[#052e16] border border-green-900 rounded-lg p-3">
                      <p className="text-green-500 text-xs mb-1">🛡️ RECOMMENDED FIX</p>
                      <p className="text-green-300 text-sm">{vuln.fix}</p>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Secure Coding Tips */}
          {result.secure_coding_tips?.length > 0 && (
            <div className="bg-[#161b27] border border-[#2a2f3d] rounded-xl p-5">
              <p className="text-gray-500 text-xs mb-3">SECURE CODING TIPS</p>
              <div className="space-y-2">
                {result.secure_coding_tips.map((tip, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <span className="text-blue-400 text-xs mt-0.5">→</span>
                    <p className="text-gray-300 text-sm">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  )
}

export default CodeAnalyzer