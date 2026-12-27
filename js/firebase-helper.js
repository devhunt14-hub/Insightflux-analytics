// Firebase Dynamic Connection Helper for InsightFlux Analytics
(function() {
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  window.firebaseInitialized = false;

  async function initFirebase() {
    // 1. Load Firebase Compat SDKs dynamically if not statically present
    if (typeof firebase === 'undefined') {
      try {
        await loadScript('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
        // Await global binding attachment
        let waitCount = 0;
        while (typeof firebase === 'undefined' && waitCount < 100) {
          await new Promise(resolve => setTimeout(resolve, 50));
          waitCount++;
        }
        await loadScript('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore-compat.js');
      } catch (e) {
        console.error("Failed to load Firebase SDKs from CDN:", e);
        alert("Network Error: Unable to load Firebase database libraries. Please check your connection.");
        return;
      }
    }

    // 2. Retrieve config from LocalStorage or use user-provided defaults
    let config = localStorage.getItem('insightflux_firebase_config');
    if (config && !config.includes('databaseURL')) {
      localStorage.removeItem('insightflux_firebase_config');
      config = null;
    }
    if (!config) {
      const fallbackConfig = {
        apiKey: "AIzaSyAF1Y-eHQ0P1dsdPrQSTA0diq-ky3EmsC4",
        authDomain: "insifgtflux-analytics.firebaseapp.com",
        databaseURL: "https://insifgtflux-analytics-default-rtdb.firebaseio.com",
        projectId: "insifgtflux-analytics",
        storageBucket: "insifgtflux-analytics.firebasestorage.app",
        messagingSenderId: "700214552963",
        appId: "1:700214552963:web:819724eeddb99806de2eb6",
        measurementId: "G-Q4R24SF036"
      };
      localStorage.setItem('insightflux_firebase_config', JSON.stringify(fallbackConfig));
      config = JSON.stringify(fallbackConfig);
    }

    try {
      const parsedConfig = JSON.parse(config);
      if (!firebase.apps.length) {
        firebase.initializeApp(parsedConfig);
      }
      window.db = firebase.firestore();
      window.firebaseInitialized = true;
      
      // Dispatch database ready event to notify main files
      const event = new CustomEvent('firebaseReady', { detail: { db: window.db } });
      window.dispatchEvent(event);
      
      if (typeof window.onFirebaseReady === 'function') {
        window.onFirebaseReady(window.db);
      }
    } catch (e) {
      console.error("Firebase Initialization Error:", e);
      alert("Firebase Initialization Error: " + (e.stack || e.message));
      localStorage.removeItem('insightflux_firebase_config');
      showConfigModal();
    }
  }

  function showConfigModal() {
    if (document.getElementById('firebase-config-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'firebase-config-overlay';
    overlay.style.cssText = `
      position: fixed;
      inset: 0;
      background: rgba(5, 2, 18, 0.9);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      font-family: 'Inter', sans-serif;
    `;

    overlay.innerHTML = `
      <div class="glass-card" style="
        border: 1px solid rgba(108, 59, 255, 0.25);
        box-shadow: 0 20px 50px rgba(108, 59, 255, 0.15);
        border-radius: 24px;
        padding: 2.5rem;
        max-width: 500px;
        width: 100%;
        color: #fff;
        text-align: center;
        background: rgba(11, 15, 25, 0.8);
      ">
        <h3 style="margin-top: 0; margin-bottom: 0.75rem; font-size: 1.5rem; font-family: 'Outfit', sans-serif; background: linear-gradient(135deg, #a855f7 0%, #ec4899 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight:700;">Connect Firestore Database</h3>
        <p style="font-size: 0.88rem; color: #a1a1aa; margin-bottom: 2rem; line-height: 1.6;">
          Paste your Firebase web application configuration object below. This links your workspace and admin dashboards to your live cloud database.
        </p>
        
        <div style="text-align: left; margin-bottom: 1.5rem;">
          <label style="display: block; font-size: 0.8rem; font-weight: 600; color: #a1a1aa; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.05em;">Firebase Config Object (JSON / JS)</label>
          <textarea id="firebase-config-input" style="
            width: 100%;
            height: 160px;
            background: rgba(0, 0, 0, 0.4);
            border: 1px solid rgba(108, 59, 255, 0.2);
            border-radius: 12px;
            padding: 1rem;
            color: #00ff66;
            font-family: monospace;
            font-size: 0.82rem;
            outline: none;
            resize: none;
            line-height: 1.4;
          " placeholder="{\n  apiKey: '...',\n  authDomain: '...',\n  projectId: '...',\n  storageBucket: '...',\n  ...\n}"></textarea>
        </div>
        
        <button id="firebase-config-save-btn" class="btn btn-primary" style="width: 100%; font-weight: 700; padding: 0.85rem;">Establish Database Link</button>
        
        <div style="margin-top: 1.25rem; font-size: 0.75rem; color: #71717a;">
          Config parameters are saved locally in browser storage and never shared.
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById('firebase-config-save-btn').addEventListener('click', () => {
      const inputVal = document.getElementById('firebase-config-input').value.trim();
      if (!inputVal) {
        alert("Please paste your configuration.");
        return;
      }

      try {
        // Strip JS comments or try to parse
        let cleaned = inputVal.replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1');
        if (cleaned.includes('const firebaseConfig =')) {
          const match = cleaned.match(/const\s+firebaseConfig\s*=\s*({[\s\S]*?});/);
          if (match) cleaned = match[1];
        }
        
        // Remove trailing commas
        cleaned = cleaned.replace(/,\s*}/g, '}').replace(/,\s*]/g, ']');

        let configObj;
        try {
          configObj = JSON.parse(cleaned);
        } catch (e) {
          // If copy-pasted as raw JS object literal
          configObj = Function(`"use strict"; return (${cleaned})`)();
        }

        if (configObj && configObj.projectId) {
          localStorage.setItem('insightflux_firebase_config', JSON.stringify(configObj));
          document.body.removeChild(overlay);
          initFirebase();
        } else {
          alert("Missing essential parameters like projectId. Check the config format.");
        }
      } catch (err) {
        console.error(err);
        alert("Invalid input! Paste the Firebase Web Configuration credentials object exactly.");
      }
    });
  }

  // Hook DOM loading
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFirebase);
  } else {
    initFirebase();
  }
})();
