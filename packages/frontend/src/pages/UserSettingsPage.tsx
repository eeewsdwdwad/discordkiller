import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MyAccountSection } from '../components/settings/MyAccountSection';
import { AppearanceSection } from '../components/settings/AppearanceSection';
import { PrivacySection } from '../components/settings/PrivacySection';
import { NotificationsSection } from '../components/settings/NotificationsSection';
import { KeybindsSection } from '../components/settings/KeybindsSection';
import { LanguageSection } from '../components/settings/LanguageSection';
import { AdvancedSection } from '../components/settings/AdvancedSection';
import { ProfilesSection } from '../components/settings/ProfilesSection';

type SettingsSection =
  | 'my-account'
  | 'profiles'
  | 'privacy'
  | 'appearance'
  | 'notifications'
  | 'keybinds'
  | 'language'
  | 'advanced';

interface SectionConfig {
  id: SettingsSection;
  label: string;
  component: React.ComponentType;
}

const sections: SectionConfig[] = [
  { id: 'my-account', label: 'My Account', component: MyAccountSection },
  { id: 'profiles', label: 'Profiles', component: ProfilesSection },
  { id: 'privacy', label: 'Privacy & Safety', component: PrivacySection },
  { id: 'appearance', label: 'Appearance', component: AppearanceSection },
  { id: 'notifications', label: 'Notifications', component: NotificationsSection },
  { id: 'keybinds', label: 'Keybinds', component: KeybindsSection },
  { id: 'language', label: 'Language', component: LanguageSection },
  { id: 'advanced', label: 'Advanced', component: AdvancedSection },
];

export function UserSettingsPage() {
  const [activeSection, setActiveSection] = useState<SettingsSection>('my-account');
  const navigate = useNavigate();

  const ActiveComponent = sections.find(s => s.id === activeSection)?.component || MyAccountSection;

  const handleClose = () => {
    navigate(-1);
  };

  return (
    <div className="flex h-screen bg-background-primary">
      {/* Sidebar */}
      <div className="w-64 bg-background-secondary border-r border-border-primary flex flex-col">
        <div className="p-4 border-b border-border-secondary">
          <h1 className="text-lg font-semibold text-text-primary">User Settings</h1>
        </div>

        <nav className="flex-1 overflow-y-auto p-2" role="navigation" aria-label="Settings navigation">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`w-full text-left px-3 py-2 rounded-md mb-1 transition-default ${
                activeSection === section.id
                  ? 'bg-background-modifier-selected text-text-primary font-medium'
                  : 'text-text-secondary hover:bg-background-hover hover:text-text-primary'
              }`}
              aria-current={activeSection === section.id ? 'page' : undefined}
            >
              {section.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border-secondary">
          <button
            onClick={handleClose}
            className="w-full px-3 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-background-hover rounded-md transition-default"
            aria-label="Close settings"
          >
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Close Settings
            </span>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-8">
          <ActiveComponent />
        </div>
      </div>

      {/* Close button (top right) */}
      <button
        onClick={handleClose}
        className="absolute top-4 right-4 p-2 text-text-muted hover:text-text-primary transition-default rounded-full hover:bg-background-hover"
        aria-label="Close settings"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
