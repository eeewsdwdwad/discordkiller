import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MarkdownRenderer } from '../../components/MarkdownRenderer';

describe('MarkdownRenderer', () => {
  it('renders plain text', () => {
    render(<MarkdownRenderer content="Hello World" />);
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });

  it('renders bold text', () => {
    render(<MarkdownRenderer content="**bold text**" />);
    const boldElement = screen.getByText('bold text');
    expect(boldElement.tagName).toBe('STRONG');
  });

  it('renders italic text', () => {
    render(<MarkdownRenderer content="*italic text*" />);
    const italicElement = screen.getByText('italic text');
    expect(italicElement.tagName).toBe('EM');
  });

  it('renders strikethrough text', () => {
    render(<MarkdownRenderer content="~~strikethrough~~" />);
    const delElement = screen.getByText('strikethrough');
    expect(delElement.tagName).toBe('DEL');
  });

  it('renders inline code', () => {
    render(<MarkdownRenderer content="`code`" />);
    const codeElement = screen.getByText('code');
    expect(codeElement.tagName).toBe('CODE');
  });

  it('renders code blocks', () => {
    const content = '```javascript\nconst x = 1;\n```';
    render(<MarkdownRenderer content={content} />);
    expect(screen.getByText(/const x = 1/)).toBeInTheDocument();
  });

  it('renders links with security attributes', () => {
    render(<MarkdownRenderer content="[link](https://example.com)" />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders blockquotes', () => {
    render(<MarkdownRenderer content="> quote text" />);
    const blockquote = screen.getByText('quote text').closest('blockquote');
    expect(blockquote).toBeInTheDocument();
  });

  it('renders unordered lists', () => {
    const content = '- Item 1\n- Item 2';
    render(<MarkdownRenderer content={content} />);
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('renders ordered lists', () => {
    const content = '1. First\n2. Second';
    render(<MarkdownRenderer content={content} />);
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
  });

  it('renders spoilers', () => {
    render(<MarkdownRenderer content="||spoiler text||" />);
    const spoiler = screen.getByText('spoiler text');
    expect(spoiler).toHaveClass('spoiler');
  });

  it('renders tables', () => {
    const content = '| Header |\n|--------|\n| Cell   |';
    render(<MarkdownRenderer content={content} />);
    expect(screen.getByText('Header')).toBeInTheDocument();
    expect(screen.getByText('Cell')).toBeInTheDocument();
  });
});
