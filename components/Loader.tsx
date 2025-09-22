import React from 'react';
import MagicWandIcon from './icons/MagicWandIcon';

interface LoaderProps {
  message: string;
}

const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="fixed inset-0 bg-slate-900 bg-opacity-75 flex flex-col items-center justify-center z-50 text-white">
      <MagicWandIcon className="w-16 h-16 animate-pulse text-sky-400" />
      <h2 className="text-2xl font-bold mt-4">Weaving Magic...</h2>
      <p className="mt-2 text-lg text-slate-300">{message}</p>
    </div>
  );
};

export default Loader;
