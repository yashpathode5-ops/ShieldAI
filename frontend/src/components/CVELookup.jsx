import { useState } from "react"

function CVELookup() {
  const [cveId, setCveId]     = useState("")
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const handleLookup = async () => {
    if (!cveId) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/api/cve/lookup?id=${cveId}`
      )
      const data = await response.json()
      if (data.error) setError(data.error)
      else setResult(data)
    } catch {
      setError("Could not connect to backend")
    } finally {
      setLoading(false)
    }
  }

  const severityConfig = (severity) => {
    switch (severity?.toUpperCase()) {
      case "CRITICAL": return { bg: "bg-[#450a0a]", text: "text-red-400",    border: "border-red-900",    bar: "bg-red-500" }
      case "HIGH":     return { bg: "bg-[#431407]", text: "text-orange-400", border: "border-orange-900", bar: "bg-orange-500" }
      case "MEDIUM":   return { bg: "bg-[#422006]", text: "text-yellow-400", border: "border-yellow-900", bar: "bg-yellow-500" }
      case "LOW":      return { bg: "bg-[#052e16]", text: "text-green-400",  border: "border-green-900",  bar: "bg-green-500" }
      default:         return { bg: "bg-[#1e2438]", text: "text-gray-400",   border: "border-gray-700",   bar: "bg-gray-500" }
    }
  }

  return (
    <div className="max-w-3xl">

      {/* Input */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Enter CVE ID — e.g. CVE-2021-44228"
          value={cveId}
          onChange={(e) => setCveId(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLookup()}
          className="flex-1 bg-[#1e2438] border border-[#2a2f3d] rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 text-sm"
        />
        <button
          onClick={handleLookup}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg transition-all disabled:opacity-50 text-sm"
        >
          {loading ? "Looking up..." : "Lookup"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-[#450a0a] border border-red-900 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">
          ❌ {error}
        </div>
      )}

      {/* Result */}
      {result && (() => {
        const s = severityConfig(result.severity)
        return (
          <div className="bg-[#161b27] border border-[#2a2f3d] rounded-xl overflow-hidden">

            {/* Header */}
            <div className={`border-l-4 ${s.bar.replace("bg-", "border-")} p-5 border-b border-[#2a2f3d] flex items-start justify-between`}>
              <div>
                <p className="text-gray-500 text-xs mb-1">CVE ID</p>
                <h2 className="text-white font-bold text-xl">{result.cve_id}</h2>
              </div>
              <div className={`${s.bg} border ${s.border} px-3 py-1.5 rounded-lg`}>
                <p className={`${s.text} font-bold text-sm`}>{result.severity}</p>
                <p className={`${s.text} text-xs text-center`}>{result.score} / 10</p>
              </div>
            </div>

            <div className="p-5 space-y-5">

              {/* Description */}
              <div>
                <p className="text-gray-500 text-xs mb-2">DESCRIPTION</p>
                <p className="text-gray-200 text-sm leading-relaxed">{result.description}</p>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#1e2438] rounded-lg p-3">
                  <p className="text-gray-500 text-xs mb-1">Published</p>
                  <p className="text-white text-sm font-medium">{result.published?.split("T")[0]}</p>
                </div>
                <div className="bg-[#1e2438] rounded-lg p-3">
                  <p className="text-gray-500 text-xs mb-1">Last Modified</p>
                  <p className="text-white text-sm font-medium">{result.modified?.split("T")[0]}</p>
                </div>
              </div>

              {/* Affected Products */}
              {result.affected?.length > 0 && (
                <div>
                  <p className="text-gray-500 text-xs mb-2">AFFECTED PRODUCTS</p>
                  <div className="space-y-1.5">
                    {result.affected.map((item, i) => (
                      <div key={i} className="bg-[#1e2438] border border-[#2a2f3d] text-gray-300 text-xs px-3 py-2 rounded-lg font-mono">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* References */}
              {result.references?.length > 0 && (
                <div>
                  <p className="text-gray-500 text-xs mb-2">REFERENCES</p>
                  <div className="space-y-1.5">
                    {result.references.map((ref, i) => (
                      <div key={i}>
                        <a href={ref} target="_blank" rel="noopener noreferrer" className="block text-blue-400 hover:text-blue-300 text-xs underline truncate">
                          {ref}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        )
      })()}

    </div>
  )
}

export default CVELookup