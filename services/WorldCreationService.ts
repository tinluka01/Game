import { GoogleGenAI } from '@google/genai';
import { WorldCreationState, CharacterSkillInput, InitialFaction, InitialNpc, GoldenFinger, GoldenFingerType, ProgressionSystemLevel, NpcMood } from '../types';
import * as client from './gemini/client';
import * as schemas from './gemini/schemas';

// --- Single Field Generators ---

export const generateGenre = async (geminiService: GoogleGenAI, isNsfw: boolean): Promise<string> => {
    const prompt = `Bạn là một chuyên gia sáng tạo. Hãy tạo ra MỘT thể loại game độc đáo và hấp dẫn, phù hợp cho một tiểu thuyết mạng (web novel). Ví dụ: Tiên hiệp, Đô thị dị năng, Huyền huyễn, Khoa huyễn, Tận thế... ${isNsfw ? 'Lồng ghép yếu tố người lớn (18+) vào thể loại một cách tinh tế.' : ''} Chỉ trả về tên thể loại dưới dạng văn bản thuần túy.`;
    const result = await client.callCreativeTextAI(prompt, geminiService, isNsfw);
    return result.text?.trim() ?? '';
};

export const generateDescription = async (currentState: WorldCreationState, geminiService: GoogleGenAI): Promise<string> => {
    const { genre, description, isNsfw } = currentState;
    let basePrompt: string;

    if (description?.trim()) {
         basePrompt = `Bạn là một AI biên kịch và xây dựng thế giới. Hãy phát triển ý tưởng sau thành một bối cảnh thế giới hoàn chỉnh, chi tiết và lôi cuốn, giữ lại các yếu tố cốt lõi. Thể loại tham khảo: "${genre || 'Không có'}". Ý tưởng gốc: ---${description}---`;
    } else {
         basePrompt = `Dựa trên thể loại "${genre || 'Ngẫu nhiên'}", hãy xây dựng một thế giới chi tiết bao gồm tên, tổng quan, cấu trúc xã hội, địa lý và yếu tố đặc biệt.`;
    }

    let prompt = basePrompt;
    if (isNsfw) {
        prompt += "\n\nQuan trọng: Vì đây là thế giới 18+, hãy lồng ghép các yếu tố trưởng thành, nhục dục, hoặc bạo lực một cách tự nhiên vào các khía cạnh trên.";
    }
    const result = await client.callCreativeTextAI(prompt, geminiService, isNsfw);
    return result.text?.trim() ?? '';
};

export const refineNsfwStyle = async (currentStyle: string, geminiService: GoogleGenAI): Promise<string> => {
    const prompt = `Bạn là một biên tập viên chuyên về truyện người lớn. Dựa trên bản nháp quy tắc văn phong sau, hãy tinh chỉnh và viết lại nó để trở nên mạch lạc, mạnh mẽ, và hiệu quả hơn trong việc hướng dẫn một AI khác viết truyện khiêu dâm. Giữ lại tất cả các ý chính nhưng làm cho nó chuyên nghiệp và súc tích hơn.\n\nBản nháp:\n---\n${currentStyle}`;
    const result = await client.callCreativeTextAI(prompt, geminiService, true);
    return result.text?.trim() ?? '';
};

// --- Character Field Generators ---

export const generateCharacterName = async (currentState: WorldCreationState, geminiService: GoogleGenAI): Promise<string> => {
    const { genre, character } = currentState;
    const gender = character.gender === 'Tự định nghĩa' ? character.customGender || 'phi giới tính' : character.gender;
    const prompt = `Dựa trên thể loại thế giới là "${genre || 'huyền huyễn'}", hãy tạo một cái tên phù hợp và độc đáo cho nhân vật chính có giới tính là ${gender}. Chỉ trả về duy nhất tên nhân vật.`;
    // FIX: Finish implementation and return value
    const result = await client.callCreativeTextAI(prompt, geminiService, currentState.isNsfw);
    return result.text?.trim() ?? '';
};

// FIX: Add missing function 'generateCharacterPersonality'
export const generateCharacterPersonality = async (currentState: WorldCreationState, geminiService: GoogleGenAI): Promise<string> => {
    const { genre, character } = currentState;
    const prompt = `Dựa trên thể loại thế giới là "${genre || 'huyền huyễn'}" và tên nhân vật "${character.name || 'chưa có'}", hãy tạo ra một vài từ khóa mô tả tính cách nhân vật (ví dụ: lạnh lùng, tà ác, chính nghĩa, dâm đãng...). Chỉ trả về các từ khóa.`;
    const result = await client.callCreativeTextAI(prompt, geminiService, currentState.isNsfw);
    return result.text?.trim() ?? '';
};

// FIX: Add missing function 'generateCharacterAppearance'
export const generateCharacterAppearance = async (currentState: WorldCreationState, geminiService: GoogleGenAI): Promise<string> => {
    const { genre, character } = currentState;
    const prompt = `Dựa trên thể loại thế giới là "${genre || 'huyền huyễn'}" và tên nhân vật "${character.name || 'chưa có'}", hãy viết một đoạn văn ngắn (2-3 câu) mô tả ngoại hình của nhân vật, bao gồm các chi tiết đặc trưng.`;
    const result = await client.callCreativeTextAI(prompt, geminiService, currentState.isNsfw);
    return result.text?.trim() ?? '';
};

// FIX: Add missing function 'generateBiography'
export const generateBiography = async (currentState: WorldCreationState, geminiService: GoogleGenAI): Promise<string> => {
    const { description, character } = currentState;
    const prompt = `Bạn là một AI biên kịch. Dựa trên bối cảnh thế giới sau đây và thông tin nhân vật, hãy viết một tiểu sử ngắn gọn (3-5 câu) cho nhân vật, bao gồm nguồn gốc, quá khứ và mục tiêu của họ.
    
Bối cảnh thế giới:
---
${description}
---

Thông tin nhân vật:
---
${JSON.stringify(character)}
---
`;
    const result = await client.callCreativeTextAI(prompt, geminiService, currentState.isNsfw);
    return result.text?.trim() ?? '';
};

// --- Progression System Generators ---

// FIX: Add missing function 'generateCultivationSystem'
export const generateCultivationSystem = async (currentState: WorldCreationState, geminiService: GoogleGenAI): Promise<ProgressionSystemLevel[]> => {
    const prompt = `Dựa trên thể loại thế giới là "${currentState.genre || 'huyền huyễn'}", hãy tạo ra một hệ thống tu luyện hoặc cấp độ bao gồm 5-7 cấp bậc chính. Với mỗi cấp bậc, cung cấp tên và mô tả ngắn gọn.`;
    const result = await client.callJsonAI(prompt, schemas.progressionSystemSchema, geminiService, currentState.isNsfw);
    return client.parseAndValidateJsonResponse(result.text || '[]');
};

// FIX: Add missing function 'generateRankSystem'
export const generateRankSystem = async (currentState: WorldCreationState, geminiService: GoogleGenAI): Promise<ProgressionSystemLevel[]> => {
    const prompt = `Dựa trên thể loại thế giới là "${currentState.genre || 'huyền huyễn'}", hãy tạo ra một hệ thống phẩm cấp cho vật phẩm, kỹ năng, v.v. bao gồm 4-6 cấp bậc. Với mỗi cấp bậc, cung cấp tên và mô tả ngắn gọn. (VD: Phàm phẩm, Linh phẩm, Tiên phẩm...)`;
    const result = await client.callJsonAI(prompt, schemas.progressionSystemSchema, geminiService, currentState.isNsfw);
    return client.parseAndValidateJsonResponse(result.text || '[]');
};

// --- Initial Entity Generators ---

// FIX: Add missing function 'generateFactions'
export const generateFactions = async (currentState: WorldCreationState, geminiService: GoogleGenAI): Promise<InitialFaction[]> => {
    const prompt = `Dựa trên bối cảnh thế giới sau đây, hãy tạo ra 2-3 thế lực/tổ chức khởi đầu có liên quan đến nhau.

Bối cảnh:
---
${currentState.description || `Thế giới thể loại ${currentState.genre}`}
---`;
    const result = await client.callJsonAI(prompt, schemas.initialFactionsSchema, geminiService, currentState.isNsfw);
    return client.parseAndValidateJsonResponse(result.text || '[]');
};

// FIX: Add missing function 'generateNpcs'
export const generateNpcs = async (currentState: WorldCreationState, geminiService: GoogleGenAI): Promise<InitialNpc[]> => {
    const prompt = `Dựa trên bối cảnh thế giới và các thế lực sau đây, hãy tạo ra 2-3 NPC khởi đầu thú vị.

Bối cảnh:
---
${currentState.description || `Thế giới thể loại ${currentState.genre}`}
---

Thế lực:
---
${JSON.stringify(currentState.initialFactions)}
---`;
    const result = await client.callJsonAI(prompt, schemas.initialNpcsSchema, geminiService, currentState.isNsfw);
    return client.parseAndValidateJsonResponse(result.text || '[]');
};


// --- Golden Finger Generators ---

// FIX: Add missing function 'generateGoldenFingerName'
export const generateGoldenFingerName = async (currentState: WorldCreationState, gfType: GoldenFingerType, geminiService: GoogleGenAI): Promise<string> => {
    const prompt = `Dựa trên thể loại thế giới là "${currentState.genre || 'huyền huyễn'}", hãy tạo một cái tên độc đáo và mạnh mẽ cho một Bàn Tay Vàng thuộc loại "${gfType}". Chỉ trả về tên.`;
    const result = await client.callCreativeTextAI(prompt, geminiService, currentState.isNsfw);
    return result.text?.trim() ?? '';
};

// FIX: Add missing function 'generateGoldenFingerDescription'
export const generateGoldenFingerDescription = async (currentState: WorldCreationState, gfType: GoldenFingerType, geminiService: GoogleGenAI): Promise<string> => {
    const prompt = `Dựa trên thể loại thế giới là "${currentState.genre || 'huyền huyễn'}", hãy viết một mô tả ngắn gọn (2-3 câu) cho một Bàn Tay Vàng thuộc loại "${gfType}".`;
    const result = await client.callCreativeTextAI(prompt, geminiService, currentState.isNsfw);
    return result.text?.trim() ?? '';
};


// --- Skill Generators ---

// FIX: Add missing function 'generateSkillComponent'
export const generateSkillComponent = async (currentState: WorldCreationState, skill: CharacterSkillInput, component: 'description' | 'effect', geminiService: GoogleGenAI): Promise<string> => {
    const prompt = `Bạn là một AI thiết kế game. Dựa vào bối cảnh thế giới, tên kỹ năng và ${component === 'description' ? 'mô tả' : 'hiệu quả'} hiện có, hãy viết một ${component === 'description' ? 'mô tả' : 'hiệu quả'} mới, chi tiết và hấp dẫn hơn.

Bối cảnh: ${currentState.genre} - ${currentState.description}
Tên Kỹ năng: ${skill.name}
${component === 'description' ? `Hiệu quả hiện có: ${skill.effect}` : `Mô tả hiện có: ${skill.description}`}

Chỉ trả về phần ${component === 'description' ? 'mô tả' : 'hiệu quả'} mới.`;
    const result = await client.callCreativeTextAI(prompt, geminiService, currentState.isNsfw);
    return result.text?.trim() ?? '';
};


// --- Full World Generator ---

// FIX: Add missing function 'generateFullWorld'
export const generateFullWorld = async (geminiService: GoogleGenAI, isNsfw: boolean): Promise<WorldCreationState> => {
    const prompt = `Bạn là một AI sáng tạo thế giới. Hãy tạo ra một thế giới hoàn chỉnh theo schema đã cho, bao gồm thể loại, mô tả, nhân vật, bàn tay vàng, kỹ năng, hệ thống, thế lực và NPC. ${isNsfw ? 'Thế giới này nên có yếu tố người lớn (18+).' : ''}`;
    const result = await client.callJsonAI(prompt, schemas.worldCreationStateSchema, geminiService, isNsfw);
    const parsed = client.parseAndValidateJsonResponse(result.text || '{}');
    return parsed as WorldCreationState;
};