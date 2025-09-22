import React, { useState, useEffect } from 'react';
import { StoryPage } from '../types';
import ArrowLeftIcon from './icons/ArrowLeftIcon';
import ArrowRightIcon from './icons/ArrowRightIcon';
import DownloadIcon from './icons/DownloadIcon';
import FileTextIcon from './icons/FileTextIcon';
import ImageEditor from './ImageEditor';
import EditIcon from './icons/EditIcon';
import SaveIcon from './icons/SaveIcon';
import XIcon from './icons/XIcon';
import ImageHistoryControls from './ImageHistoryControls';

// Declare libraries loaded from CDN
declare const html2canvas: any;
declare const jspdf: any;

interface StorybookViewProps {
  storyTitle: string;
  pages: StoryPage[];
  currentPage: number;
  editingImageIndex: number | null;
  onNext: () => void;
  onPrev: () => void;
  onEditImage: (pageIndex: number, base64Image: string, mimeType: string, prompt: string) => Promise<void>;
  onEditText: (pageIndex: number, newText: string) => void;
  onUndoImage: (pageIndex: number) => void;
  onRedoImage: (pageIndex: number) => void;
  onRestart: () => void;
}

const StorybookView: React.FC<StorybookViewProps> = ({ 
  storyTitle,
  pages, 
  currentPage, 
  editingImageIndex,
  onNext, 
  onPrev, 
  onEditImage, 
  onEditText, 
  onUndoImage,
  onRedoImage,
  onRestart 
}) => {
  const page = pages[currentPage];
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isEditingText, setIsEditingText] = useState(false);
  const [editedText, setEditedText] = useState(page.text);

  const currentImageUrl = page.imageUrls && page.imageUrls.length > 0 ? page.imageUrls[page.currentImageIndex] : '';

  useEffect(() => {
    // When the page changes, reset the editing state and update the text
    setIsEditingText(false);
    setEditedText(pages[currentPage].text);
  }, [currentPage, pages]);

  const handleDownloadImage = () => {
    if (!currentImageUrl) return;

    const link = document.createElement('a');
    link.href = currentImageUrl;
    
    const mimeTypeMatch = currentImageUrl.match(/data:image\/([a-zA-Z]+);base64,/);
    const extension = mimeTypeMatch ? mimeTypeMatch[1] : 'png';

    link.download = `storybook-page-${page.page}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveText = () => {
    onEditText(currentPage, editedText);
    setIsEditingText(false);
  };
  
  const handleCancelEditText = () => {
    setEditedText(page.text);
    setIsEditingText(false);
  };

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      const { jsPDF } = jspdf;
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [1024, 768]
      });

      const renderer = document.getElementById('pdf-renderer');
      if (!renderer) {
          throw new Error("PDF renderer element not found.");
      }

      for (let i = 0; i < pages.length; i++) {
        const p = pages[i];
        const imageUrl = p.imageUrls[p.currentImageIndex];
        
        const textNode = document.createTextNode(p.text);
        const pElement = document.createElement('p');
        pElement.appendChild(textNode);
        pElement.style.fontSize = '22px';
        pElement.style.lineHeight = '1.6';
        pElement.style.fontFamily = 'serif';

        const titleHtml = (i === 0 && storyTitle) 
          ? `<h1 style="font-size: 36px; font-family: serif; font-weight: bold; margin-bottom: 20px; color: #1e293b;">${storyTitle}</h1>` 
          : '';
        
        renderer.innerHTML = `
          <div style="display: flex; width: 100%; height: 100%; padding: 40px; box-sizing: border-box; background-color: white; color: #334155;">
            <div style="flex: 1; display: flex; align-items: center; justify-content: center; padding-right: 20px;">
              <img src="${imageUrl}" style="max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 8px;" />
            </div>
            <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; padding-left: 20px;">
              ${titleHtml}
              ${pElement.outerHTML}
            </div>
          </div>
        `;

        const img = renderer.querySelector('img');
        if (img) {
          await new Promise(resolve => {
            if (img.complete) {
              resolve(true);
            } else {
              img.onload = () => resolve(true);
              img.onerror = () => {
                console.error(`Failed to load image for page ${i+1}`);
                resolve(false);
              };
            }
          });
        }
        
        const canvas = await html2canvas(renderer);
        const imgData = canvas.toDataURL('image/png');
        
        if (i > 0) {
          pdf.addPage();
        }
        pdf.addImage(imgData, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());
      }
      pdf.save('gemini-storybook.pdf');
    } catch (error) {
        console.error("Failed to generate PDF:", error);
        alert("Sorry, there was an error creating the PDF. Please try again.");
    } finally {
        if (document.getElementById('pdf-renderer')) {
            document.getElementById('pdf-renderer')!.innerHTML = '';
        }
        setIsDownloadingPdf(false);
    }
  };


  return (
    <>
      <div 
        id="pdf-renderer" 
        style={{ position: 'absolute', left: '-9999px', width: '1024px', height: '768px' }}
      ></div>
      <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
            <div className="flex flex-col">
              <div className="relative flex-grow flex items-center justify-center bg-slate-100 rounded-lg overflow-hidden">
                {currentImageUrl && editingImageIndex !== currentPage ? (
                  <img src={currentImageUrl} alt={`Illustration for page ${page.page}`} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-96 flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
                    {editingImageIndex === currentPage && <span className="ml-4 text-slate-500">Enhancing image...</span>}
                  </div>
                )}
              </div>
              {!isEditingText && (
                 <div className="mt-4 flex items-start justify-between gap-4">
                    <div className="flex-grow">
                        <ImageEditor pageIndex={currentPage} imageUrl={currentImageUrl} onEditImage={onEditImage} />
                    </div>
                    <ImageHistoryControls 
                        canUndo={page.currentImageIndex > 0}
                        canRedo={page.currentImageIndex < page.imageUrls.length - 1}
                        onUndo={() => onUndoImage(currentPage)}
                        onRedo={() => onRedoImage(currentPage)}
                    />
                 </div>
              )}
            </div>
            <div className="flex flex-col">
              <div className="flex-grow relative group">
                {isEditingText ? (
                  <div>
                    <textarea
                      value={editedText}
                      onChange={(e) => setEditedText(e.target.value)}
                      className="w-full h-48 p-2 border-2 border-sky-400 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition resize-none text-slate-700 bg-slate-50 font-serif text-lg"
                      aria-label="Edit story text"
                    />
                    <div className="flex items-center justify-end gap-2 mt-2">
                      <button onClick={handleCancelEditText} className="p-2 text-slate-500 hover:bg-slate-100 rounded-full" aria-label="Cancel edit">
                        <XIcon className="w-5 h-5" />
                      </button>
                      <button onClick={handleSaveText} className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-md hover:bg-sky-600" aria-label="Save text">
                        <SaveIcon className="w-5 h-5" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {currentPage === 0 && storyTitle && (
                      <h1 className="text-3xl font-bold text-slate-800 mb-4 font-serif">{storyTitle}</h1>
                    )}
                    <p className="text-slate-600 text-lg leading-relaxed font-serif">{page.text}</p>
                    <button 
                      onClick={() => setIsEditingText(true)}
                      className="absolute top-0 right-0 p-2 bg-white/50 backdrop-blur-sm rounded-full text-slate-600 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                      aria-label="Edit text"
                    >
                      <EditIcon className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-t">
            <div className="flex items-center gap-2">
              <button
                onClick={onPrev}
                disabled={currentPage === 0}
                className="p-2 bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Previous Page"
              >
                <ArrowLeftIcon className="w-5 h-5" />
              </button>
              <button
                onClick={onNext}
                disabled={currentPage === pages.length - 1}
                className="p-2 bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Next Page"
              >
                <ArrowRightIcon className="w-5 h-5" />
              </button>
            </div>
            
            <div className="text-sm font-medium text-slate-500">
              Page {currentPage + 1} of {pages.length}
            </div>

            <div>
              <button
                onClick={handleDownloadImage}
                disabled={!currentImageUrl}
                className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-md hover:bg-sky-600 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                <DownloadIcon className="w-5 h-5" />
                <span>Download Image</span>
              </button>
            </div>
          </div>
        </div>
        <div className="text-center mt-6 flex justify-center items-center gap-4">
            <button 
              onClick={onRestart}
              className="text-sky-600 hover:text-sky-800 font-semibold transition"
            >
              Create a New Story
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="flex items-center gap-2 text-sky-600 hover:text-sky-800 font-semibold transition disabled:text-slate-400 disabled:cursor-wait"
            >
              {isDownloadingPdf ? (
                <>
                  <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <FileTextIcon className="w-5 h-5" />
                  <span>Download Story PDF</span>
                </>
              )}
            </button>
        </div>
      </div>
    </>
  );
};

export default StorybookView;