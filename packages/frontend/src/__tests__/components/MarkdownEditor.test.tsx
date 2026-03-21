import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MarkdownEditor } from '../../components/MarkdownEditor';

describe('MarkdownEditor', () => {
  it('renders textarea with placeholder', () => {
    const onChange = vi.fn();
    render(
      <MarkdownEditor
        value=""
        onChange={onChange}
        placeholder="Test placeholder"
      />
    );

    expect(screen.getByPlaceholderText('Test placeholder')).toBeInTheDocument();
  });

  it('calls onChange when text is entered', () => {
    const onChange = vi.fn();
    render(<MarkdownEditor value="" onChange={onChange} />);

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'Hello' } });

    expect(onChange).toHaveBeenCalledWith('Hello');
  });

  it('shows character count', () => {
    render(<MarkdownEditor value="Hello" onChange={vi.fn()} maxLength={100} />);
    expect(screen.getByText('5/100')).toBeInTheDocument();
  });

  it('toggles preview mode', () => {
    render(<MarkdownEditor value="**bold**" onChange={vi.fn()} />);

    const previewButton = screen.getByTitle(/preview/i);
    fireEvent.click(previewButton);

    // Preview should show rendered markdown
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('calls onSubmit when Enter is pressed without Shift', () => {
    const onSubmit = vi.fn();
    render(<MarkdownEditor value="test" onChange={vi.fn()} onSubmit={onSubmit} />);

    const textarea = screen.getByRole('textbox');
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });

    expect(onSubmit).toHaveBeenCalled();
  });

  it('does not submit when Shift+Enter is pressed', () => {
    const onSubmit = vi.fn();
    render(<MarkdownEditor value="test" onChange={vi.fn()} onSubmit={onSubmit} />);

    const textarea = screen.getByRole('textbox');
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true });

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('respects maxLength prop', () => {
    render(<MarkdownEditor value="" onChange={vi.fn()} maxLength={10} />);

    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(textarea.maxLength).toBe(10);
  });

  it('disables input when disabled prop is true', () => {
    render(<MarkdownEditor value="" onChange={vi.fn()} disabled={true} />);

    const textarea = screen.getByRole('textbox');
    expect(textarea).toBeDisabled();
  });
});
