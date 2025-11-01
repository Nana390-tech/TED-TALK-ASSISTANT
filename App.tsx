import React, { useState, useCallback } from 'react';
import { generateTedTalkScript, generateVisualImage } from './services/gemini';
import OutputDisplay from './components/OutputDisplay';
import { LightbulbIcon, SparklesIcon, XCircleIcon, PrintIcon, DownloadIcon, ImageIcon } from './components/icons';

type ScriptLength = 'short' | 'medium' | 'long';
type ScriptPace = 'relaxed' | 'normal' | 'fast';

const LengthOption: React.FC<{
  value: ScriptLength;
  label: string;
  description: string;
  currentValue: ScriptLength;
  setter: (value: ScriptLength) => void;
  disabled: boolean;
}> = ({ value, label, description, currentValue, setter, disabled }) => (
  <label
    className={`flex-1 p-3 border-2 rounded-lg cursor-pointer transition-colors text-center ${
      currentValue === value
        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/50'
        : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-500'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    <input
      type="radio"
      name="scriptLength"
      value={value}
      checked={currentValue === value}
      onChange={() => setter(value)}
      className="sr-only"
      disabled={disabled}
    />
    <span className="block font-semibold text-gray-800 dark:text-gray-100">{label}</span>
    <span className="block text-sm text-gray-500 dark:text-gray-400">{description}</span>
  </label>
);

const PaceOption: React.FC<{
  value: ScriptPace;
  label: string;
  description: string;
  currentValue: ScriptPace;
  setter: (value: ScriptPace) => void;
  disabled: boolean;
}> = ({ value, label, description, currentValue, setter, disabled }) => (
  <label
    className={`flex-1 p-3 border-2 rounded-lg cursor-pointer transition-colors text-center ${
      currentValue === value
        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/50'
        : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-500'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    <input
      type="radio"
      name="scriptPace"
      value={value}
      checked={currentValue === value}
      onChange={() => setter(value)}
      className="sr-only"
      disabled={disabled}
    />
    <span className="block font-semibold text-gray-800 dark:text-gray-100">{label}</span>
    <span className="block text-sm text-gray-500 dark:text-gray-400">{description}</span>
  </label>
);


const App: React.FC = () => {
  const [userInput, setUserInput] = useState<string>('');
  const [scriptLength, setScriptLength] = useState<ScriptLength>('short');
  const [speakingPace, setSpeakingPace] = useState<ScriptPace>('normal');
  const [generateVisuals, setGenerateVisuals] = useState<boolean>(true);
  const [scriptOutput, setScriptOutput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [isImageLoading, setIsImageLoading] = useState<boolean>(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const exampleIdea = "I want to talk about how being kind can start with one person.";
  const exampleDraft = `Hook: We don’t listen to quiet people enough.
Story: I was a shy student. I had ideas but I didn’t speak because I was afraid of making grammar mistakes.
Core Idea: Quiet students need space, not pressure.
Call to Action: Give one quiet person a chance to speak.`;

  const handleGenerateScript = useCallback(async () => {
    if (!userInput.trim()) {
      setError('Please enter an idea or a draft to get started.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setScriptOutput('');
    setGeneratedImage(null);
    setImageError(null);

    try {
      const result = await generateTedTalkScript(userInput, generateVisuals, scriptLength, speakingPace);
      setScriptOutput(result);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`An error occurred during script generation: ${errorMessage}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  }, [userInput, generateVisuals, scriptLength, speakingPace]);

  const handleGenerateImage = useCallback(async (prompt: string) => {
    setIsImageLoading(true);
    setGeneratedImage(null);
    setImageError(null);
    try {
      const imageB64 = await generateVisualImage(prompt);
      setGeneratedImage(imageB64);
    } catch(e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setImageError(`Image generation failed: ${errorMessage}. Please try another prompt.`);
    } finally {
      setIsImageLoading(false);
    }
  }, []);

  const handleDownloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${generatedImage}`;
    link.download = 'ted-talk-visual.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const Header: React.FC = () => (
    <header className="text-center p-4 md:p-6 border-b border-gray-200 dark:border-gray-700 no-print">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white flex items-center justify-center gap-3">
        <LightbulbIcon />
        ESL TED Talk Assistant
      </h1>
      <p className="mt-2 text-md text-gray-600 dark:text-gray-300">
        Craft your inspiring talk from an idea or a draft.
      </p>
    </header>
  );

  const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md flex items-center gap-3" role="alert">
      <XCircleIcon />
      <div>
        <p className="font-bold">Error</p>
        <p>{message}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans text-gray-800 dark:text-gray-200">
       <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-area, .printable-area * {
            visibility: visible;
          }
          .printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 20px;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Column */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 flex flex-col no-print">
            <div>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">1. Enter Your Idea or Draft</h2>
              <textarea
                className="w-full h-48 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out text-base"
                placeholder="e.g., 'Kindness is contagious' or paste your Hook, Story, etc."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                disabled={isLoading || isImageLoading}
              />
            </div>
            
            <div className="my-4">
                <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">2. Select Script Length</h3>
                <div className="flex flex-col sm:flex-row gap-2">
                    <LengthOption value="short" label="Short" description="~2-3 mins" currentValue={scriptLength} setter={setScriptLength} disabled={isLoading || isImageLoading} />
                    <LengthOption value="medium" label="Medium" description="~4-5 mins" currentValue={scriptLength} setter={setScriptLength} disabled={isLoading || isImageLoading} />
                    <LengthOption value="long" label="Long" description="~6-7 mins" currentValue={scriptLength} setter={setScriptLength} disabled={isLoading || isImageLoading} />
                </div>
            </div>

            <div className="my-4">
                <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">3. Select Speaking Pace</h3>
                <div className="flex flex-col sm:flex-row gap-2">
                    <PaceOption value="relaxed" label="Relaxed" description="~120 WPM" currentValue={speakingPace} setter={setSpeakingPace} disabled={isLoading || isImageLoading} />
                    <PaceOption value="normal" label="Normal" description="~140 WPM" currentValue={speakingPace} setter={setSpeakingPace} disabled={isLoading || isImageLoading} />
                    <PaceOption value="fast" label="Fast" description="~160 WPM" currentValue={speakingPace} setter={setSpeakingPace} disabled={isLoading || isImageLoading} />
                </div>
            </div>

            <div className="mt-auto">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <label className="flex items-center space-x-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={generateVisuals}
                    onChange={() => setGenerateVisuals(!generateVisuals)}
                    className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50"
                    disabled={isLoading || isImageLoading}
                  />
                  <span className="text-gray-700 dark:text-gray-300">Include Visual Ideas</span>
                </label>
                <button
                  onClick={handleGenerateScript}
                  disabled={isLoading || isImageLoading || !userInput.trim()}
                  className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Generating...
                    </>
                  ) : (
                    <>
                      <SparklesIcon />
                      Generate Script
                    </>
                  )}
                </button>
              </div>
              <div className="mt-6 text-sm text-gray-500 dark:text-gray-400">
                  <h3 className="font-semibold mb-2">Need inspiration? Try an example:</h3>
                  <div className="flex flex-col md:flex-row gap-2">
                      <button onClick={() => setUserInput(exampleIdea)} disabled={isLoading || isImageLoading} className="text-left p-2 rounded bg-gray-100 dark:bg-gray-700 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors text-indigo-700 dark:text-indigo-300 text-xs w-full disabled:opacity-50"><strong>Simple Idea:</strong> {exampleIdea}</button>
                      <button onClick={() => setUserInput(exampleDraft)} disabled={isLoading || isImageLoading} className="text-left p-2 rounded bg-gray-100 dark:bg-gray-700 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors text-indigo-700 dark:text-indigo-300 text-xs w-full disabled:opacity-50"><strong>Draft Parts:</strong> We don’t listen...</button>
                  </div>
              </div>
            </div>
          </div>

          {/* Output Column */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">4. Your Generated Script</h2>
               {scriptOutput && !isLoading && (
                 <button onClick={() => window.print()} className="no-print inline-flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                   <PrintIcon />
                   Print Script
                 </button>
               )}
            </div>
            <div className="printable-area prose prose-lg dark:prose-invert max-w-none h-[32rem] overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border dark:border-gray-700">
              {error && <ErrorMessage message={error} />}
              {isLoading && !scriptOutput && (
                 <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                    <svg className="animate-spin h-10 w-10 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p className="font-semibold">Generating your TED Talk...</p>
                    <p className="text-sm">This may take a moment.</p>
                 </div>
              )}
              {!isLoading && !scriptOutput && !error && (
                <div className="flex items-center justify-center h-full text-center text-gray-400 dark:text-gray-500">
                  <p>Your generated script will appear here. <br/> Enter an idea and click "Generate Script" to begin!</p>
                </div>
              )}
              {scriptOutput && <OutputDisplay script={scriptOutput} onGenerateImage={handleGenerateImage} isImageLoading={isImageLoading} />}
            </div>

             {/* Visual Generation Section */}
            {generateVisuals && scriptOutput && !isLoading && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 no-print">
                  <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">5. Generate a Visual</h2>
                  <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border dark:border-gray-700 min-h-[200px] flex items-center justify-center flex-col">
                      {isImageLoading && (
                          <div className="text-center text-gray-500 dark:text-gray-400">
                              <svg className="animate-spin h-8 w-8 mx-auto mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              <p>Creating your image...</p>
                          </div>
                      )}
                      {imageError && <ErrorMessage message={imageError} />}
                      {generatedImage && !isImageLoading && (
                          <div className="w-full text-center">
                              <img src={`data:image/png;base64,${generatedImage}`} alt="Generated visual for TED Talk" className="max-w-full max-h-64 mx-auto rounded-lg shadow-md mb-4"/>
                              <button onClick={handleDownloadImage} className="inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                                  <DownloadIcon />
                                  Download Image
                              </button>
                          </div>
                      )}
                      {!isImageLoading && !generatedImage && !imageError && (
                          <div className="text-center text-gray-400 dark:text-gray-500">
                              <ImageIcon />
                              <p className="mt-2">Click a "Generate Image" button in the script's Visual Ideas section to create a sample slide.</p>
                          </div>
                      )}
                  </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;