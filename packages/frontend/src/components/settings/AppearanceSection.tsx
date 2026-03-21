import { useState, useEffect } from 'react';
import { Button } from '../index';

type Theme = 'dark' | 'light';
type MessageDisplay = 'cozy' | 'compact';
type FontSize = 'small' | 'medium' | 'large';

export function AppearanceSection() {
  const [theme, setTheme] = useState<Theme>('dark');
  const [messageDisplay, setMessageDisplay] = useState<MessageDisplay>('cozy');
  const [fontSize, setFontSize] = useState<FontSize>('medium');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    // Load saved preferences
    const savedTheme = localStorage.getItem('theme') as Theme;
    const savedDisplay = localStorage.getItem('messageDisplay') as MessageDisplay;
    const savedFontSize = localStorage.getItem('fontSize') as FontSize;

    if (savedTheme) setTheme(savedTheme);
    if (savedDisplay) setMessageDisplay(savedDisplay);
    if (savedFontSize) setFontSize(savedFontSize);
  }, []);

  const handleSave = () => {
    localStorage.setItem('theme', theme);
    localStorage.setItem('messageDisplay', messageDisplay);
    localStorage.setItem('fontSize', fontSize);

    // Apply theme
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);

    setMessage({ type: 'success', text: 'Appearance settings saved!' });
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Appearance</h2>
        <p className="text-text-secondary">Customize how NEXUS looks on your device</p>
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

      {/* Theme */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Theme</h3>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-lg border-2 transition-default ${
              theme === 'dark'
                ? 'border-primary-600 bg-primary-600/10'
                : 'border-border-primary hover:border-border-hover'
            }`}
            aria-pressed={theme === 'dark'}
          >
            <div className="bg-gray-900 rounded p-3 mb-2">
              <div className="bg-gray-800 h-2 w-3/4 rounded mb-1"></div>
              <div className="bg-gray-700 h-2 w-1/2 rounded"></div>
            </div>
            <p className="text-text-primary font-medium">Dark</p>
          </button>

          <button
            onClick={() => setTheme('light')}
            className={`p-4 rounded-lg border-2 transition-default ${
              theme === 'light'
                ? 'border-primary-600 bg-primary-600/10'
                : 'border-border-primary hover:border-border-hover'
            }`}
            aria-pressed={theme === 'light'}
          >
            <div className="bg-gray-100 rounded p-3 mb-2">
              <div className="bg-gray-300 h-2 w-3/4 rounded mb-1"></div>
              <div className="bg-gray-400 h-2 w-1/2 rounded"></div>
            </div>
            <p className="text-text-primary font-medium">Light</p>
          </button>
        </div>
      </div>

      {/* Message Display */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Message Display</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <input
              type="radio"
              name="messageDisplay"
              value="cozy"
              checked={messageDisplay === 'cozy'}
              onChange={(e) => setMessageDisplay(e.target.value as MessageDisplay)}
              className="w-4 h-4 text-primary-600"
            />
            <div className="flex-1">
              <p className="text-text-primary font-medium">Cozy</p>
              <p className="text-sm text-text-secondary">Modern spacing with avatars</p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default">
            <input
              type="radio"
              name="messageDisplay"
              value="compact"
              checked={messageDisplay === 'compact'}
              onChange={(e) => setMessageDisplay(e.target.value as MessageDisplay)}
              className="w-4 h-4 text-primary-600"
            />
            <div className="flex-1">
              <p className="text-text-primary font-medium">Compact</p>
              <p className="text-sm text-text-secondary">Fit more messages on screen</p>
            </div>
          </label>
        </div>
      </div>

      {/* Font Size */}
      <div className="bg-background-secondary rounded-lg p-6 border border-border-primary">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Font Size</h3>
        <div className="space-y-3">
          {(['small', 'medium', 'large'] as FontSize[]).map((size) => (
            <label
              key={size}
              className="flex items-center gap-3 p-3 rounded-lg border border-border-primary hover:bg-background-hover cursor-pointer transition-default"
            >
              <input
                type="radio"
                name="fontSize"
                value={size}
                checked={fontSize === size}
                onChange={(e) => setFontSize(e.target.value as FontSize)}
                className="w-4 h-4 text-primary-600"
              />
              <div className="flex-1">
                <p className="text-text-primary font-medium capitalize">{size}</p>
                <p
                  className={`text-text-secondary ${
                    size === 'small' ? 'text-sm' : size === 'large' ? 'text-lg' : 'text-base'
                  }`}
                >
                  Sample text preview
                </p>
              </div>
            </label>
          ))}
        </div>
      </div>

      <Button onClick={handleSave}>Save Changes</Button>
    </div>
  );
}
