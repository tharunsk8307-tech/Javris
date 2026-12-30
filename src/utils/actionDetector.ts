/**
 * Command Parser & Action Dispatcher for JARVIS
 * Detects requests to open websites, search, play videos, play songs, navigate directly,
 * and execute laptop & OS system control directives (shutdown, restart, lock screen, battery telemetry, wake lock).
 */

import { VoiceShortcut, DEFAULT_VOICE_SHORTCUTS } from '../types';

export interface ParsedWebAction {
  type:
    | 'open_url'
    | 'play_youtube'
    | 'search_google'
    | 'play_spotify'
    | 'open_wiki'
    | 'system_control'
    | 'open_camera_3d'
    | 'tactical_time'
    | 'tactical_location'
    | 'gmail_automation'
    | 'whatsapp_automation'
    | 'emergency_call'
    | 'navigate_page';
  url?: string;
  title: string;
  category: 'video' | 'music' | 'website' | 'search' | 'system' | 'camera_3d' | 'time' | 'location' | 'gmail' | 'whatsapp' | 'emergency' | 'module';
  query?: string;
  embedUrl?: string;
  targetPage?: 'automation' | 'vision' | 'coding' | 'knowledge';
  systemAction?: 'shutdown' | 'restart' | 'sleep' | 'battery' | 'fullscreen' | 'wakelock';
  osCommands?: {
    windows: string;
    mac: string;
    linux: string;
  };
  description?: string;
  isVoiceShortcut?: boolean;
  emailDetails?: {
    to?: string;
    subject?: string;
    body?: string;
  };
  whatsappDetails?: {
    phone?: string;
    message?: string;
    directUrl?: string;
  };
  emergencyCallDetails?: {
    phoneNumber: string;
    contactName: string;
    anomalyType: string;
    message: string;
  };
}

function getOsCommandsForAction(action: string) {
  if (action === 'shutdown') {
    return {
      windows: 'shutdown /s /t 0',
      mac: 'sudo shutdown -h now',
      linux: 'sudo poweroff',
    };
  }
  if (action === 'restart') {
    return {
      windows: 'shutdown /r /t 0',
      mac: 'sudo shutdown -r now',
      linux: 'sudo reboot',
    };
  }
  if (action === 'sleep') {
    return {
      windows: 'rundll32.exe user32.dll,LockWorkStation',
      mac: 'pmset sleepnow',
      linux: 'systemctl suspend',
    };
  }
  if (action === 'battery') {
    return {
      windows: 'WMIC Path Win32_Battery Get EstimatedChargeRemaining',
      mac: 'pmset -g batt',
      linux: 'upower -i $(upower -e | grep BAT)',
    };
  }
  return undefined;
}

export function getStoredVoiceShortcuts(): VoiceShortcut[] {
  try {
    const raw = localStorage.getItem('tharun_voice_shortcuts_v1') || localStorage.getItem('stark_voice_shortcuts_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return DEFAULT_VOICE_SHORTCUTS;
}

export function detectWebAction(
  rawText: string,
  providedShortcuts?: VoiceShortcut[]
): ParsedWebAction | null {
  const text = rawText.trim();
  const lower = text.toLowerCase().replace(/^(?:jarvis|friday|charon|dhoni|vanguard|zephyr)[,.]?\s*/i, '');

  // 0. Check User's Custom Voice Shortcuts with Highest Priority
  const activeShortcuts = (providedShortcuts || getStoredVoiceShortcuts()).filter((s) => s.isEnabled);

  for (const sc of activeShortcuts) {
    const phraseLower = sc.phrase.trim().toLowerCase();
    if (!phraseLower) continue;

    // Check if input exactly matches or contains the voice trigger phrase
    if (lower === phraseLower || lower.includes(phraseLower)) {
      if (sc.actionType === 'url') {
        const fullUrl = sc.target.startsWith('http') ? sc.target : `https://${sc.target}`;
        return {
          type: 'open_url',
          url: fullUrl,
          title: sc.title || sc.phrase,
          category: 'website',
          description: `Voice Shortcut Triggered: "${sc.phrase}"`,
          isVoiceShortcut: true,
        };
      }

      if (sc.actionType === 'system') {
        const sysAction = sc.target as any;
        return {
          type: 'system_control',
          title: sc.title || `System: ${sc.target}`,
          category: 'system',
          systemAction: sysAction,
          osCommands: getOsCommandsForAction(sysAction),
          description: `Voice Shortcut Triggered: "${sc.phrase}" -> ${sc.title}`,
          isVoiceShortcut: true,
        };
      }

      if (sc.actionType === 'directive') {
        return {
          type: 'open_url',
          query: sc.target,
          title: sc.title || sc.phrase,
          category: 'system',
          description: `Voice Shortcut Directive: "${sc.phrase}"`,
          isVoiceShortcut: true,
        };
      }
    }
  }

  // 00. EMERGENCY VOICE CALL & ANOMALY SENTINEL DIRECTIVES
  // "call me", "call tharun", "emergency call", "sos", "call my phone", "alert my phone", "voice call"
  if (
    lower.includes('call me') ||
    lower.includes('call tharun') ||
    lower.includes('emergency call') ||
    lower.includes('call my phone') ||
    lower.includes('alert my phone') ||
    lower.includes('voice call') ||
    lower.includes('dial my number') ||
    lower.includes('dial phone') ||
    lower.includes('initiate emergency call') ||
    lower.includes('call sir tharun') ||
    lower.includes('how can jarvis call me') ||
    lower.includes('jarvis call me') ||
    lower.includes('emergency uplink') ||
    lower.includes('sentinel call') ||
    lower === 'sos' ||
    lower === 'emergency' ||
    lower === 'call'
  ) {
    return {
      type: 'emergency_call',
      title: 'J.A.R.V.I.S. Tactical Emergency Voice Uplink',
      category: 'emergency',
      description: 'Initiating immediate emergency voice channel and diagnostic debrief for Sir Tharun.',
      emergencyCallDetails: {
        phoneNumber: '+919876543210',
        contactName: 'Sir Tharun',
        anomalyType: 'VOICE_DIRECTIVE',
        message: 'Sir Tharun initiated priority emergency voice uplink via command interface.',
      },
    };
  }

  // A. Tactical Time, Clock, Chronometer, Date queries
  if (
    lower.includes('current time') ||
    lower.includes('what time is it') ||
    lower.includes("what's the time") ||
    lower.includes('what is the time') ||
    lower.includes('tell me the time') ||
    lower.includes('time now') ||
    lower.includes('current date') ||
    lower.includes('what day is it') ||
    lower.includes("today's date") ||
    lower.includes('todays date') ||
    lower.includes('show clock') ||
    lower.includes('open clock') ||
    lower.includes('chronometer') ||
    lower.includes('world clock') ||
    lower.includes('mission timer') ||
    lower.includes('stardate') ||
    lower.includes('zulu time') ||
    lower === 'time' ||
    lower === 'clock' ||
    lower === 'date'
  ) {
    return {
      type: 'tactical_time',
      title: 'Tactical Chronometer & Mission Clock',
      category: 'time',
      description: 'Synchronized atomic temporal telemetry node, military Zulu, and multi-timezone matrix.',
    };
  }

  // B. Tactical Location, GPS Coordinates, Navigation & Orbital Radar
  if (
    lower.includes('current location') ||
    lower.includes('what is my location') ||
    lower.includes("what's my location") ||
    lower.includes('where am i') ||
    lower.includes('where i am') ||
    lower.includes('location system') ||
    lower.includes('show location') ||
    lower.includes('open location') ||
    lower.includes('my coordinates') ||
    lower.includes('gps coordinates') ||
    lower.includes('gps location') ||
    lower.includes('tactical location') ||
    lower.includes('orbital radar') ||
    lower.includes('show map') ||
    lower.includes('open map') ||
    lower.includes('where are we') ||
    lower === 'location' ||
    lower === 'gps' ||
    lower === 'coordinates'
  ) {
    return {
      type: 'tactical_location',
      title: 'Tactical Geolocation & Orbital Radar',
      category: 'location',
      description: 'High-precision GPS fix, orbital grid coordinates, heading, altitude, and navigation matrix.',
    };
  }

  // C. Combined Communications Hub / Automation Hub Directives
  if (
    lower.includes('whatsapp and email') ||
    lower.includes('email and whatsapp') ||
    lower.includes('automation hub') ||
    lower.includes('comms hub') ||
    lower.includes('communications hub') ||
    lower.includes('access my whatsapp and email') ||
    lower.includes('automation station')
  ) {
    return {
      type: 'gmail_automation',
      title: 'Tactical Communications & Automation Hub',
      category: 'gmail',
      description: 'Authorized Google Workspace Gmail automation & WhatsApp universal dispatch station.',
    };
  }

  // D. Gmail & Email Automation Directives
  if (
    lower.includes('gmail') ||
    lower.includes('email automation') ||
    lower.includes('access my email') ||
    lower.includes('check my email') ||
    lower.includes('check email') ||
    lower.includes('read my email') ||
    lower.includes('read emails') ||
    lower.includes('open email') ||
    lower.includes('open gmail') ||
    lower.includes('send email') ||
    lower.includes('compose email') ||
    lower.includes('write email') ||
    lower.includes('inbox')
  ) {
    let to = '';
    let body = '';
    const toMatch = text.match(/(?:to|send email to)\s+([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i);
    if (toMatch) {
      to = toMatch[1];
    }
    const sayingMatch = text.match(/(?:saying|with body|message|about)\s+(.+)$/i);
    if (sayingMatch) {
      body = sayingMatch[1];
    }

    return {
      type: 'gmail_automation',
      title: 'Google Workspace Gmail Automation',
      category: 'gmail',
      description: 'Authorized Google Workspace email reading, AI drafting, and automated transmission.',
      emailDetails: {
        to,
        subject: to ? `Tactical Message from Sir Tharun` : 'Operational Briefing',
        body,
      },
    };
  }

  // E. WhatsApp Automation & Direct Message Directives
  if (
    lower.includes('whatsapp') ||
    lower.includes('access my whatsapp') ||
    lower.includes('send whatsapp') ||
    lower.includes('open whatsapp') ||
    lower.includes('whatsapp message') ||
    lower.includes('whatsapp automation')
  ) {
    let phone = '';
    let message = '';
    const phoneMatch = text.match(/(?:\+?\d[\d -]{7,}\d)/);
    if (phoneMatch) {
      phone = phoneMatch[0].replace(/[\s-]/g, '');
    }
    const msgMatch = text.match(/(?:saying|message|text|that)\s+(.+)$/i);
    if (msgMatch) {
      message = msgMatch[1];
    }

    return {
      type: 'whatsapp_automation',
      title: 'WhatsApp Automation & Relay',
      category: 'whatsapp',
      description: 'Instant WhatsApp deep-link dispatch, tactical macros, and automated contact routing.',
      whatsappDetails: {
        phone,
        message: message || 'Greetings from Sir Tharun. Tactical communication link established.',
      },
    };
  }

  // 0. Camera, Live Camera, Face Recognition, Hand Recognition, Image 3D Model, Permission & Unblock directives
  if (
    lower.includes('camera') ||
    lower.includes('webcam') ||
    lower.includes('live camera') ||
    lower.includes('camera access') ||
    lower.includes('live camera access') ||
    lower.includes('permission denied') ||
    lower.includes('camera access was blocked') ||
    lower.includes('camera was blocked') ||
    lower.includes('camera blocked') ||
    lower.includes('unblock camera') ||
    lower.includes('fix camera') ||
    lower.includes('retry live camera') ||
    lower.includes('solve the problem') ||
    lower.includes('open camera') ||
    lower.includes('start camera') ||
    lower.includes('turn on camera') ||
    lower.includes('video feed') ||
    lower.includes('optical feed') ||
    lower.includes('face recognition') ||
    lower.includes('hand recognition') ||
    lower.includes('recognize face') ||
    lower.includes('recognize hand') ||
    lower.includes('3d model') ||
    lower.includes('convert to 3d') ||
    lower.includes('3d hologram') ||
    lower.includes('optical scanner') ||
    lower.includes('upload photo') ||
    lower.includes('scan photo')
  ) {
    const isPermissionIssue =
      lower.includes('permission') ||
      lower.includes('blocked') ||
      lower.includes('solve the problem') ||
      lower.includes('retry') ||
      lower.includes('allow');

    return {
      type: 'open_camera_3d',
      title: isPermissionIssue
        ? 'Camera Permission Resolver & Optical Telemetry'
        : 'Tharun Optical Scanner & 3D Model Converter',
      category: 'camera_3d',
      description: isPermissionIssue
        ? 'Resolving browser camera permission block: activating Neural Optical Sensor and standalone tab launcher.'
        : 'Engaging live camera access with real-time biometric face detection, hand gesture tracking, and 3D hologram generation.',
    };
  }

  // 1. Laptop & OS System Directives: Shutdown, Restart, Sleep/Lock, Battery
  // Shutdown Laptop
  if (
    lower.includes('shutdown') ||
    lower.includes('shut down') ||
    lower.includes('power off') ||
    lower.includes('turn off my laptop') ||
    lower.includes('power off laptop') ||
    lower.includes('turn off computer') ||
    lower.includes('power down laptop') ||
    lower.includes('close laptop') ||
    lower.includes('kill system') ||
    lower.includes('halt laptop')
  ) {
    return {
      type: 'system_control',
      title: 'Initiate Laptop System Shutdown',
      category: 'system',
      systemAction: 'shutdown',
      osCommands: {
        windows: 'shutdown /s /t 0',
        mac: 'sudo shutdown -h now',
        linux: 'sudo poweroff',
      },
      description: 'Web applications run in an isolated sandbox. Use the one-click copy terminal command or script below to trigger native hardware shutdown.',
    };
  }

  // Restart / Reboot Laptop
  if (
    lower.includes('restart laptop') ||
    lower.includes('reboot laptop') ||
    lower.includes('restart my computer') ||
    lower.includes('reboot computer') ||
    lower === 'restart' ||
    lower === 'reboot'
  ) {
    return {
      type: 'system_control',
      title: 'Laptop System Reboot',
      category: 'system',
      systemAction: 'restart',
      osCommands: {
        windows: 'shutdown /r /t 0',
        mac: 'sudo shutdown -r now',
        linux: 'sudo reboot',
      },
      description: 'Native reboot command prepared for your operating system terminal.',
    };
  }

  // Sleep / Lock Laptop Screen
  if (
    lower.includes('lock laptop') ||
    lower.includes('lock my screen') ||
    lower.includes('lock screen') ||
    lower.includes('sleep laptop') ||
    lower.includes('put laptop to sleep')
  ) {
    return {
      type: 'system_control',
      title: 'Lock Laptop & Sleep Protocol',
      category: 'system',
      systemAction: 'sleep',
      osCommands: {
        windows: 'rundll32.exe user32.dll,LockWorkStation',
        mac: 'pmset sleepnow',
        linux: 'systemctl suspend',
      },
      description: 'Instant lock sequence prepared for your machine.',
    };
  }

  // Laptop Battery Diagnostics
  if (
    lower.includes('battery') ||
    lower.includes('power status') ||
    lower.includes('check battery') ||
    lower.includes('battery percentage') ||
    lower.includes('charge level')
  ) {
    return {
      type: 'system_control',
      title: 'Laptop Battery Diagnostics Telemetry',
      category: 'system',
      systemAction: 'battery',
      osCommands: {
        windows: 'WMIC Path Win32_Battery Get EstimatedChargeRemaining',
        mac: 'pmset -g batt',
        linux: 'upower -i $(upower -e | grep BAT)',
      },
      description: 'Accessing real-time laptop battery API telemetry.',
    };
  }

  // Fullscreen / HUD Maximizer
  if (
    lower.includes('fullscreen') ||
    lower.includes('maximize screen') ||
    lower.includes('full screen')
  ) {
    return {
      type: 'system_control',
      title: 'Laptop Fullscreen HUD Mode',
      category: 'system',
      systemAction: 'fullscreen',
      description: 'Toggle fullscreen tactical interface on your laptop monitor.',
    };
  }

  // Prevent Sleep / Keep Screen Awake
  if (
    lower.includes('keep screen awake') ||
    lower.includes('wake lock') ||
    lower.includes('prevent sleep') ||
    lower.includes('dont sleep')
  ) {
    return {
      type: 'system_control',
      title: 'Screen Wake Lock Protocol',
      category: 'system',
      systemAction: 'wakelock',
      description: 'Prevents your laptop screen from dimming or falling asleep.',
    };
  }

  // 1b. Desktop Capabilities Routing (Screenshot/Screen AI, App Launcher/Files/Input/Wi-Fi/Bluetooth/CPU, Voice Coding/Error Detection)
  if (
    lower.includes('screenshot') ||
    lower.includes('screen capture') ||
    lower.includes('capture screen') ||
    lower.includes('screen understanding') ||
    lower.includes('analyze screen') ||
    lower.includes('understand screen') ||
    lower.includes('read screen')
  ) {
    return {
      type: 'navigate_page',
      targetPage: 'vision',
      title: 'Vision & Screen Understanding Studio',
      category: 'module',
      description: 'Opening Screen Capture & AI Screen Understanding telemetry.',
    };
  }

  if (
    lower.includes('voice coding') ||
    lower.includes('voice-controlled coding') ||
    lower.includes('write code by voice') ||
    lower.includes('automatic error detection') ||
    lower.includes('detect errors') ||
    lower.includes('scan for bugs') ||
    lower.includes('open coding') ||
    lower.includes('coding assistant') ||
    lower.includes('explain code') ||
    lower.includes('code review') ||
    lower.includes('unit test') ||
    lower.includes('project structure') ||
    lower.includes('github assistant') ||
    lower.includes('github repo') ||
    lower.includes('terminal command') ||
    lower.includes('sql query') ||
    lower.includes('api test') ||
    lower.includes('website generator') ||
    lower.includes('generate website') ||
    lower.includes('ai application generator') ||
    lower.includes('ai app generator')
  ) {
    return {
      type: 'navigate_page',
      targetPage: 'coding',
      title: 'J.A.R.V.I.S. AI Coding & Engineering Studio',
      category: 'module',
      description: 'Opening Polyglot Code Studio, Project & Website Builders, GitHub/Terminal, SQL, and API Testing.',
    };
  }

  if (
    lower.includes('wifi') ||
    lower.includes('wi-fi') ||
    lower.includes('bluetooth') ||
    lower.includes('cpu monitor') ||
    lower.includes('windows monitor') ||
    lower.includes('system monitor') ||
    lower.includes('file manager') ||
    lower.includes('folder management') ||
    lower.includes('app launcher') ||
    lower.includes('launch app') ||
    lower.includes('close app') ||
    lower.includes('mouse automation') ||
    lower.includes('keyboard automation') ||
    lower.includes('pyautogui') ||
    lower.includes('open automation')
  ) {
    return {
      type: 'navigate_page',
      targetPage: 'automation',
      title: 'Windows OS & Hardware Automation Deck',
      category: 'module',
      description: 'Opening Apps, File Manager, Input Automation, CPU/Battery, and Wi-Fi/Bluetooth controls.',
    };
  }

  if (
    lower.includes('personal tutor') ||
    lower.includes('math solver') ||
    lower.includes('mathematical problem') ||
    lower.includes('quiz generator') ||
    lower.includes('generate quiz') ||
    lower.includes('exam prep') ||
    lower.includes('learning roadmap') ||
    lower.includes('coding lesson') ||
    lower.includes('pdf reader') ||
    lower.includes('docx reader') ||
    lower.includes('youtube summary') ||
    lower.includes('youtube lecture') ||
    lower.includes('generate notes') ||
    lower.includes('research paper') ||
    lower.includes('meeting transcript') ||
    lower.includes('meeting summary') ||
    lower.includes('action items') ||
    lower.includes('document generation') ||
    lower.includes('excel analysis') ||
    lower.includes('excel data') ||
    lower.includes('powerpoint') ||
    lower.includes('file search') ||
    lower.includes('smart notification') ||
    lower.includes('productivity report')
  ) {
    return {
      type: 'navigate_page',
      targetPage: 'knowledge',
      title: 'Knowledge, Learning & Office Productivity Suite',
      category: 'module',
      description: 'Opening Personal Tutor, PDF/DOCX/YouTube Reader, Meetings, Smart Notifications & Office Suite.',
    };
  }

  // 2. Play song / play music
  const playSongMatch = lower.match(/(?:play\s+(?:the\s+)?(?:song|music|track)\s+|(?:play\s+))(.*)/i);
  const isMusicRequest =
    lower.includes('song') ||
    lower.includes('music') ||
    lower.includes('spotify') ||
    lower.startsWith('play ');

  if (isMusicRequest && playSongMatch && playSongMatch[1]) {
    let query = playSongMatch[1].replace(/on (youtube|spotify|google)/i, '').trim();
    query = query.replace(/[?.!]+$/, '').trim();

    if (query && !query.startsWith('with ') && query !== 'diagnostics') {
      const encoded = encodeURIComponent(query);
      return {
        type: 'play_youtube',
        url: `https://www.youtube.com/results?search_query=${encoded}`,
        title: `Playing "${query}" on YouTube`,
        category: 'music',
        query,
      };
    }
  }

  // 3. Play video / watch video
  const videoMatch = lower.match(/(?:watch|play\s+video)\s+(.*)/i);
  if (videoMatch && videoMatch[1]) {
    let query = videoMatch[1].replace(/on youtube/i, '').replace(/[?.!]+$/, '').trim();
    const encoded = encodeURIComponent(query);
    return {
      type: 'play_youtube',
      url: `https://www.youtube.com/results?search_query=${encoded}`,
      title: `Playing video "${query}" on YouTube`,
      category: 'video',
      query,
    };
  }

  // 4. Direct website opening: "open youtube", "open google", "open github", "open reddit", "go to wikipedia"
  const openMatch = lower.match(/(?:open|launch|navigate to|go to)\s+([a-zA-Z0-9.-]+\.?[a-zA-Z0-9.-]*)(?:\s+(?:website|com|page))?/i);
  
  if (openMatch && openMatch[1]) {
    let target = openMatch[1].replace(/[?.!]+$/, '').trim().toLowerCase();

    const sites: Record<string, { url: string; title: string; category: 'website' | 'video' | 'music' }> = {
      youtube: { url: 'https://www.youtube.com', title: 'YouTube', category: 'video' },
      'youtube.com': { url: 'https://www.youtube.com', title: 'YouTube', category: 'video' },
      google: { url: 'https://www.google.com', title: 'Google', category: 'website' },
      'google.com': { url: 'https://www.google.com', title: 'Google', category: 'website' },
      spotify: { url: 'https://open.spotify.com', title: 'Spotify Web Player', category: 'music' },
      'spotify.com': { url: 'https://open.spotify.com', title: 'Spotify', category: 'music' },
      github: { url: 'https://github.com', title: 'GitHub', category: 'website' },
      'github.com': { url: 'https://github.com', title: 'GitHub', category: 'website' },
      reddit: { url: 'https://www.reddit.com', title: 'Reddit', category: 'website' },
      'reddit.com': { url: 'https://www.reddit.com', title: 'Reddit', category: 'website' },
      wikipedia: { url: 'https://www.wikipedia.org', title: 'Wikipedia', category: 'website' },
      'wikipedia.org': { url: 'https://www.wikipedia.org', title: 'Wikipedia', category: 'website' },
      twitter: { url: 'https://x.com', title: 'X (Twitter)', category: 'website' },
      x: { url: 'https://x.com', title: 'X', category: 'website' },
      netflix: { url: 'https://www.netflix.com', title: 'Netflix', category: 'video' },
      soundcloud: { url: 'https://soundcloud.com', title: 'SoundCloud', category: 'music' },
      chatgpt: { url: 'https://chatgpt.com', title: 'ChatGPT', category: 'website' },
    };

    if (sites[target]) {
      return {
        type: 'open_url',
        url: sites[target].url,
        title: sites[target].title,
        category: sites[target].category,
      };
    }

    if (target.includes('.')) {
      const fullUrl = target.startsWith('http') ? target : `https://${target}`;
      return {
        type: 'open_url',
        url: fullUrl,
        title: target,
        category: 'website',
      };
    }
  }

  // 5. Explicit URL in text
  const urlMatch = text.match(/(https?:\/\/[^\s]+|www\.[a-zA-Z0-9.-]+\.[a-z]{2,})/i);
  if (urlMatch) {
    const rawUrl = urlMatch[0];
    const fullUrl = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
    return {
      type: 'open_url',
      url: fullUrl,
      title: rawUrl,
      category: 'website',
    };
  }

  // 6. Search request
  const searchMatch = lower.match(/(?:search(?:\s+for)?|google)\s+(.*)/i);
  if (searchMatch && searchMatch[1]) {
    const query = searchMatch[1].replace(/[?.!]+$/, '').trim();
    if (query) {
      return {
        type: 'search_google',
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        title: `Search: "${query}"`,
        category: 'search',
        query,
      };
    }
  }

  return null;
}
