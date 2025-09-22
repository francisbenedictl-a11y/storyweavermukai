import React, { useState, useCallback, useEffect } from 'react';
import { StoryPage, StoryPageData } from './types';
import { generateStory, generateImageFromPrompt, editImage, isApiKeySet } from './services/geminiService';
import StoryInputForm from './components/StoryInputForm';
import StorybookView from './components/StorybookView';
import Loader from './components/Loader';
import BookOpenIcon from './components/icons/BookOpenIcon';

const App: React.FC = () => {
  const [storyTitle, setStoryTitle] = useState('');
  const [storyPages, setStoryPages] = useState<StoryPage[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [editingImageIndex, setEditingImageIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [apiKeyIsSet] = useState(isApiKeySet());

  useEffect(() => {
    if (error) {
      alert(error);
      setIsLoading(false);
      setEditingImageIndex(null);
      setError(null);
    }
  }, [error]);

  const handleGenerateStory = useCallback(async (title: string, prompt: string) => {
    setIsLoading(true);
    setStoryTitle(title);
    setStoryPages([]);
    setCurrentPage(0);
    setError(null);

    try {
      setLoadingMessage('Dreaming up your story...');
      const storyData: StoryPageData[] = await generateStory(prompt);

      const initialPages: StoryPage[] = storyData.map(data => ({ 
        ...data, 
        imageUrls: [],
        currentImageIndex: -1,
      }));
      setStoryPages(initialPages);

      for (let i = 0; i < storyData.length; i++) {
        setLoadingMessage(`Painting scene ${i + 1} of ${storyData.length}...`);
        const imageUrl = await generateImageFromPrompt(storyData[i].imagePrompt);
        setStoryPages(prevPages => {
          const newPages = [...prevPages];
          newPages[i].imageUrls = [imageUrl];
          newPages[i].currentImageIndex = 0;
          return newPages;
        });
      }
    } catch (err) {
      console.error(err);
      setError(`Failed to create story. ${err instanceof Error ? err.message : 'Please try again.'}`);
      setStoryPages([]);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, []);

  const handleEditImage = async (pageIndex: number, base64Image: string, mimeType: string, prompt: string) => {
    setEditingImageIndex(pageIndex);
    try {
      const page = storyPages[pageIndex];
      const { imageUrls, currentImageIndex } = page;
      
      const newImageUrl = await editImage(base64Image, mimeType, prompt);

      // Truncate history if editing from a past state
      const newHistory = imageUrls.slice(0, currentImageIndex + 1);
      newHistory.push(newImageUrl);

      setStoryPages(prev => {
        const newPages = [...prev];
        newPages[pageIndex] = {
          ...newPages[pageIndex],
          imageUrls: newHistory,
          currentImageIndex: newHistory.length - 1,
        };
        return newPages;
      });
    } catch (err) {
      console.error(err);
      setError(`Failed to edit image. ${err instanceof Error ? err.message : 'Please try again.'}`);
    } finally {
      setEditingImageIndex(null);
    }
  };
  
  const handleEditText = (pageIndex: number, newText: string) => {
    setStoryPages(prev => {
      const newPages = [...prev];
      if (newPages[pageIndex]) {
        newPages[pageIndex].text = newText;
      }
      return newPages;
    });
  };

  const handleUndoImage = (pageIndex: number) => {
    setStoryPages(prev => {
      const newPages = [...prev];
      const page = newPages[pageIndex];
      if (page && page.currentImageIndex > 0) {
        page.currentImageIndex--;
      }
      return newPages;
    });
  };

  const handleRedoImage = (pageIndex: number) => {
    setStoryPages(prev => {
      const newPages = [...prev];
      const page = newPages[pageIndex];
      if (page && page.currentImageIndex < page.imageUrls.length - 1) {
        page.currentImageIndex++;
      }
      return newPages;
    });
  };

  const handleRestart = () => {
    setStoryPages([]);
    setCurrentPage(0);
    setError(null);
    setIsLoading(false);
    setStoryTitle('');
  }

  const handleNextPage = () => {
    if (currentPage < storyPages.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };
  
  if (!apiKeyIsSet) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 font-sans">
        <div className="w-full max-w-lg mx-auto bg-white rounded-2xl shadow-2xl p-8 text-center">
            <BookOpenIcon className="w-16 h-16 mx-auto text-red-500" />
            <h1 className="text-3xl font-bold text-slate-800 mt-4">Configuration Required</h1>
            <p className="text-slate-600 mt-3 text-lg">
              Welcome to Gemini Storybook Weaver!
            </p>
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 font-semibold">
                Gemini API Key Not Found
              </p>
              <p className="text-slate-600 mt-2 text-sm">
                This application requires a configured <code>API_KEY</code> environment variable to function.
              </p>
            </div>
            <p className="text-slate-500 mt-6 text-sm">
              Please ensure your environment is set up correctly to start creating stories.
            </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 font-sans text-slate-800">
      {isLoading && <Loader message={loadingMessage} />}
      
      {storyPages.length === 0 ? (
        <StoryInputForm onGenerate={handleGenerateStory} isLoading={isLoading} />
      ) : (
        <StorybookView
          storyTitle={storyTitle}
          pages={storyPages}
          currentPage={currentPage}
          editingImageIndex={editingImageIndex}
          onNext={handleNextPage}
          onPrev={handlePrevPage}
          onEditImage={handleEditImage}
          onEditText={handleEditText}
          onUndoImage={handleUndoImage}
          onRedoImage={handleRedoImage}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
};

export default App;