import React from 'react';
import { InventoryState, Item, ItemRarity } from '../../types';
import ItemTooltip from './ItemTooltip';

interface InventoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: InventoryState;
}

const getRarityColor = (rarity: ItemRarity): string => {
  switch (rarity) {
    case ItemRarity.COMMON: return 'border-gray-600 hover:border-gray-400';
    case ItemRarity.UNCOMMON: return 'border-green-700 hover:border-green-500';
    case ItemRarity.RARE: return 'border-blue-700 hover:border-blue-500';
    case ItemRarity.EPIC: return 'border-purple-700 hover:border-purple-500';
    case ItemRarity.LEGENDARY: return 'border-amber-600 hover:border-amber-400';
    default: return 'border-gray-700';
  }
};

const InventoryPanel: React.FC<InventoryPanelProps> = ({ isOpen, onClose, inventory }) => {

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-80 z-50 flex justify-center items-center p-4 animate-fade-in-fast"
      onClick={onClose}
    >
      <div 
        className="bg-gradient-to-br from-[#1e122b] to-[#120c18] backdrop-blur-xl border-2 border-[#633aab] shadow-[0_0_40px_rgba(99,58,171,0.5),inset_0_0_20px_rgba(99,58,171,0.3)] rounded-2xl w-full max-w-2xl h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-6 text-center border-b-2 border-[#633aab]/30">
            <h2 className="text-3xl font-bold text-white font-rajdhani tracking-wider" style={{textShadow: '0 0 10px rgba(167, 139, 250, 0.7)'}}>
                Túi Đồ
            </h2>
        </header>
        
        <main className="flex-grow min-h-0 p-4">
            <div className="h-full overflow-y-auto custom-scrollbar pr-2">
                {inventory.items.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500 italic">Túi đồ trống.</p>
                    </div>
                ) : (
                    <ul className="space-y-2">
                        {inventory.items.map(item => {
                            const rarityClass = getRarityColor(item.rarity);
                            return (
                                <li key={item.id} className={`group relative flex items-center justify-between p-3 bg-black/30 rounded-lg border-2 transition-all ${rarityClass}`}>
                                    <div className="flex items-center gap-3">
                                        <span className="font-semibold text-white">{item.name}</span>
                                        <span className="text-xs text-gray-400">({item.type})</span>
                                    </div>
                                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                        <ItemTooltip item={item} />
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </main>

        <footer className="p-4 border-t-2 border-[#633aab]/30 bg-black/20 flex-shrink-0 text-center">
             <p className="text-sm text-gray-400 font-mono">Số ô: {inventory.items.length} / {inventory.capacity}</p>
        </footer>
      </div>
       <style>{`
        @keyframes fade-in-fast {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in-fast { animation: fade-in-fast 0.3s ease-out forwards; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #633aab; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #e02585; }
      `}</style>
    </div>
  );
};

export default InventoryPanel;