import React, { useState } from 'react';
import MagicWandIcon from './icons/MagicWandIcon';
import ImageIcon from './icons/ImageIcon';
import XIcon from './icons/XIcon';

interface ImageEditorProps {
  pageIndex: number;
  imageUrl: string;
  onEditImage: (pageIndex: number, base64Image: string, mimeType: string, prompt: string) => Promise<void>;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ pageIndex, imageUrl, onEditImage }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const handleEdit = async () => {
    if (!editPrompt.trim() || isEditing) return;

    setIsEditing(true);
    try {
      const mimeTypeMatch = imageUrl.match(/data:(image\/[a-zA-Z]+);base64,/);
      const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/png';
      const base64Data = imageUrl.substring(imageUrl.indexOf(',') + 1);
      
      await onEditImage(pageIndex, base64Data, mimeType, editPrompt);
      setEditPrompt('');
      setIsOpen(false);
    } catch (error) {
      console.error("Failed to edit image:", error);
      alert("Sorry, we couldn't edit the image. Please try a different prompt.");
    } finally {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsOpen(false);
    setEditPrompt('');
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200 transition-colors border border-slate-300"
        aria-label="Open image editor"
      >
        <ImageIcon className="w-5 h-5" />
        <span>Edit Image</span>
      </button>
    );
  }

  return (
    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
      <label htmlFor="edit-prompt" className="block text-sm font-medium text-slate-700 mb-1">
        Describe your changes to the image:
      </label>
      <div className="relative">
        <textarea
          id="edit-prompt"
          value={editPrompt}
          onChange={(e) => setEditPrompt(e.target.value)}
          placeholder="e.g., add a friendly squirrel on the branch"
          className="w-full h-24 p-2 pr-24 border-slate-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500 sm:text-sm resize-none"
          disabled={isEditing}
        />
        <div className="absolute top-2 right-2 flex flex-col gap-2">
          <button
            onClick={handleEdit}
            disabled={isEditing || !editPrompt.trim()}
            className="inline-flex items-center justify-center p-2 border border-transparent text-sm font-medium rounded-md text-white bg-sky-500 hover:bg-sky-600 disabled:bg-slate-400"
            aria-label="Apply image changes"
          >
            {isEditing ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <MagicWandIcon className="w-5 h-5" />
            )}
          </button>
          <button
            onClick={handleCancel}
            disabled={isEditing}
            className="inline-flex items-center justify-center p-2 border border-slate-300 text-sm font-medium rounded-md text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50"
            aria-label="Cancel image edit"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;