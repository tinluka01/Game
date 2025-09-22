import React, { useState, useEffect, useMemo } from 'react';
import { useSettings } from '../../hooks/useSettings';
import { WorldCreationState, GameState, Skill, ViewMode, CharacterStat, AiSettings, NarrativePerspective, EntityTarget, StatAction, StatScopes, Item, NPC } from '../../types';
import { useGameEngine } from '../../hooks/useGameEngine';
import CharacterSheet from '../game/CharacterSheet';
import StoryLog from '../game/StoryLog';
import ChoiceBox from '../game/ChoiceBox';
import Button from '../ui/Button';
import TokenCounter from '../game/TokenCounter';
import ExitConfirmationModal from '../game/ExitConfirmationModal';
import * as GameSaveService from '../../services/GameSaveService';
import NpcCodex from '../game/NpcCodex';
import RequestCounter from '../game/RequestCounter';
import IntroductoryModal from '../game/IntroductoryModal';
import { BookIcon } from '../icons/BookIcon';
import SkillCodex from '../game/SkillCodex';
import SkillAcquisitionModal from '../game/SkillAcquisitionModal';
import ConfirmationModal from '../ui/ConfirmationModal';
import PowerCreationModal from '../game/PowerCreationModal';
import { WandIcon } from '../icons/WandIcon';
import useLocalStorage from '../../hooks/useLocalStorage';
import ViewModeToggle from '../game/ViewModeToggle';
import { UserIcon } from '../icons/UserIcon';
import { UsersIcon } from '../icons/UsersIcon';
import AbilityEditModal from '../game/AbilityEditModal';
import { CogIcon } from '../icons/CogIcon';
import GameSettingsModal from '../game/GameSettingsModal';
import StatDetailModal from '../game/StatDetailModal';
import StatCreationModal from '../game/StatCreationModal';
import { BrainIcon } from '../icons/BrainIcon';
import AiControlModal from '../game/AiControlModal';
import { ChronicleIcon } from '../icons/ChronicleIcon';
import ChroniclePanel from '../game/ChroniclePanel';
import InventoryPanel from '../game/InventoryPanel';
import { InventoryIcon } from '../icons/InventoryIcon';
import { InteractionIcon } from '../icons/InteractionIcon';
import NpcInteractionModal from '../game/NpcInteractionModal';
import SaveLoadModal from '../ui/SaveLoadModal';
import { WorldIcon } from '../icons/WorldIcon';
import WorldCodexModal from '../game/WorldCodexModal';
import DirectStatEditModal from '../game/DirectStatEditModal';
import { InfoIcon } from '../icons/InfoIcon';
import ProgressionSystemModal from '../game/ProgressionSystemModal';
import SystemNotification from '../ui/SystemNotification';
import { DebugIcon } from '../icons/DebugIcon';
import DebugModal from '../game/DebugModal';
import GuideModal from '../game/GuideModal';


interface GameScreenProps {
  onBackToMenu: () => void;
  initialData: WorldCreationState | GameState;
  settingsHook: ReturnType<typeof useSettings>;
}

type LeftPanelTab = 'info' | 'skills';

type DirectEditData = {
    target: {
        entityType: 'player' | 'npc';
        entityId?: string;
        propertyPath: string;
    };
    label: string;
    value: string | number;
    inputType: 'text' | 'number' | 'textarea';
} | null;

const ChevronIcon: React.FC<{ isExpanded: boolean }> = ({ isExpanded }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-[#a08cb6] transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);


const GameScreen: React.FC<GameScreenProps> = ({ onBackToMenu, initialData, settingsHook }) => {
  const { 
      gameState, isLoading, error, handlePlayerChoice, initializeGame, 
      lastTurnTokenCount, totalTokenCount, triggerSaveToFile, 
      skillToLearn, confirmLearnSkill, declineLearnSkill, manuallyAcquireSkill,
      createPowerFromDescription,
      toggleNpcProtection, reorderNpc, npcToDelete, requestNpcDeletion, confirmNpcDeletion, cancelNpcDeletion,
      skillToDelete, requestSkillDeletion, confirmSkillDeletion, cancelSkillDeletion,
      editingAbility, requestAbilityEdit, confirmAbilityEdit, cancelAbilityEdit,
      recentlyUpdatedPlayerStats, recentlyUpdatedNpcStats,
      triggerRetry, canRetry,
      handleUpdateStat, handleDeleteStat, handleCreateStat,
      updateAiSettings, updateNarrativePerspective, updateWorldCodex,
      handleMassDeleteStats, handleRefineStats, handleReconstructEntity,
      handleRewriteTurn, canRewrite,
      handleCorrectTurn, canCorrect,
      handleSanitizeGameState,
      presentNpcIds,
      updateEntityProperty,
      finalCoreStats,
  } = useGameEngine(initialData, settingsHook);
  
  const [viewMode, setViewMode] = useLocalStorage<ViewMode>('bms-view-mode', 'mobile');
  const [autoHideActionPanel, setAutoHideActionPanel] = useLocalStorage<boolean>('bms-auto-hide-panel', false);
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isPowerCreationModalOpen, setIsPowerCreationModalOpen] = useState(false);
  const [isGameSettingsModalOpen, setIsGameSettingsModalOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [isAiControlModalOpen, setIsAiControlModalOpen] = useState(false);
  const [isStatCreationModalOpen, setIsStatCreationModalOpen] = useState(false);
  const [isIntroModalOpen, setIsIntroModalOpen] = useState(false);
  const [isWorldCodexModalOpen, setIsWorldCodexModalOpen] = useState(false);
  const [isProgressionModalOpen, setIsProgressionModalOpen] = useState(false);
  const [isGameInitialized, setIsGameInitialized] = useState(false);
  const [activeLeftTab, setActiveLeftTab] = useState<LeftPanelTab>('info');
  const [openRightAccordion, setOpenRightAccordion] = useState<'interact' | 'npcs' | 'chronicle' | null>('interact');
  const [customAction, setCustomAction] = useState('');
  const [isActionsPanelCollapsed, setIsActionsPanelCollapsed] = useState(false);
  const [isRewriteConfirmOpen, setIsRewriteConfirmOpen] = useState(false);
  const [isCorrectionConfirmOpen, setIsCorrectionConfirmOpen] = useState(false);
  const [isInventoryPanelOpen, setIsInventoryPanelOpen] = useState(false);
  const [interactingNpc, setInteractingNpc] = useState<NPC | null>(null);
  const [directEditData, setDirectEditData] = useState<DirectEditData>(null);
  const [notifications, setNotifications] = useState<{ id: number, message: string }[]>([]);
  const [isDebugModalOpen, setIsDebugModalOpen] = useState(false);
  const [viewingStat, setViewingStat] = useState<{ 
      stat: CharacterStat & { name: string }; 
      ownerName: string;
      ownerType: 'player' | 'npc';
      ownerId?: string;
  } | null>(null);
  const [entityActionToConfirm, setEntityActionToConfirm] = useState<{
    target: EntityTarget;
    action: StatAction;
    scopes: StatScopes;
    message: string;
    directive?: string;
    newPersonality?: string;
  } | null>(null);
  
  const isNewGame = useMemo(() => initialData && !('history' in initialData), [initialData]);

  const presentNpcs = useMemo(() => {
    if (!gameState || !presentNpcIds) return [];
    const presentNpcMap = new Map(gameState.npcs.map(npc => [npc.id, npc]));
    return presentNpcIds.map(id => presentNpcMap.get(id)).filter((npc): npc is NPC => !!npc);
  }, [gameState, presentNpcIds]);

  useEffect(() => {
    if (isNewGame) {
      setIsIntroModalOpen(true);
    } else {
      setIsGameInitialized(true);
    }
  }, [isNewGame]);

  const latestTurn = gameState?.history[gameState?.history.length - 1];

  useEffect(() => {
    if (!latestTurn?.storyText) return;

    const notificationRegex = /\[Ting!(.*?)\]/g;
    const matches = [...latestTurn.storyText.matchAll(notificationRegex)];

    if (matches.length > 0) {
      const newNotifications = matches.map(match => ({
        id: Date.now() + Math.random(),
        message: match[1].trim(),
      }));
      setNotifications(prev => [...prev, ...newNotifications]);
    }
  }, [latestTurn]);

  const handleDismissNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const processedHistory = useMemo(() => {
    if (!gameState?.history) return [];
    return gameState.history.map(turn => {
      const newTurn = { ...turn };
      if (newTurn.storyText) {
          newTurn.storyText = newTurn.storyText.replace(/\[Ting!(.*?)\]/g, '').trim();
      }
      if (newTurn.omniscientInterlude?.text) {
          newTurn.omniscientInterlude = {
              ...newTurn.omniscientInterlude,
              text: newTurn.omniscientInterlude.text.replace(/\[Ting!(.*?)\]/g, '').trim()
          };
      }
      return newTurn;
    });
  }, [gameState?.history]);


  const handleIntroModalClose = () => {
    setIsIntroModalOpen(false);
    if (isNewGame && !isGameInitialized) {
      initializeGame();
      setIsGameInitialized(true);
    }
  };

  const handleCreatePower = async (data: {name: string, description: string}) => {
    setIsPowerCreationModalOpen(false);
    await createPowerFromDescription(data.name, data.description);
  };

  const handleCreateStatAndClose = (newStatData: CharacterStat & { name: string }) => {
    handleCreateStat(newStatData);
    setIsStatCreationModalOpen(false);
  };
  
  const handleSaveRequest = () => {
    setIsExitModalOpen(false);
    setIsSaveModalOpen(true);
  };

  const handleSaveToSlot = (slot: number) => {
    if (gameState) {
      GameSaveService.saveManualSave(slot, gameState);
    }
    onBackToMenu();
  };
  
  const doPlayerChoice = async (choice: string) => {
    await handlePlayerChoice(choice);
    setCustomAction('');
    if (autoHideActionPanel) {
      setIsActionsPanelCollapsed(true);
    }
  };

  const handleNpcInteraction = (actionString: string) => {
      setInteractingNpc(null); // Close modal immediately for responsiveness
      doPlayerChoice(actionString);
  };

  const handleUseSkill = (skill: Skill, abilityName: string) => {
     setCustomAction(`Sử dụng kỹ năng: ${skill.name} - ${abilityName}.`);
  };
  
  const handleRequestRewrite = () => {
    if (canRewrite) {
        setIsRewriteConfirmOpen(true);
    }
  };

  const handleConfirmRewrite = () => {
      setIsRewriteConfirmOpen(false);
      handleRewriteTurn();
  };

  const handleRequestCorrection = () => {
    if (canCorrect) {
        setIsCorrectionConfirmOpen(true);
    }
  };

  const handleConfirmCorrection = () => {
      setIsCorrectionConfirmOpen(false);
      handleCorrectTurn();
  };


  const numTurns = gameState?.history.length ?? 0;
  const totalRequests = numTurns > 0 
      ? (numTurns * 2) + Math.floor(numTurns / 5) 
      : (isGameInitialized ? 2 : 0);
      
  const worldContextForModal = gameState?.worldContext || (isNewGame ? initialData as WorldCreationState : null);
  const aiSettings = gameState?.aiSettings;
  const hasProgressionSystems = !!(worldContextForModal?.cultivationSystem?.length || worldContextForModal?.rankSystem?.length);

  const handleStatClick = (stat: CharacterStat & { name: string }, ownerName: string, ownerType: 'player' | 'npc', ownerId?: string) => {
    setViewingStat({ stat, ownerName, ownerType, ownerId });
  };
  
  const handleExecuteEntityAction = (target: EntityTarget, action: StatAction, scopes: StatScopes, directive?: string, newPersonality?: string) => {
    if (!gameState) return;

    let message = '';

    if (action === 'SANITIZE') {
        message = `Bạn có chắc chắn muốn **LÀM SẠCH TOÀN BỘ DỮ LIỆU** game không? Hành động này sẽ yêu cầu AI viết lại tất cả các thuộc tính và biên niên sử nhạy cảm thành ngôn ngữ trung tính để "lách" bộ lọc an toàn. <strong>Bạn nên sao lưu game trước khi thực hiện.</strong> Hành động này không thể hoàn tác.`;
    } else {
        let targetName = "Lỗi";
        if (target === 'PLAYER') {
            targetName = `Nhân vật chính (${gameState.worldContext.character.name})`;
        } else if (target === 'ALL_NPCS') {
            targetName = "TẤT CẢ NPC";
        } else {
            const npc = gameState.npcs.find(n => n.id === target);
            targetName = npc ? `NPC ${npc.name}` : "NPC không xác định";
        }
        
        if (action === 'RECONSTRUCT') {
            message = `Bạn có chắc chắn muốn **TÁI CẤU TRÚC** toàn bộ trạng thái của **${targetName}**? Toàn bộ thuộc tính hiện tại sẽ bị xóa và thay thế. Hành động này không thể hoàn tác.`;
        } else {
            const actionText = action === 'DELETE' ? 'XÓA' : 'TINH GỌN';
            
            const scopeKeys = Object.keys(scopes).filter(k => scopes[k as keyof StatScopes]) as (keyof StatScopes)[];
            if (scopeKeys.length === 0) {
                alert("Vui lòng chọn ít nhất một phạm vi để thực hiện hành động.");
                return;
            }

            const scopeTranslations: Record<keyof StatScopes, string> = {
                REGULAR: 'Trạng thái thông thường',
                SPECIAL: 'Năng lực/Vật phẩm',
                KNOWLEDGE: 'Tri thức/Nhận thức'
            };
            const scopeText = scopeKeys.map(k => scopeTranslations[k]).join(', ');
            
            message = `Bạn có chắc chắn muốn **${actionText}** các loại thuộc tính sau: **[${scopeText}]** khỏi **${targetName}**? Hành động này không thể hoàn tác.`;
        }
    }

    setEntityActionToConfirm({ target, action, scopes, message, directive, newPersonality });
  };
  
  const confirmEntityAction = () => {
    if (!entityActionToConfirm) return;
    const { target, action, scopes, directive, newPersonality } = entityActionToConfirm;

    if (action === 'DELETE') {
      handleMassDeleteStats(target, scopes);
    } else if (action === 'REFINE') {
      handleRefineStats(target, scopes);
    } else if (action === 'RECONSTRUCT') {
        handleReconstructEntity(target, directive || '', newPersonality);
    } else if (action === 'SANITIZE') {
        handleSanitizeGameState();
    }
    
    setEntityActionToConfirm(null);
  };

  const handleOpenDirectEdit = (
      entityType: 'player' | 'npc',
      entityId: string | undefined,
      propertyPath: string,
      currentValue: string | number,
      label: string
  ) => {
      const inputType = typeof currentValue === 'number' 
          ? 'number' 
          : (String(currentValue).length > 50 ? 'textarea' : 'text');
      setDirectEditData({
          target: { entityType, entityId, propertyPath },
          label,
          value: currentValue,
          inputType
      });
  };

  const handleSaveDirectEdit = (newValue: string | number) => {
      if (directEditData) {
          const { entityType, entityId, propertyPath } = directEditData.target;
          updateEntityProperty(entityType, entityId, propertyPath, newValue);
      }
      setDirectEditData(null);
  };


  const LeftPanelTabButton: React.FC<{ tabId: string; currentTab: string; onClick: (tabId: any) => void; children: React.ReactNode }> = ({ tabId, currentTab, onClick, children }) => {
    const isActive = tabId === currentTab;
    return (
        <button
            onClick={() => onClick(tabId)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold uppercase tracking-wider transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1d1526] focus:ring-[#e02585] ${
                isActive 
                    ? 'text-white bg-[#e02585] shadow-[0_0_8px_rgba(224,37,133,0.5)]' 
                    : 'text-[#a08cb6] bg-black/20 hover:bg-white/10'
            }`}
        >
            {children}
        </button>
    );
  };

  return (
    <div className="relative h-screen bg-[#120c18] text-[#e8dff5] flex flex-col p-2 sm:p-4 overflow-hidden">
       <div className="absolute inset-0 theme-sensual-bg opacity-70"></div>
       <style>{`
        .theme-sensual-bg {
          background-image: radial-gradient(circle at top right, rgba(127, 59, 155, 0.4), transparent 40%),
                            radial-gradient(circle at bottom left, rgba(224, 37, 133, 0.3), transparent 50%);
        }
        .main-grid {
          grid-template-columns: minmax(320px, 25%) 1fr minmax(300px, 22%);
        }
        .title-glow {
            animation: title-pulse 5s ease-in-out infinite;
        }
        @keyframes title-pulse {
            0%, 100% { text-shadow: 0 0 5px #fff, 0 0 10px #e02585, 0 0 20px #e02585; }
            50% { text-shadow: 0 0 8px #fff, 0 0 18px #e02585, 0 0 30px #e02585; }
        }
        @keyframes fade-in-fast {
          from { opacity: 0; } to { opacity: 1; }
        }
        .animate-fade-in-fast { animation: fade-in-fast 0.2s ease-out forwards; }
        #actions-panel::-webkit-scrollbar { width: 6px; }
        #actions-panel::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); border-radius: 10px; }
        #actions-panel::-webkit-scrollbar-thumb { background-color: #633aab; border-radius: 10px; }
        #actions-panel::-webkit-scrollbar-thumb:hover { background-color: #e02585; }
        @keyframes nsfw-glow {
          0%, 100% { box-shadow: 0 0 8px 2px rgba(236, 72, 153, 0.5); }
          50% { box-shadow: 0 0 16px 4px rgba(236, 72, 153, 0.8); }
        }
        .nsfw-indicator {
          animation: nsfw-glow 2.5s ease-in-out infinite;
        }
       `}</style>
      
      {notifications.map(notification => (
        <SystemNotification
          key={notification.id}
          message={notification.message}
          onDismiss={() => handleDismissNotification(notification.id)}
        />
      ))}

      <header className={`relative w-full flex-shrink-0 z-20 transition-all duration-500 ease-in-out overflow-hidden ${
          viewMode === 'mobile' && isActionsPanelCollapsed ? 'max-h-0 mb-0' : 'max-h-40 mb-2 sm:mb-4'
        }`}>
          <div className="flex justify-between items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-wider title-glow flex items-center gap-3">
              Bách Mật Sáng Thế Giả
              {gameState?.isInNsfwScene && (
                <span className="nsfw-indicator text-xs font-bold uppercase tracking-widest text-pink-300 bg-pink-800/50 px-2 py-1 rounded-md">NSFW</span>
              )}
            </h1>
            <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-end">
              <div className="flex items-center gap-2 p-1 rounded-lg border border-solid border-[#3a2d47]/50 bg-[#1d1526]/80">
                  <button onClick={() => setIsInventoryPanelOpen(true)} disabled={!isGameInitialized} className="flex items-center gap-1.5 text-sm font-semibold text-[#a08cb6] rounded-md px-2 py-1.5 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-50" title="Túi Đồ"><InventoryIcon /> <span className="hidden sm:inline">Túi Đồ</span></button>
                  <button onClick={() => setIsWorldCodexModalOpen(true)} disabled={!isGameInitialized} className="flex items-center gap-1.5 text-sm font-semibold text-[#a08cb6] rounded-md px-2 py-1.5 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-50" title="Sổ Tay Thế Giới"><WorldIcon /> <span className="hidden sm:inline">Thế Giới</span></button>
                  {hasProgressionSystems && <button onClick={() => setIsProgressionModalOpen(true)} disabled={!isGameInitialized} className="flex items-center gap-1.5 text-sm font-semibold text-[#a08cb6] rounded-md px-2 py-1.5 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-50" title="Hệ Thống Thế Giới"><InfoIcon /> <span className="hidden sm:inline">Hệ Thống</span></button>}
              </div>
               <button 
                  onClick={() => setIsDebugModalOpen(true)}
                  disabled={!isGameInitialized}
                  className="p-2.5 rounded-lg border border-solid border-[#3a2d47]/50 bg-[#1d1526]/80 text-[#a08cb6] hover:bg-[#3a2d47] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                  title="Mở bảng gỡ lỗi">
                  <DebugIcon />
              </button>
              <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} disabled={!isGameInitialized} />
               <button 
                  onClick={() => setIsGameSettingsModalOpen(true)}
                  disabled={!isGameInitialized}
                  className="p-2.5 rounded-lg border border-solid border-[#3a2d47]/50 bg-[#1d1526]/80 text-[#a08cb6] hover:bg-[#3a2d47] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                  title="Cài đặt trong game">
                  <CogIcon />
              </button>
              <TokenCounter lastTurn={lastTurnTokenCount} total={totalTokenCount} />
              <RequestCounter count={totalRequests} />
              <Button onClick={triggerSaveToFile} variant="secondary" className="!py-2 !px-3 !text-xs sm:!text-sm" disabled={!isGameInitialized}>Lưu File</Button>
              <Button onClick={() => setIsExitModalOpen(true)} variant="secondary" className="!py-2 !px-3 !text-xs sm:!text-sm">Thoát</Button>
            </div>
          </div>
      </header>

      <main className={`relative flex-grow w-full min-h-0 ${viewMode === 'desktop' ? 'grid main-grid gap-4' : 'flex flex-col'}`}>
        {/* Left Panel */}
        <div className={`${viewMode === 'desktop' 
            ? 'flex flex-col h-full min-h-0' 
            : `fixed z-40 inset-y-0 left-0 w-4/5 max-w-sm h-full transform transition-transform duration-300 ease-in-out ${isLeftPanelOpen ? 'translate-x-0' : '-translate-x-full'}`
        }`}>
            <div className="bg-[#1d1526]/95 backdrop-blur-sm rounded-2xl border border-solid border-[#633aab]/70 shadow-[0_0_20px_rgba(99,58,171,0.4)] h-full flex flex-col">
                <div className="flex-shrink-0 flex overflow-hidden rounded-t-xl">
                    <LeftPanelTabButton tabId="info" currentTab={activeLeftTab} onClick={setActiveLeftTab}><UserIcon className="h-5 w-5" /> <span>Nhân Vật</span></LeftPanelTabButton>
                    <LeftPanelTabButton tabId="skills" currentTab={activeLeftTab} onClick={setActiveLeftTab}><WandIcon className="h-5 w-5" /> <span>Kỹ Năng</span></LeftPanelTabButton>
                </div>
                <div className="flex-grow min-h-0 overflow-y-auto">
                    {gameState && isGameInitialized && aiSettings && (
                        <>
                            <div style={{ display: activeLeftTab === 'info' ? 'block' : 'none' }} className="h-full">
                                <CharacterSheet 
                                    stats={gameState.playerStats}
                                    coreStats={finalCoreStats}
                                    cultivation={gameState.cultivation}
                                    character={gameState.worldContext.character}
                                    playerStatOrder={gameState.playerStatOrder || []}
                                    onStatClick={(stat) => handleStatClick(stat, gameState.worldContext.character.name, 'player')}
                                    isLoading={isLoading}
                                    recentlyUpdatedStats={recentlyUpdatedPlayerStats}
                                    onOpenCreateStatModal={() => setIsStatCreationModalOpen(true)}
                                    isCheatModeOn={aiSettings.isCheatModeOn}
                                    onOpenDirectEdit={handleOpenDirectEdit}
                                />
                            </div>
                            <div style={{ display: activeLeftTab === 'skills' ? 'block' : 'none' }} className="h-full">
                                <SkillCodex
                                    skills={gameState.playerSkills}
                                    onUseSkill={handleUseSkill}
                                    onRequestDelete={requestSkillDeletion}
                                    onRequestEdit={requestAbilityEdit}
                                    onOpenPowerCreationModal={() => setIsPowerCreationModalOpen(true)}
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>

        {/* Center Panel */}
        <div className="flex flex-col min-h-0 flex-grow">
            {isLoading && isGameInitialized && !skillToLearn && (
                 <div className="flex-grow flex items-center justify-center bg-[#1d1526]/80 rounded-2xl">
                    <div className="text-center">
                        <p className="text-xl animate-pulse">AI đang suy tư...</p>
                        <p className="text-sm text-gray-400 mt-2">Vui lòng chờ trong giây lát.</p>
                    </div>
                </div>
            )}
            {!isLoading && !isGameInitialized && !error && (
                 <div className="flex-grow flex items-center justify-center bg-[#1d1526]/80 rounded-2xl">
                    <div className="text-center">
                        <p className="text-xl">Chào mừng đến Vị Diện Mới</p>
                        <p className="text-sm text-gray-400 mt-2">Đọc kĩ bối cảnh và bắt đầu cuộc phiêu lưu của bạn.</p>
                    </div>
                </div>
            )}
            {error && (
                <div className="flex-grow flex flex-col justify-center bg-red-900/50 rounded-2xl p-4">
                    <div className="flex flex-col text-center w-full max-w-full h-full max-h-full">
                        <p className="text-xl text-red-300 flex-shrink-0">Đã xảy ra lỗi</p>
                        <div className="flex justify-center items-center gap-4 my-4 flex-shrink-0">
                            {canRetry && (
                                <Button onClick={triggerRetry} variant="primary" className="w-auto !py-2 !px-4 !text-sm">Thử lại</Button>
                            )}
                            <Button onClick={onBackToMenu} variant="secondary" className="w-auto !py-2 !px-4 !text-sm">Về Menu</Button>
                        </div>
                        <div className="bg-black/20 rounded-md overflow-y-auto flex-grow min-h-0">
                            <p className="text-sm text-red-200 p-3 whitespace-pre-wrap text-left font-mono" dangerouslySetInnerHTML={{ __html: error.replace(/\n/g, '<br />') }} />
                        </div>
                    </div>
                </div>
            )}
            {gameState && isGameInitialized && !error && aiSettings && (
                <>
                    <div className="flex-grow bg-[#1d1526]/80 rounded-2xl overflow-y-auto p-6 min-h-0 border border-solid border-[#633aab]/70 shadow-[0_0_20px_rgba(99,58,171,0.4)] transition-all duration-300">
                        <StoryLog history={processedHistory} />
                    </div>
                    <div className="flex-shrink-0 pt-2 flex flex-col">
                        <button
                            onClick={() => setIsActionsPanelCollapsed(!isActionsPanelCollapsed)}
                            className="w-full flex items-center justify-center gap-2 py-2 mb-2 text-sm uppercase font-rajdhani font-bold text-[#e02585] bg-[#1d1526]/80 rounded-lg border border-solid border-[#633aab]/70 hover:bg-[#e02585]/20 hover:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#120c18] focus:ring-[#e02585]"
                            aria-expanded={!isActionsPanelCollapsed}
                            aria-controls="actions-panel"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-transform duration-300 ${isActionsPanelCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                            </svg>
                            <span>{isActionsPanelCollapsed ? 'Hiện Bảng Hành Động' : 'Ẩn Bảng Hành Động'}</span>
                        </button>
                        
                        <div
                            id="actions-panel"
                            className={`transition-all duration-500 ease-in-out ${isActionsPanelCollapsed ? 'overflow-hidden' : 'overflow-y-auto'}`}
                            style={{ maxHeight: isActionsPanelCollapsed ? '0px' : '45vh' }}
                        >
                            <ChoiceBox 
                                choices={latestTurn?.choices || []} 
                                onChoice={doPlayerChoice}
                                isLoading={isLoading || !!skillToLearn}
                                aiSettings={aiSettings}
                                customAction={customAction}
                                onCustomActionChange={setCustomAction}
                                onOpenAiControlModal={() => setIsAiControlModalOpen(true)}
                                canRewrite={canRewrite}
                                onRequestRewrite={handleRequestRewrite}
                                canCorrect={canCorrect}
                                onRequestCorrection={handleRequestCorrection}
                            />
                        </div>
                    </div>
                </>
            )}
        </div>

        {/* Right Panel */}
        <div className={`${viewMode === 'desktop' 
            ? 'flex flex-col h-full min-h-0' 
            : `fixed z-40 inset-y-0 right-0 w-4/5 max-w-sm h-full transform transition-transform duration-300 ease-in-out ${isRightPanelOpen ? 'translate-x-0' : 'translate-x-full'}`
        }`}>
            {gameState && isGameInitialized && aiSettings && (
                <div className="bg-[#1d1526]/95 backdrop-blur-sm h-full w-full rounded-2xl border border-solid border-[#633aab]/70 shadow-[0_0_20px_rgba(99,58,171,0.4)] flex flex-col overflow-hidden">
                    {/* Interaction Accordion */}
                    <div className={`flex flex-col ${openRightAccordion === 'interact' ? 'flex-grow min-h-0' : 'flex-shrink-0'}`}>
                        <button 
                            onClick={() => setOpenRightAccordion(p => p === 'interact' ? null : 'interact')}
                            className="w-full flex justify-between items-center p-4 text-left transition-colors duration-200 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            aria-expanded={openRightAccordion === 'interact'}
                        >
                            <h2 className="text-lg font-bold text-white flex items-center gap-3"><InteractionIcon /> <span>Tương Tác</span></h2>
                            <ChevronIcon isExpanded={openRightAccordion === 'interact'} />
                        </button>
                        {openRightAccordion === 'interact' && (
                             <div className="flex-grow min-h-0 animate-fade-in-fast p-2 custom-scrollbar overflow-y-auto">
                                {presentNpcs.length > 0 ? (
                                    <ul className="space-y-2">
                                        {presentNpcs.map(npc => (
                                            <li key={npc.id}>
                                                <button onClick={() => setInteractingNpc(npc)} className="w-full text-left p-3 bg-black/20 rounded-lg hover:bg-white/10 transition-colors border border-transparent hover:border-white/20">
                                                    <p className="font-bold text-white">{npc.name}</p>
                                                    <p className="text-xs text-gray-400 italic truncate">{npc.status}</p>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-center text-sm text-gray-500 p-4">Không có ai ở gần để tương tác.</p>
                                )}
                            </div>
                        )}
                    </div>
                    {/* NPC Accordion */}
                    <div className={`flex flex-col border-t border-solid border-[#633aab]/70 ${openRightAccordion === 'npcs' ? 'flex-grow min-h-0' : 'flex-shrink-0'}`}>
                        <button 
                            onClick={() => setOpenRightAccordion(p => p === 'npcs' ? null : 'npcs')}
                            className="w-full flex justify-between items-center p-4 text-left transition-colors duration-200 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            aria-expanded={openRightAccordion === 'npcs'}
                        >
                            <h2 className="text-lg font-bold text-white flex items-center gap-3"><UsersIcon className="h-5 w-5" /> <span>Hồ Sơ</span></h2>
                            <ChevronIcon isExpanded={openRightAccordion === 'npcs'} />
                        </button>
                        {openRightAccordion === 'npcs' && (
                            <div className="flex-grow min-h-0 animate-fade-in-fast">
                                <NpcCodex 
                                    npcs={gameState.npcs} 
                                    onToggleProtection={toggleNpcProtection} 
                                    onDeleteRequest={requestNpcDeletion} 
                                    onReorderNpc={reorderNpc} 
                                    onStatClick={handleStatClick}
                                    recentlyUpdatedStats={recentlyUpdatedNpcStats}
                                    isCheatModeOn={aiSettings.isCheatModeOn}
                                    onOpenDirectEdit={handleOpenDirectEdit}
                                />
                            </div>
                        )}
                    </div>

                    {/* Chronicle Accordion */}
                    <div className={`flex flex-col border-t border-solid border-[#633aab]/70 ${openRightAccordion === 'chronicle' ? 'flex-grow min-h-0' : 'flex-shrink-0'}`}>
                        <button 
                            onClick={() => setOpenRightAccordion(p => p === 'chronicle' ? null : 'chronicle')}
                            className="w-full flex justify-between items-center p-4 text-left transition-colors duration-200 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            aria-expanded={openRightAccordion === 'chronicle'}
                        >
                            <h2 className="text-lg font-bold text-white flex items-center gap-3"><ChronicleIcon /> <span>Biên Niên Ký</span></h2>
                            <ChevronIcon isExpanded={openRightAccordion === 'chronicle'} />
                        </button>
                        {openRightAccordion === 'chronicle' && (
                            <div className="flex-grow min-h-0 animate-fade-in-fast">
                                <ChroniclePanel history={gameState.chronicleHistory} />
                            </div>
                        )}
                    </div>
                     {/* Spacer to push items up if all are closed */}
                    {openRightAccordion === null && <div className="flex-grow"></div>}
                </div>
            )}
        </div>
      </main>

      {/* Mobile UI Elements */}
      {viewMode === 'mobile' && (isLeftPanelOpen || isRightPanelOpen) && (
          <div 
              className="fixed inset-0 bg-black/60 z-30 animate-fade-in-fast"
              onClick={() => {
                  setIsLeftPanelOpen(false);
                  setIsRightPanelOpen(false);
              }}
          />
      )}
      {viewMode === 'mobile' && isGameInitialized && !isLeftPanelOpen && !isRightPanelOpen && (
          <>
              <button 
                  onClick={() => setIsLeftPanelOpen(true)}
                  className="fixed z-20 top-1/2 -translate-y-1/2 left-0 bg-[#e02585] text-white p-2 rounded-r-lg shadow-lg transform hover:scale-110 transition-transform"
                  aria-label="Mở bảng nhân vật"
              >
                  <UserIcon />
              </button>
              <button
                  onClick={() => setIsRightPanelOpen(true)}
                  className="fixed z-20 top-1/2 -translate-y-1/2 right-0 bg-[#e02585] text-white p-2 rounded-l-lg shadow-lg transform hover:scale-110 transition-transform"
                  aria-label="Mở bảng NPC & Biên Niên Ký"
              >
                  <UsersIcon />
              </button>
          </>
      )}

      {/* Modals */}
      <GuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
      />
      <ProgressionSystemModal
        isOpen={isProgressionModalOpen}
        onClose={() => setIsProgressionModalOpen(false)}
        worldContext={worldContextForModal}
      />
      <DirectStatEditModal
        isOpen={!!directEditData}
        onClose={() => setDirectEditData(null)}
        initialData={directEditData}
        onSave={handleSaveDirectEdit}
      />
      <WorldCodexModal
        isOpen={isWorldCodexModalOpen}
        onClose={() => setIsWorldCodexModalOpen(false)}
        worldContext={gameState?.worldContext || null}
        onSave={updateWorldCodex}
      />
      <NpcInteractionModal
        isOpen={!!interactingNpc}
        onClose={() => setInteractingNpc(null)}
        npc={interactingNpc}
        gameState={gameState}
        onInteract={handleNpcInteraction}
      />
      <AiControlModal
        isOpen={isAiControlModalOpen}
        onClose={() => setIsAiControlModalOpen(false)}
        aiSettings={aiSettings}
        onSettingsChange={updateAiSettings}
        isLoading={isLoading}
        npcs={gameState?.npcs || []}
        onExecuteEntityAction={handleExecuteEntityAction}
      />
      <StatDetailModal 
        isOpen={!!viewingStat}
        onClose={() => setViewingStat(null)}
        stat={viewingStat?.stat}
        ownerName={viewingStat?.ownerName || ''}
        ownerType={viewingStat?.ownerType}
        ownerId={viewingStat?.ownerId}
        onSave={(oldStatName, newStatData, ownerType, ownerId) => 
            handleUpdateStat(ownerType, ownerId, oldStatName, newStatData)
        }
        onDelete={(statName, ownerType, ownerId) => 
            handleDeleteStat(ownerType, ownerId, statName)
        }
      />
       <StatCreationModal
        isOpen={isStatCreationModalOpen}
        onClose={() => setIsStatCreationModalOpen(false)}
        onSubmit={handleCreateStatAndClose}
      />
      <ExitConfirmationModal
        isOpen={isExitModalOpen}
        onClose={() => setIsExitModalOpen(false)}
        onSaveRequest={handleSaveRequest}
        onExitWithoutSaving={onBackToMenu}
      />
      <SaveLoadModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        mode="save"
        onSlotClick={handleSaveToSlot}
        gameStateForSave={gameState || undefined}
      />
       <PowerCreationModal
        isOpen={isPowerCreationModalOpen}
        onClose={() => setIsPowerCreationModalOpen(false)}
        onSubmit={handleCreatePower}
        isLoading={isLoading}
      />
      {worldContextForModal && (
         <IntroductoryModal
            isOpen={isIntroModalOpen}
            onClose={handleIntroModalClose}
            worldContext={worldContextForModal}
            confirmText={isGameInitialized ? "Đóng" : "Bước Vào Thế Giới"}
        />
      )}
      <SkillAcquisitionModal
          isOpen={!!skillToLearn}
          skill={skillToLearn}
          onConfirm={confirmLearnSkill}
          onDecline={declineLearnSkill}
      />
      <ConfirmationModal
        isOpen={!!npcToDelete}
        onClose={cancelNpcDeletion}
        onConfirm={confirmNpcDeletion}
        title="Xác nhận Xóa NPC"
        confirmText="Xóa Vĩnh Viễn"
        cancelText="Hủy"
        confirmVariant="primary"
      >
        <p>Hành động này sẽ xóa vĩnh viễn NPC khỏi thế giới.</p>
        <p className="font-bold mt-2">Bạn có chắc chắn muốn xóa {npcToDelete?.name} không?</p>
      </ConfirmationModal>
      
      <ConfirmationModal
        isOpen={!!skillToDelete}
        onClose={cancelSkillDeletion}
        onConfirm={confirmSkillDeletion}
        title="Xác nhận Quên Kỹ Năng"
        confirmText="Xác nhận Quên"
        cancelText="Hủy"
        confirmVariant="primary"
      >
        <p>Hành động này sẽ khiến bạn vĩnh viễn quên đi kỹ năng này.</p>
        <p className="font-bold mt-2">Bạn có chắc chắn muốn quên đi '{skillToDelete?.name}' không?</p>
      </ConfirmationModal>
       <AbilityEditModal
        isOpen={!!editingAbility}
        onClose={cancelAbilityEdit}
        onSave={confirmAbilityEdit}
        abilityData={editingAbility}
        isLoading={isLoading}
      />
      <GameSettingsModal
        isOpen={isGameSettingsModalOpen}
        onClose={() => setIsGameSettingsModalOpen(false)}
        autoHideActionPanel={autoHideActionPanel}
        setAutoHideActionPanel={setAutoHideActionPanel}
        narrativePerspective={gameState?.worldContext.narrativePerspective}
        onNarrativePerspectiveChange={updateNarrativePerspective}
        onOpenGuideModal={() => {
          setIsGameSettingsModalOpen(false);
          setIsGuideModalOpen(true);
        }}
      />
      <ConfirmationModal
        isOpen={!!entityActionToConfirm}
        onClose={() => setEntityActionToConfirm(null)}
        onConfirm={confirmEntityAction}
        title="Xác nhận Hành Động Nâng Cao"
        confirmText="Xác Nhận"
        cancelText="Hủy"
        confirmVariant="primary"
      >
        <p className="text-left" dangerouslySetInnerHTML={{ __html: entityActionToConfirm?.message || '' }} />
      </ConfirmationModal>
      <ConfirmationModal
        isOpen={isRewriteConfirmOpen}
        onClose={() => setIsRewriteConfirmOpen(false)}
        onConfirm={handleConfirmRewrite}
        title="Xác nhận Viết Lại Cốt Truyện"
        confirmText="Viết Lại"
        cancelText="Hủy"
      >
          <p>Hành động này sẽ yêu cầu AI viết lại một kết quả <strong>hoàn toàn mới</strong> cho hành động cuối cùng của bạn:</p>
          <p className="italic font-semibold text-white mt-2">"{gameState?.history[gameState.history.length - 1]?.playerAction}"</p>
          <p className="mt-2">Cốt truyện hiện tại của lượt này sẽ bị <strong>xóa và thay thế vĩnh viễn</strong>.</p>
          <p className="font-bold mt-2">Bạn có chắc chắn muốn tiếp tục không?</p>
      </ConfirmationModal>
      <ConfirmationModal
        isOpen={isCorrectionConfirmOpen}
        onClose={() => setIsCorrectionConfirmOpen(false)}
        onConfirm={handleConfirmCorrection}
        title="Xác nhận Chỉnh Lối Tường Thuật"
        confirmText="Chỉnh Lối"
        cancelText="Hủy"
      >
          <p>Hành động này sẽ yêu cầu AI <strong>viết tiếp</strong> cốt truyện từ hành động cuối cùng của bạn, bỏ qua kết quả hiện tại.</p>
          <p className="mt-2">Sử dụng chức năng này khi AI bị lặp lại văn bản hoặc không thúc đẩy câu chuyện tiến lên.</p>
          <p className="font-bold mt-2">Bạn có chắc chắn muốn tiếp tục không?</p>
      </ConfirmationModal>
      {gameState && (
        <InventoryPanel 
            isOpen={isInventoryPanelOpen}
            onClose={() => setIsInventoryPanelOpen(false)}
            inventory={gameState.inventory}
        />
      )}
      <DebugModal
        isOpen={isDebugModalOpen}
        onClose={() => setIsDebugModalOpen(false)}
        gameState={gameState}
      />
    </div>
  );
};

export default GameScreen;