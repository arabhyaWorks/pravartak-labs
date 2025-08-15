import os from "os";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

function getCpuUsage() {
  const cpus = os.cpus();
  return cpus.map((cpu) => {
    const total = Object.values(cpu.times).reduce((acc, tv) => acc + tv, 0);
    const usage = 100 - (100 * cpu.times.idle) / total;
    return usage.toFixed(1);
  });
}

async function getCpuTemp() {
  try {
    const { stdout } = await execAsync("vcgencmd measure_temp");
    // in celsius! OBVIOUSLY!
    return parseFloat(stdout.replace("temp=", "").replace("'C", ""));
  } catch (error) {
    console.warn('Could not get CPU temperature via vcgencmd, trying thermal zone:', error.message);
    try {
      // Fallback to thermal zone if vcgencmd is not available
      const { stdout } = await execAsync("cat /sys/class/thermal/thermal_zone0/temp");
      return parseInt(stdout.trim()) / 1000;
    } catch (fallbackError) {
      console.warn('Could not get CPU temperature:', fallbackError.message);
      return 45; // Fallback temperature
    }
  }
}

function bytesToGB(bytes) {
  return (bytes / (1024 * 1024 * 1024)).toFixed(2);
}

async function getDiskUsage() {
  try {
    const { stdout } = await execAsync("df -BG / | tail -1 | awk '{print $2,$3,$4}'");
    const parts = stdout.trim().split(' ');
    if (parts.length >= 3) {
      return {
        total: parseFloat(parts[0].replace('G', '')),
        used: parseFloat(parts[1].replace('G', '')),
        free: parseFloat(parts[2].replace('G', ''))
      };
    }
  } catch (error) {
    console.warn('Could not get disk info:', error.message);
  }
  return { total: 128, used: 32, free: 96 }; // Fallback
}

async function getNetworkInfo() {
  try {
    const { stdout } = await execAsync("cat /proc/net/dev | grep -E 'eth0|wlan0' | head -1");
    if (stdout.trim()) {
      const parts = stdout.trim().split(/\s+/);
      if (parts.length >= 10) {
        const rxBytes = parseInt(parts[1]) || 0;
        const txBytes = parseInt(parts[9]) || 0;
        const uptime = os.uptime();
        return {
          download: (rxBytes / 1024 / 1024 / uptime * 8).toFixed(1),
          upload: (txBytes / 1024 / 1024 / uptime * 8).toFixed(1)
        };
      }
    }
  } catch (error) {
    console.warn('Could not get network info:', error.message);
  }
  return { download: '0.0', upload: '0.0' };
}

async function getProcessCount() {
  try {
    const { stdout } = await execAsync("ps aux | wc -l");
    return parseInt(stdout.trim()) - 1; // Subtract header line
  } catch (error) {
    console.warn('Could not get process count:', error.message);
    return 150; // Fallback
  }
}

function getUptime() {
  const uptime = os.uptime();
  const days = Math.floor(uptime / 86400);
  const hours = Math.floor((uptime % 86400) / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  return `${days} days, ${hours} hours, ${minutes} minutes`;
}

async function getSystemDetails() {
  // Get CPU usage
  const cpuUsage = getCpuUsage();
  
  // Get memory info
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  
  // Get CPU temperature
  const cpuTemp = await getCpuTemp();
  
  // Get additional system info
  const diskUsage = await getDiskUsage();
  const networkInfo = await getNetworkInfo();
  const processCount = await getProcessCount();
  const uptime = getUptime();

  return {
    hostname: os.hostname(),
    platform: os.platform(),
    arch: os.arch(),
    release: os.release(),
    cpuTemp,
    cpuUsage,
    memoryUsage: {
      total: parseFloat(bytesToGB(totalMem)),
      used: parseFloat(bytesToGB(usedMem)),
      free: parseFloat(bytesToGB(freeMem)),
    },
    diskUsage,
    networkInfo,
    processCount,
    uptime,
    timestamp: new Date().toISOString(),
  };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const systemInfo = await getSystemDetails();
    
    // Set cache headers to prevent caching of real-time data
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    res.status(200).json(systemInfo);
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ 
      error: 'Failed to get system information',
      details: error.message 
    });
  }
}