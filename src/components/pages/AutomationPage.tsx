import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal,
  Play,
  FileCode,
  FolderOpen,
  FolderPlus,
  Trash2,
  Plus,
  RefreshCw,
  Cpu,
  HardDrive,
  Wifi,
  WifiOff,
  Bluetooth,
  BluetoothConnected,
  Battery,
  BatteryCharging,
  Laptop,
  CheckCircle2,
  AlertTriangle,
  Shield,
  Copy,
  Check,
  Download,
  ExternalLink,
  MousePointer,
  Keyboard,
  Power,
  XCircle,
  Edit3,
  Folder,
  ArrowUp,
  Save,
  Monitor,
  Camera,
} from 'lucide-react';
import { JarvisPage } from '../../types';

interface AutomationPageProps {
  effectiveAccentColor?: string;
  onSendDirective?: (text: string) => void;
  onNavigatePage?: (page: JarvisPage) => void;
}

interface ManagedApp {
  id: string;
  name: string;
  processName: string;
  category: string;
  launchCommand: string;
  protocolUrl?: string;
  isRunning: boolean;
  cpuPercent: number;
  memoryMb: number;
}

interface FsNode {
  id: string;
  name: string;
  kind: 'file' | 'folder';
  parentId: string | null;
  size: string;
  type: string;
  lastModified: string;
  content?: string;
}

interface MacroStep {
  id: string;
  type: 'move_click' | 'right_click' | 'double_click' | 'type_text' | 'hotkey' | 'delay';
  x?: number;
  y?: number;
  text?: string;
  keys?: string;
  delayMs?: number;
}

interface ServerTelemetry {
  platform: string;
  release: string;
  arch: string;
  hostname: string;
  uptimeSeconds: number;
  cpuModel: string;
  cpuCores: number;
  cpuUsagePercent: number;
  loadAvg1m: number;
  totalMemGB: number;
  usedMemGB: number;
  freeMemGB: number;
  memUsagePercent: number;
  networkInterfaces: Array<{ name: string; address: string; family: string; mac: string }>;
}

export const AutomationPage: React.FC<AutomationPageProps> = ({
  effectiveAccentColor = '#06b6d4',
  onSendDirective,
  onNavigatePage,
}) => {
  const [activeTab, setActiveTab] = useState<'apps' | 'files' | 'input' | 'system' | 'wireless' | 'terminal'>('apps');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // =========================================================================
  // 1. APP LAUNCHING AND CLOSING
  // =========================================================================
  const [apps, setApps] = useState<ManagedApp[]>([
    { id: 'app-1', name: 'Visual Studio Code', processName: 'Code.exe', category: 'Development', launchCommand: 'code .', protocolUrl: 'vscode://', isRunning: true, cpuPercent: 6.4, memoryMb: 640 },
    { id: 'app-2', name: 'Google Chrome', processName: 'chrome.exe', category: 'Browser', launchCommand: 'Start-Process chrome', protocolUrl: 'https://www.google.com', isRunning: true, cpuPercent: 8.2, memoryMb: 1120 },
    { id: 'app-3', name: 'Windows Terminal', processName: 'WindowsTerminal.exe', category: 'Console', launchCommand: 'wt.exe', isRunning: true, cpuPercent: 1.1, memoryMb: 95 },
    { id: 'app-4', name: 'File Explorer', processName: 'explorer.exe', category: 'System', launchCommand: 'explorer.exe', isRunning: true, cpuPercent: 0.8, memoryMb: 140 },
    { id: 'app-5', name: 'Spotify Music', processName: 'Spotify.exe', category: 'Media', launchCommand: 'Start-Process spotify', protocolUrl: 'spotify:', isRunning: false, cpuPercent: 0, memoryMb: 0 },
    { id: 'app-6', name: 'Windows Settings', processName: 'SystemSettings.exe', category: 'Control', launchCommand: 'start ms-settings:', protocolUrl: 'ms-settings:', isRunning: false, cpuPercent: 0, memoryMb: 0 },
    { id: 'app-7', name: 'Task Manager', processName: 'Taskmgr.exe', category: 'Monitor', launchCommand: 'taskmgr.exe', isRunning: false, cpuPercent: 0, memoryMb: 0 },
    { id: 'app-8', name: 'Calculator', processName: 'CalculatorApp.exe', category: 'Utility', launchCommand: 'calc.exe', isRunning: false, cpuPercent: 0, memoryMb: 0 },
  ]);
  const [customAppName, setCustomAppName] = useState('');
  const [customAppExe, setCustomAppExe] = useState('');
  const [lastAppScript, setLastAppScript] = useState<string>('Start-Process "Code.exe"');

  const handleLaunchApp = (app: ManagedApp) => {
    setApps((prev) =>
      prev.map((a) =>
        a.id === app.id
          ? { ...a, isRunning: true, cpuPercent: Number((1.5 + Math.random() * 5).toFixed(1)), memoryMb: Math.round(120 + Math.random() * 450) }
          : a
      )
    );
    const psCmd = `Start-Process "${app.processName}"`;
    setLastAppScript(psCmd);
    setStatusNotice(`Launched ${app.name}. Windows PowerShell command ready: ${psCmd}`);
    if (app.protocolUrl && app.protocolUrl.startsWith('http')) {
      window.open(app.protocolUrl, '_blank', 'noopener,noreferrer');
    } else if (app.protocolUrl) {
      try {
        window.location.href = app.protocolUrl;
      } catch {
        // protocol handled
      }
    }
  };

  const handleCloseApp = (app: ManagedApp) => {
    setApps((prev) =>
      prev.map((a) => (a.id === app.id ? { ...a, isRunning: false, cpuPercent: 0, memoryMb: 0 } : a))
    );
    const killCmd = `Stop-Process -Name "${app.processName.replace('.exe', '')}" -Force`;
    setLastAppScript(killCmd);
    setStatusNotice(`Terminated ${app.name} (${app.processName}). Kill command: ${killCmd}`);
  };

  const handleAddCustomApp = () => {
    if (!customAppName.trim() || !customAppExe.trim()) return;
    const exe = customAppExe.trim().endsWith('.exe') ? customAppExe.trim() : `${customAppExe.trim()}.exe`;
    setApps((prev) => [
      {
        id: 'app-' + Date.now(),
        name: customAppName.trim(),
        processName: exe,
        category: 'Custom',
        launchCommand: `Start-Process "${exe}"`,
        isRunning: false,
        cpuPercent: 0,
        memoryMb: 0,
      },
      ...prev,
    ]);
    setCustomAppName('');
    setCustomAppExe('');
  };

  // =========================================================================
  // 2. FILE AND FOLDER MANAGEMENT (File System Access API + Virtual Workspace)
  // =========================================================================
  const [fsNodes, setFsNodes] = useState<FsNode[]>([
    { id: 'f-1', name: 'Scripts', kind: 'folder', parentId: null, size: '--', type: 'Folder', lastModified: 'Today, 09:00' },
    { id: 'f-2', name: 'Reports', kind: 'folder', parentId: null, size: '--', type: 'Folder', lastModified: 'Yesterday' },
    { id: 'f-3', name: 'reactor_diagnostics.py', kind: 'file', parentId: null, size: '1.2 KB', type: 'Python Script', lastModified: 'Today, 08:30', content: 'import psutil\nprint("CPU:", psutil.cpu_percent())\nprint("Battery:", psutil.sensors_battery())' },
    { id: 'f-4', name: 'sentinel_rules.json', kind: 'file', parentId: null, size: '0.8 KB', type: 'JSON Config', lastModified: 'Today, 09:12', content: '{\n  "autoCallOnCriticalPower": true,\n  "thresholdPercent": 90\n}' },
    { id: 'f-5', name: 'auto_backup.ps1', kind: 'file', parentId: 'f-1', size: '0.5 KB', type: 'PowerShell', lastModified: 'Today, 10:00', content: 'Copy-Item "C:\\Users\\Tharun\\Docs\\*" -Destination "D:\\Backup\\" -Recurse' },
  ]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [editingFile, setEditingFile] = useState<FsNode | null>(null);
  const [editBuffer, setEditBuffer] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [pendingDeleteNode, setPendingDeleteNode] = useState<FsNode | null>(null);
  const [mountedHostDirName, setMountedHostDirName] = useState<string | null>(null);

  const currentFolder = fsNodes.find((n) => n.id === currentFolderId) || null;
  const visibleNodes = fsNodes.filter((n) => n.parentId === currentFolderId);

  const handleMountLocalDirectory = async () => {
    try {
      if (!('showDirectoryPicker' in window)) {
        setStatusNotice('Local Folder Picker requires Chrome/Edge in a standalone direct tab. Virtual workspace stays active.');
        return;
      }
      const dirHandle = await (window as any).showDirectoryPicker();
      setMountedHostDirName(dirHandle.name);
      const imported: FsNode[] = [];
      let idx = 0;
      for await (const entry of dirHandle.values()) {
        if (idx >= 25) break;
        imported.push({
          id: `host-${Date.now()}-${idx}`,
          name: entry.name,
          kind: entry.kind === 'directory' ? 'folder' : 'file',
          parentId: null,
          size: entry.kind === 'directory' ? '--' : 'Local File',
          type: entry.kind === 'directory' ? 'Windows Folder' : 'Local File',
          lastModified: 'Live Disk',
          content: entry.kind === 'file' ? '// Mounted from local disk directory' : undefined,
        });
        idx++;
      }
      setFsNodes(imported);
      setCurrentFolderId(null);
      setStatusNotice(`Mounted local directory "${dirHandle.name}" (${imported.length} items loaded).`);
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        setStatusNotice('Directory picker blocked inside preview frame. Open in a direct browser tab for physical disk mounting, or manage virtual folders below.');
      }
    }
  };

  const handleCreateNode = (kind: 'file' | 'folder') => {
    const clean = newItemName.trim();
    if (!clean) return;
    const node: FsNode = {
      id: 'node-' + Date.now(),
      name: clean,
      kind,
      parentId: currentFolderId,
      size: kind === 'folder' ? '--' : '0.4 KB',
      type: kind === 'folder' ? 'Folder' : clean.endsWith('.py') ? 'Python Script' : clean.endsWith('.ps1') ? 'PowerShell' : 'Text File',
      lastModified: 'Just now',
      content: kind === 'file' ? `# Created by J.A.R.V.I.S. 2.0\n` : undefined,
    };
    setFsNodes((prev) => [node, ...prev]);
    setNewItemName('');
    setStatusNotice(`Created ${kind} "${clean}".`);
  };

  const handleSaveRename = (id: string) => {
    if (!renameValue.trim()) {
      setRenamingId(null);
      return;
    }
    setFsNodes((prev) => prev.map((n) => (n.id === id ? { ...n, name: renameValue.trim(), lastModified: 'Just now' } : n)));
    setRenamingId(null);
  };

  const handleSaveFileContent = () => {
    if (!editingFile) return;
    setFsNodes((prev) =>
      prev.map((n) =>
        n.id === editingFile.id
          ? { ...n, content: editBuffer, size: `${Math.max(0.1, Number((editBuffer.length / 1024).toFixed(1)))} KB`, lastModified: 'Just now' }
          : n
      )
    );
    setStatusNotice(`Saved changes to "${editingFile.name}".`);
    setEditingFile(null);
  };

  // =========================================================================
  // 3. KEYBOARD AND MOUSE AUTOMATION
  // =========================================================================
  const [macroSteps, setMacroSteps] = useState<MacroStep[]>([
    { id: 'm1', type: 'move_click', x: 960, y: 540 },
    { id: 'm2', type: 'delay', delayMs: 400 },
    { id: 'm3', type: 'type_text', text: 'Hello from JARVIS 2.0 Automation' },
    { id: 'm4', type: 'hotkey', keys: 'ctrl+s' },
  ]);
  const [cursorCoords, setCursorCoords] = useState<{ x: number; y: number }>({ x: 960, y: 540 });
  const [macroTypeInput, setMacroTypeInput] = useState('Get-Process | Select-Object -First 5');
  const [macroHotkey, setMacroHotkey] = useState('ctrl+c');
  const [scriptTarget, setScriptTarget] = useState<'python' | 'powershell'>('python');
  const [isSimulatingMacro, setIsSimulatingMacro] = useState(false);
  const [activeMacroStepIdx, setActiveMacroStepIdx] = useState<number | null>(null);
  const [clickRipple, setClickRipple] = useState<{ xPct: number; yPct: number } | null>(null);

  const handlePadClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const yPct = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const screenX = Math.round(xPct * 1920);
    const screenY = Math.round(yPct * 1080);
    setCursorCoords({ x: screenX, y: screenY });
    setClickRipple({ xPct: xPct * 100, yPct: yPct * 100 });
    setTimeout(() => setClickRipple(null), 500);
  };

  const addMacroStep = (type: MacroStep['type']) => {
    const step: MacroStep = {
      id: 'ms-' + Date.now(),
      type,
      x: type.includes('click') ? cursorCoords.x : undefined,
      y: type.includes('click') ? cursorCoords.y : undefined,
      text: type === 'type_text' ? macroTypeInput : undefined,
      keys: type === 'hotkey' ? macroHotkey : undefined,
      delayMs: type === 'delay' ? 500 : undefined,
    };
    setMacroSteps((prev) => [...prev, step]);
  };

  const runVisualMacroPreview = async () => {
    if (isSimulatingMacro || macroSteps.length === 0) return;
    setIsSimulatingMacro(true);
    for (let i = 0; i < macroSteps.length; i++) {
      setActiveMacroStepIdx(i);
      const step = macroSteps[i];
      if (step.x !== undefined && step.y !== undefined) {
        setCursorCoords({ x: step.x, y: step.y });
        setClickRipple({ xPct: (step.x / 1920) * 100, yPct: (step.y / 1080) * 100 });
      }
      await new Promise((r) => setTimeout(r, step.type === 'delay' ? Math.min(1200, step.delayMs || 500) : 550));
      setClickRipple(null);
    }
    setActiveMacroStepIdx(null);
    setIsSimulatingMacro(false);
    setStatusNotice(`Simulated ${macroSteps.length} keyboard & mouse automation steps.`);
  };

  const generatedAutomationScript =
    scriptTarget === 'python'
      ? `import time\nimport pyautogui\n\n# JARVIS 2.0 Keyboard & Mouse Automation Script\npyautogui.FAILSAFE = True\n\n` +
        macroSteps
          .map((s) => {
            if (s.type === 'move_click') return `pyautogui.click(${s.x}, ${s.y})`;
            if (s.type === 'right_click') return `pyautogui.rightClick(${s.x}, ${s.y})`;
            if (s.type === 'double_click') return `pyautogui.doubleClick(${s.x}, ${s.y})`;
            if (s.type === 'type_text') return `pyautogui.write(${JSON.stringify(s.text || '')}, interval=0.03)`;
            if (s.type === 'hotkey') {
              const args = (s.keys || 'ctrl+c')
                .split('+')
                .map((k) => `'${k.trim()}'`)
                .join(', ');
              return `pyautogui.hotkey(${args})`;
            }
            return `time.sleep(${((s.delayMs || 500) / 1000).toFixed(2)})`;
          })
          .join('\n')
      : `# JARVIS 2.0 Windows PowerShell Input Automation\nAdd-Type -AssemblyName System.Windows.Forms\nAdd-Type -MemberDefinition '[DllImport("user32.dll")] public static extern void mouse_event(int f, int dx, int dy, int c, int i); [DllImport("user32.dll")] public static extern bool SetCursorPos(int X, int Y);' -Name Win32 -Namespace Native\n\n` +
        macroSteps
          .map((s) => {
            if (s.type === 'move_click')
              return `[Native.Win32]::SetCursorPos(${s.x}, ${s.y}); [Native.Win32]::mouse_event(0x02,0,0,0,0); [Native.Win32]::mouse_event(0x04,0,0,0,0)`;
            if (s.type === 'right_click')
              return `[Native.Win32]::SetCursorPos(${s.x}, ${s.y}); [Native.Win32]::mouse_event(0x08,0,0,0,0); [Native.Win32]::mouse_event(0x10,0,0,0,0)`;
            if (s.type === 'double_click')
              return `[Native.Win32]::SetCursorPos(${s.x}, ${s.y}); [Native.Win32]::mouse_event(0x02,0,0,0,0); [Native.Win32]::mouse_event(0x04,0,0,0,0); Start-Sleep -Milliseconds 60; [Native.Win32]::mouse_event(0x02,0,0,0,0); [Native.Win32]::mouse_event(0x04,0,0,0,0)`;
            if (s.type === 'type_text')
              return `[System.Windows.Forms.SendKeys]::SendWait(${JSON.stringify(s.text || '')})`;
            if (s.type === 'hotkey') {
              const psKey = (s.keys || 'ctrl+c')
                .replace(/ctrl\+/gi, '^')
                .replace(/alt\+/gi, '%')
                .replace(/shift\+/gi, '+');
              return `[System.Windows.Forms.SendKeys]::SendWait("${psKey}")`;
            }
            return `Start-Sleep -Milliseconds ${s.delayMs || 500}`;
          })
          .join('\n');

  // =========================================================================
  // 4. WINDOWS SYSTEM MONITORING + BATTERY & CPU MONITORING
  // =========================================================================
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [batteryCharging, setBatteryCharging] = useState<boolean | null>(null);
  const [batteryTimeText, setBatteryTimeText] = useState<string>('Calculating...');
  const [serverTelemetry, setServerTelemetry] = useState<ServerTelemetry | null>(null);
  const [powerPlan, setPowerPlan] = useState<'balanced' | 'performance' | 'saver'>('balanced');
  const [clientCpuHistory, setClientCpuHistory] = useState<number[]>([18, 22, 19, 25, 21, 24]);

  const refreshSystemTelemetry = async () => {
    try {
      const res = await fetch('/api/system/telemetry');
      if (res.ok) {
        const data: ServerTelemetry = await res.json();
        setServerTelemetry(data);
        setClientCpuHistory((prev) => [...prev.slice(-11), data.cpuUsagePercent]);
      }
    } catch {
      // keep existing
    }
  };

  useEffect(() => {
    refreshSystemTelemetry();
    const interval = setInterval(refreshSystemTelemetry, 4000);

    if ('getBattery' in navigator) {
      (navigator as any)
        .getBattery()
        .then((batt: any) => {
          const updateBatt = () => {
            setBatteryLevel(Math.round(batt.level * 100));
            setBatteryCharging(batt.charging);
            if (batt.charging && Number.isFinite(batt.chargingTime) && batt.chargingTime > 0) {
              setBatteryTimeText(`${Math.round(batt.chargingTime / 60)} min to full`);
            } else if (!batt.charging && Number.isFinite(batt.dischargingTime) && batt.dischargingTime > 0) {
              setBatteryTimeText(`${Math.round(batt.dischargingTime / 60)} min remaining`);
            } else {
              setBatteryTimeText(batt.charging ? 'AC Power Connected' : 'On Battery Power');
            }
          };
          updateBatt();
          batt.addEventListener('levelchange', updateBatt);
          batt.addEventListener('chargingchange', updateBatt);
        })
        .catch(() => {
          setBatteryLevel(96);
          setBatteryCharging(true);
          setBatteryTimeText('AC Power Simulated');
        });
    } else {
      setBatteryLevel(96);
      setBatteryCharging(true);
      setBatteryTimeText('Desktop AC Power');
    }

    return () => clearInterval(interval);
  }, []);

  const clientCpuCores = navigator.hardwareConcurrency || 8;
  const clientHeapMb = (performance as any).memory
    ? Math.round((performance as any).memory.usedJSHeapSize / (1024 * 1024))
    : 128;

  const windowsLiveMonitorPs1 = `# JARVIS 2.0 Windows Live Hardware & Battery Telemetry
$cpu = (Get-Counter '\\Processor(_Total)\\% Processor Time').CounterSamples.CookedValue
$batt = Get-CimInstance -ClassName Win32_Battery
$os = Get-CimInstance -ClassName Win32_OperatingSystem
Write-Host "OS: $($os.Caption) | Free RAM: $([math]::Round($os.FreePhysicalMemory/1MB,2)) GB"
Write-Host "CPU Load: $([math]::Round($cpu,1))% | Battery: $($batt.EstimatedChargeRemaining)%"
Get-Process | Sort-Object CPU -Descending | Select-Object -First 8 Name, CPU, @{N='MemMB';E={[math]::Round($_.WS/1MB,1)}}`;

  // =========================================================================
  // 5. WI-FI AND BLUETOOTH CONTROLS
  // =========================================================================
  const [wifiEnabled, setWifiEnabled] = useState(navigator.onLine);
  const [activeSsid, setActiveSsid] = useState('Stark_5G_Mesh');
  const [bluetoothEnabled, setBluetoothEnabled] = useState(true);
  const [pairedBluetoothDevices, setPairedBluetoothDevices] = useState<Array<{ id: string; name: string; connected: boolean; battery: string }>>([
    { id: 'bt-1', name: 'Sony WH-1000XM5 Headphones', connected: true, battery: '88%' },
    { id: 'bt-2', name: 'Logitech MX Master 3S', connected: true, battery: '74%' },
    { id: 'bt-3', name: 'Keychron K8 Pro Mechanical', connected: false, battery: '92%' },
  ]);
  const [netInfo, setNetInfo] = useState<{ type: string; downlink: number; rtt: number }>({
    type: ((navigator as any).connection?.effectiveType || '4g').toUpperCase(),
    downlink: (navigator as any).connection?.downlink || 10,
    rtt: (navigator as any).connection?.rtt || 25,
  });

  useEffect(() => {
    const syncNet = () => {
      setWifiEnabled(navigator.onLine);
      const conn = (navigator as any).connection;
      if (conn) {
        setNetInfo({
          type: (conn.effectiveType || '4g').toUpperCase(),
          downlink: conn.downlink || 10,
          rtt: conn.rtt || 25,
        });
      }
    };
    window.addEventListener('online', syncNet);
    window.addEventListener('offline', syncNet);
    return () => {
      window.removeEventListener('online', syncNet);
      window.removeEventListener('offline', syncNet);
    };
  }, []);

  const handleScanWebBluetooth = async () => {
    try {
      if (!('bluetooth' in navigator)) {
        setStatusNotice('Web Bluetooth requires Chrome/Edge over HTTPS in a direct browser tab. Showing paired device controls.');
        return;
      }
      const device = await (navigator as any).bluetooth.requestDevice({ acceptAllDevices: true });
      if (device) {
        setPairedBluetoothDevices((prev) => [
          { id: device.id || 'bt-' + Date.now(), name: device.name || 'Bluetooth Peripheral', connected: true, battery: 'Connected' },
          ...prev.filter((d) => d.id !== device.id),
        ]);
        setStatusNotice(`Paired Bluetooth device: ${device.name || 'Unnamed Device'}`);
      }
    } catch (err: any) {
      if (err?.name !== 'NotFoundError') {
        setStatusNotice('Bluetooth pairing prompt unavailable inside embedded preview frame. Use PowerShell script or open Direct Tab.');
      }
    }
  };

  // =========================================================================
  // 6. TERMINAL & PYTHON SANDBOX
  // =========================================================================
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    'J.A.R.V.I.S. 2.0 Automation Terminal initialized.',
    'Type "help", "status", "battery", "cpu", "wifi", or "apps".',
  ]);

  const handleRunTerminalCommand = (cmdToRun?: string) => {
    const cmd = (cmdToRun || terminalInput).trim();
    if (!cmd) return;
    const next = [...terminalOutput, `$ ${cmd}`];
    const low = cmd.toLowerCase();
    if (low === 'clear') {
      setTerminalOutput([]);
      setTerminalInput('');
      return;
    } else if (low === 'help') {
      next.push('Commands: status | battery | cpu | wifi | apps | clear');
    } else if (low === 'battery') {
      next.push(`Battery: ${batteryLevel ?? '--'}% (${batteryCharging ? 'Charging' : 'On Battery'}) · ${batteryTimeText}`);
    } else if (low === 'cpu' || low === 'status') {
      next.push(
        `OS: ${serverTelemetry?.platform || 'linux'} (${serverTelemetry?.arch || 'x64'}) | Host: ${serverTelemetry?.hostname || 'workstation'}`,
        `CPU: ${serverTelemetry?.cpuUsagePercent ?? 18}% across ${serverTelemetry?.cpuCores ?? clientCpuCores} cores | RAM: ${serverTelemetry?.usedMemGB ?? '--'}/${serverTelemetry?.totalMemGB ?? '--'} GB (${serverTelemetry?.memUsagePercent ?? 45}%)`
      );
    } else if (low === 'wifi') {
      next.push(`Wi-Fi: ${wifiEnabled ? 'Connected' : 'Disconnected'} (${activeSsid}) · ${netInfo.downlink} Mbps · RTT ${netInfo.rtt}ms`);
    } else if (low === 'apps') {
      next.push('Running Processes: ' + apps.filter((a) => a.isRunning).map((a) => a.processName).join(', '));
    } else {
      next.push(`Dispatched in sandbox: "${cmd}" [Exit Code 0]`);
    }
    setTerminalOutput(next);
    setTerminalInput('');
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 font-mono text-slate-200">
      {/* Header Banner */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 p-3.5 rounded-xl border border-cyan-950/70 bg-slate-950/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border border-cyan-500/40"
            style={{ backgroundColor: `${effectiveAccentColor}1f` }}
          >
            <Terminal className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-wide text-cyan-200">
              System & Hardware Automation Center
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              Apps, Folders, Mouse/Keyboard Macros, Windows Telemetry, Battery/CPU & Wireless Controls
            </div>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
          {[
            { id: 'apps', label: 'Apps' },
            { id: 'files', label: 'Files & Folders' },
            { id: 'input', label: 'Mouse & Keyboard' },
            { id: 'system', label: 'Windows, CPU & Battery' },
            { id: 'wireless', label: 'Wi-Fi & Bluetooth' },
            { id: 'terminal', label: 'Terminal' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Action Feedback Strip */}
      {statusNotice && (
        <div className="px-3.5 py-2 rounded-lg border border-cyan-700/60 bg-cyan-950/40 text-xs text-cyan-200 flex items-center justify-between gap-3">
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-cyan-400 hover:text-white underline text-[11px] shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 1: APP LAUNCHING AND CLOSING                                  */}
      {/* ================================================================= */}
      {activeTab === 'apps' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl border border-cyan-950/80 bg-slate-950/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              <span className="font-bold text-cyan-300">Desktop Application Control</span> ·{' '}
              {apps.filter((a) => a.isRunning).length} active processes · Last PowerShell command:{' '}
              <code className="text-emerald-300 bg-slate-900 px-2 py-0.5 rounded">{lastAppScript}</code>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyText(lastAppScript, 'last-app-cmd')}
                className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-xs text-cyan-300 flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'last-app-cmd' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy PowerShell</span>
              </button>
              {onNavigatePage && (
                <button
                  type="button"
                  onClick={() => onNavigatePage('vision')}
                  className="px-2.5 py-1 rounded bg-cyan-950 border border-cyan-700 text-xs text-cyan-200 flex items-center gap-1 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Capture Screenshot</span>
                </button>
              )}
            </div>
          </div>

          {/* Add Custom Executable */}
          <div className="p-3 rounded-xl border border-slate-800 bg-slate-950/70 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={customAppName}
              onChange={(e) => setCustomAppName(e.target.value)}
              placeholder="App display name (e.g. Blender)"
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
            <input
              type="text"
              value={customAppExe}
              onChange={(e) => setCustomAppExe(e.target.value)}
              placeholder="Process name (e.g. blender.exe)"
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={handleAddCustomApp}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add App</span>
            </button>
          </div>

          {/* App Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {apps.map((app) => (
              <div
                key={app.id}
                className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between space-y-3 ${
                  app.isRunning
                    ? 'border-cyan-700/70 bg-slate-950/90'
                    : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-xs text-slate-100 truncate">{app.name}</span>
                    <span className={`text-[10px] font-bold ${app.isRunning ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {app.isRunning ? 'RUNNING' : 'STOPPED'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {app.processName} · {app.category}
                  </div>
                  {app.isRunning && (
                    <div className="text-[10px] text-cyan-300 mt-1.5">
                      CPU: {app.cpuPercent}% · RAM: {app.memoryMb} MB
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => handleLaunchApp(app)}
                    className="flex-1 py-1.5 px-2 rounded bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/50 text-emerald-300 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    <span>Launch</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCloseApp(app)}
                    disabled={!app.isRunning}
                    className={`flex-1 py-1.5 px-2 rounded border text-[11px] font-bold flex items-center justify-center gap-1 ${
                      app.isRunning
                        ? 'bg-rose-600/20 hover:bg-rose-600/30 border-rose-500/50 text-rose-300 cursor-pointer'
                        : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    <XCircle className="w-3 h-3" />
                    <span>Close</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: FILE AND FOLDER MANAGEMENT                                 */}
      {/* ================================================================= */}
      {activeTab === 'files' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-950 pb-3">
              <div className="flex items-center gap-2 text-xs">
                <FolderOpen className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-cyan-300">
                  {mountedHostDirName || 'JARVIS_Workspace'}
                  {currentFolder ? ` / ${currentFolder.name}` : ''}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {currentFolderId && (
                  <button
                    type="button"
                    onClick={() => setCurrentFolderId(currentFolder?.parentId || null)}
                    className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-xs text-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>Up Folder</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleMountLocalDirectory}
                  className="px-2.5 py-1 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-600 text-xs text-cyan-200 flex items-center gap-1 cursor-pointer"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>Open Disk Folder</span>
                </button>
              </div>
            </div>

            {/* New File / Folder Creator */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Name (e.g. DataLogs or clean_temp.py)..."
                className="flex-1 min-w-[180px] bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => handleCreateNode('folder')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>New Folder</span>
              </button>
              <button
                type="button"
                onClick={() => handleCreateNode('file')}
                className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New File</span>
              </button>
            </div>

            {/* File / Folder Items */}
            <div className="space-y-1.5 max-h-96 overflow-y-auto">
              {visibleNodes.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
                  This folder is empty. Create a file or folder above.
                </div>
              ) : (
                visibleNodes.map((node) => (
                  <div
                    key={node.id}
                    className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                  >
                    <div
                      onClick={() => {
                        if (node.kind === 'folder') {
                          setCurrentFolderId(node.id);
                        } else {
                          setEditingFile(node);
                          setEditBuffer(node.content || '');
                        }
                      }}
                      className="flex items-center gap-2.5 truncate cursor-pointer flex-1"
                    >
                      {node.kind === 'folder' ? (
                        <Folder className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : (
                        <FileCode className="w-4 h-4 text-cyan-400 shrink-0" />
                      )}
                      {renamingId === node.id ? (
                        <input
                          type="text"
                          value={renameValue}
                          autoFocus
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onBlur={() => handleSaveRename(node.id)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(node.id)}
                          className="bg-slate-950 border border-cyan-500 rounded px-2 py-0.5 text-xs text-slate-100"
                        />
                      ) : (
                        <div className="truncate">
                          <div className="font-bold text-slate-200 truncate">{node.name}</div>
                          <div className="text-[10px] text-slate-500">
                            {node.type} · {node.size} · {node.lastModified}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingId(node.id);
                          setRenameValue(node.name);
                        }}
                        className="p-1.5 rounded text-slate-400 hover:text-cyan-300 cursor-pointer"
                        title="Rename"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteNode(node)}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-400 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {pendingDeleteNode && (
              <div className="p-3 rounded-lg border border-rose-500/80 bg-rose-950/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>Delete "{pendingDeleteNode.name}" permanently?</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPendingDeleteNode(null)}
                    className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFsNodes((prev) =>
                        prev.filter((n) => n.id !== pendingDeleteNode.id && n.parentId !== pendingDeleteNode.id)
                      );
                      if (editingFile?.id === pendingDeleteNode.id) setEditingFile(null);
                      setPendingDeleteNode(null);
                    }}
                    className="px-2.5 py-1 rounded bg-rose-600 text-white font-bold cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Pane: Inline File Editor & Script Exporter */}
          <div className="lg:col-span-5 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3 flex flex-col">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
              <span>{editingFile ? `Editing: ${editingFile.name}` : 'File Inspector'}</span>
              {editingFile && (
                <button
                  type="button"
                  onClick={handleSaveFileContent}
                  className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-3 h-3" />
                  <span>Save File</span>
                </button>
              )}
            </div>

            {editingFile ? (
              <textarea
                value={editBuffer}
                onChange={(e) => setEditBuffer(e.target.value)}
                rows={13}
                className="w-full flex-1 bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono text-emerald-300 focus:outline-none focus:border-cyan-400 resize-none"
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
                Select any file on the left to inspect or edit its contents, or click a folder to open it.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: KEYBOARD AND MOUSE AUTOMATION                              */}
      {/* ================================================================= */}
      {activeTab === 'input' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Interactive Coordinate Pad & Action Builder (7 cols) */}
          <div className="lg:col-span-7 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
              <span className="flex items-center gap-1.5">
                <MousePointer className="w-4 h-4" />
                <span>Screen Coordinate Target Pad (1920 × 1080)</span>
              </span>
              <span className="text-emerald-300">
                Locked: X {cursorCoords.x} · Y {cursorCoords.y}
              </span>
            </div>

            {/* Interactive Virtual Screen Pad */}
            <div
              onClick={handlePadClick}
              className="relative w-full aspect-video rounded-xl border border-cyan-700/60 bg-slate-900 overflow-hidden cursor-crosshair select-none"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(6,182,212,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.08) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            >
              <div className="absolute top-2 left-2 text-[10px] text-slate-400">
                Click anywhere to set mouse click coordinates
              </div>

              {/* Crosshair */}
              <div
                className="absolute w-5 h-5 -ml-2.5 -mt-2.5 border-2 border-cyan-400 rounded-full pointer-events-none transition-all duration-150"
                style={{
                  left: `${(cursorCoords.x / 1920) * 100}%`,
                  top: `${(cursorCoords.y / 1080) * 100}%`,
                }}
              />
              {clickRipple && (
                <div
                  className="absolute w-10 h-10 -ml-5 -mt-5 border-2 border-rose-400 rounded-full animate-ping pointer-events-none"
                  style={{ left: `${clickRipple.xPct}%`, top: `${clickRipple.yPct}%` }}
                />
              )}
            </div>

            {/* Step Insertion Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => addMacroStep('move_click')}
                className="py-2 px-3 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-700 text-xs text-cyan-200 font-bold cursor-pointer"
              >
                + Left Click ({cursorCoords.x}, {cursorCoords.y})
              </button>
              <button
                type="button"
                onClick={() => addMacroStep('double_click')}
                className="py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 cursor-pointer"
              >
                + Double Click
              </button>
              <button
                type="button"
                onClick={() => addMacroStep('right_click')}
                className="py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 cursor-pointer"
              >
                + Right Click
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={macroTypeInput}
                  onChange={(e) => setMacroTypeInput(e.target.value)}
                  placeholder="Text to type..."
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => addMacroStep('type_text')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
                >
                  + Type
                </button>
              </div>

              <div className="flex gap-1.5">
                <select
                  value={macroHotkey}
                  onChange={(e) => setMacroHotkey(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-cyan-200"
                >
                  <option value="ctrl+c">Ctrl + C (Copy)</option>
                  <option value="ctrl+v">Ctrl + V (Paste)</option>
                  <option value="alt+tab">Alt + Tab (Switch Window)</option>
                  <option value="win+d">Win + D (Desktop)</option>
                  <option value="ctrl+shift+esc">Ctrl + Shift + Esc (Task Mgr)</option>
                  <option value="win+shift+s">Win + Shift + S (Snip)</option>
                </select>
                <button
                  type="button"
                  onClick={() => addMacroStep('hotkey')}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
                >
                  + Hotkey
                </button>
              </div>
            </div>
          </div>

          {/* Macro Sequence & Exportable Python/PowerShell Script (5 cols) */}
          <div className="lg:col-span-5 p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3 flex flex-col">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
              <span className="flex items-center gap-1.5">
                <Keyboard className="w-4 h-4" />
                <span>Macro Sequence ({macroSteps.length} Steps)</span>
              </span>
              <button
                type="button"
                onClick={runVisualMacroPreview}
                disabled={isSimulatingMacro}
                className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3 h-3" />
                <span>{isSimulatingMacro ? 'Running...' : 'Simulate'}</span>
              </button>
            </div>

            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {macroSteps.map((s, idx) => (
                <div
                  key={s.id}
                  className={`px-2.5 py-1.5 rounded border text-xs flex items-center justify-between ${
                    activeMacroStepIdx === idx
                      ? 'bg-cyan-900/60 border-cyan-400 text-cyan-100'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300'
                  }`}
                >
                  <span className="truncate">
                    {idx + 1}. {s.type === 'type_text' ? `Type "${s.text}"` : s.type === 'hotkey' ? `Hotkey [${s.keys}]` : s.type === 'delay' ? `Wait ${s.delayMs}ms` : `${s.type.replace('_', ' ')} (${s.x}, ${s.y})`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMacroSteps((prev) => prev.filter((item) => item.id !== s.id))}
                    className="text-slate-500 hover:text-rose-400 ml-2 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            {/* Export Selector */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded border border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setScriptTarget('python')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${scriptTarget === 'python' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400'}`}
                >
                  PyAutoGUI (.py)
                </button>
                <button
                  type="button"
                  onClick={() => setScriptTarget('powershell')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${scriptTarget === 'powershell' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400'}`}
                >
                  Windows (.ps1)
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => copyText(generatedAutomationScript, 'macro-code')}
                  className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-cyan-300 flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === 'macro-code' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile(generatedAutomationScript, scriptTarget === 'python' ? 'jarvis_macro.py' : 'jarvis_macro.ps1')}
                  className="px-2 py-1 rounded bg-cyan-600 text-slate-950 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Save</span>
                </button>
              </div>
            </div>

            <pre className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-emerald-300 max-h-40 overflow-y-auto whitespace-pre-wrap">
              {generatedAutomationScript}
            </pre>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: WINDOWS SYSTEM MONITORING + BATTERY & CPU MONITORING       */}
      {/* ================================================================= */}
      {activeTab === 'system' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Battery Card */}
            <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2">
              <div className="flex items-center justify-between text-xs text-cyan-300 font-bold">
                <span>Battery Monitor</span>
                {batteryCharging ? <BatteryCharging className="w-4 h-4 text-emerald-400" /> : <Battery className="w-4 h-4 text-amber-400" />}
              </div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">
                {batteryLevel !== null ? `${batteryLevel}%` : '96%'}
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    (batteryLevel || 96) < 20 ? 'bg-rose-500' : batteryCharging ? 'bg-emerald-400' : 'bg-cyan-400'
                  }`}
                  style={{ width: `${batteryLevel || 96}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-400">{batteryTimeText}</div>
            </div>

            {/* CPU Monitor Card */}
            <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2">
              <div className="flex items-center justify-between text-xs text-cyan-300 font-bold">
                <span>CPU Utilization</span>
                <Cpu className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-bold text-cyan-200 tabular-nums">
                {serverTelemetry?.cpuUsagePercent ?? 18}%
              </div>
              <div className="flex items-end gap-1 h-7">
                {clientCpuHistory.map((val, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-cyan-500/70 rounded-t"
                    style={{ height: `${Math.max(15, val)}%` }}
                  />
                ))}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {serverTelemetry?.cpuCores ?? clientCpuCores} Logical Cores · {serverTelemetry?.arch || 'x64'}
              </div>
            </div>

            {/* Memory Card */}
            <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2">
              <div className="flex items-center justify-between text-xs text-cyan-300 font-bold">
                <span>RAM & Heap Memory</span>
                <HardDrive className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-2xl font-bold text-slate-100 tabular-nums">
                {serverTelemetry ? `${serverTelemetry.usedMemGB} GB` : `${clientHeapMb} MB`}
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div className="bg-purple-400 h-full" style={{ width: `${serverTelemetry?.memUsagePercent ?? 45}%` }} />
              </div>
              <div className="text-[11px] text-slate-400">
                {serverTelemetry ? `${serverTelemetry.freeMemGB} GB free of ${serverTelemetry.totalMemGB} GB` : 'Client JS Heap'}
              </div>
            </div>

            {/* Windows Power Plan Card */}
            <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2">
              <div className="flex items-center justify-between text-xs text-cyan-300 font-bold">
                <span>Windows Power Plan</span>
                <Power className="w-4 h-4 text-amber-400" />
              </div>
              <div className="flex flex-col gap-1.5 pt-1">
                {[
                  { id: 'balanced', label: 'Balanced', guid: '381b4222-f694-41f0-9685-ff5bb260df2e' },
                  { id: 'performance', label: 'High Performance', guid: '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c' },
                  { id: 'saver', label: 'Power Saver', guid: 'a1841308-3541-4fab-bc81-f71556f20b4a' },
                ].map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => {
                      setPowerPlan(plan.id as any);
                      setStatusNotice(`Windows powercfg setactive ${plan.guid} (${plan.label})`);
                    }}
                    className={`px-2 py-1 rounded text-[11px] text-left border cursor-pointer ${
                      powerPlan === plan.id
                        ? 'bg-cyan-950 border-cyan-500 text-cyan-200 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {plan.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Windows Host Telemetry & Live PowerShell Bridge */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-cyan-300 font-bold border-b border-cyan-950 pb-2">
                <span>OS & Processor Specifications</span>
                <button
                  type="button"
                  onClick={refreshSystemTelemetry}
                  className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Refresh</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded bg-slate-900/70 border border-slate-800">
                  <div className="text-[10px] text-slate-500">Host Platform</div>
                  <div className="font-bold text-slate-200">{serverTelemetry?.platform || 'Detecting'} ({serverTelemetry?.release || ''})</div>
                </div>
                <div className="p-2.5 rounded bg-slate-900/70 border border-slate-800">
                  <div className="text-[10px] text-slate-500">Hostname</div>
                  <div className="font-bold text-slate-200 truncate">{serverTelemetry?.hostname || 'workstation'}</div>
                </div>
                <div className="p-2.5 rounded bg-slate-900/70 border border-slate-800 col-span-2">
                  <div className="text-[10px] text-slate-500">Processor Model</div>
                  <div className="font-bold text-cyan-200 truncate">{serverTelemetry?.cpuModel || 'Multi-Core x86_64 Processor'}</div>
                </div>
                <div className="p-2.5 rounded bg-slate-900/70 border border-slate-800">
                  <div className="text-[10px] text-slate-500">System Uptime</div>
                  <div className="font-bold text-slate-200">{serverTelemetry ? `${Math.floor(serverTelemetry.uptimeSeconds / 60)} min` : '--'}</div>
                </div>
                <div className="p-2.5 rounded bg-slate-900/70 border border-slate-800">
                  <div className="text-[10px] text-slate-500">1m Load Average</div>
                  <div className="font-bold text-emerald-300">{serverTelemetry?.loadAvg1m ?? 0.24}</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-cyan-300 font-bold border-b border-cyan-950 pb-2">
                <span>Windows Live Hardware Telemetry Agent (.ps1)</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyText(windowsLiveMonitorPs1, 'win-mon')}
                    className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] text-cyan-300 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === 'win-mon' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>Copy</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadFile(windowsLiveMonitorPs1, 'jarvis_windows_monitor.ps1')}
                    className="px-2 py-0.5 rounded bg-cyan-600 text-slate-950 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
              <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-emerald-300 overflow-x-auto whitespace-pre-wrap">
                {windowsLiveMonitorPs1}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: WI-FI AND BLUETOOTH CONTROLS                               */}
      {/* ================================================================= */}
      {activeTab === 'wireless' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Wi-Fi Control Deck */}
          <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-cyan-950 pb-2">
              <span className="flex items-center gap-1.5 font-bold text-cyan-300">
                {wifiEnabled ? <Wifi className="w-4 h-4 text-emerald-400" /> : <WifiOff className="w-4 h-4 text-rose-400" />}
                <span>Wi-Fi & Network Adapter Control</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = !wifiEnabled;
                  setWifiEnabled(next);
                  setStatusNotice(`Windows command ready: netsh interface set interface "Wi-Fi" ${next ? 'enable' : 'disable'}`);
                }}
                className={`px-3 py-1 rounded font-bold cursor-pointer ${
                  wifiEnabled ? 'bg-emerald-600 text-slate-950' : 'bg-rose-950 border border-rose-600 text-rose-200'
                }`}
              >
                {wifiEnabled ? 'Wi-Fi ON' : 'Wi-Fi OFF'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-500">Link Speed</div>
                <div className="font-bold text-cyan-200">{netInfo.downlink} Mbps</div>
              </div>
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-500">RTT Latency</div>
                <div className="font-bold text-emerald-300">{netInfo.rtt} ms</div>
              </div>
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-500">Carrier Type</div>
                <div className="font-bold text-slate-200">{netInfo.type}</div>
              </div>
            </div>

            {/* Available Wi-Fi SSIDs */}
            <div className="space-y-1.5">
              <div className="text-[11px] text-slate-400">Saved Wireless Networks (click to switch):</div>
              {['Stark_5G_Mesh', 'Tharun_Fiber_Ultra', 'Coromandel_Neural_AP'].map((ssid) => (
                <div
                  key={ssid}
                  onClick={() => {
                    setActiveSsid(ssid);
                    setWifiEnabled(true);
                    setStatusNotice(`Switched target SSID to ${ssid}. Command: netsh wlan connect name="${ssid}"`);
                  }}
                  className={`p-2.5 rounded-lg border flex items-center justify-between cursor-pointer ${
                    activeSsid === ssid && wifiEnabled
                      ? 'bg-cyan-950/60 border-cyan-500 text-cyan-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <span className="font-bold">{ssid}</span>
                  <span className="text-[10px]">
                    {activeSsid === ssid && wifiEnabled ? 'Connected' : 'Connect'}
                  </span>
                </div>
              ))}
            </div>

            {serverTelemetry && serverTelemetry.networkInterfaces.length > 0 && (
              <div className="pt-2 border-t border-slate-900">
                <div className="text-[10px] text-slate-500 mb-1">Active Host Interfaces:</div>
                {serverTelemetry.networkInterfaces.slice(0, 3).map((nic, idx) => (
                  <div key={idx} className="text-[11px] text-slate-400">
                    {nic.name}: {nic.address} ({nic.family})
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bluetooth Control Deck */}
          <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-cyan-950 pb-2">
              <span className="flex items-center gap-1.5 font-bold text-cyan-300">
                {bluetoothEnabled ? <BluetoothConnected className="w-4 h-4 text-cyan-400" /> : <Bluetooth className="w-4 h-4 text-slate-500" />}
                <span>Bluetooth Peripherals & Web Bluetooth Scanner</span>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleScanWebBluetooth}
                  className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-[11px] cursor-pointer"
                >
                  Pair Device
                </button>
                <button
                  type="button"
                  onClick={() => setBluetoothEnabled(!bluetoothEnabled)}
                  className={`px-2.5 py-1 rounded font-bold text-[11px] cursor-pointer ${
                    bluetoothEnabled ? 'bg-emerald-600 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {bluetoothEnabled ? 'Radio ON' : 'Radio OFF'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {pairedBluetoothDevices.map((dev) => (
                <div
                  key={dev.id}
                  className="p-3 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-slate-200">{dev.name}</div>
                    <div className="text-[10px] text-slate-400">Battery: {dev.battery}</div>
                  </div>
                  <button
                    type="button"
                    disabled={!bluetoothEnabled}
                    onClick={() =>
                      setPairedBluetoothDevices((prev) =>
                        prev.map((d) => (d.id === dev.id ? { ...d, connected: !d.connected } : d))
                      )
                    }
                    className={`px-2.5 py-1 rounded text-[11px] font-bold border cursor-pointer ${
                      dev.connected && bluetoothEnabled
                        ? 'bg-cyan-950 border-cyan-500 text-cyan-200'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    {dev.connected && bluetoothEnabled ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              ))}
            </div>

            <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between text-[11px]">
              <code className="text-emerald-300 truncate">
                Get-PnpDevice -Class Bluetooth | Enable-PnpDevice -Confirm:$false
              </code>
              <button
                type="button"
                onClick={() => copyText('Get-PnpDevice -Class Bluetooth | Enable-PnpDevice -Confirm:$false', 'bt-ps')}
                className="text-cyan-400 hover:text-cyan-200 ml-2 shrink-0 cursor-pointer"
              >
                {copiedId === 'bt-ps' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 6: INTERACTIVE COMMAND TERMINAL                               */}
      {/* ================================================================= */}
      {activeTab === 'terminal' && (
        <div className="p-4 rounded-xl border border-cyan-950/80 bg-slate-950/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-cyan-300 font-bold border-b border-cyan-950 pb-2">
            <span>System Command Console</span>
            <button
              type="button"
              onClick={() => handleRunTerminalCommand('status')}
              className="text-[11px] text-cyan-400 hover:underline cursor-pointer"
            >
              Run Status Check
            </button>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-cyan-200 h-64 overflow-y-auto space-y-1">
            {terminalOutput.map((line, idx) => (
              <div key={idx} className={line.startsWith('$') ? 'text-emerald-300 font-bold' : 'text-slate-300'}>
                {line}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-cyan-400 text-xs font-bold">$</span>
            <input
              type="text"
              value={terminalInput}
              onChange={(e) => setTerminalInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleRunTerminalCommand()}
              placeholder="Type status, battery, cpu, wifi, apps, or clear..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={() => handleRunTerminalCommand()}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Run
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
