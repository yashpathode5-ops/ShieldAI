import { useState } from "react"

function URLScanner() {
  const [url, setUrl]         = useState("")
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const handleScan = async () => {
    if (!url) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch("http://127.0.0.1:5000/api/scanner/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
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

  const headerStatus = (value) => {
    if (value === "Missing") return "text-red-400"
    return "text-green-400"
  }

  const headerExplainer = {
    'X-Frame-Options':            "Prevents your site from being embedded in other sites — protects against clickjacking attacks",
    'X-XSS-Protection':           "Tells the browser to block pages when it detects cross-site scripting attacks",
    'Content-Security-Policy':    "Controls which resources the browser is allowed to load — prevents XSS and data injection",
    'Strict-Transport-Security':  "Forces browsers to always use HTTPS — prevents downgrade attacks",
    'X-Content-Type-Options':     "Stops browsers from guessing file types — prevents MIME type confusion attacks",
    'Referrer-Policy':            "Controls how much information is shared when navigating to another site",
  }

  const pathExplainer = {
    '/robots.txt':   "A file that tells search engines which pages to index — can reveal hidden paths to attackers",
    '/sitemap.xml':  "Lists all pages on the site — can expose private or admin URLs",
    '/.env':         "Contains sensitive config like API keys and passwords — should never be publicly accessible",
    '/admin':        "Admin control panel — if accessible, attackers can attempt to brute force login",
    '/login':        "Login page — exposure alone isn't dangerous but confirms authentication exists",
    '/phpinfo.php':  "Reveals detailed server configuration — goldmine for attackers to plan exploits",
  }

  return (
    <div className="max-w-3xl">

      {/* Input */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Enter URL — e.g. https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleScan()}
          className="flex-1 bg-[#1e2438] border border-[#2a2f3d] rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 text-sm"
        />
        <button
          onClick={handleScan}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-lg transition-all disabled:opacity-50 text-sm"
        >
          {loading ? "Scanning..." : "Scan URL"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-[#450a0a] border border-red-900 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">
          ❌ {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">

          {/* Status Cards */}
          <div className="grid grid-cols-3 gap-4">

            {/* HTTPS */}
            <div className="bg-[#1e2438] border border-[#2a2f3d] rounded-xl p-4">
              <p className="text-gray-500 text-xs mb-2">HTTPS</p>
              {result.uses_https ? (
                <p className="text-green-400 font-semibold text-sm">✅ Secure</p>
              ) : (
                <p className="text-red-400 font-semibold text-sm">❌ Not Secure</p>
              )}
            </div>

            {/* SSL */}
            <div className="bg-[#1e2438] border border-[#2a2f3d] rounded-xl p-4">
              <p className="text-gray-500 text-xs mb-2">SSL CERTIFICATE</p>
              {result.ssl?.valid ? (
                <>
                  <p className="text-green-400 font-semibold text-sm">✅ Valid</p>
                  <p className="text-gray-500 text-xs mt-1">Expires {result.ssl.expires}</p>
                </>
              ) : (
                <p className="text-red-400 font-semibold text-sm">❌ Invalid</p>
              )}
            </div>

            {/* Status Code */}
            <div className="bg-[#1e2438] border border-[#2a2f3d] rounded-xl p-4">
              <p className="text-gray-500 text-xs mb-2">STATUS CODE</p>
              <p className={`font-semibold text-sm ${result.status_code === 200 ? "text-green-400" : "text-yellow-400"}`}>
                {result.status_code}
              </p>
            </div>

          </div>

          {/* Security Headers */}
          {result.headers && (
            <div className="bg-[#161b27] border border-[#2a2f3d] rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-[#2a2f3d]">
              <p className="text-gray-400 text-sm font-medium">Security Headers</p>
              <p className="text-gray-600 text-xs mt-1">
                ⓘ Large sites using CDNs (Cloudflare, CloudFront) may show headers as missing — this is a CDN limitation, not necessarily a vulnerability.
              </p>
            </div>
              <div className="divide-y divide-[#2a2f3d]">
                {Object.entries(result.headers).map(([key, value]) => (
                  <div key={key} className="px-5 py-3 border-b border-[#1a1f2e] last:border-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-gray-300 text-sm">{key}</p>
                      <p className={`text-xs font-mono ${headerStatus(value)}`}>
                        {value === "Missing" ? "❌ Missing" : "✅ Present"}
                      </p>
                    </div>
                    <p className="text-gray-600 text-xs">{headerExplainer[key]}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Exposed Files */}
          {result.exposed_files && (
            <div className="bg-[#161b27] border border-[#2a2f3d] rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-[#2a2f3d]">
                <p className="text-gray-400 text-sm font-medium">Exposed Paths</p>
              </div>
              <div className="divide-y divide-[#2a2f3d]">
                {Object.entries(result.exposed_files).map(([path, info]) => (
                <div key={path} className="px-5 py-3 border-b border-[#1a1f2e] last:border-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-gray-300 text-sm font-mono">{path}</p>
                    <p className={`text-xs ${info.found ? "text-red-400" : "text-gray-600"}`}>
                      {info.found ? `❌ Exposed (${info.status})` : "✅ Not found"}
                    </p>
                  </div>
                  <p className="text-gray-600 text-xs">{pathExplainer[path]}</p>
                </div>
              ))}
              </div>
            </div>
          )}

          {/* Technologies */}
          {result.technologies && Object.keys(result.technologies).length > 0 && (
            <div className="bg-[#161b27] border border-[#2a2f3d] rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-[#2a2f3d]">
                <p className="text-gray-400 text-sm font-medium">Detected Technologies</p>
              </div>
              <div className="px-5 py-4 flex flex-wrap gap-2">
                {Object.entries(result.technologies).map(([category, techs]) =>
                  Array.isArray(techs) && techs.map((tech, i) => (
                    <span key={`${category}-${i}`} className="bg-[#1e3a5f] text-blue-300 text-xs px-3 py-1 rounded-full">
                      {tech}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}

          {/* DNS Records */}
          {result.dns && (
            <div className="bg-[#161b27] border border-[#2a2f3d] rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-[#2a2f3d]">
                <p className="text-gray-400 text-sm font-medium">DNS Records</p>
              </div>
              <div className="divide-y divide-[#2a2f3d]">
                {Object.entries(result.dns).map(([type, records]) =>
                  Array.isArray(records) && records.length > 0 && (
                    <div key={type} className="px-5 py-3">
                      <p className="text-blue-400 text-xs font-mono mb-1">{type}</p>
                      {records.map((r, i) => (
                        <p key={i} className="text-gray-400 text-xs font-mono">{r}</p>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  )
}

export default URLScanner