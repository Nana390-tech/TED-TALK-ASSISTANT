import React from 'react';

interface OutputDisplayProps {
  script: string;
  onGenerateImage: (prompt: string) => void;
  isImageLoading: boolean;
}

const OutputDisplay: React.FC<OutputDisplayProps> = ({ script, onGenerateImage, isImageLoading }) => {
  const renderSection = (title: string, content: string | string[], titleClasses: string, contentClasses: string = '') => {
    if (!content || (Array.isArray(content) && content.length === 0)) {
      return null;
    }
    return (
      <div className="mb-4">
        <h3 className={titleClasses}>{title}</h3>
        {Array.isArray(content) ? (
          <ul className="list-disc list-inside ml-2">
            {content.map((item, index) => (
              <li key={index} className={contentClasses}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className={contentClasses}>{content}</p>
        )}
      </div>
    );
  };

  const sections = script.split(/(?=^Title:|^Hook:|^Story \/ Personal Angle:|^Core Idea:|^Development \(2–3 bullet points\):|^Call to Action \/ Thoughtful Ending:|^Visual Ideas \(for slides\):)/m);
  
  const parsed: { [key: string]: string | string[] } = {};
  let visualContent = '';
  let inVisuals = false;

  for (const section of sections) {
    const trimmedSection = section.trim();
    if (!trimmedSection) continue;
    
    if(trimmedSection.startsWith('Visual Ideas (for slides):')) {
      inVisuals = true;
      visualContent = trimmedSection.replace('Visual Ideas (for slides):', '').trim();
    } else if (inVisuals) {
      visualContent += '\n\n' + trimmedSection;
    } else {
        const parts = trimmedSection.split(/:(.*)/s);
        const key = parts[0].trim();
        const value = parts[1] ? parts[1].trim() : '';

        if (key && value) {
            if (key === 'Development (2–3 bullet points)') {
                parsed[key] = value.split(/\n-|\n\d\./).map(s => s.trim()).filter(Boolean);
            } else {
                parsed[key] = value;
            }
        }
    }
  }

  // Parse Visuals Section
  const visuals: { [key: string]: string[] } = {};
  if (inVisuals) {
    const visualSections = visualContent.split(/(?=^Slide Phrases \/ Power Words:|^Image Prompts \(for Canva \/ image tools\):|^Stylistic Notes:)/m);
    
    visualSections.forEach(vSection => {
        const trimmed = vSection.trim();
        if (trimmed.startsWith('Slide Phrases / Power Words:')) {
            visuals['Slide Phrases'] = trimmed.replace('Slide Phrases / Power Words:', '').trim().split(/\n\d\./).map(s => s.trim()).filter(Boolean);
        } else if (trimmed.startsWith('Image Prompts (for Canva / image tools):')) {
            visuals['Image Prompts'] = trimmed.replace('Image Prompts (for Canva / image tools):', '').trim().split(/\n\d\./).map(s => s.trim()).filter(Boolean);
        } else if (trimmed.startsWith('Stylistic Notes:')) {
            visuals['Stylistic Notes'] = trimmed.replace('Stylistic Notes:', '').trim().split(/\n\d\./).map(s => s.trim()).filter(Boolean);
        } else {
            // This is the main "Visual Ideas" part
            if (!visuals['Visual Ideas']) visuals['Visual Ideas'] = [];
            visuals['Visual Ideas'].push(...trimmed.split(/\n\d\./).map(s => s.trim()).filter(Boolean));
        }
    });
  }

  const renderImagePrompts = () => {
    if (!visuals['Image Prompts'] || visuals['Image Prompts'].length === 0) return null;
    return (
        <div className="mb-4">
            <h3 className="font-semibold">Image Prompts (for image tools)</h3>
            <ul className="list-disc list-inside ml-2 space-y-2 mt-1">
                {visuals['Image Prompts'].map((prompt, index) => (
                    <li key={index} className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <span className="flex-1 mr-2">{`"${prompt}"`}</span>
                        <button
                            onClick={() => onGenerateImage(prompt)}
                            disabled={isImageLoading}
                            className="no-print mt-1 sm:mt-0 text-xs inline-flex items-center px-2.5 py-1.5 border border-transparent font-medium rounded shadow-sm text-white bg-indigo-500 hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-400 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors"
                        >
                            {isImageLoading ? '...' : 'Generate Image'}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
  };


  return (
    <div className="fade-in">
      {renderSection('Title', parsed['Title'], 'text-2xl font-bold text-indigo-600 dark:text-indigo-400', 'mt-1')}
      {renderSection('Hook', parsed['Hook'], 'font-semibold text-lg', 'italic')}
      {renderSection('Story / Personal Angle', parsed['Story / Personal Angle'], 'font-semibold text-lg')}
      {renderSection('Core Idea', parsed['Core Idea'], 'font-semibold text-lg', 'font-bold bg-indigo-100 dark:bg-indigo-900/50 p-2 rounded')}
      {renderSection('Development', parsed['Development (2–3 bullet points)'], 'font-semibold text-lg')}
      {renderSection('Call to Action / Thoughtful Ending', parsed['Call to Action / Thoughtful Ending'], 'font-semibold text-lg', 'mt-1')}
      
      {inVisuals && (
        <div className="mt-8 pt-6 border-t-2 border-dashed border-gray-300 dark:border-gray-600">
          <h2 className="text-xl font-bold mb-4 text-indigo-600 dark:text-indigo-400">Visual Ideas</h2>
          {renderSection('For Slides', visuals['Visual Ideas'], 'font-semibold')}
          {renderSection('Slide Phrases / Power Words', visuals['Slide Phrases'], 'font-semibold')}
          {renderImagePrompts()}
          {renderSection('Stylistic Notes', visuals['Stylistic Notes'], 'font-semibold')}
        </div>
      )}
      <style>{`
        .fade-in {
          animation: fadeIn 0.5s ease-in-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default OutputDisplay;