import React from 'react';
import UndoIcon from './icons/UndoIcon';
import RedoIcon from './icons/RedoIcon';

interface ImageHistoryControlsProps {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

const ImageHistoryControls: React.FC<ImageHistoryControlsProps> = ({ canUndo, canRedo, onUndo, onRedo }) => {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onUndo}
        disabled={!canUndo}
        className="p-2 bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Undo image change"
      >
        <UndoIcon className="w-5 h-5" />
      </button>
      <button
        onClick={onRedo}
        disabled={!canRedo}
        className="p-2 bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Redo image change"
      >
        <RedoIcon className="w-5 h-5" />
      </button>
    </div>
  );
};

export default ImageHistoryControls;