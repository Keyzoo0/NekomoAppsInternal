import React from 'react';

interface MarkdownRendererProps {
  content: string;
  isUser?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, isUser = false }) => {
  // Simple markdown parser untuk basic formatting
  const parseMarkdown = (text: string) => {
    // Bold **text**
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Italic *text*
    text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Code blocks ```code```
    const codeBlockClass = isUser 
      ? 'bg-white/20 text-white p-3 rounded-lg my-2 overflow-x-auto border border-white/30'
      : 'bg-amber-800 text-amber-100 p-3 rounded-lg my-2 overflow-x-auto border border-amber-200';
    text = text.replace(/```([\s\S]*?)```/g, `<pre class="${codeBlockClass}"><code>$1</code></pre>`);
    
    // Inline code `code`
    const inlineCodeClass = isUser 
      ? 'bg-white/20 px-2 py-1 rounded text-sm font-mono border border-white/30'
      : 'bg-amber-200 text-amber-800 px-2 py-1 rounded text-sm font-mono border border-amber-300';
    text = text.replace(/`([^`]+)`/g, `<code class="${inlineCodeClass}">$1</code>`);
    
    // Line breaks
    text = text.replace(/\n/g, '<br>');
    
    // Links [text](url)
    const linkClass = isUser 
      ? 'text-white hover:text-amber-200 underline font-medium'
      : 'text-amber-600 hover:text-amber-800 underline font-medium';
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, `<a href="$2" target="_blank" rel="noopener noreferrer" class="${linkClass}">$1</a>`);
    
    return text;
  };

  const processedContent = parseMarkdown(content);

  return (
    <div 
      className={`prose prose-sm md:prose-base max-w-none ${isUser ? 'prose-invert' : 'prose-amber'} text-sm md:text-base`}
      dangerouslySetInnerHTML={{ __html: processedContent }}
    />
  );
};