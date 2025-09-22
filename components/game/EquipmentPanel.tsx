import React, { useState } from 'react';
import { EquipmentState, InventoryState, EquipmentSlot, Equipment, ItemRarity, Item } from '../../types';
import ItemTooltip from './ItemTooltip';

interface EquipmentPanelProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: InventoryState;
  equipment: EquipmentState;
  onEquipItem: (item: Equipment) => void;
  onUnequipItem: (slot: EquipmentSlot) => void;
}

const getRarityBorder = (rarity: ItemRarity | undefined): string => {
  if (!rarity) return 'border-gray-600';
  switch (rarity) {
    case ItemRarity.COMMON: return 'border-gray-400';
    case ItemRarity.UNCOMMON: return 'border-green-500';
    case ItemRarity.RARE: return 'border-blue-500';
    case ItemRarity.EPIC: return 'border-purple-500';
    case ItemRarity.LEGENDARY: return 'border-amber-400';
    default: return 'border-gray-600';
  }
};

const EquipmentSlotDisplay: React.FC<{
  slot: EquipmentSlot;
  item: Equipment | null;
  onSelectSlot: () => void;
  onUnequip: () => void;
}> = ({ slot, item, onSelectSlot, onUnequip }) => {
    const rarityBorder = getRarityBorder(item?.rarity);

    return (
        <div className="text-center group relative">
            <p className="text-sm font-semibold text-gray-400 mb-1">{slot}</p>
            <div 
                onClick={onSelectSlot}
                className={`h-20 w-20 bg-black/40 rounded-lg border-2 ${rarityBorder} flex items-center justify-center cursor-pointer hover:bg-white/10 transition-all`}
            >
                {item ? (
                    <span className="text-xs text-center font-bold px-1 text-white">{item.name}</span>
                ) : (
                    <span className="text-3xl text-gray-600">+</span>
                )}
            </div>
            {item && (
                 <>
                    <button onClick={onUnequip} className="mt-1 text-xs text-red-400 hover:underline">Tháo</button>
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        <ItemTooltip item={item} />
                    </div>
                 </>
            )}
        </div>
    )
};

const EquipmentPanel: React.FC<EquipmentPanelProps> = ({ isOpen, onClose, inventory, equipment, onEquipItem, onUnequipItem }) => {
  const [selectedSlot, setSelectedSlot] = useState<EquipmentSlot | null>(null);

  if (!isOpen) return null;

  const compatibleItems = selectedSlot 
    ? inventory.items.filter(item => item.type === 'Trang bị' && (item as Equipment).slot === selectedSlot)
    : [];

  const handleSelectSlot = (slot: EquipmentSlot) => {
      setSelectedSlot(slot);
  };
  
  const handleEquipAndCloseSelector = (item: Equipment) => {
    onEquipItem(item);
    setSelectedSlot(null);
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-80 z-50 flex justify-center items-center p-4 animate-fade-in-fast"
      onClick={onClose}
    >
      <div 
        className="bg-gradient-to-br from-[#2a1a3d] to-[#120c18] backdrop-blur-xl border-2 border-[#a08cb6] shadow-[0_0_40px_rgba(160,140,182,0.4),inset_0_0_20px_rgba(160,140,182,0.3)] rounded-2xl w-full max-w-4xl h-[70vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="p-6 text-center border-b-2 border-[#a08cb6]/30">
            <h2 className="text-3xl font-bold text-white font-rajdhani tracking-wider" style={{textShadow: '0 0 10px rgba(224, 37, 133, 0.7)'}}>
                Trang Bị
            </h2>
        </header>
        
        <main className="flex-grow min-h-0 flex">
            {/* Character Doll */}
            <div className="w-1/3 flex flex-col items-center justify-center p-6 space-y-4 border-r-2 border-[#a08cb6]/30">
                <EquipmentSlotDisplay slot={EquipmentSlot.HEAD} item={equipment[EquipmentSlot.HEAD]} onSelectSlot={() => handleSelectSlot(EquipmentSlot.HEAD)} onUnequip={() => onUnequipItem(EquipmentSlot.HEAD)} />
                <div className="flex gap-12">
                    <EquipmentSlotDisplay slot={EquipmentSlot.HANDS} item={equipment[EquipmentSlot.HANDS]} onSelectSlot={() => handleSelectSlot(EquipmentSlot.HANDS)} onUnequip={() => onUnequipItem(EquipmentSlot.HANDS)} />
                    <EquipmentSlotDisplay slot={EquipmentSlot.CHEST} item={equipment[EquipmentSlot.CHEST]} onSelectSlot={() => handleSelectSlot(EquipmentSlot.CHEST)} onUnequip={() => onUnequipItem(EquipmentSlot.CHEST)} />
                </div>
                <EquipmentSlotDisplay slot={EquipmentSlot.LEGS} item={equipment[EquipmentSlot.LEGS]} onSelectSlot={() => handleSelectSlot(EquipmentSlot.LEGS)} onUnequip={() => onUnequipItem(EquipmentSlot.LEGS)} />
                <EquipmentSlotDisplay slot={EquipmentSlot.FEET} item={equipment[EquipmentSlot.FEET]} onSelectSlot={() => handleSelectSlot(EquipmentSlot.FEET)} onUnequip={() => onUnequipItem(EquipmentSlot.FEET)} />
            </div>

            {/* Item Selector */}
            <div className="w-2/3 p-6">
                {!selectedSlot ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500 italic text-lg">Chọn một ô trang bị để xem vật phẩm tương thích.</p>
                    </div>
                ) : (
                    <div>
                        <h3 className="text-xl font-bold text-white mb-4">Vật phẩm cho vị trí: <span className="text-[#e02585]">{selectedSlot}</span></h3>
                        <div className="h-[45vh] overflow-y-auto custom-scrollbar pr-2">
                            {compatibleItems.length === 0 ? (
                                <p className="text-gray-500 italic">Không có vật phẩm nào phù hợp trong túi đồ.</p>
                            ) : (
                                <ul className="space-y-2">
                                    {compatibleItems.map(item => (
                                        <li key={item.id} className="group relative flex justify-between items-center p-3 bg-black/30 rounded-lg border-2 border-transparent hover:border-[#e02585]">
                                            <span className="font-semibold text-white">{item.name}</span>
                                            <button onClick={() => handleEquipAndCloseSelector(item as Equipment)} className="text-sm text-green-400 hover:underline">Mặc</button>
                                            <div className="absolute bottom-full mb-2 right-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                                <ItemTooltip item={item} />
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </main>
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

export default EquipmentPanel;
