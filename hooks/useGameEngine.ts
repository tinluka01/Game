import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useSettings } from './useSettings';
import { WorldCreationState, GameState, GameTurn, CharacterStats, NPC, NPCUpdate, CharacterStat, CharacterStatUpdate, Skill, LustModeFlavor, ApiKeySource, NpcMindset, Ability, DestinyCompassMode, StatChanges, AiSettings, NarrativePerspective, EntityTarget, StatScopes, StatType, StatTypeGroup, ChronicleEntry, CultivationState, CharacterCoreStats, EquipmentSlot, InventoryState, EquipmentState, Item, GameTime, NpcMood } from '../types';
import * as storytellerService from '../services/GeminiStorytellerService';
import * as GameSaveService from '../services/GameSaveService';

// FIX: Define DEFAULT_API_KEYS to resolve reference errors in handleApiError.
const DEFAULT_API_KEYS = [
  "AIzaSyDZWsb-UkBUef0PkkBy0GqaS_ot7kHlEqw",
  "AIzaSyAqWkF1C8w1G78_UhMCOlbAfM9t4CRsW4U",
  "AIzaSyAWygxbPzJzntYVePPoetvSshKhjX6BUKw",
  "AIzaSyCbu80amG8vxdTr52CrHkELfI0jZtoWSRU",
  "AIzaSyD0_0kFBXgCi7_ayRD-3-1weP7RoPxbsVg",
  "AIzaSyD1nUD-tTqYsCfEK4FTqpez7HaH885aIcg"
];

/**
 * Converts an array of stat updates from the AI into the CharacterStats object format used by the game state.
 * @param updates - The array of stat update objects from the AI.
 * @returns A CharacterStats object.
 */
function convertStatUpdatesArrayToObject(updates: CharacterStatUpdate[]): CharacterStats {
    const statsObject: CharacterStats = {};
    if (!updates || !Array.isArray(updates)) {
        return statsObject;
    }
    for (const update of updates) {
        // The 'name' property from the update becomes the key.
        const { name, ...restOfStat } = update;
        if (name) {
            statsObject[name] = restOfStat;
        }
    }
    return statsObject;
}


function applyNpcUpdates(currentNpcs: NPC[], updates: NPCUpdate[]): NPC[] {
    let newNpcList = [...currentNpcs];

    // Comprehensive fix: Ensure `updates` is always an array before iterating.
    (updates ?? []).forEach(update => {
        const index = newNpcList.findIndex(npc => npc.id === update.id);

        switch (update.action) {
            case 'CREATE':
                if (index === -1 && update.payload) {
                    const { statsChanges, ...otherPayload } = update.payload;
                    const statsObject = convertStatUpdatesArrayToObject(statsChanges?.statsToUpdate || []);
                    
                    const newNpc: NPC = {
                        id: update.id,
                        name: otherPayload.name || "Nhân vật không tên",
                        gender: otherPayload.gender || "Chưa rõ",
                        personality: otherPayload.personality || "Chưa rõ",
                        relationship: otherPayload.relationship || "Chưa rõ",
                        status: otherPayload.status || "Chưa có thông tin.",
                        lastInteractionSummary: otherPayload.lastInteractionSummary || "Chưa có tương tác.",
                        stats: Object.keys(statsObject).length > 0 ? statsObject : undefined,
                        factionId: otherPayload.factionId,
                        isProtected: otherPayload.isProtected || false,
                        sortOrder: newNpcList.length,
                        nhanSac: otherPayload.nhanSac ?? 80,
                        miLuc: otherPayload.miLuc ?? 80,
                        vanKhi: otherPayload.vanKhi ?? 50,
                        ngoaiHinh: otherPayload.ngoaiHinh ?? '',
                        thienCam: otherPayload.thienCam ?? 50,
                        phucTung: otherPayload.phucTung ?? 0,
                        thoaMan: otherPayload.thoaMan ?? 0,
                        mood: otherPayload.mood ?? NpcMood.BINH_THUONG,
                        pregnancy: otherPayload.pregnancy ?? null,
                    };

                    newNpcList.push(newNpc);
                }
                break;
            case 'UPDATE':
                 if (index !== -1 && update.payload) {
                    const existingNpc = newNpcList[index];
                    const { statsChanges, ...otherPayload } = update.payload;

                    const newNpcStats = { ...(existingNpc.stats || {}) };

                    // Comprehensive fix: Safely access statsChanges properties.
                    if (statsChanges) {
                        // Handle deletions
                        (statsChanges.statsToDelete ?? []).forEach(statName => {
                            delete newNpcStats[statName];
                        });
                        // Handle updates/additions
                        (statsChanges.statsToUpdate ?? []).forEach(statUpdate => {
                            const { name, ...restOfStat } = statUpdate;
                            if (name) {
                                newNpcStats[name] = restOfStat;
                            }
                        });
                    }

                    const updatedNpc: NPC = {
                        ...existingNpc,
                        ...otherPayload,
                        stats: Object.keys(newNpcStats).length > 0 ? newNpcStats : undefined
                    };

                    // Data Integrity Check
                    if (!updatedNpc.personality) updatedNpc.personality = "Chưa rõ";
                    if (!updatedNpc.relationship) updatedNpc.relationship = "Chưa rõ";
                    if (!updatedNpc.status) updatedNpc.status = "Chưa có thông tin.";
                    if (!updatedNpc.lastInteractionSummary) updatedNpc.lastInteractionSummary = "Chưa có tương tác.";

                    newNpcList[index] = updatedNpc;
                }
                break;
            case 'DELETE':
                if (index !== -1) {
                    const npcToDelete = newNpcList[index];
                    if (npcToDelete.isProtected) {
                        break;
                    }
                    newNpcList.splice(index, 1);
                }
                break;
        }
    });

    return newNpcList;
}

const defaultAiSettings = (worldContext?: WorldCreationState): AiSettings => ({
    isLogicModeOn: true,
    isCheatModeOn: false,
    lustModeFlavor: null,
    npcMindset: 'DEFAULT',
    isConscienceModeOn: false,
    isStrictInterpretationOn: false,
    destinyCompassMode: 'NORMAL',
    flowOfDestinyInterval: 3,
    // NSFW settings are now part of AI settings
    isNsfw: worldContext?.isNsfw ?? true,
    isAdvancedNsfw: worldContext?.isAdvancedNsfw ?? false,
    nsfwIntensity: worldContext?.nsfwIntensity ?? 5,
    useCustomNsfwStyle: worldContext?.useCustomNsfwStyle ?? false,
    customNsfwStyle: worldContext?.customNsfwStyle ?? '',
});


const defaultEquipmentState: EquipmentState = {
    [EquipmentSlot.HEAD]: null,
    [EquipmentSlot.CHEST]: null,
    [EquipmentSlot.LEGS]: null,
    [EquipmentSlot.HANDS]: null,
    [EquipmentSlot.FEET]: null,
};

const defaultTime: GameTime = { day: 1, hour: 8, minute: 0 };


type ActionContext = {
    type: 'initializeGame' | 'handlePlayerChoice' | 'manuallyAcquireSkill' | 'createPowerFromDescription' | 'refineStats' | 'rewriteTurn' | 'reconstructEntity' | 'correctTurn' | 'sanitizeGameState';
    payload: any;
};

// Pure function to calculate time advancement.
const calculateTimeAdvance = (
    time: GameTime, 
    coreStats: CharacterCoreStats, 
    isInNsfwScene: boolean,
    lastStaminaDepletionTimestamp: number,
    minutes: number
): { newTime: GameTime; newCoreStats: CharacterCoreStats; newLastStaminaDepletionTimestamp: number } => {
    let { day, hour, minute } = time;

    minute += minutes;

    while (minute >= 60) {
        minute -= 60;
        hour++;
    }
    while (hour >= 24) {
        hour -= 24;
        day++;
    }
    
    const newTime: GameTime = { day, hour, minute };
    let newCoreStats = { ...coreStats };
    let newLastStaminaDepletionTimestamp = lastStaminaDepletionTimestamp;
    
    // Daily TL Reset
    if (newTime.day > time.day) {
        newCoreStats.tl = newCoreStats.maxTl;
    }

    // Periodic TL Depletion in NSFW scenes
    const currentTotalMinutes = (day - 1) * 24 * 60 + hour * 60 + minute;
    if (isInNsfwScene && newCoreStats.tl > 0) {
         if (currentTotalMinutes - newLastStaminaDepletionTimestamp >= 30) {
            newCoreStats.tl = Math.max(0, newCoreStats.tl - 1);
            newLastStaminaDepletionTimestamp = currentTotalMinutes;
        }
    }

    return { 
        newTime,
        newCoreStats,
        newLastStaminaDepletionTimestamp
    };
};


export function useGameEngine(
    initialData: WorldCreationState | GameState | null,
    settingsHook: ReturnType<typeof useSettings>
) {
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [previousGameState, setPreviousGameState] = useState<GameState | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lastTurnTokenCount, setLastTurnTokenCount] = useState(0);
    const [totalTokenCount, setTotalTokenCount] = useState(0);
    const [skillToLearn, setSkillToLearn] = useState<Skill | null>(null);
    const [npcToDelete, setNpcToDelete] = useState<NPC | null>(null);
    const [presentNpcIds, setPresentNpcIds] = useState<string[] | null>(null);
    const [recentlyUpdatedPlayerStats, setRecentlyUpdatedPlayerStats] = useState<Set<string>>(new Set());
    const [recentlyUpdatedNpcStats, setRecentlyUpdatedNpcStats] = useState<Map<string, Set<string>>>(new Map());
    
    const [skillToDelete, setSkillToDelete] = useState<Skill | null>(null);
    const [editingAbility, setEditingAbility] = useState<{ skillName: string; ability: Ability } | null>(null);
    const [lastFailedAction, setLastFailedAction] = useState<ActionContext | null>(null);

    const { settings, rotateApiKey } = settingsHook;
    
    const retryAttemptRef = useRef(0);
    const prevApiKeyIndexRef = useRef(settings.currentApiKeyIndex);

    const canRetry = !!lastFailedAction;
    const canRewrite = !!previousGameState && !isLoading;
    const canCorrect = canRewrite;
    
    // NEW: Memoized final stats calculation
    const finalCoreStats = useMemo<CharacterCoreStats | null>(() => {
        if (!gameState) return null;
        
        // Start with a fresh copy of base stats
        const finalStats = { ...gameState.coreStats };

        // Apply equipment bonuses
        Object.values(gameState.equipment).forEach(item => {
            if (item && item.stats) {
                for (const statKey in item.stats) {
                    const key = statKey as keyof Omit<CharacterCoreStats, 'hp' | 'mp' | 'cum' | 'tl'>;
                    if (typeof finalStats[key] === 'number' && typeof item.stats[key] === 'number') {
                        (finalStats[key] as number) += item.stats[key]!;
                    }
                }
            }
        });

        // TODO: Apply stat buffs/debuffs from playerStats in the future

        return finalStats;

    }, [gameState?.coreStats, gameState?.equipment]);



    const handleApiError = (e: any, context: ActionContext) => {
        console.error(`API Error during ${context.type}:`, e);

        const errorMessage = e.message || "Lỗi không xác định";
        const isQuotaError = /quota|rate limit|RESOURCE_EXHAUSTED/i.test(errorMessage);
        const isKeyError = /API key not valid|permission denied|API_KEY/i.test(errorMessage) && !isQuotaError;
        const isSafetyError = /\[safety\]|blocked|stop|PROHIBITED_CONTENT/i.test(errorMessage);

        // 1. Handle Quota Errors first and stop rotation.
        if (isQuotaError) {
            const finalErrorMessage = `**BẠN ĐÃ VƯỢT QUÁ HẠN MỨC YÊU CẦU API.**\n\nĐiều này thường xảy ra khi gửi quá nhiều yêu cầu trong một thời gian ngắn (requests per minute). Google áp dụng giới hạn chung cho tất cả các khóa API thuộc cùng một tài khoản/dự án.\n\n**Gợi ý:**\n1.  **Vui lòng chờ khoảng 1 phút** rồi nhấn "Thử lại".\n2.  Nếu vẫn không được, hãy thử lại sau hoặc sử dụng một khóa API từ một **dự án Google Cloud hoàn toàn khác**.\n\nChi tiết lỗi: ${errorMessage}`;
            setError(finalErrorMessage);
            setIsLoading(false);
            setLastFailedAction(context); // Allow manual retry
            retryAttemptRef.current = 0; // Reset retry counter
            return; // STOP execution here
        }

        // 2. Handle Safety Errors
        if (isSafetyError) {
             const finalErrorMessage = `Hành động của bạn đã bị chặn bởi bộ lọc an toàn của AI. Điều này thường xảy ra với nội dung quá nhạy cảm.\n\n**Gợi ý:**\n1. Nhấn **"Thử lại"** (đôi khi có thể thành công).\n2. Sử dụng chức năng **"Làm Sạch Dữ Liệu"** trong Bảng Điều Khiển Thực Thể để giảm độ nhạy cảm của dữ liệu game.\n3. Chỉnh sửa hành động của bạn theo hướng trung tính hơn.\n\nChi tiết lỗi: ${errorMessage}`;
            setError(finalErrorMessage);
            setIsLoading(false);
            setLastFailedAction(context); // Allow retry for safety errors
            retryAttemptRef.current = 0;
            return;
        }

        // 3. Handle Key Errors with rotation
        if (isKeyError) {
            const failedKeyIndex = settings.apiKeySource === ApiKeySource.CUSTOM 
                ? settings.currentApiKeyIndex 
                : settings.currentDefaultKeyIndex;
            const failedKeySource = settings.apiKeySource;
            const canRotate = (settings.apiKeySource === ApiKeySource.CUSTOM && settings.customApiKeys.filter(k => k && k.trim() !== '').length > 1) || 
                              (settings.apiKeySource === ApiKeySource.DEFAULT && DEFAULT_API_KEYS.length > 1);
            const maxAttempts = failedKeySource === ApiKeySource.CUSTOM 
                ? settings.customApiKeys.filter(k => k && k.trim() !== '').length || 1
                : DEFAULT_API_KEYS.length;
            
            if (canRotate && retryAttemptRef.current < maxAttempts - 1) {
                retryAttemptRef.current += 1;
                setLastFailedAction(context);
                setError(`Khóa API ở vị trí ${failedKeyIndex + 1} (${failedKeySource}) đã gặp lỗi. Đang tự động thử khóa tiếp theo...`);
                rotateApiKey();
            } else {
                let finalErrorMessage = `Khóa API (vị trí ${failedKeyIndex + 1}) không hợp lệ hoặc đã bị vô hiệu hóa.\n\nChi tiết: ${errorMessage}`;
                if (canRotate && maxAttempts > 1) {
                    finalErrorMessage = `Tất cả ${maxAttempts} khóa API cung cấp đều đã gặp lỗi. Lỗi cuối cùng tại vị trí ${failedKeyIndex + 1}.\n\nVui lòng kiểm tra lại danh sách khóa.\n\nChi tiết: ${errorMessage}`;
                }
                
                setError(finalErrorMessage);
                setIsLoading(false);
                setLastFailedAction(context);
            }
            return; // STOP
        }

        // 4. Handle other unexpected errors
        const finalErrorMessage = `Đã xảy ra lỗi không mong muốn từ phía API.\n\nChi tiết: ${errorMessage}`;
        setError(finalErrorMessage);
        setIsLoading(false);
        setLastFailedAction(context);
    };
    
    const triggerRetry = useCallback(() => {
        if (!lastFailedAction) return;

        setError(null);
        setIsLoading(true);

        const { type, payload } = lastFailedAction;
        
        console.log(`Retrying action: ${type} (Attempt ${retryAttemptRef.current + 1})`);

        switch (type) {
            case 'initializeGame':
                initializeGame({ isRetry: true });
                break;
            case 'handlePlayerChoice':
                handlePlayerChoice(payload.choice, { isRetry: true, isRewrite: payload.isRewrite, isCorrection: payload.isCorrection });
                break;
            case 'createPowerFromDescription':
                createPowerFromDescription(payload.name, payload.description, { isRetry: true });
                break;
            case 'manuallyAcquireSkill':
                manuallyAcquireSkill(payload.statName, { isRetry: true });
                break;
            case 'refineStats':
                handleRefineStats(payload.target, payload.scopes, { isRetry: true });
                break;
            case 'rewriteTurn':
                 handleRewriteTurn({ isRetry: true });
                break;
            case 'correctTurn':
                 handleCorrectTurn({ isRetry: true });
                break;
            case 'reconstructEntity':
                handleReconstructEntity(payload.target, payload.directive, payload.newPersonality, { isRetry: true });
                break;
            case 'sanitizeGameState':
                handleSanitizeGameState({ isRetry: true });
                break;
        }
    }, [lastFailedAction, settingsHook.geminiService]);

    useEffect(() => {
        const currentKeyIndex = settings.apiKeySource === ApiKeySource.CUSTOM 
            ? settings.currentApiKeyIndex 
            : settings.currentDefaultKeyIndex;

        if (currentKeyIndex !== prevApiKeyIndexRef.current && lastFailedAction) {
            console.log("API key rotated, attempting auto-retry...");
            triggerRetry();
        }
        prevApiKeyIndexRef.current = currentKeyIndex;
    }, [settings.currentApiKeyIndex, settings.currentDefaultKeyIndex, lastFailedAction, triggerRetry]);


    const initializeGame = useCallback(async (options = { isRetry: false }) => {
        if (!options.isRetry) {
            setLastFailedAction(null);
            retryAttemptRef.current = 0;
        }
        if (gameState && 'history' in gameState) return;
        if (!initialData) {
            setError("Không có dữ liệu để bắt đầu game.");
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        setError(null);
        setPresentNpcIds(null); 
        setRecentlyUpdatedPlayerStats(new Set());
        setRecentlyUpdatedNpcStats(new Map());
        setPreviousGameState(null);
        
        if ('history' in initialData) {
            // Hydrate for backward compatibility
            if (!initialData.aiSettings) initialData.aiSettings = { ...defaultAiSettings(initialData.worldContext) };
            if (initialData.aiSettings.flowOfDestinyInterval === undefined) initialData.aiSettings.flowOfDestinyInterval = 3;
            // Hydrate new NSFW settings for old saves
            if (initialData.aiSettings.isNsfw === undefined) {
                initialData.aiSettings.isNsfw = initialData.worldContext.isNsfw;
                initialData.aiSettings.isAdvancedNsfw = initialData.worldContext.isAdvancedNsfw;
                initialData.aiSettings.nsfwIntensity = initialData.worldContext.nsfwIntensity;
                initialData.aiSettings.useCustomNsfwStyle = initialData.worldContext.useCustomNsfwStyle;
                initialData.aiSettings.customNsfwStyle = initialData.worldContext.customNsfwStyle;
            }
             // Hydrate new cheat mode for old saves
            if (initialData.aiSettings.isCheatModeOn === undefined) {
                initialData.aiSettings.isCheatModeOn = false;
            }

            if (initialData.turnSinceLastWorldTurn === undefined) initialData.turnSinceLastWorldTurn = 0;
            if (initialData.playerStats && Object.values(initialData.playerStats).some(s => s && typeof (s as any).value !== 'undefined')) console.warn("Loading an old save format. Display might be incorrect.");
            if (!initialData.plotChronicle) initialData.plotChronicle = '';
            if (!Array.isArray(initialData.playerSkills)) initialData.playerSkills = [];
            if (!Array.isArray(initialData.chronicleHistory)) initialData.chronicleHistory = [];
            // Hydrate coreStats for older save files.
            if (!initialData.coreStats) {
                const baseStats: CharacterCoreStats = {
                    hp: 100, maxHp: 100, mp: 10, maxMp: 10, atk: 10, def: 5, mdef: 5,
                    agi: 10, critRate: 0.05, critDmg: 1.5, cdr: 0,
                    tl: 2, maxTl: 2, cum: 0,
                    nhanSac: initialData.worldContext.character.nhanSac ?? 80,
                    miLuc: initialData.worldContext.character.miLuc ?? 80,
                    vanKhi: initialData.worldContext.character.vanKhi ?? 50,
                };
                initialData.coreStats = { ...baseStats };
            }
             // Hydrate NSFW stats
            if (initialData.coreStats.tl === undefined) initialData.coreStats.tl = 2;
            if (initialData.coreStats.maxTl === undefined) initialData.coreStats.maxTl = 2;
            if (initialData.coreStats.cum === undefined) initialData.coreStats.cum = 0;
            // Hydrate new appearance stats for old saves
            if (initialData.coreStats.nhanSac === undefined) initialData.coreStats.nhanSac = initialData.worldContext.character.nhanSac ?? 80;
            if (initialData.coreStats.miLuc === undefined) initialData.coreStats.miLuc = initialData.worldContext.character.miLuc ?? 80;
            if (initialData.coreStats.vanKhi === undefined) initialData.coreStats.vanKhi = initialData.worldContext.character.vanKhi ?? 50;


            if (!initialData.cultivation) {
                initialData.cultivation = { realm: 'Phàm Nhân', subStage: 'Không' };
            }
            if ((initialData.cultivation as any).exp !== undefined) {
                 delete (initialData.cultivation as any).exp;
                 delete (initialData.cultivation as any).expToNextRealm;
                 delete (initialData.cultivation as any).expToNextStage;
            }

            // NEW: Hydrate inventory and equipment for older save files.
            if (!initialData.inventory) initialData.inventory = { items: [], capacity: 50 };
            if (!initialData.equipment) initialData.equipment = { ...defaultEquipmentState };
            // NEW: Hydrate time and NSFW state for older save files
            if (!initialData.time) initialData.time = { ...defaultTime };
            if (initialData.isInNsfwScene === undefined) initialData.isInNsfwScene = false;
            if (initialData.lastStaminaDepletionTimestamp === undefined) initialData.lastStaminaDepletionTimestamp = 0;
            if (initialData.isInCombat === undefined) initialData.isInCombat = false;
            if (!initialData.combatants) initialData.combatants = [];

            // Hydrate world codex for older save files
            if (!initialData.worldContext.worldRules) initialData.worldContext.worldRules = [];
            if (!initialData.worldContext.worldKnowledge) initialData.worldContext.worldKnowledge = [];
             if (!initialData.worldContext.cultivationSystem) initialData.worldContext.cultivationSystem = [];
            if (!initialData.worldContext.rankSystem) initialData.worldContext.rankSystem = [];

            const isOldSave = (initialData.npcs ?? []).some(npc => npc.sortOrder === undefined);
            if (isOldSave) {
                initialData.npcs = (initialData.npcs ?? []).sort((a, b) => a.name.localeCompare(b.name));
                initialData.npcs = initialData.npcs.map((npc, index) => ({
                     ...npc,
                     isProtected: !!npc.isProtected,
                     sortOrder: index,
                }));
            } else {
                initialData.npcs = (initialData.npcs ?? []).map(npc => ({ ...npc, isProtected: !!npc.isProtected }))
                                                  .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
            }
            if (!initialData.playerStatOrder || !Array.isArray(initialData.playerStatOrder)) {
                initialData.playerStatOrder = Object.keys(initialData.playerStats).sort((a, b) => a.localeCompare(b));
            }

            setGameState(initialData);
            const totalTokens = (initialData.history ?? []).reduce((sum, turn) => sum + (turn.tokenCount || 0), 0);
            setTotalTokenCount(totalTokens);
            setLastTurnTokenCount((initialData.history ?? [])[(initialData.history ?? []).length - 1]?.tokenCount || 0);
            setIsLoading(false);
            return;
        }

        const worldState = initialData;
        const geminiService = settingsHook.geminiService;
        if (!geminiService) {
            setError("Dịch vụ Gemini chưa được khởi tạo. Vui lòng kiểm tra lại thiết lập.");
            setIsLoading(false);
            return;
        }
        try {
            const { initialTurn, initialPlayerStatChanges, initialNpcUpdates, initialPlayerSkills, plotChronicle, presentNpcIds: initialPresentNpcs, summaryText, initialInventory, initialCultivationState, initialCoreStats } = await storytellerService.initializeStory(worldState, geminiService);
            
            let initialPlayerStats: CharacterStats = {};
            // FIX: Add defensive check to prevent crash if initialPlayerStatChanges or its properties are null/undefined.
            if (initialPlayerStatChanges && Array.isArray(initialPlayerStatChanges.statsToUpdate)) {
                initialPlayerStats = convertStatUpdatesArrayToObject(initialPlayerStatChanges.statsToUpdate);
            }

            const initialNpcs = applyNpcUpdates([], initialNpcUpdates);
            const initialPlayerStatOrder = Object.keys(initialPlayerStats).sort((a, b) => a.localeCompare(b));

            const initialInventoryState: InventoryState = {
                items: initialInventory || [],
                capacity: 50,
            };
            
            const now = new Date();
            const firstChronicleEntry: ChronicleEntry = {
                turnNumber: 1,
                timestamp: now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                isoTimestamp: now.toISOString(),
                summary: summaryText,
            };
            const initialTime = { ...defaultTime };

            const newState: GameState = {
                history: [initialTurn],
                playerStats: initialPlayerStats,
                playerStatOrder: initialPlayerStatOrder,
                worldContext: worldState,
                npcs: initialNpcs,
                playerSkills: initialPlayerSkills,
                plotChronicle: plotChronicle,
                aiSettings: { ...defaultAiSettings(worldState) },
                chronicleHistory: [firstChronicleEntry],
                turnSinceLastWorldTurn: 0,
                cultivation: initialCultivationState,
                coreStats: initialCoreStats,
                inventory: initialInventoryState,
                equipment: { ...defaultEquipmentState },
                time: initialTime,
                isInNsfwScene: false,
                lastStaminaDepletionTimestamp: (initialTime.day - 1) * 24 * 60 + initialTime.hour * 60 + initialTime.minute,
                isInCombat: false,
                combatants: [],
            };
            setGameState(newState);
            GameSaveService.saveAutoSave(newState);
            setPresentNpcIds(initialPresentNpcs);
            const tokenCount = initialTurn.tokenCount || 0;
            setLastTurnTokenCount(tokenCount);
            setTotalTokenCount(tokenCount);
            setLastFailedAction(null);
            setIsLoading(false);
        } catch (e: any) {
            handleApiError(e, { type: 'initializeGame', payload: {} });
        }
    }, [initialData, settingsHook.geminiService, gameState]);

    useEffect(() => {
        // This effect will only run once when the component mounts with initialData.
        if (initialData) {
            // We use a flag to prevent re-initialization if the component re-renders.
            if (!gameState) {
                 initializeGame();
            }
        } else {
            setIsLoading(false);
        }
    }, [initialData, gameState, initializeGame]);


    const handlePlayerChoice = useCallback(async (choice: string, options = { isRetry: false, isRewrite: false, isCorrection: false }) => {
        if (!options.isRetry && !options.isRewrite && !options.isCorrection) {
            setLastFailedAction(null);
            retryAttemptRef.current = 0;
        }
        
        const geminiService = settingsHook.geminiService;
        if (!gameState || !geminiService) return;
        
        if (!options.isRewrite && !options.isCorrection && !options.isRetry) {
             setPreviousGameState(gameState);
        }
        
        setIsLoading(true);
        setError(null);

        const { lustModeFlavor, npcMindset, isConscienceModeOn, isStrictInterpretationOn, destinyCompassMode, flowOfDestinyInterval, isLogicModeOn } = gameState.aiSettings;
        const shouldTriggerWorldTurn = flowOfDestinyInterval !== null && gameState.turnSinceLastWorldTurn >= flowOfDestinyInterval;

        try {
            const { 
                newTurn, playerStatChanges, npcUpdates, newlyAcquiredSkill, 
                newPlotChronicle, presentNpcIds: newPresentNpcs, summaryText, 
                itemsReceived, itemsConsumed, timeElapsed, nsfwSceneStateChange,
                playerCultivationUpdate
            } = await storytellerService.continueStory(
                gameState, choice, geminiService,
                options.isRewrite, shouldTriggerWorldTurn,
                options.isCorrection
            );
            
            setLastFailedAction(null);

            setGameState(prevState => {
                if (!prevState) return null;

                // --- START OF STATE TRANSFORMATION ---
                // This is a pure transformation from prevState to the final new state.

                // 1. Apply AI stat/NPC/inventory changes to a fresh copy of the previous state.
                const statsToUpdate = playerStatChanges?.statsToUpdate ?? [];
                const statsToDelete = playerStatChanges?.statsToDelete ?? [];
                let playerStatsAfterAI = { ...prevState.playerStats };

                statsToDelete.forEach(statName => {
                    delete playerStatsAfterAI[statName];
                });
                statsToUpdate.forEach(update => {
                    const { name, ...rest } = update;
                    if (name) playerStatsAfterAI[name] = rest;
                });
                
                let npcsAfterAI = applyNpcUpdates(prevState.npcs, npcUpdates);
                
                const newInventory = { ...prevState.inventory };
                // Comprehensive fix: Secure spread operator for itemsReceived.
                newInventory.items = [...newInventory.items, ...(itemsReceived ?? [])];

                // Comprehensive fix: Secure forEach for itemsConsumed.
                 (itemsConsumed ?? []).forEach(itemToConsume => {
                    for (let i = 0; i < itemToConsume.quantity; i++) {
                        const itemIndex = newInventory.items.findIndex(invItem => invItem.name === itemToConsume.name);
                        if (itemIndex > -1) {
                            newInventory.items.splice(itemIndex, 1);
                        }
                    }
                });

                // 2. Now, apply time-based duration countdown to the result of step 1
                if (timeElapsed && timeElapsed > 0) {
                    // Player stats
                    for (const statName in playerStatsAfterAI) {
                        const stat = playerStatsAfterAI[statName];
                        if (stat?.duration !== undefined && typeof stat.duration === 'number') {
                            const newDuration = stat.duration - timeElapsed;
                            if (newDuration <= 0) {
                                delete playerStatsAfterAI[statName];
                            } else {
                                playerStatsAfterAI[statName] = { ...stat, duration: newDuration };
                            }
                        }
                    }

                    // NPC stats
                    npcsAfterAI = npcsAfterAI.map(npc => {
                        if (!npc.stats) return npc;
                        const newNpcStats = { ...npc.stats };
                        let statsChanged = false;
                        for (const statName in newNpcStats) {
                            const stat = newNpcStats[statName];
                            if (stat?.duration !== undefined && typeof stat.duration === 'number') {
                                statsChanged = true;
                                const newDuration = stat.duration - timeElapsed;
                                if (newDuration <= 0) {
                                    delete newNpcStats[statName];
                                } else {
                                    newNpcStats[statName] = { ...stat, duration: newDuration };
                                }
                            }
                        }
                        return statsChanged ? { ...npc, stats: Object.keys(newNpcStats).length > 0 ? newNpcStats : undefined } : npc;
                    });
                }
                
                // --- HIGHLIGHTS from player turn ---
                const playerChangesToHighlight = new Set([...statsToUpdate.map(u => u.name), ...statsToDelete]);
                const npcChangesToHighlight = new Map<string, Set<string>>();
                (npcUpdates ?? []).forEach(update => {
                    if ((update.action === 'CREATE' || update.action === 'UPDATE') && update.payload?.statsChanges) {
                        const updatedKeys = (update.payload.statsChanges.statsToUpdate ?? []).map(s => s.name);
                        const deletedKeys = update.payload.statsChanges.statsToDelete ?? [];
                        const allChangedKeys = new Set([...updatedKeys, ...deletedKeys]);
                        if (allChangedKeys.size > 0) {
                            npcChangesToHighlight.set(update.id, allChangedKeys);
                        }
                    }
                });
                setRecentlyUpdatedPlayerStats(playerChangesToHighlight);
                setRecentlyUpdatedNpcStats(npcChangesToHighlight);
                // --- END HIGHLIGHTS from player turn ---
                
                let newIsInNsfwScene = prevState.isInNsfwScene;
                if (nsfwSceneStateChange === 'ENTER') newIsInNsfwScene = true;
                if (nsfwSceneStateChange === 'EXIT') newIsInNsfwScene = false;

                const currentOrder = prevState.playerStatOrder || [];
                const statsToKeepInOrder = new Set(Object.keys(playerStatsAfterAI));
                const filteredOrder = currentOrder.filter(key => statsToKeepInOrder.has(key));
                const newlyAddedKeys = Object.keys(playerStatsAfterAI).filter(key => !filteredOrder.includes(key));
                const newPlayerStatOrder = [...filteredOrder, ...newlyAddedKeys];
                
                const now = new Date();
                const newChronicleEntry: ChronicleEntry = {
                    turnNumber: prevState.history.length + 1,
                    timestamp: now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                    isoTimestamp: now.toISOString(),
                    summary: summaryText,
                };

                let newCultivation = prevState.cultivation;
                if (playerCultivationUpdate) {
                    newCultivation = {
                        ...newCultivation,
                        realm: playerCultivationUpdate.realm,
                        subStage: playerCultivationUpdate.subStage,
                    };
                }

                // Create an intermediate state object with all the AI and time-based updates applied.
                let intermediateState: GameState = {
                    ...prevState,
                    history: [...prevState.history, newTurn],
                    playerStats: playerStatsAfterAI,
                    playerStatOrder: newPlayerStatOrder,
                    npcs: npcsAfterAI,
                    plotChronicle: newPlotChronicle,
                    chronicleHistory: [...prevState.chronicleHistory, newChronicleEntry],
                    turnSinceLastWorldTurn: shouldTriggerWorldTurn ? 0 : prevState.turnSinceLastWorldTurn + 1,
                    inventory: newInventory,
                    isInNsfwScene: newIsInNsfwScene,
                    cultivation: newCultivation,
                };

                // 3. Now, apply the time advancement to this intermediate state.
                let finalState = intermediateState;
                if (timeElapsed && timeElapsed > 0) {
                    const { newTime, newCoreStats, newLastStaminaDepletionTimestamp } = calculateTimeAdvance(
                        intermediateState.time,
                        intermediateState.coreStats,
                        intermediateState.isInNsfwScene,
                        intermediateState.lastStaminaDepletionTimestamp,
                        timeElapsed
                    );

                    finalState = {
                        ...intermediateState,
                        time: newTime,
                        coreStats: newCoreStats,
                        lastStaminaDepletionTimestamp: newLastStaminaDepletionTimestamp,
                    };
                }
                
                GameSaveService.saveAutoSave(finalState);
                return finalState;
            });

            setPresentNpcIds(newPresentNpcs);
            const tokenCount = newTurn.tokenCount || 0;
            setLastTurnTokenCount(tokenCount);
            setTotalTokenCount(prev => prev + tokenCount);
            if (newlyAcquiredSkill) setSkillToLearn(newlyAcquiredSkill);
            setIsLoading(false);

        } catch (e: any) {
            handleApiError(e, { type: 'handlePlayerChoice', payload: { choice, isRewrite: options.isRewrite, isCorrection: options.isCorrection } });
        }
    }, [gameState, settingsHook.geminiService]);

    const handleRewriteTurn = useCallback(async (options = { isRetry: false }) => {
         if (!options.isRetry) {
            setLastFailedAction(null);
            retryAttemptRef.current = 0;
        }

        if (!previousGameState || !gameState) {
            console.error("Rewrite called without a previous state to revert to.");
            setError("Không thể viết lại, không tìm thấy trạng thái lượt trước.");
            setIsLoading(false);
            return;
        }
        const lastAction = gameState.history[gameState.history.length - 1]?.playerAction;
        if (!lastAction) {
            console.error("Cannot rewrite a turn with no player action.");
            setError("Không thể viết lại lượt truyện mở đầu.");
            setIsLoading(false);
            return;
        }
        
        // Immediately revert state for UI
        setGameState(previousGameState);
        // Clear flashing highlights from the previous turn's results
        setRecentlyUpdatedPlayerStats(new Set());
        setRecentlyUpdatedNpcStats(new Map());
        // Restore total token count from before the turn
        setTotalTokenCount(prev => prev - (gameState.history[gameState.history.length - 1]?.tokenCount || 0));

        // Call handlePlayerChoice with the rewrite flag
        // It will append the new turn to the history of the previousGameState
        await handlePlayerChoice(lastAction, { isRetry: false, isRewrite: true, isCorrection: false });

    }, [gameState, previousGameState, handlePlayerChoice]);
    
    const handleCorrectTurn = useCallback(async (options = { isRetry: false }) => {
         if (!options.isRetry) {
            setLastFailedAction(null);
            retryAttemptRef.current = 0;
        }

        if (!previousGameState || !gameState) {
            console.error("Correction called without a previous state to revert to.");
            setError("Không thể chỉnh lối, không tìm thấy trạng thái lượt trước.");
            setIsLoading(false);
            return;
        }
        const lastAction = gameState.history[gameState.history.length - 1]?.playerAction;
        if (!lastAction) {
            console.error("Cannot correct a turn with no player action.");
            setError("Không thể chỉnh lối lượt truyện mở đầu.");
            setIsLoading(false);
            return;
        }
        
        // Immediately revert state for UI
        setGameState(previousGameState);
        // Clear flashing highlights from the previous turn's results
        setRecentlyUpdatedPlayerStats(new Set());
        setRecentlyUpdatedNpcStats(new Map());
        // Restore total token count from before the turn
        setTotalTokenCount(prev => prev - (gameState.history[gameState.history.length - 1]?.tokenCount || 0));

        await handlePlayerChoice(lastAction, { isRetry: false, isRewrite: false, isCorrection: true });

    }, [gameState, previousGameState, handlePlayerChoice]);
    
    const confirmLearnSkill = (skill: Skill) => {
        if (!gameState) return;
        setGameState(prevState => {
            if (!prevState) return null;
            
            // Auto-save the new skill state
            const newState = {
                ...prevState,
                playerSkills: prevState.playerSkills.some(s => s.name === skill.name) 
                    ? prevState.playerSkills 
                    : [...prevState.playerSkills, skill],
            };
            GameSaveService.saveAutoSave(newState);
            return newState;
        });
        setSkillToLearn(null);
    };
    
    const declineLearnSkill = (skill: Skill) => {
        setSkillToLearn(null);
    };

    const manuallyAcquireSkill = useCallback(async (statName: string, options = { isRetry: false }) => {
        if (!options.isRetry) {
            setLastFailedAction(null);
            retryAttemptRef.current = 0;
        }
        
        const geminiService = settingsHook.geminiService;
        if (!gameState || !geminiService) return;

        setIsLoading(true);
        setError(null);
        
        try {
            const generatedSkill = await storytellerService.generateSkillFromStat(
                statName,
                gameState.worldContext,
                geminiService
            );
            
            setSkillToLearn(generatedSkill);
            setLastFailedAction(null);
            setIsLoading(false);

        } catch (e: any) {
            handleApiError(e, { type: 'manuallyAcquireSkill', payload: { statName } });
        }
    }, [gameState, settingsHook.geminiService]);
    
    const createPowerFromDescription = useCallback(async (name: string, description: string, options = { isRetry: false }) => {
        if (!options.isRetry) {
            setLastFailedAction(null);
            retryAttemptRef.current = 0;
        }
        
        const geminiService = settingsHook.geminiService;
        if (!gameState || !geminiService) return;

        setIsLoading(true);
        setError(null);
        
        try {
            const generatedSkill = await storytellerService.generateSkillFromUserInput(
                name,
                description,
                gameState.worldContext,
                geminiService
            );
            
            setSkillToLearn(generatedSkill);
            setLastFailedAction(null);
            setIsLoading(false);
        } catch (e: any) {
            handleApiError(e, { type: 'createPowerFromDescription', payload: { name, description } });
        }
    }, [gameState, settingsHook.geminiService]);

    const triggerSaveToFile = () => {
        if (gameState) {
            GameSaveService.saveToFile(gameState);
        }
    };

    const toggleNpcProtection = (npcId: string) => {
        setGameState(prevState => {
            if (!prevState) return null;

            const newNpcs = prevState.npcs.map(npc => {
                if (npc.id === npcId) {
                    return { ...npc, isProtected: !npc.isProtected };
                }
                return npc;
            });

            return { ...prevState, npcs: newNpcs };
        });
    };

    const reorderNpc = useCallback((npcId: string, direction: 'up' | 'down') => {
        setGameState(prevState => {
            if (!prevState) return null;

            const npcs = [...prevState.npcs];
            const index = npcs.findIndex(n => n.id === npcId);

            if (index === -1) return prevState;

            if (direction === 'up' && index > 0) {
                [npcs[index], npcs[index - 1]] = [npcs[index - 1], npcs[index]];
            } else if (direction === 'down' && index < npcs.length - 1) {
                [npcs[index], npcs[index + 1]] = [npcs[index + 1], npcs[index]];
            } else {
                return prevState;
            }

            const updatedNpcsWithSortOrder = npcs.map((npc, i) => ({
                ...npc,
                sortOrder: i
            }));
            
            return { ...prevState, npcs: updatedNpcsWithSortOrder };
        });
    }, []);
    
    const requestNpcDeletion = (npcId: string) => {
        const npc = gameState?.npcs.find(n => n.id === npcId);
        if (npc) {
            setNpcToDelete(npc);
        }
    };

    const cancelNpcDeletion = () => {
        setNpcToDelete(null);
    };

    const confirmNpcDeletion = () => {
        if (!gameState || !npcToDelete) return;
        
        setGameState(prevState => {
            if (!prevState) return null;
            const newNpcs = prevState.npcs.filter(npc => npc.id !== npcToDelete.id);
            return { ...prevState, npcs: newNpcs };
        });

        setNpcToDelete(null);
    };
    
    const requestSkillDeletion = (skill: Skill) => {
        setSkillToDelete(skill);
    };

    const cancelSkillDeletion = () => {
        setSkillToDelete(null);
    };

    const confirmSkillDeletion = () => {
        if (!gameState || !skillToDelete) return;

        setGameState(prevState => {
            if (!prevState) return null;
            const newSkills = prevState.playerSkills.filter(skill => skill.name !== skillToDelete.name);
            return { ...prevState, playerSkills: newSkills };
        });

        setSkillToDelete(null);
    };
    
    const requestAbilityEdit = (skillName: string, ability: Ability) => {
        setEditingAbility({ skillName, ability });
    };

    const cancelAbilityEdit = () => {
        setEditingAbility(null);
    };

    const confirmAbilityEdit = (originalAbilityName: string, updatedData: { name: string, description: string }) => {
        if (!gameState || !editingAbility) return;

        setGameState(prevState => {
            if (!prevState) return null;

            const newSkills = prevState.playerSkills.map(skill => {
                if (skill.name === editingAbility.skillName) {
                    const newAbilities = skill.abilities.map(ability => {
                        if (ability.name === originalAbilityName) {
                            return { ...ability, name: updatedData.name, description: updatedData.description };
                        }
                        return ability;
                    });
                    return { ...skill, abilities: newAbilities };
                }
                return skill;
            });

            return { ...prevState, playerSkills: newSkills };
        });
        setEditingAbility(null);
    };

    const handleUpdateStat = useCallback((
        ownerType: 'player' | 'npc',
        ownerId: string | undefined,
        oldStatName: string,
        newStatData: CharacterStat & { name: string }
    ) => {
        setGameState(prevState => {
            if (!prevState) return null;
            let newState = { ...prevState };

            if (ownerType === 'player') {
                const newPlayerStats = { ...newState.playerStats };
                
                if (oldStatName !== newStatData.name) {
                    delete newPlayerStats[oldStatName];
                }
                const { name, ...rest } = newStatData;
                newPlayerStats[name] = rest;
                
                const newOrder = [...(newState.playerStatOrder || [])];
                const oldIndex = newOrder.indexOf(oldStatName);
                if (oldIndex !== -1) {
                    newOrder.splice(oldIndex, 1, newStatData.name);
                } else {
                    newOrder.push(newStatData.name);
                }

                newState = { ...newState, playerStats: newPlayerStats, playerStatOrder: newOrder };

            } else if (ownerType === 'npc' && ownerId) {
                const newNpcs = newState.npcs.map(npc => {
                    if (npc.id === ownerId) {
                        const newNpcStats = { ...(npc.stats || {}) };
                        if (oldStatName !== newStatData.name) {
                            delete newNpcStats[oldStatName];
                        }
                        const { name, ...rest } = newStatData;
                        newNpcStats[name] = rest;
                        return { ...npc, stats: newNpcStats };
                    }
                    return npc;
                });
                newState = { ...newState, npcs: newNpcs };
            }
            
            return newState;
        });
    }, []);

    const handleDeleteStat = useCallback((
        ownerType: 'player' | 'npc',
        ownerId: string | undefined,
        statName: string
    ) => {
        setGameState(prevState => {
            if (!prevState) return null;
            let newState = { ...prevState };

            if (ownerType === 'player') {
                const newPlayerStats = { ...newState.playerStats };
                delete newPlayerStats[statName];

                const newOrder = (newState.playerStatOrder || []).filter(name => name !== statName);
                newState = { ...newState, playerStats: newPlayerStats, playerStatOrder: newOrder };

            } else if (ownerType === 'npc' && ownerId) {
                const newNpcs = newState.npcs.map(npc => {
                    if (npc.id === ownerId) {
                        if (!npc.stats) return npc;
                        const newNpcStats = { ...npc.stats };
                        delete newNpcStats[statName];
                        return { ...npc, stats: newNpcStats };
                    }
                    return npc;
                });
                newState = { ...newState, npcs: newNpcs };
            }

            return newState;
        });
    }, []);

    const handleCreateStat = useCallback((newStatData: CharacterStat & { name: string }) => {
        setGameState(prevState => {
            if (!prevState) return null;

            const { name, ...rest } = newStatData;

            const newPlayerStats = {
                ...prevState.playerStats,
                [name]: rest,
            };

            const newPlayerStatOrder = [...(prevState.playerStatOrder || []), name];

            return {
                ...prevState,
                playerStats: newPlayerStats,
                playerStatOrder: newPlayerStatOrder,
            };
        });
    }, []);

    const updateAiSettings = useCallback((newSettings: Partial<AiSettings>) => {
        setGameState(prevState => {
            if (!prevState) return null;
            
            const updatedSettings = {
                ...prevState.aiSettings,
                ...newSettings,
            };

            // Logic dependency: If Lust Mode is turned on, Strict Interpretation must be turned off.
            if (newSettings.lustModeFlavor !== undefined && newSettings.lustModeFlavor !== null) {
                updatedSettings.isStrictInterpretationOn = false;
            }
            // If NSFW is turned off, advanced NSFW must also be turned off.
            if (newSettings.isNsfw === false) {
                updatedSettings.isAdvancedNsfw = false;
            }
            
            return {
                ...prevState,
                aiSettings: updatedSettings,
            };
        });
    }, []);

    const updateNarrativePerspective = (newPerspective: NarrativePerspective) => {
        setGameState(prevState => {
            if (!prevState) return null;
            return {
                ...prevState,
                worldContext: {
                    ...prevState.worldContext,
                    narrativePerspective: newPerspective,
                },
            };
        });
    };

    const updateWorldCodex = useCallback((updates: Partial<Pick<WorldCreationState, 'worldRules' | 'worldKnowledge'>>) => {
        setGameState(prevState => {
            if (!prevState) return null;
            
            const newState = {
                ...prevState,
                worldContext: {
                    ...prevState.worldContext,
                    ...updates,
                },
            };
            GameSaveService.saveAutoSave(newState); // Also save changes to auto-save immediately
            return newState;
        });
    }, []);

    const updateEntityProperty = useCallback((
        entityType: 'player' | 'npc',
        entityId: string | undefined,
        propertyPath: string, 
        value: any
    ) => {
        setGameState(prevState => {
            if (!prevState) return null;
    
            let newState = { ...prevState };
    
            if (entityType === 'player') {
                const keys = propertyPath.split('.');
                const topKey = keys[0] as keyof GameState;
                
                if (keys.length === 2 && (topKey === 'coreStats' || topKey === 'cultivation')) {
                    const subKey = keys[1];
                    const originalValue = (newState[topKey] as any)?.[subKey];
                    let finalValue = value;
                    if (typeof originalValue === 'number') {
                        finalValue = Number(value);
                        if (isNaN(finalValue)) finalValue = originalValue;
                    }
                    newState = {
                        ...newState,
                        [topKey]: {
                            ...(newState[topKey] as object),
                            [subKey]: finalValue,
                        }
                    };
                } else if (keys.length === 3 && topKey === 'worldContext' && keys[1] === 'character') {
                     const subKey = keys[2] as keyof typeof newState.worldContext.character;
                     const originalValue = newState.worldContext.character[subKey];
                     let finalValue = value;
                     if (typeof originalValue === 'number') {
                        finalValue = Number(value);
                        if (isNaN(finalValue)) finalValue = originalValue;
                     }
                     newState = {
                        ...newState,
                        worldContext: {
                            ...newState.worldContext,
                            character: {
                                ...newState.worldContext.character,
                                [subKey]: finalValue,
                            }
                        }
                     };
                } else {
                     console.error("Unsupported property path for player:", propertyPath);
                     return prevState;
                }
    
            } else if (entityType === 'npc' && entityId) {
                newState.npcs = prevState.npcs.map(npc => {
                    if (npc.id === entityId) {
                        const updatedNpc = { ...npc };
                        const originalValue = (updatedNpc as any)[propertyPath];
                        
                        let finalValue = value;
                        if (typeof originalValue === 'number') {
                            finalValue = Number(value);
                             if (isNaN(finalValue)) finalValue = originalValue;
                        }
                        
                        (updatedNpc as any)[propertyPath] = finalValue;
                        return updatedNpc;
                    }
                    return npc;
                });
            }
            
            GameSaveService.saveAutoSave(newState);
            return newState;
        });
    }, []);

    // --- Entity Control Panel Logic ---
    const getStatTypesForScope = (scopes: StatScopes): StatType[] => {
        const selectedTypes: StatType[] = [];
        if (scopes.REGULAR) {
            selectedTypes.push(StatType.GOOD, StatType.BAD, StatType.INJURY, StatType.NEUTRAL, StatType.NSFW);
        }
        if (scopes.SPECIAL) {
            selectedTypes.push(StatType.SPECIAL);
        }
        if (scopes.KNOWLEDGE) {
            selectedTypes.push(StatType.KNOWLEDGE);
        }
        return selectedTypes;
    };

    const handleMassDeleteStats = useCallback((target: EntityTarget, scopes: StatScopes) => {
        setGameState(prevState => {
            if (!prevState) return null;

            const typesToDelete = new Set(getStatTypesForScope(scopes));
            if (typesToDelete.size === 0) return prevState;
            
            let newPlayerStats = { ...prevState.playerStats };
            let newNpcs = [...prevState.npcs];

            // Target Player
            if (target === 'PLAYER' || target === 'PLAYER_AND_ALL_NPCS') {
                const filteredPlayerStats: CharacterStats = {};
                for (const key in newPlayerStats) {
                    if (!typesToDelete.has(newPlayerStats[key].type)) {
                        filteredPlayerStats[key] = newPlayerStats[key];
                    }
                }
                newPlayerStats = filteredPlayerStats;
            }

            // Target NPCs
            const isTargetingAllNpcs = target === 'ALL_NPCS' || target === 'PLAYER_AND_ALL_NPCS';
            newNpcs = newNpcs.map(npc => {
                const isSpecificTargetNpc = !isTargetingAllNpcs && target === npc.id;
                if ((isTargetingAllNpcs || isSpecificTargetNpc) && npc.stats) {
                    const filteredNpcStats: CharacterStats = {};
                    for (const key in npc.stats) {
                        if (!typesToDelete.has(npc.stats[key].type)) {
                            filteredNpcStats[key] = npc.stats[key];
                        }
                    }
                    return { ...npc, stats: Object.keys(filteredNpcStats).length > 0 ? filteredNpcStats : undefined };
                }
                return npc;
            });

            const newPlayerStatOrder = prevState.playerStatOrder?.filter(key => key in newPlayerStats);

            return { ...prevState, playerStats: newPlayerStats, playerStatOrder: newPlayerStatOrder, npcs: newNpcs };
        });
    }, []);
    
    const handleRefineStats = useCallback(async (target: EntityTarget, scopes: StatScopes, options = { isRetry: false }) => {
        if (!options.isRetry) {
            setLastFailedAction(null);
            retryAttemptRef.current = 0;
        }

        const geminiService = settingsHook.geminiService;
        if (!gameState || !geminiService) return;

        const typesToRefine = new Set(getStatTypesForScope(scopes));
        if (typesToRefine.size === 0) return;
        
        setIsLoading(true);
        setError(null);
        // Clear highlights at the start of the action
        setRecentlyUpdatedPlayerStats(new Set());
        setRecentlyUpdatedNpcStats(new Map());

        try {
            const refinePromises: Promise<void>[] = [];
            const targetsToProcess: { type: 'player' | 'npc'; id?: string }[] = [];
            
            const isSpecificNpc = target !== 'PLAYER' && target !== 'ALL_NPCS' && target !== 'PLAYER_AND_ALL_NPCS';

            if (target === 'PLAYER' || target === 'PLAYER_AND_ALL_NPCS') {
                targetsToProcess.push({ type: 'player' });
            }

            if (target === 'ALL_NPCS' || target === 'PLAYER_AND_ALL_NPCS') {
                gameState.npcs.forEach(npc => targetsToProcess.push({ type: 'npc', id: npc.id }));
            } else if (isSpecificNpc) {
                 if (gameState.npcs.some(npc => npc.id === target)) {
                    targetsToProcess.push({ type: 'npc', id: target });
                }
            }
            
            for (const t of targetsToProcess) {
                const promise = (async () => {
                    let statsToRefine: CharacterStats = {};
                    if (t.type === 'player') {
                        statsToRefine = gameState.playerStats;
                    } else if (t.id) {
                        statsToRefine = gameState.npcs.find(n => n.id === t.id)?.stats || {};
                    }
                    
                    const filteredStats: CharacterStats = {};
                    Object.entries(statsToRefine).forEach(([key, stat]) => {
                        if (typesToRefine.has(stat.type)) {
                            filteredStats[key] = stat;
                        }
                    });

                    if (Object.keys(filteredStats).length > 0) {
                        const changes = await storytellerService.refineEntityStats(filteredStats, gameState.worldContext, geminiService);
                        
                        // Collect changes for highlighting
                        const allChangedKeys = new Set([
                            ...(changes.statsToUpdate?.map(s => s.name) ?? []),
                            ...(changes.statsToDelete ?? [])
                        ]);

                        if (allChangedKeys.size > 0) {
                            if (t.type === 'player') {
                                setRecentlyUpdatedPlayerStats(prev => new Set([...prev, ...allChangedKeys]));
                            } else if (t.id) {
                                setRecentlyUpdatedNpcStats(prev => {
                                    const newMap = new Map(prev);
                                    const existingSet = newMap.get(t.id!) || new Set();
                                    allChangedKeys.forEach(key => existingSet.add(key));
                                    newMap.set(t.id!, existingSet);
                                    return newMap;
                                });
                            }
                        }
                        
                        setGameState(prevState => {
                            if (!prevState) return null;
                            
                            let newState = { ...prevState };
                            if (t.type === 'player') {
                                let newPlayerStats = { ...newState.playerStats };
                                (changes.statsToDelete ?? []).forEach(key => delete newPlayerStats[key]);
                                (changes.statsToUpdate ?? []).forEach(s => { newPlayerStats[s.name] = { description: s.description, effect: s.effect, source: s.source, cure: s.cure, type: s.type, duration: s.duration }; });
                                newState.playerStats = newPlayerStats;
                                
                                let newOrder = newState.playerStatOrder?.filter(key => key in newPlayerStats) || [];
                                (changes.statsToUpdate ?? []).forEach(s => { if (!newOrder.includes(s.name)) newOrder.push(s.name) });
                                newState.playerStatOrder = newOrder;

                            } else if (t.id) {
                                newState.npcs = newState.npcs.map(npc => {
                                    if (npc.id === t.id) {
                                        let newNpcStats = { ...(npc.stats || {}) };
                                        (changes.statsToDelete ?? []).forEach(key => delete newNpcStats[key]);
                                        (changes.statsToUpdate ?? []).forEach(s => { newNpcStats[s.name] = { description: s.description, effect: s.effect, source: s.source, cure: s.cure, type: s.type, duration: s.duration }; });
                                        return { ...npc, stats: Object.keys(newNpcStats).length > 0 ? newNpcStats : undefined };
                                    }
                                    return npc;
                                });
                            }
                            return newState;
                        });
                    }
                })();
                refinePromises.push(promise);
            }

            await Promise.all(refinePromises);
            setLastFailedAction(null);

        } catch (e: any) {
             handleApiError(e, { type: 'refineStats', payload: { target, scopes } });
        } finally {
            setIsLoading(false);
        }
    }, [gameState, settingsHook.geminiService]);

    const handleReconstructEntity = useCallback(async (target: EntityTarget, directive: string, newPersonality?: string, options = { isRetry: false }) => {
        if (!options.isRetry) {
            setLastFailedAction(null);
            retryAttemptRef.current = 0;
        }

        const geminiService = settingsHook.geminiService;
        if (!gameState || !geminiService) return;

        setIsLoading(true);
        setError(null);
        setRecentlyUpdatedPlayerStats(new Set());
        setRecentlyUpdatedNpcStats(new Map());

        try {
            const targetIsPlayer = target === 'PLAYER';
            const targetNpc = !targetIsPlayer ? gameState.npcs.find(npc => npc.id === target) : null;
            
            if (!targetIsPlayer && !targetNpc) {
                throw new Error(`Invalid target for reconstruction: ${target}`);
            }

            const changes = await storytellerService.reconstructEntity(
                gameState,
                target,
                directive,
                newPersonality,
                geminiService
            );
            
            const allChangedKeys = new Set([
                ...(changes.statsToUpdate?.map(s => s.name) ?? []),
                ...(changes.statsToDelete ?? [])
            ]);

            setGameState(prevState => {
                if (!prevState) return null;
                let newState = { ...prevState };

                if (targetIsPlayer) {
                    let newPlayerStats = { ...newState.playerStats };
                    
                    (changes.statsToDelete ?? []).forEach(key => delete newPlayerStats[key]);
                    
                    (changes.statsToUpdate ?? []).forEach(s => {
                        const { name, ...rest } = s;
                        newPlayerStats[name] = rest;
                    });
                    
                    newState.playerStats = newPlayerStats;
                    
                    const newOrder = Object.keys(newPlayerStats).sort((a, b) => a.localeCompare(b));
                    newState.playerStatOrder = newOrder;
                    
                    setRecentlyUpdatedPlayerStats(allChangedKeys);

                } else if (targetNpc) {
                    newState.npcs = newState.npcs.map(npc => {
                        if (npc.id === target) {
                            let newNpcStats = { ...(npc.stats || {}) };
                            
                            (changes.statsToDelete ?? []).forEach(key => delete newNpcStats[key]);
                            (changes.statsToUpdate ?? []).forEach(s => { 
                                const { name, ...rest } = s;
                                newNpcStats[name] = rest;
                            });
                            
                            setRecentlyUpdatedNpcStats(prev => {
                                const newMap = new Map(prev);
                                newMap.set(npc.id, allChangedKeys);
                                return newMap;
                            });

                            const updatedNpc = { ...npc, stats: Object.keys(newNpcStats).length > 0 ? newNpcStats : undefined };
                            if (newPersonality && newPersonality.trim()) {
                                updatedNpc.personality = newPersonality.trim();
                            }
                            return updatedNpc;
                        }
                        return npc;
                    });
                }
                return newState;
            });
            
            setLastFailedAction(null);

        } catch (e: any) {
            handleApiError(e, { type: 'reconstructEntity', payload: { target, directive, newPersonality } });
        } finally {
            setIsLoading(false);
        }
    }, [gameState, settingsHook.geminiService]);
    
    const handleSanitizeGameState = useCallback(async (options = { isRetry: false }) => {
        if (!options.isRetry) {
            setLastFailedAction(null);
            retryAttemptRef.current = 0;
        }

        const geminiService = settingsHook.geminiService;
        if (!gameState || !geminiService) return;

        setIsLoading(true);
        setError(null);
        setRecentlyUpdatedPlayerStats(new Set());
        setRecentlyUpdatedNpcStats(new Map());
        
        try {
            const { playerStatChanges, npcUpdates, sanitizedPlotChronicle } = await storytellerService.sanitizeGameState(gameState, geminiService);

            setGameState(prevState => {
                if (!prevState) return null;

                // Apply player stat changes
                let newPlayerStats = { ...prevState.playerStats };
                (playerStatChanges?.statsToDelete ?? []).forEach(key => delete newPlayerStats[key]);
                (playerStatChanges?.statsToUpdate ?? []).forEach(s => {
                    const { name, ...rest } = s;
                    newPlayerStats[name] = rest;
                });
                const playerStatOrder = Object.keys(newPlayerStats).sort((a, b) => a.localeCompare(b));

                // Apply NPC stat changes
                const npcUpdatesMap = new Map((npcUpdates ?? []).map(u => [u.id, u.statsChanges]));
                const newNpcs = prevState.npcs.map(npc => {
                    if (npcUpdatesMap.has(npc.id)) {
                        const changes = npcUpdatesMap.get(npc.id);
                        if (changes) {
                            let newNpcStats = { ...(npc.stats || {}) };
                            (changes.statsToDelete ?? []).forEach(key => delete newNpcStats[key]);
                            (changes.statsToUpdate ?? []).forEach(s => {
                                const { name, ...rest } = s;
                                newNpcStats[name] = rest;
                            });
                            return { ...npc, stats: Object.keys(newNpcStats).length > 0 ? newNpcStats : undefined };
                        }
                    }
                    return npc;
                });

                return {
                    ...prevState,
                    playerStats: newPlayerStats,
                    playerStatOrder: playerStatOrder,
                    npcs: newNpcs,
                    plotChronicle: sanitizedPlotChronicle,
                };
            });
            
            setLastFailedAction(null);

        } catch(e: any) {
             handleApiError(e, { type: 'sanitizeGameState', payload: {} });
        } finally {
            setIsLoading(false);
        }
    }, [gameState, settingsHook.geminiService]);

    return {
        gameState,
        isLoading,
        error,
        finalCoreStats,
        handlePlayerChoice,
        initializeGame,
        lastTurnTokenCount,
        totalTokenCount,
        triggerSaveToFile,
        skillToLearn,
        confirmLearnSkill,
        declineLearnSkill,
        manuallyAcquireSkill,
        createPowerFromDescription,
        toggleNpcProtection,
        reorderNpc,
        npcToDelete,
        requestNpcDeletion,
        confirmNpcDeletion,
        cancelNpcDeletion,
        skillToDelete,
        requestSkillDeletion,
        confirmSkillDeletion,
        cancelSkillDeletion,
        editingAbility,
        requestAbilityEdit,
        confirmAbilityEdit,
        cancelAbilityEdit,
        recentlyUpdatedPlayerStats,
        recentlyUpdatedNpcStats,
        triggerRetry,
        canRetry,
        canRewrite,
        canCorrect,
        handleUpdateStat,
        handleDeleteStat,
        handleCreateStat,
        updateAiSettings,
        updateNarrativePerspective,
        updateWorldCodex,
        updateEntityProperty,
        handleMassDeleteStats,
        handleRefineStats,
        handleRewriteTurn,
        handleCorrectTurn,
        handleReconstructEntity,
        handleSanitizeGameState,
        presentNpcIds,
    };
}