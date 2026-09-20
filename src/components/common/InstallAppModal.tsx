import React, { useState } from 'react';
import { Modal } from './Modal';
import { Logo } from './Logo';
import {
  Smartphone,
  Download,
  Share,
  CheckCircle2,
  Terminal,
  ExternalLink,
  Laptop
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from './Button';
import { usePwaInstall } from '../../contexts/PwaInstallContext';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, triggerInstall } = usePwaInstall();
  const [activeTab, setActiveTab] = useState<'pwa' | 'capacitor'>('pwa');

  const handleInstallClick = async () => {
    const installed = await triggerInstall();
    if (installed) {
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Install Campus Sathi" maxWidth="lg">
      <div className="space-y-5">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 to-blue-950 text-white p-5 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size="lg" variant="light" showSubtitle={false} />
            <div>
              <h4 className="text-base font-black">Campus Sathi Web & Mobile App</h4>
              <p className="text-xs text-blue-200 mt-0.5">
                Fast, responsive, installable on mobile phones and desktop laptops.
              </p>
            </div>
          </div>
          {isInstalled && (
            <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" /> Installed
            </span>
          )}
        </div>

        {/* 1-Click Browser Install CTA (If browser supports beforeinstallprompt) */}
        {isInstallable && !isInstalled && (
          <div className="p-4 bg-gradient-to-r from-brand-50 to-blue-50 border border-brand-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h5 className="text-xs font-bold text-brand-950">1-Click Fast Installation Ready</h5>
              <p className="text-[11px] text-brand-800">
                Install directly to your home screen or desktop application dock.
              </p>
            </div>
            <PrimaryButton onClick={handleInstallClick} size="sm">
              <Download className="w-3.5 h-3.5 mr-1" />
              Install Now
            </PrimaryButton>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setActiveTab('pwa')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'pwa'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>PWA Guide (Android / iOS / PC)</span>
          </button>
          <button
            onClick={() => setActiveTab('capacitor')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'capacitor'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Android APK Build (Capacitor)</span>
          </button>
        </div>

        {activeTab === 'pwa' ? (
          <div className="space-y-4 text-xs">
            {/* Android Instructions */}
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-950">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">
                  1
                </span>
                <span>For Android Phones (Google Chrome / Brave / Edge)</span>
              </div>
              <ol className="list-decimal list-inside text-slate-700 space-y-1.5 pl-2 leading-relaxed">
                <li>Open this website in <strong>Google Chrome</strong> on your phone.</li>
                <li>Tap the <strong>three dots (⋮)</strong> menu in the top right corner.</li>
                <li>Tap <strong className="text-emerald-800">“Install app”</strong> or <strong className="text-emerald-800">“Add to Home screen”</strong>.</li>
                <li>Campus Sathi will install on your phone with a home screen app icon and fullscreen app experience!</li>
              </ol>
            </div>

            {/* iOS Instructions */}
            <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-2">
              <div className="flex items-center gap-2 font-bold text-blue-950">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
                  2
                </span>
                <span>For iPhones & iPads (Apple Safari)</span>
              </div>
              <ol className="list-decimal list-inside text-slate-700 space-y-1.5 pl-2 leading-relaxed">
                <li>Open this website in <strong>Safari</strong> on your iPhone.</li>
                <li>Tap the <strong>Share button</strong> <Share className="w-3.5 h-3.5 inline mx-1 text-blue-600" /> at the bottom.</li>
                <li>Scroll down and select <strong className="text-blue-800">“Add to Home Screen”</strong>.</li>
                <li>Tap <strong>Add</strong> in the top right.</li>
              </ol>
            </div>

            {/* Desktop PWA Instructions */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Laptop className="w-4 h-4 text-brand-600" />
                <span>For Laptop & Desktop (Chrome / Edge / Brave)</span>
              </div>
              <p className="text-slate-600 pl-2 leading-relaxed">
                Click the <strong>Install icon (🖥️)</strong> located in the browser address bar on the top right, or click the <strong className="text-slate-800">"Get the App"</strong> button in the navbar.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <p className="text-slate-600 leading-relaxed">
              The project is pre-configured with Capacitor Android (<code>com.campussathi.gcoen</code>). Run these commands to build your standalone Android APK:
            </p>

            <div className="bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-[11px] space-y-2 overflow-x-auto">
              <div>
                <span className="text-slate-400"># 1. Build latest web bundle & sync native assets:</span>
                <p className="text-emerald-400">npm run build && npx cap sync android</p>
              </div>
              <div>
                <span className="text-slate-400"># 2. Build Debug APK (CLI via Gradle):</span>
                <p className="text-emerald-400">cd android && ./gradlew assembleDebug</p>
                <p className="text-slate-500 text-[10px]">→ Output: android/app/build/outputs/apk/debug/app-debug.apk</p>
              </div>
              <div>
                <span className="text-slate-400"># 3. Or open in Android Studio:</span>
                <p className="text-emerald-400">npx cap open android</p>
              </div>
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
          <span className="text-[11px] text-slate-400">
            {isInstalled ? 'Running in installed standalone mode' : 'Free & lightweight PWA'}
          </span>
          <PrimaryButton onClick={onClose} size="sm">
            Close
          </PrimaryButton>
        </div>
      </div>
    </Modal>
  );
};
