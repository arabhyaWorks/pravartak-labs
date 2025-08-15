import { Geist, Geist_Mono } from "next/font/google";
import { useState, useEffect } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Custom Card Component
function Card({ children, className = "" }) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-black/[.08] dark:border-white/[.145] shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function CardHeader({ children, className = "" }) {
  return (
    <div className={`p-6 pb-3 ${className}`}>
      {children}
    </div>
  );
}

function CardTitle({ children, className = "" }) {
  return (
    <h3 className={`text-lg font-semibold text-gray-900 dark:text-gray-100 ${className}`}>
      {children}
    </h3>
  );
}

function CardContent({ children, className = "" }) {
  return (
    <div className={`p-6 pt-3 ${className}`}>
      {children}
    </div>
  );
}

// Custom Progress Component
function Progress({ value, className = "" }) {
  const percentage = Math.min(Math.max(value, 0), 100);
  
  const getColor = (val) => {
    if (val > 80) return 'bg-red-500';
    if (val > 60) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden ${className}`}>
      <div
        className={`h-full ${getColor(percentage)} transition-all duration-300 ease-out`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export default function Home() {
  const [systemInfo, setSystemInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSystemData = async () => {
    try {
      setError(null);
      const response = await fetch('/api/system');
      if (!response.ok) {
        throw new Error('Failed to fetch system data');
      }
      const data = await response.json();
      setSystemInfo(data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch system data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSystemData();
    
    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchSystemData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className={`${geistSans.className} flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-gray-100 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading system information...</p>
        </div>
      </div>
    );
  }

  if (error || !systemInfo) {
    return (
      <div className={`${geistSans.className} flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900`}>
        <div className="text-center">
          <p className="text-red-500 mb-4">Error: {error || 'No system data available'}</p>
          <button 
            onClick={fetchSystemData}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${geistSans.className} ${geistMono.className} font-sans min-h-screen bg-gray-50 dark:bg-gray-900`}>
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-black/[.08] dark:border-white/[.145] p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100 mb-2">
            Pravartak Labs
          </h1>
          <p className="text-gray-600 dark:text-gray-400 font-mono text-sm">
            Raspberry Pi 5 • System Monitor • {new Date().toLocaleString()}
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8 space-y-8">
        {/* System Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* CPU Temperature */}
          <Card>
            <CardHeader>
              <CardTitle>CPU Temperature</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                {systemInfo.cpuTemp.toFixed(1)}°C
              </div>
              <div className={`text-sm font-medium ${
                systemInfo.cpuTemp > 65 ? 'text-red-500' : 
                systemInfo.cpuTemp > 55 ? 'text-yellow-500' : 
                'text-green-500'
              }`}>
                {systemInfo.cpuTemp > 65 ? 'HOT' : systemInfo.cpuTemp > 55 ? 'WARM' : 'NORMAL'}
              </div>
            </CardContent>
          </Card>

          {/* Memory Usage */}
          <Card>
            <CardHeader>
              <CardTitle>Memory Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Used</span>
                  <span>{systemInfo.memoryUsage.used} / {systemInfo.memoryUsage.total} GB</span>
                </div>
                <Progress 
                  value={(systemInfo.memoryUsage.used / systemInfo.memoryUsage.total) * 100} 
                  className="h-3" 
                />
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {((systemInfo.memoryUsage.used / systemInfo.memoryUsage.total) * 100).toFixed(1)}% used
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Disk Usage */}
          <Card>
            <CardHeader>
              <CardTitle>Disk Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Used</span>
                  <span>{systemInfo.diskUsage.used} / {systemInfo.diskUsage.total} GB</span>
                </div>
                <Progress 
                  value={(systemInfo.diskUsage.used / systemInfo.diskUsage.total) * 100} 
                  className="h-3" 
                />
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {systemInfo.diskUsage.free} GB free
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Network */}
          <Card>
            <CardHeader>
              <CardTitle>Network</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Download</span>
                  <span className="font-mono text-green-600">{systemInfo.networkInfo.download} Mbps</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Upload</span>
                  <span className="font-mono text-blue-600">{systemInfo.networkInfo.upload} Mbps</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Information */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* System Information */}
          <Card>
            <CardHeader>
              <CardTitle>System Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {[
                  ["Hostname", systemInfo.hostname],
                  ["Platform", systemInfo.platform],
                  ["Architecture", systemInfo.arch],
                  ["Uptime", systemInfo.uptime],
                  ["Processes", systemInfo.processCount],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">{label}:</span>
                    <span className="text-gray-900 dark:text-gray-100 font-mono">{value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* CPU Usage per Core */}
          <Card>
            <CardHeader>
              <CardTitle>CPU Usage per Core</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {systemInfo.cpuUsage.map((usage, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Core {index}</span>
                      <span className="text-gray-900 dark:text-gray-100 font-mono">{usage}%</span>
                    </div>
                    <Progress value={parseFloat(usage)} className="h-2" />
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Average CPU:</span>
                  <span className="text-gray-900 dark:text-gray-100 font-mono">
                    {(systemInfo.cpuUsage.reduce((sum, usage) => sum + parseFloat(usage), 0) / systemInfo.cpuUsage.length).toFixed(1)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 items-center flex-col sm:flex-row justify-center">
          <button
            onClick={fetchSystemData}
            disabled={loading}
            className={`rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 gap-2 hover:bg-gray-700 dark:hover:bg-gray-300 font-medium text-sm h-10 px-6 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
          <a
            href="/livestream"
            className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] transition-colors flex items-center justify-center hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent font-medium text-sm h-10 px-6"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Live Stream
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black/[.08] dark:border-white/[.145] p-8 mt-16">
        <div className="max-w-7xl mx-auto flex gap-6 flex-wrap items-center justify-center text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            System Online
          </div>
          <div>Pravartak Labs • Raspberry Pi 5 Monitor</div>
          <div>Last Updated: {new Date().toLocaleTimeString()}</div>
        </div>
      </footer>
    </div>
  );
}