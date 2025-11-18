import React, { useState } from 'react';
import type { Result } from '../types';
import { CopyIcon, CheckIcon, InstagramIcon, TwitterIcon, FacebookIcon, TikTokIcon, LinkedInIcon } from './icons/EditorIcons';

const copyToClipboard = (text: string, onCopy: () => void) => {
    navigator.clipboard.writeText(text).then(() => {
        onCopy();
    }).catch(err => console.error('Failed to copy text: ', err));
};

const SingleCopyButton: React.FC<{ textToCopy: string }> = ({ textToCopy }) => {
    const [isCopied, setIsCopied] = useState(false);
    const handleCopy = () => {
        copyToClipboard(textToCopy, () => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    };
    return (
        <button
            onClick={handleCopy}
            className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-gray-700/50 transition-all duration-200 flex-shrink-0"
            title="Copy"
        >
            {isCopied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <CopyIcon className="w-4 h-4" />}
        </button>
    );
};

const SocialIcon: React.FC<{ platform: string }> = ({ platform }) => {
    const props = { className: "w-5 h-5" };
    switch (platform.toLowerCase()) {
        case 'instagram': return <InstagramIcon {...props} />;
        case 'twitter': return <TwitterIcon {...props} />;
        case 'facebook': return <FacebookIcon {...props} />;
        case 'tiktok': return <TikTokIcon {...props} />;
        case 'linkedin': return <LinkedInIcon {...props} />;
        default: return null;
    }
};

const CaptionDisplay: React.FC<{ data: Record<string, string> }> = ({ data }) => {
    const platformOrder = ['instagram', 'twitter', 'facebook', 'tiktok', 'linkedin'];
    const sortedEntries = Object.entries(data).sort(([a], [b]) => {
        const indexA = platformOrder.indexOf(a);
        const indexB = platformOrder.indexOf(b);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
    });

    return (
        <div className="space-y-3">
            {sortedEntries.map(([platform, caption]) => (
                <div key={platform} className="bg-gray-900/50 p-3 rounded-md">
                    <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                            <SocialIcon platform={platform} />
                            <h4 className="font-semibold capitalize text-gray-200">{platform}</h4>
                        </div>
                        <SingleCopyButton textToCopy={caption} />
                    </div>
                    <p className="text-sm text-gray-300">{caption}</p>
                </div>
            ))}
        </div>
    );
};

const PromptDisplay: React.FC<{ data: Record<string, string> }> = ({ data }) => {
    const promptOrder = ['realistic', 'anime', 'cinematic', 'universal', 'copy_style'];
     const sortedEntries = Object.entries(data).sort(([a], [b]) => {
        const indexA = promptOrder.indexOf(a);
        const indexB = promptOrder.indexOf(b);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
    });

    const formatTitle = (key: string) => {
        return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    };

    return (
         <div className="space-y-3">
            {sortedEntries.map(([style, prompt]) => (
                 <div key={style} className="bg-gray-900/50 p-3 rounded-md">
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold capitalize text-gray-200">{formatTitle(style)}</h4>
                         <SingleCopyButton textToCopy={prompt} />
                    </div>
                    <p className="text-sm text-gray-400 font-mono">{prompt}</p>
                </div>
            ))}
        </div>
    );
};


const HashtagDisplay: React.FC<{ data: any }> = ({ data }) => {
    const [copiedTag, setCopiedTag] = useState<string | null>(null);

    const copyTag = (tag: string) => {
        navigator.clipboard.writeText(tag).then(() => {
            setCopiedTag(tag);
            setTimeout(() => setCopiedTag(null), 1500);
        });
    };

    const categoryTitles: { [key: string]: string } = {
        niche_specific: 'Niche Specific',
        broad_reach: 'Broad Reach',
        community_engagement: 'Community & Engagement',
        local_indonesian: 'Local (Indonesia)',
    };

    return (
        <div className="space-y-4">
            {Object.entries(data).map(([category, tags]) => (
                Array.isArray(tags) && tags.length > 0 && (
                    <div key={category}>
                        <h4 className="text-sm font-semibold text-gray-400 mb-2">{categoryTitles[category] || category}</h4>
                        <div className="flex flex-wrap gap-2">
                            {(tags as string[]).map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => copyTag(tag)}
                                    className="relative bg-gray-700 text-blue-300 px-3 py-1 rounded-full text-xs hover:bg-gray-600 transition-colors"
                                >
                                    {tag}
                                    {copiedTag === tag && <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-md shadow-lg">Copied!</span>}
                                </button>
                            ))}
                        </div>
                    </div>
                )
            ))}
        </div>
    );
};

const JsonValue: React.FC<{ value: any }> = ({ value }) => {
    if (value === null) return <span className="text-gray-500">null</span>;
    if (typeof value === 'string') return <span className="text-green-300">"{value}"</span>;
    if (typeof value === 'number') return <span className="text-blue-300">{value}</span>;
    if (typeof value === 'boolean') return <span className="text-purple-300">{String(value)}</span>;
    if (Array.isArray(value)) {
        return (
            <>
                {'['}
                <div className="pl-4 border-l border-gray-700">
                    {value.map((item, index) => (<div key={index}><JsonValue value={item} />{index < value.length - 1 ? ',' : ''}</div>))}
                </div>{']'}
            </>
        );
    }
    if (typeof value === 'object') {
        const entries = Object.entries(value);
        return (
            <>
                {'{'}
                <div className="pl-4 border-l border-gray-700">
                    {entries.map(([key, val], index) => (<div key={key}><span className="text-red-300">"{key}"</span>: <JsonValue value={val} />{index < entries.length - 1 ? ',' : ''}</div>))}
                </div>{'}'}
            </>
        );
    }
    return String(value);
};

const JsonViewer: React.FC<{ data: object }> = ({ data }) => {
    return (
        <div className="bg-gray-900 p-3 rounded-md text-xs font-mono overflow-x-auto">
            <pre><code><JsonValue value={data} /></code></pre>
        </div>
    );
};


export const ResultCard: React.FC<{ result: Result }> = ({ result }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    let textToCopy = '';
    if (result.type === 'text') textToCopy = result.content;
    else if (result.type === 'json') textToCopy = JSON.stringify(result.content, null, 2);
    else return;

    copyToClipboard(textToCopy, () => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const isCopyable = result.type === 'text' || result.type === 'json';

  const renderContent = () => {
    switch (result.type) {
      case 'text':
        return <p className="text-gray-300 whitespace-pre-wrap">{result.content}</p>;
      case 'image':
        return <img src={result.content} alt="Generated result" className="rounded-md w-full object-cover" />;
      case 'json':
        const content = result.content;
        if (content && typeof content === 'object') {
            if ('niche_specific' in content) return <HashtagDisplay data={content} />;
            if ('instagram' in content || 'twitter' in content) return <CaptionDisplay data={content} />;
            if ('realistic' in content || 'anime' in content) return <PromptDisplay data={content} />;
        }
        return <JsonViewer data={result.content} />;
      case 'score':
        return (
            <div className="text-center">
                <p className="text-5xl font-bold text-blue-400">{result.content.score}</p>
                <p className="text-gray-400 mt-2">{result.content.justification}</p>
            </div>
        );
      case 'grounding':
         return (
             <div className="space-y-2">
                 {result.content.map((chunk: any, index: number) => (
                     <a href={chunk.web?.uri} target="_blank" rel="noopener noreferrer" key={index} className="block p-2 bg-gray-700/50 rounded-md hover:bg-gray-700 transition">
                         <p className="text-blue-400 font-semibold truncate">{chunk.web?.title}</p>
                         <p className="text-xs text-gray-400 truncate">{chunk.web?.uri}</p>
                     </a>
                 ))}
             </div>
         );
      default:
        return <p className="text-gray-300">{String(result.content)}</p>;
    }
  };

  return (
    <div className="bg-gray-800 p-4 rounded-lg shadow-lg col-span-1 flex flex-col">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-white flex-1 mr-2">{result.title}</h3>
        {isCopyable && (
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200 flex-shrink-0"
            aria-label="Copy all to clipboard"
            title="Copy all to clipboard"
          >
            {isCopied 
              ? <CheckIcon className="w-5 h-5 text-green-400" /> 
              : <CopyIcon className="w-5 h-5" />}
          </button>
        )}
      </div>
      <div className="max-h-[30rem] overflow-y-auto pr-2 -mr-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">{renderContent()}</div>
    </div>
  );
};