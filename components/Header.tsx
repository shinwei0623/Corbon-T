import React from 'react';
import { ViewState } from '../types';
import { Leaf, List, BarChart3, PlusCircle } from 'lucide-react';

interface HeaderProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, setView }) => {
  return (
    <header className="bg-forest-700 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-md mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-2" onClick={() => setView(ViewState.FORM)}>
          <Leaf className="h-6 w-6" />
          <h1 className="text-lg font-bold tracking-wide">森林碳匯調查</h1>
        </div>
        
        <nav className="flex space-x-4">
          <button 
            onClick={() => setView(ViewState.FORM)}
            className={`p-2 rounded-full transition-colors ${currentView === ViewState.FORM ? 'bg-forest-600' : 'hover:bg-forest-600'}`}
            aria-label="New Record"
          >
            <PlusCircle className="h-5 w-5" />
          </button>
          <button 
            onClick={() => setView(ViewState.LIST)}
            className={`p-2 rounded-full transition-colors ${currentView === ViewState.LIST ? 'bg-forest-600' : 'hover:bg-forest-600'}`}
            aria-label="List Records"
          >
            <List className="h-5 w-5" />
          </button>
          <button 
            onClick={() => setView(ViewState.DASHBOARD)}
            className={`p-2 rounded-full transition-colors ${currentView === ViewState.DASHBOARD ? 'bg-forest-600' : 'hover:bg-forest-600'}`}
            aria-label="Dashboard"
          >
            <BarChart3 className="h-5 w-5" />
          </button>
        </nav>
      </div>
    </header>
  );
};