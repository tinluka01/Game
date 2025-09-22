import { Type } from '@google/genai';

// --- Core Schemas ---

export const characterStatSchema = {
    type: Type.OBJECT,
    properties: {
        description: { type: Type.STRING, description: "Mô tả trạng thái này là gì." },
        effect: { type: Type.STRING, description: "Mô tả trạng thái này ảnh hưởng thế nào." },
        source: { type: Type.STRING, description: "Nguồn gốc gây ra trạng thái." },
        cure: { type: Type.STRING, description: "Cách để chữa trị hoặc loại bỏ." },
        type: { type: Type.STRING, enum: ['GOOD', 'BAD', 'INJURY', 'NEUTRAL', 'SPECIAL', 'NSFW', 'KNOWLEDGE'], description: "Loại trạng thái." },
        duration: { type: Type.INTEGER, nullable: true, description: "Thời gian hiệu lực (tính bằng phút trong game). Bỏ trống nếu vĩnh viễn." },
    },
    required: ['description', 'effect', 'source', 'cure', 'type']
};

export const characterStatUpdateSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING, description: "Tên duy nhất của trạng thái." },
        ...characterStatSchema.properties
    },
    required: ['name', 'description', 'effect', 'source', 'cure', 'type']
};

export const statChangesSchema = {
    type: Type.OBJECT,
    properties: {
        statsToUpdate: { type: Type.ARRAY, items: characterStatUpdateSchema, nullable: true },
        statsToDelete: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true },
    },
};

export const npcSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING, description: "ID độc nhất của NPC (viết liền, không dấu, vd: 'an_nac')." },
        name: { type: Type.STRING },
        gender: { type: Type.STRING },
        personality: { type: Type.STRING },
        relationship: { type: Type.STRING },
        status: { type: Type.STRING },
        lastInteractionSummary: { type: Type.STRING },
        factionId: { type: Type.STRING, nullable: true },
        isProtected: { type: Type.BOOLEAN, nullable: true },
        nhanSac: { type: Type.INTEGER, description: "Nhan sắc (0-100)" },
        miLuc: { type: Type.INTEGER, description: "Mị lực (0-100)" },
        vanKhi: { type: Type.INTEGER },
        ngoaiHinh: { type: Type.STRING },
        thienCam: { type: Type.INTEGER },
        phucTung: { type: Type.INTEGER },
        thoaMan: { type: Type.INTEGER },
        mood: { type: Type.STRING, enum: ['Bình thường', 'Vui vẻ', 'Buồn bã', 'Tức giận', 'Thèm muốn'], description: "Tâm trạng hiện tại của NPC." },
        pregnancy: { 
            type: Type.OBJECT, 
            nullable: true,
            properties: {
                isPregnant: { type: Type.BOOLEAN },
                fatherId: { type: Type.STRING },
                daysPregnant: { type: Type.INTEGER }
            },
            required: ['isPregnant', 'fatherId', 'daysPregnant']
        },
    },
    required: ['id', 'name', 'gender', 'personality', 'relationship', 'status', 'lastInteractionSummary', 'nhanSac', 'miLuc', 'vanKhi', 'ngoaiHinh', 'thienCam', 'phucTung', 'thoaMan', 'mood']
};

export const npcUpdateSchema = {
    type: Type.OBJECT,
    properties: {
        action: { type: Type.STRING, enum: ['CREATE', 'UPDATE', 'DELETE'] },
        id: { type: Type.STRING, description: "ID của NPC để cập nhật hoặc xóa." },
        payload: {
            type: Type.OBJECT,
            properties: {
                ...npcSchema.properties,
                statsChanges: statChangesSchema,
            },
            nullable: true
        }
    },
    required: ['action', 'id']
};

export const abilitySchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING },
    },
    required: ['name', 'description']
};

export const skillSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING },
        abilities: { type: Type.ARRAY, items: abilitySchema },
    },
    required: ['name', 'description', 'abilities']
};

export const choiceSchema = {
    type: Type.OBJECT,
    properties: {
        text: { type: Type.STRING, description: "Nội dung lựa chọn cho người chơi." },
        benefit: { type: Type.STRING, description: "Mô tả ngắn gọn về lợi ích tiềm năng." },
        risk: { type: Type.STRING, description: "Mô tả ngắn gọn về rủi ro tiềm tàng." },
    },
    required: ['text', 'benefit', 'risk']
};

export const omniscientInterludeSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "Tiêu đề cho cảnh cắt (VD: 'Cùng lúc đó, tại...', 'Trong tâm trí...')." },
        text: { type: Type.STRING, description: "Nội dung của cảnh cắt toàn tri." },
    },
    required: ['title', 'text']
};

export const gameTurnSchema = {
    type: Type.OBJECT,
    properties: {
        playerAction: { type: Type.STRING, nullable: true },
        storyText: { type: Type.STRING },
        choices: { type: Type.ARRAY, items: choiceSchema },
        omniscientInterlude: { ...omniscientInterludeSchema, nullable: true },
    },
    required: ['storyText', 'choices']
};

export const itemSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING },
        name: { type: Type.STRING },
        description: { type: Type.STRING },
        type: { type: Type.STRING, enum: ['Trang bị', 'Tiêu hao', 'Nguyên liệu', 'Đặc biệt'] },
        rarity: { type: Type.STRING, enum: ['Thông thường', 'Không phổ biến', 'Hiếm', 'Sử thi', 'Huyền thoại'] },
        slot: { type: Type.STRING, enum: ['Nón', 'Áo', 'Quần', 'Găng Tay', 'Giày'], nullable: true },
        stats: {
            type: Type.OBJECT,
            nullable: true,
            properties: {
                maxHp: { type: Type.INTEGER, nullable: true, description: "Tăng HP tối đa" },
                maxMp: { type: Type.INTEGER, nullable: true, description: "Tăng MP tối đa" },
                atk: { type: Type.INTEGER, nullable: true, description: "Tăng Sức tấn công" },
                def: { type: Type.INTEGER, nullable: true, description: "Tăng Phòng thủ vật lý" },
                mdef: { type: Type.INTEGER, nullable: true, description: "Tăng Phòng thủ phép" },
                agi: { type: Type.INTEGER, nullable: true, description: "Tăng Nhanh nhẹn" },
                critRate: { type: Type.NUMBER, nullable: true, description: "Tăng Tỷ lệ chí mạng (0-1)" },
                critDmg: { type: Type.NUMBER, nullable: true, description: "Tăng Sát thương chí mạng (vd: 1.5)" },
                cdr: { type: Type.NUMBER, nullable: true, description: "Giảm thời gian hồi chiêu (0-1)" },
                maxTl: { type: Type.INTEGER, nullable: true, description: "Tăng Thể lực tối đa" },
                nhanSac: { type: Type.INTEGER, nullable: true, description: "Tăng Nhan sắc" },
                miLuc: { type: Type.INTEGER, nullable: true, description: "Tăng Mị lực" },
                vanKhi: { type: Type.INTEGER, nullable: true, description: "Tăng Vận khí" },
            }
        },
        specialEffect: { type: Type.STRING, nullable: true },
    },
    required: ['id', 'name', 'description', 'type', 'rarity']
};

export const cultivationStateSchema = {
    type: Type.OBJECT,
    properties: {
        realm: { type: Type.STRING },
        subStage: { type: Type.STRING },
    },
    required: ['realm', 'subStage']
};

export const coreStatsSchema = {
    type: Type.OBJECT,
    properties: {
        hp: { type: Type.INTEGER },
        maxHp: { type: Type.INTEGER },
        mp: { type: Type.INTEGER },
        maxMp: { type: Type.INTEGER },
        atk: { type: Type.INTEGER },
        def: { type: Type.INTEGER },
        mdef: { type: Type.INTEGER },
        agi: { type: Type.INTEGER },
        critRate: { type: Type.NUMBER },
        critDmg: { type: Type.NUMBER },
        cdr: { type: Type.NUMBER },
        tl: { type: Type.INTEGER },
        maxTl: { type: Type.INTEGER },
        cum: { type: Type.INTEGER },
        nhanSac: { type: Type.INTEGER },
        miLuc: { type: Type.INTEGER },
        vanKhi: { type: Type.INTEGER },
    },
    required: ['hp', 'maxHp', 'mp', 'maxMp', 'atk', 'def', 'mdef', 'agi', 'critRate', 'critDmg', 'cdr', 'tl', 'maxTl', 'cum', 'nhanSac', 'miLuc', 'vanKhi']
};

// --- Service-specific Schemas ---

export const storyInitializationSchema = {
    type: Type.OBJECT,
    properties: {
        initialTurn: gameTurnSchema,
        initialPlayerStatChanges: statChangesSchema,
        initialNpcUpdates: { type: Type.ARRAY, items: npcUpdateSchema },
        initialPlayerSkills: { type: Type.ARRAY, items: skillSchema },
        plotChronicle: { type: Type.STRING, description: "Tóm tắt bối cảnh khởi đầu." },
        presentNpcIds: { type: Type.ARRAY, items: { type: Type.STRING }, description: "IDs của các NPC có mặt trong cảnh đầu tiên." },
        summaryText: { type: Type.STRING, description: "Tóm tắt ngắn gọn (1-2 câu) về lượt truyện đầu tiên cho biên niên sử." },
        initialInventory: { type: Type.ARRAY, items: itemSchema, nullable: true },
        initialCultivationState: cultivationStateSchema,
        initialCoreStats: coreStatsSchema,
    },
    required: ['initialTurn', 'initialPlayerStatChanges', 'initialNpcUpdates', 'initialPlayerSkills', 'plotChronicle', 'presentNpcIds', 'summaryText', 'initialCultivationState', 'initialCoreStats']
};

export const storyContinuationSchema = {
    type: Type.OBJECT,
    properties: {
        newTurn: gameTurnSchema,
        playerStatChanges: statChangesSchema,
        npcUpdates: { type: Type.ARRAY, items: npcUpdateSchema },
        newlyAcquiredSkill: { ...skillSchema, nullable: true },
        newPlotChronicle: { type: Type.STRING, description: "Biên niên sử cốt truyện đã được cập nhật." },
        presentNpcIds: { type: Type.ARRAY, items: { type: Type.STRING }, description: "IDs của các NPC có mặt trong cảnh hiện tại." },
        summaryText: { type: Type.STRING, description: "Tóm tắt ngắn gọn (1-2 câu) về lượt truyện này cho biên niên sử." },
        itemsReceived: { type: Type.ARRAY, items: { ...itemSchema, properties: {...itemSchema.properties, quantity: {type: Type.INTEGER}} }, nullable: true },
        itemsConsumed: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, quantity: { type: Type.INTEGER } } }, nullable: true },
        timeElapsed: { type: Type.INTEGER, nullable: true, description: "Số phút trong game đã trôi qua trong lượt này." },
        nsfwSceneStateChange: { type: Type.STRING, enum: ['ENTER', 'EXIT', 'NONE'], description: "Trạng thái của cảnh NSFW." },
        playerCultivationUpdate: { ...cultivationStateSchema, nullable: true }
    },
    required: ['newTurn', 'playerStatChanges', 'npcUpdates', 'newPlotChronicle', 'presentNpcIds', 'summaryText', 'nsfwSceneStateChange']
};

export const gameStateSanitizationSchema = {
    type: Type.OBJECT,
    properties: {
        playerStatChanges: statChangesSchema,
        npcUpdates: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    statsChanges: statChangesSchema,
                },
                required: ['id', 'statsChanges']
            }
        },
        sanitizedPlotChronicle: { type: Type.STRING }
    },
    required: ['playerStatChanges', 'npcUpdates', 'sanitizedPlotChronicle']
};

// --- World Creation Schemas ---

export const progressionSystemLevelSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING },
    },
    required: ['name', 'description']
};

export const progressionSystemSchema = {
    type: Type.ARRAY,
    items: progressionSystemLevelSchema
};

export const initialFactionSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING },
        name: { type: Type.STRING },
        type: { type: Type.STRING },
        style: { type: Type.STRING },
        territory: { type: Type.STRING },
        reputation: { type: Type.STRING, enum: ['Chính phái', 'Trung lập', 'Tà phái'] },
        powerLevel: { type: Type.STRING, enum: ['Nhỏ', 'Trung bình', 'Lớn', 'Bá chủ'] },
        resources: { type: Type.STRING },
        playerRelation: { type: Type.STRING },
        description: { type: Type.STRING },
    },
    required: ['id', 'name', 'type', 'style', 'territory', 'reputation', 'powerLevel', 'resources', 'playerRelation', 'description']
};

export const initialFactionsSchema = {
    type: Type.ARRAY,
    items: initialFactionSchema
};

export const initialNpcSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING },
        name: { type: Type.STRING },
        gender: { type: Type.STRING },
        personality: { type: Type.STRING },
        appearance: { type: Type.STRING },
        backstory: { type: Type.STRING },
        factionId: { type: Type.STRING },
        playerRelation: { type: Type.STRING },
        specialSetting: { type: Type.STRING },
        nhanSac: { type: Type.INTEGER },
        miLuc: { type: Type.INTEGER },
        vanKhi: { type: Type.INTEGER },
        thienCam: { type: Type.INTEGER },
        phucTung: { type: Type.INTEGER },
        thoaMan: { type: Type.INTEGER },
        mood: { type: Type.STRING, enum: ['Bình thường', 'Vui vẻ', 'Buồn bã', 'Tức giận', 'Thèm muốn'] },
    },
    required: ['id', 'name', 'gender', 'personality', 'appearance', 'backstory', 'factionId', 'playerRelation', 'specialSetting', 'nhanSac', 'miLuc', 'vanKhi', 'thienCam', 'phucTung', 'thoaMan', 'mood']
};

export const initialNpcsSchema = {
    type: Type.ARRAY,
    items: initialNpcSchema
};

export const goldenFingerSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING },
        enabled: { type: Type.BOOLEAN },
        type: { type: Type.STRING, enum: ['Vật Phẩm', 'Thiên Phú', 'Thần Khí', 'Hệ Thống', 'Kỹ Năng', 'Khác', 'AI Tự Chọn'] },
        name: { type: Type.STRING },
        description: { type: Type.STRING },
    },
    required: ['id', 'enabled', 'type', 'name', 'description']
};

export const characterSkillInputSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING },
        name: { type: Type.STRING },
        description: { type: Type.STRING },
        effect: { type: Type.STRING },
    },
    required: ['id', 'name', 'description', 'effect']
};

export const worldCreationStateSchema = {
    type: Type.OBJECT,
    properties: {
        genre: { type: Type.STRING },
        description: { type: Type.STRING },
        isNsfw: { type: Type.BOOLEAN },
        isAdvancedNsfw: { type: Type.BOOLEAN },
        nsfwIntensity: { type: Type.INTEGER },
        useCustomNsfwStyle: { type: Type.BOOLEAN },
        customNsfwStyle: { type: Type.STRING },
        narrativePerspective: { type: Type.STRING, enum: ['Ngôi thứ hai', 'Ngôi thứ ba Giới hạn', 'Ngôi thứ ba Toàn tri', 'Nhãn Quan Toàn Tri'] },
        cultivationDifficulty: { type: Type.STRING, enum: ['Dễ', 'Thường', 'Khó', 'Ác Mộng'] },
        character: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                gender: { type: Type.STRING, enum: ['Nam', 'Nữ', 'Tự định nghĩa'] },
                customGender: { type: Type.STRING },
                personality: { type: Type.STRING },
                biography: { type: Type.STRING },
                nhanSac: { type: Type.INTEGER },
                miLuc: { type: Type.INTEGER },
                vanKhi: { type: Type.INTEGER },
                ngoaiHinh: { type: Type.STRING },
            },
            required: ['name', 'gender', 'customGender', 'personality', 'biography', 'nhanSac', 'miLuc', 'vanKhi', 'ngoaiHinh']
        },
        goldenFingers: { type: Type.ARRAY, items: goldenFingerSchema },
        skills: { type: Type.ARRAY, items: characterSkillInputSchema },
        cultivationSystem: { type: Type.ARRAY, items: progressionSystemLevelSchema },
        rankSystem: { type: Type.ARRAY, items: progressionSystemLevelSchema },
        initialFactions: { type: Type.ARRAY, items: initialFactionSchema },
        initialNpcs: { type: Type.ARRAY, items: initialNpcSchema },
        worldRules: { type: Type.ARRAY, items: { type: Type.STRING } },
        worldKnowledge: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ['genre', 'description', 'isNsfw', 'character', 'goldenFingers', 'skills', 'cultivationSystem', 'rankSystem', 'initialFactions', 'initialNpcs', 'worldRules', 'worldKnowledge']
};