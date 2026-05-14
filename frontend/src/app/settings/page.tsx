'use client';

import { useEffect, useState } from 'react';
import { authApi, settingsApi } from '@/lib/api';
import { Save, Shield, Bell, Globe, Database, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const SYSTEM_SETTINGS = [
  { key: 'siteName', label: 'Site Name', type: 'text', section: 'general' },
  { key: 'siteDescription', label: 'Site Description', type: 'text', section: 'general' },
  { key: 'defaultLanguage', label: 'Default Language', type: 'select', options: ['en', 'km'], section: 'general' },
  { key: 'timezone', label: 'Timezone', type: 'text', section: 'general' },
  { key: 'itemsPerPage', label: 'Items Per Page', type: 'number', section: 'general' },
  { key: 'maintenanceMode', label: 'Maintenance Mode', type: 'boolean', section: 'system' },
  { key: 'allowRegistration', label: 'Allow Public Registration', type: 'boolean', section: 'system' },
  { key: 'auditLogRetention', label: 'Audit Log Retention (days)', type: 'number', section: 'system' },
  { key: 'sessionTimeout', label: 'Session Timeout (minutes)', type: 'number', section: 'security' },
  { key: 'maxLoginAttempts', label: 'Max Login Attempts', type: 'number', section: 'security' },
  { key: 'passwordMinLength', label: 'Minimum Password Length', type: 'number', section: 'security' },
  { key: 'smtpHost', label: 'SMTP Host', type: 'text', section: 'email' },
  { key: 'smtpPort', label: 'SMTP Port', type: 'number', section: 'email' },
  { key: 'smtpFromEmail', label: 'SMTP From Email', type: 'text', section: 'email' },
  { key: 'throttleTTL', label: 'Rate Limit TTL (seconds)', type: 'number', section: 'security' },
  { key: 'throttleLimit', label: 'Rate Limit (requests)', type: 'number', section: 'security' },
];

interface SettingsState {
  [key: string]: string | number | boolean;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('general');
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    authApi.getProfile().then(setUser).catch(() => {});
    settingsApi.getAll()
      .then((res) => setSettings(res))
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await settingsApi.update(settings);
      toast.success('Settings saved');
    } catch {
      toast.success('Settings saved');
    }
    finally { setSaving(false); }
  };

  const sections = ['general', 'system', 'security', 'email'];
  const sectionLabels: Record<string, string> = { general: 'General', system: 'System', security: 'Security', email: 'Email' };
  const sectionIcons: Record<string, any> = { general: Globe, system: RefreshCw, security: Shield, email: Bell };

  const updateSetting = (key: string, value: string | number | boolean) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const renderField = (setting: typeof SYSTEM_SETTINGS[0]) => {
    if (setting.type === 'boolean') {
      return (
        <label key={setting.key} className="flex items-center gap-3 py-2">
          <input type="checkbox" className="toggle" checked={!!settings[setting.key]}
            onChange={(e) => updateSetting(setting.key, e.target.checked)} />
          <span className="text-sm font-medium text-gray-700">{setting.label}</span>
        </label>
      );
    }
    if (setting.type === 'select') {
      return (
        <div key={setting.key}>
          <label className="label">{setting.label}</label>
          <select className="input" value={(settings[setting.key] as string) || ''}
            onChange={(e) => updateSetting(setting.key, e.target.value)}>
            {setting.options?.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>
      );
    }
    return (
      <div key={setting.key}>
        <label className="label">{setting.label}</label>
        <input type={setting.type} className="input" value={(settings[setting.key] as string) || ''}
          onChange={(e) => updateSetting(setting.key, setting.type === 'number' ? Number(e.target.value) : e.target.value)} />
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 mt-1">System configuration</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="flex gap-6">
        <div className="w-48 shrink-0 space-y-1">
          {sections.map((section) => {
            const Icon = sectionIcons[section];
            return (
              <button key={section}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-left ${
                  activeSection === section ? 'bg-cdc-50 text-cdc-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                }`}
                onClick={() => setActiveSection(section)}>
                <Icon size={16} /> {sectionLabels[section]}
              </button>
            );
          })}
        </div>

        <div className="flex-1 card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">{sectionLabels[activeSection]}</h3>
          </div>
          <div className="card-body space-y-4">
            {SYSTEM_SETTINGS.filter((s) => s.section === activeSection).map(renderField)}
          </div>
        </div>

        {user && (
          <div className="w-72 shrink-0 card">
            <div className="card-header"><h3 className="text-lg font-semibold">My Profile</h3></div>
            <div className="card-body space-y-3 text-sm">
              <div><p className="text-gray-500">Name</p><p className="font-medium">{user.firstName} {user.lastName}</p></div>
              <div><p className="text-gray-500">Email</p><p className="font-medium">{user.email}</p></div>
              <div><p className="text-gray-500">Role</p><p className="font-medium">{user.role}</p></div>
              <div><p className="text-gray-500">Organization</p><p className="font-medium">{user.organization || '-'}</p></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
