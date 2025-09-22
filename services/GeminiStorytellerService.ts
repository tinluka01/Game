import { GoogleGenAI } from '@google/genai';
import { WorldCreationState, GameState, GameTurn, StatChanges, NPCUpdate, Skill, Item, CultivationState, CharacterCoreStats, CharacterStats, AiSettings } from '../types';
import * as client from './gemini/client';
import * as schemas from './gemini/schemas';
import { CORE_LOGIC_SYSTEM_PROMPT, SKILL_GENERATOR_PROMPT, SKILL_GENERATOR_FROM_USER_PROMPT, STAT_REFINEMENT_SYSTEM_PROMPT, ENTITY_RECONSTRUCTION_SYSTEM_PROMPT, GAME_STATE_SANITIZATION_PROMPT } from './prompt-engineering/corePrompts';
import { getPerspectiveRules } from './prompt-engineering/perspectiveRules';
import { getDestinyCompassRules } from './prompt-engineering/destinyCompassRules';
import { getSituationalRules } from './prompt-engineering/situationalRules';
import { getFlowOfDestinyRules } from './prompt-engineering/flowOfDestinyRules';

// --- Helper Functions ---
// FIX: Update type signature to ensure aiSettings is always available.
function buildMasterPrompt(
    basePrompt: string,
    gameState: GameState | { worldContext: WorldCreationState; aiSettings: AiSettings },
    choice: string | null,
    isRewrite: boolean = false,
    shouldTriggerWorldTurn: boolean = false,
    isCorrection: boolean = false
): string {
    const { worldContext, aiSettings } = gameState;
    const { narrativePerspective } = worldContext;
    const { destinyCompassMode } = aiSettings;
    
    let masterPrompt = CORE_LOGIC_SYSTEM_PROMPT
        .replace('{PERSPECTIVE_RULES_PLACEHOLDER}', getPerspectiveRules(narrativePerspective))
        .replace('{DESTINY_COMPASS_RULES_PLACEHOLDER}', getDestinyCompassRules(destinyCompassMode))
        .replace('{FLOW_OF_DESTINY_RULES_PLACEHOLDER}', getFlowOfDestinyRules(shouldTriggerWorldTurn, choice || ''))
        .replace('{SITUATIONAL_RULES_PLACEHOLDER}', getSituationalRules(choice || '', isCorrection, aiSettings));

    if (isRewrite) {
        masterPrompt = `**MỆNH LỆNH VIẾT LẠI (ƯU TIÊN TỐI CAO):**\nAI, kết quả trước đó không đạt yêu cầu. Hãy quên nó đi. Dựa vào bối cảnh và hành động cuối cùng của người chơi, hãy viết lại một kết quả **HOÀN TOÀN MỚI** và khác biệt. Hãy sáng tạo hơn, kịch tính hơn.\n\n` + masterPrompt;
    }

    return `${masterPrompt}\n\n---\n\n${basePrompt}`;
}

// --- Service Functions ---

export async function initializeStory(
    worldState: WorldCreationState,
    geminiService: GoogleGenAI
): Promise<{
    initialTurn: GameTurn;
    initialPlayerStatChanges: StatChanges;
    initialNpcUpdates: NPCUpdate[];
    initialPlayerSkills: Skill[];
    plotChronicle: string;
    presentNpcIds: string[];
    summaryText: string;
    initialInventory: Item[];
    initialCultivationState: CultivationState;
    initialCoreStats: CharacterCoreStats;
}> {
    let goldenFingerIntroductionRules = '';
    const enabledGoldenFingers = worldState.goldenFingers.filter(gf => gf.enabled);

    if (enabledGoldenFingers.length > 0) {
        goldenFingerIntroductionRules += '\n\n**QUY TẮC GIỚI THIỆU BÀN TAY VÀNG (ƯU TIÊN TUYỆT ĐỐI):**\nBạn BẮT BUỘC phải giới thiệu (các) Bàn Tay Vàng sau đây trong lượt truyện đầu tiên. Cách giới thiệu phải tuân thủ nghiêm ngặt tiêu chuẩn của tiểu thuyết mạng Trung Quốc.\n';
        
        enabledGoldenFingers.forEach(gf => {
            if (gf.type === 'Hệ Thống') {
                goldenFingerIntroductionRules += `- **Hệ Thống "${gf.name || 'Chưa đặt tên'}":** BẮT BUỘC phải bắt đầu câu chuyện bằng một thông báo hệ thống rõ ràng trong \`storyText\`, ví dụ: "*[Ting! ${gf.name || 'Hệ Thống'} đang liên kết với túc chủ... Liên kết thành công!]*". Mô tả ngắn gọn chức năng cốt lõi của hệ thống ngay sau đó.\n`;
            } else if (gf.type === 'Vật Phẩm' || gf.type === 'Thần Khí' || gf.type === 'Khác') {
                goldenFingerIntroductionRules += `- **Vật phẩm/Thần khí "${gf.name || 'Chưa đặt tên'}":** BẮT BUỘC phải giải thích nguồn gốc của nó trong lời kể. Nó đến từ đâu? Tại sao nhân vật chính lại có nó? Ví dụ: "*Quyển sổ kỳ lạ mà ${worldState.character.name} từng mượn trong thư viện bỗng phát ra ánh sáng, nó đã cùng y xuyên không đến thế giới này.*"\n`;
            } else if (gf.type === 'Thiên Phú' || gf.type === 'Kỹ Năng') {
                 goldenFingerIntroductionRules += `- **Thiên Phú/Kỹ Năng "${gf.name || 'Chưa đặt tên'}":** BẮT BUỘC phải mô tả cách nhân vật chính nhận ra hoặc thức tỉnh năng lực này trong tình huống mở đầu. Ví dụ: "*Giữa lúc nguy cấp, một dòng ký ức xa lạ ùa vào đầu ${worldState.character.name}, đó là...*"\n`;
            } else { // AI Tự Chọn
                 goldenFingerIntroductionRules += `- **AI Tự Chọn:** Hãy tự do sáng tạo một Bàn Tay Vàng độc đáo và giới thiệu nó theo một trong các phong cách trên, đảm bảo nó hợp lý và hấp dẫn.\n`;
            }
        });
    }

    const basePrompt = `${goldenFingerIntroductionRules}\n\n**TẦNG 1: BỐI CẢNH SÁNG THẾ**\n${JSON.stringify(worldState, null, 2)}\n\n**TẦNG 2: NHIỆM VỤ**\nBắt đầu câu chuyện. Dựa vào toàn bộ bối cảnh trên, hãy viết lượt truyện mở đầu thật hấp dẫn. Tạo ra các trạng thái ban đầu cho người chơi, các NPC khởi đầu, và một vài kỹ năng cơ bản nếu hợp lý. Thiết lập một tình huống khởi đầu thú vị và cung cấp các lựa chọn rõ ràng để người chơi bắt đầu cuộc phiêu lưu. **QUY TẮC LƯỢT ĐẦU (GHI ĐÈ):** Trong lượt truyện mở đầu này, hãy tuân thủ nghiêm ngặt góc nhìn của nhân vật chính. Không sử dụng \`omniscientInterlude\`. Câu chuyện phải bắt đầu bằng cách chỉ tập trung vào những gì nhân vật chính trải nghiệm trực tiếp.`;

    const masterPrompt = buildMasterPrompt(basePrompt, { worldContext: worldState, aiSettings: { destinyCompassMode: 'NORMAL', isNsfw: worldState.isNsfw, isAdvancedNsfw: worldState.isAdvancedNsfw, nsfwIntensity: worldState.nsfwIntensity, useCustomNsfwStyle: worldState.useCustomNsfwStyle, customNsfwStyle: worldState.customNsfwStyle, isLogicModeOn: true, isCheatModeOn: false, lustModeFlavor: null, npcMindset: 'DEFAULT', isConscienceModeOn: false, isStrictInterpretationOn: false, flowOfDestinyInterval: 3 } }, null);

    const result = await client.callJsonAI(masterPrompt, schemas.storyInitializationSchema, geminiService, worldState.isNsfw);
    const parsed = client.parseAndValidateJsonResponse(result.text || '{}');

    // Add token count to the turn object
    const tokenCount = result.usageMetadata?.totalTokenCount || 0;
    parsed.initialTurn.tokenCount = tokenCount;

    return parsed;
}

export async function continueStory(
    gameState: GameState,
    choice: string,
    geminiService: GoogleGenAI,
    isRewrite: boolean,
    shouldTriggerWorldTurn: boolean,
    isCorrection: boolean
): Promise<{
    newTurn: GameTurn;
    playerStatChanges: StatChanges;
    npcUpdates: NPCUpdate[];
    newlyAcquiredSkill: Skill | null;
    newPlotChronicle: string;
    presentNpcIds: string[];
    summaryText: string;
    itemsReceived: (Item & { quantity: number })[] | null;
    itemsConsumed: { name: string, quantity: number }[] | null;
    timeElapsed: number | null;
    nsfwSceneStateChange: 'ENTER' | 'EXIT' | 'NONE';
    playerCultivationUpdate: { realm: string; subStage: string } | null;
}> {
    const last10Turns = gameState.history.slice(-10);
    const context = {
        ...gameState,
        history: last10Turns
    };

    const basePrompt = `**TẦNG 3: BỐI CẢNH HIỆN TẠI**\n${JSON.stringify(context, null, 2)}\n\n**TẦNG 4: HÀNH ĐỘNG CỦA NGƯỜI CHƠI**\n${choice}\n\n**TẦNG 5: NHIỆM VỤ**\nViết tiếp câu chuyện dựa trên hành động của người chơi và bối cảnh hiện tại. Cập nhật trạng thái của người chơi, NPC và cốt truyện. Cung cấp 8 lựa chọn mới.`;

    const masterPrompt = buildMasterPrompt(basePrompt, gameState, choice, isRewrite, shouldTriggerWorldTurn, isCorrection);
    
    const result = await client.callJsonAI(masterPrompt, schemas.storyContinuationSchema, geminiService, gameState.aiSettings.isNsfw);
    const parsed = client.parseAndValidateJsonResponse(result.text || '{}');

    // Add token count to the turn object
    const tokenCount = result.usageMetadata?.totalTokenCount || 0;
    parsed.newTurn.tokenCount = tokenCount;

    return parsed;
}

export async function generateSkillFromStat(
    statName: string,
    worldContext: WorldCreationState,
    geminiService: GoogleGenAI
): Promise<Skill> {
    const prompt = SKILL_GENERATOR_PROMPT
        .replace('{WORLD_CONTEXT_PLACEHOLDER}', JSON.stringify(worldContext))
        .replace('{STAT_NAME_PLACEHOLDER}', statName);

    const result = await client.callJsonAI(prompt, schemas.skillSchema, geminiService, worldContext.isNsfw);
    return client.parseAndValidateJsonResponse(result.text || '{}');
}

export async function generateSkillFromUserInput(
    name: string,
    description: string,
    worldContext: WorldCreationState,
    geminiService: GoogleGenAI
): Promise<Skill> {
    const prompt = SKILL_GENERATOR_FROM_USER_PROMPT
        .replace('{WORLD_CONTEXT_PLACEHOLDER}', JSON.stringify(worldContext))
        .replace('{SKILL_NAME_PLACEHOLDER}', name)
        .replace('{SKILL_DESCRIPTION_PLACEHOLDER}', description);
    
    const result = await client.callJsonAI(prompt, schemas.skillSchema, geminiService, worldContext.isNsfw);
    return client.parseAndValidateJsonResponse(result.text || '{}');
}

export async function refineEntityStats(
    stats: CharacterStats,
    worldContext: WorldCreationState,
    geminiService: GoogleGenAI
): Promise<StatChanges> {
    const prompt = STAT_REFINEMENT_SYSTEM_PROMPT
        .replace('{STATS_JSON_PLACEHOLDER}', JSON.stringify(stats, null, 2));

    const result = await client.callJsonAI(prompt, schemas.statChangesSchema, geminiService, worldContext.isNsfw);
    const parsed = client.parseAndValidateJsonResponse(result.text || '{}');
    return parsed as StatChanges;
}

export async function reconstructEntity(
    gameState: GameState,
    target: 'PLAYER' | string,
    directive: string,
    newPersonality: string | undefined,
    geminiService: GoogleGenAI
): Promise<StatChanges> {
    let entityCoreInfo: any;
    let oldStatsList: string[];
    
    if (target === 'PLAYER') {
        entityCoreInfo = {
            name: gameState.worldContext.character.name,
            gender: gameState.worldContext.character.gender,
            personality: gameState.worldContext.character.personality,
            biography: gameState.worldContext.character.biography,
        };
        oldStatsList = Object.keys(gameState.playerStats);
    } else {
        const npc = gameState.npcs.find(n => n.id === target);
        if (!npc) throw new Error(`NPC with id ${target} not found for reconstruction.`);
        entityCoreInfo = {
            id: npc.id,
            name: npc.name,
            gender: npc.gender,
            personality: newPersonality || npc.personality,
            relationship: npc.relationship,
            status: npc.status,
            lastInteractionSummary: npc.lastInteractionSummary,
        };
        oldStatsList = Object.keys(npc.stats || {});
    }

    const prompt = ENTITY_RECONSTRUCTION_SYSTEM_PROMPT
        .replace('{ENTITY_CORE_INFO_PLACEHOLDER}', JSON.stringify(entityCoreInfo, null, 2))
        .replace('{PLOT_CHRONICLE_PLACEHOLDER}', gameState.plotChronicle)
        .replace('{OLD_STATS_LIST_PLACEHOLDER}', JSON.stringify(oldStatsList))
        .replace('{USER_DIRECTIVE_PLACEHOLDER}', directive || 'Không có chỉ thị đặc biệt. Hãy sửa chữa và làm mới nhân vật một cách logic.');
    
    const result = await client.callJsonAI(prompt, schemas.statChangesSchema, geminiService, gameState.aiSettings.isNsfw);
    const parsed = client.parseAndValidateJsonResponse(result.text || '{}');
    return parsed as StatChanges;
}

export async function sanitizeGameState(gameState: GameState, geminiService: GoogleGenAI): Promise<{
    playerStatChanges: StatChanges;
    npcUpdates: {id: string, statsChanges: StatChanges}[];
    sanitizedPlotChronicle: string;
}> {
    const dataToSanitize = {
        playerStats: gameState.playerStats,
        npcs: gameState.npcs.map(n => ({ id: n.id, stats: n.stats })),
        plotChronicle: gameState.plotChronicle,
    };

    const prompt = GAME_STATE_SANITIZATION_PROMPT
        .replace('{GAME_DATA_JSON_PLACEHOLDER}', JSON.stringify(dataToSanitize, null, 2));

    const result = await client.callJsonAI(prompt, schemas.gameStateSanitizationSchema, geminiService, false); // Always use SFW for sanitization
    const parsed = client.parseAndValidateJsonResponse(result.text || '{}');
    return parsed;
}
