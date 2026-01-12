
import React from 'react';
import { AppSettings } from '../types';
import { PRESETS } from '../constants';

interface DashboardProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  isPremium: boolean;
  onUpgradeClick: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ settings, setSettings, isPremium, onUpgradeClick }) => {
  const handleIntensityChange = (val: number) => {
    if (!isPremium && val > 30) return;
    setSettings(prev => ({ ...prev, intensity: val, selectedPreset: 'Custom' }));
  };

  const handlePresetSelect = (preset: keyof typeof PRESETS) => {
    if (!isPremium) {
      onUpgradeClick();
      return;
    }
    setSettings(prev => ({
      ...prev,
      selectedPreset: preset,
      intensity: PRESETS[preset].intensity
    }));
  };

  const toggleSwitch = (key: keyof AppSettings) => {
    if (!isPremium && (key === 'isAutoSchedule' || key === 'isEyeRestEnabled' || key === 'focusMode')) {
      onUpgradeClick();
      return;
    }
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      
      {/* Intensity Section */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Filter Intensity</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Adjust the amount of warm light reduction</p>
          </div>
          <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{settings.intensity}%</span>
        </div>
        
        <div className="relative group">
          <input 
            type="range"
            min="0"
            max="100"
            value={settings.intensity}
            onChange={(e) => handleIntensityChange(parseInt(e.target.value))}
            className={`w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none ${!isPremium ? 'opacity-50' : ''}`}
          />
          {!isPremium && settings.intensity >= 30 && (
            <div className="mt-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-100 dark:border-yellow-800 rounded-xl flex items-center justify-between">
              <span className="text-xs font-medium text-yellow-700 dark:text-yellow-400">Free version limited to 30% intensity</span>
              <button onClick={onUpgradeClick} className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">Unlock Max</button>
            </div>
          )}
        </div>
      </section>

      {/* Presets Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Premium Presets</h2>
          {!isPremium && <span className="text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded font-bold">LOCKED</span>}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(Object.keys(PRESETS) as Array<keyof typeof PRESETS>).map((preset) => (
            <button
              key={preset}
              onClick={() => handlePresetSelect(preset)}
              className={`p-4 rounded-2xl border transition-all duration-200 text-left flex flex-col gap-2 ${
                settings.selectedPreset === preset 
                  ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
                  : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              } ${!isPremium ? 'opacity-60 cursor-not-allowed' : ''}`}
            >
              <span className="font-bold text-sm">{preset}</span>
              <span className={`text-[10px] ${settings.selectedPreset === preset ? 'text-blue-100' : 'text-gray-400 dark:text-gray-500'}`}>
                {PRESETS[preset].intensity}% Protection
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Advanced Features */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Smart Features</h2>
        <div className="space-y-3">
          <FeatureToggle 
            label="Auto Scheduling"
            description="Sync with sunset and sunrise automatically"
            isActive={settings.isAutoSchedule}
            isLocked={!isPremium}
            onToggle={() => toggleSwitch('isAutoSchedule')}
          />
          <FeatureToggle 
            label="Eye-Rest Reminders"
            description="20-20-20 rule reminders every 20 minutes"
            isActive={settings.isEyeRestEnabled}
            isLocked={!isPremium}
            onToggle={() => toggleSwitch('isEyeRestEnabled')}
          />
          <FeatureToggle 
            label="Focus Mode"
            description="Minimal UI and high-contrast text rendering"
            isActive={settings.focusMode}
            isLocked={!isPremium}
            onToggle={() => toggleSwitch('focusMode')}
          />
          <FeatureToggle 
            label="Dark Mode"
            description="Easier on the eyes in low light conditions"
            isActive={settings.darkMode}
            isLocked={false}
            onToggle={() => toggleSwitch('darkMode')}
          />
        </div>
      </section>

      {!isPremium && (
        <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-3xl border border-blue-100 dark:border-blue-900/30 flex flex-wrap items-center justify-between gap-6">
          <div className="flex-1 min-w-[200px]">
            <h3 className="text-blue-900 dark:text-blue-300 font-bold">Experience the Full Shield</h3>
            <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">Unlock 100% intensity, smart schedules, and rest reminders for just ₹11.</p>
          </div>
          <button 
            onClick={onUpgradeClick}
            className="whitespace-nowrap px-6 py-3 bg-blue-600 text-white font-bold rounded-2xl shadow-lg hover:bg-blue-700 active:scale-95 transition-all"
          >
            Upgrade Now
          </button>
        </div>
      )}
    </div>
  );
};

const FeatureToggle: React.FC<{
  label: string;
  description: string;
  isActive: boolean;
  isLocked: boolean;
  onToggle: () => void;
}> = ({ label, description, isActive, isLocked, onToggle }) => (
  <div 
    onClick={onToggle}
    className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
      isLocked ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-800 opacity-60' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600'
    }`}
  >
    <div className="flex flex-col">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-800 dark:text-white text-sm">{label}</span>
        {isLocked && <div className="w-1 h-1 bg-gray-400 dark:bg-gray-500 rounded-full" />}
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400">{description}</span>
    </div>
    
    <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${isActive ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'}`}>
      <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${isActive ? 'translate-x-6' : ''}`} />
    </div>
  </div>
);

export default Dashboard;
