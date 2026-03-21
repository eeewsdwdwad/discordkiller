export function KeybindsSection() {
  const keybinds = [
    { category: 'Navigation', binds: [
      { action: 'Quick Switcher', keys: ['Ctrl', 'K'] },
      { action: 'Search', keys: ['Ctrl', 'F'] },
      { action: 'User Settings', keys: ['Ctrl', ','] },
      { action: 'Previous Channel', keys: ['Alt', '↑'] },
      { action: 'Next Channel', keys: ['Alt', '↓'] },
    ]},
    { category: 'Messaging', binds: [
      { action: 'Focus Message Input', keys: ['Tab'] },
      { action: 'Upload File', keys: ['Ctrl', 'U'] },
      { action: 'Edit Last Message', keys: ['↑'] },
      { action: 'Mark as Read', keys: ['Esc'] },
      { action: 'Create Thread', keys: ['Ctrl', 'Shift', 'T'] },
    ]},
    { category: 'Voice & Video', binds: [
      { action: 'Toggle Mute', keys: ['Ctrl', 'Shift', 'M'] },
      { action: 'Toggle Deafen', keys: ['Ctrl', 'Shift', 'D'] },
      { action: 'Toggle Video', keys: ['Ctrl', 'Shift', 'V'] },
      { action: 'Disconnect', keys: ['Ctrl', 'Shift', 'H'] },
    ]},
    { category: 'General', binds: [
      { action: 'Toggle Emoji Picker', keys: ['Ctrl', 'E'] },
      { action: 'Pin/Unpin Message', keys: ['Ctrl', 'P'] },
      { action: 'Reply to Message', keys: ['R'] },
      { action: 'React to Message', keys: ['+'] },
    ]},
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Keybinds</h2>
        <p className="text-text-secondary">Keyboard shortcuts to navigate NEXUS faster</p>
      </div>

      <div className="bg-primary-600/10 border border-primary-600 rounded-lg p-4">
        <p className="text-primary-400 text-sm">
          Custom keybinds are coming soon! For now, here are the default shortcuts.
        </p>
      </div>

      {keybinds.map((category) => (
        <div key={category.category} className="bg-background-secondary rounded-lg p-6 border border-border-primary">
          <h3 className="text-lg font-semibold text-text-primary mb-4">{category.category}</h3>
          <div className="space-y-3">
            {category.binds.map((bind) => (
              <div
                key={bind.action}
                className="flex items-center justify-between p-3 rounded-lg border border-border-primary"
              >
                <span className="text-text-primary">{bind.action}</span>
                <div className="flex items-center gap-1">
                  {bind.keys.map((key, index) => (
                    <span key={index} className="flex items-center gap-1">
                      <kbd className="px-2 py-1 text-xs font-semibold text-text-primary bg-background-tertiary border border-border-secondary rounded">
                        {key}
                      </kbd>
                      {index < bind.keys.length - 1 && (
                        <span className="text-text-muted text-xs">+</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
