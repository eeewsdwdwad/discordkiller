import { useState } from 'react';
import { Button } from '../index';

type Language = {
  code: string;
  name: string;
  nativeName: string;
};

const languages: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
];

export function LanguageSection() {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = () => {
    localStorage.setItem('language', selectedLanguage);
    setMessage({ type: 'success', text: 'Language preference saved!' });
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Language</h2>
        <p className="text-text-secondary">Choose your preferred language</p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-md ${
            message.type === 'success'
              ? 'bg-green-500/10 border border-green-500 text-green-500'
              : 'bg-error-500/10 border border-error-500 text-error-500'
          }`}
          role="alert"
        >
          {message.text}
        </div>
      )}

      <div className="bg-primary-600/10 border border-primary-600 rounded-lg p-4">
        <p className="text-primary-400 text-sm">
          Full localization is coming soon! Currently, NEXUS is available in English only.
        </p>
      </div>

      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Select Language</h3>
        <div className="space-y-2">
          {languages.map((language) => (
            <label
              key={language.code}
              className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-default ${
                selectedLanguage === language.code
                  ? 'border-primary-600 bg-primary-600/10'
                  : 'border-border-primary hover:bg-background-hover'
              } ${language.code !== 'en' ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="language"
                  value={language.code}
                  checked={selectedLanguage === language.code}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  disabled={language.code !== 'en'}
                  className="w-4 h-4 text-primary-600"
                />
                <div>
                  <p className="text-text-primary font-medium">{language.name}</p>
                  <p className="text-sm text-text-secondary">{language.nativeName}</p>
                </div>
              </div>
              {language.code !== 'en' && (
                <span className="text-xs text-text-muted bg-background-tertiary px-2 py-1 rounded">
                  Coming Soon
                </span>
              )}
            </label>
          ))}
        </div>
      </div>

      <Button onClick={handleSave}>Save Changes</Button>
    </div>
  );
}
