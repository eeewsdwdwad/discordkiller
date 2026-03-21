export interface TextSelection {
  start: number;
  end: number;
  text: string;
}

export const getSelection = (textarea: HTMLTextAreaElement): TextSelection => {
  return {
    start: textarea.selectionStart,
    end: textarea.selectionEnd,
    text: textarea.value.substring(textarea.selectionStart, textarea.selectionEnd),
  };
};

export const insertText = (
  textarea: HTMLTextAreaElement,
  before: string,
  after: string = '',
  placeholder: string = ''
): void => {
  const selection = getSelection(textarea);
  const text = selection.text || placeholder;
  const newText = before + text + after;

  const beforeText = textarea.value.substring(0, selection.start);
  const afterText = textarea.value.substring(selection.end);

  textarea.value = beforeText + newText + afterText;

  // Set cursor position
  const cursorPos = selection.start + before.length + text.length;
  textarea.setSelectionRange(cursorPos, cursorPos);
  textarea.focus();

  // Trigger input event for React
  const event = new Event('input', { bubbles: true });
  textarea.dispatchEvent(event);
};

export const formatMarkdown = (
  textarea: HTMLTextAreaElement,
  format: string,
  value?: string
): void => {
  switch (format) {
    case 'bold':
      insertText(textarea, '**', '**', 'bold text');
      break;
    case 'italic':
      insertText(textarea, '*', '*', 'italic text');
      break;
    case 'underline':
      insertText(textarea, '__', '__', 'underlined text');
      break;
    case 'strikethrough':
      insertText(textarea, '~~', '~~', 'strikethrough text');
      break;
    case 'code':
      insertText(textarea, '`', '`', 'code');
      break;
    case 'codeblock':
      const language = value || 'javascript';
      insertText(textarea, `\`\`\`${language}\n`, '\n```', 'code here');
      break;
    case 'quote':
      insertText(textarea, '> ', '', 'quote text');
      break;
    case 'ul':
      insertText(textarea, '- ', '', 'list item');
      break;
    case 'ol':
      insertText(textarea, '1. ', '', 'list item');
      break;
    case 'link':
      const url = value || 'https://example.com';
      insertText(textarea, '[', `](${url})`, 'link text');
      break;
    case 'spoiler':
      insertText(textarea, '||', '||', 'spoiler text');
      break;
  }
};

export const handleKeyboardShortcut = (
  e: React.KeyboardEvent<HTMLTextAreaElement>,
  textarea: HTMLTextAreaElement
): boolean => {
  if (e.ctrlKey || e.metaKey) {
    switch (e.key.toLowerCase()) {
      case 'b':
        e.preventDefault();
        formatMarkdown(textarea, 'bold');
        return true;
      case 'i':
        e.preventDefault();
        formatMarkdown(textarea, 'italic');
        return true;
      case 'u':
        e.preventDefault();
        formatMarkdown(textarea, 'underline');
        return true;
      default:
        return false;
    }
  }
  return false;
};
