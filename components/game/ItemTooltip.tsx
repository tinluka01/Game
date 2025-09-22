import React from 'react';
import { Item, Equipment, ItemRarity } from '../../types';

interface ItemTooltipProps {
  item: Item;
}

const getRarityColor = (rarity: ItemRarity): string => {
  switch (rarity) {
    case ItemRarity.COMMON: return 'text-gray-300';
    case ItemRarity.UNCOMMON: return 'text-green-400';
    case ItemRarity.RARE: return 'text-blue-400';
    case ItemRarity.EPIC: return 'text-purple-400';
    case ItemRarity.LEGENDARY: return 'text-amber-400';
    default: return 'text-white';
  }
};

const ItemTooltip: React.FC<ItemTooltipProps> = ({ item }) => {
  const isEquipment = item.type === 'Trang bị';
  const equipment = isEquipment ? (item as Equipment) : null;
  const rarityColor = getRarityColor(item.rarity);

  return (
    <div className="p-3 bg-gray-900/80 backdrop-blur-sm border border-gray-600 rounded-lg shadow-xl text-sm w-64">
      <h3 className={`font-bold text-base ${rarityColor}`}>{item.name}</h3>
      <p className={`text-xs font-semibold ${rarityColor} mb-2`}>{item.rarity} {item.type}</p>
      
      <hr className="border-gray-700 my-2" />
      
      {equipment?.specialEffect && (
        <p className="text-cyan-300 italic mb-2">"{equipment.specialEffect}"</p>
      )}

      <p className="text-gray-400 italic">{item.description}</p>
    </div>
  );
};

export default ItemTooltip;