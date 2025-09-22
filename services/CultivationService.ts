

import { CultivationRealm, CultivationSubStage, CharacterCoreStats, CultivationState, CultivationDifficulty } from '../types';

// --- CONSTANTS ---

export const CULTIVATION_REALMS_ORDER = [
    CultivationRealm.MORTAL,
    CultivationRealm.QI_REFINING,
    CultivationRealm.FOUNDATION_ESTABLISHMENT,
    CultivationRealm.GOLDEN_CORE,
    CultivationRealm.NASCENT_SOUL,
    CultivationRealm.SPIRIT_TRANSFORMATION,
    CultivationRealm.TRIBULATION,
    CultivationRealm.EARTH_IMMORTAL,
];

const STAT_GROWTH_MULTIPLIERS: Record<CultivationRealm, { hp: [number, number], mp: [number, number], atk: [number, number] }> = {
    [CultivationRealm.MORTAL]: { hp: [1, 1], mp: [1, 1], atk: [1, 1] },
    [CultivationRealm.QI_REFINING]: { hp: [1.5, 2], mp: [1.2, 1.5], atk: [1.1, 1.2] },
    [CultivationRealm.FOUNDATION_ESTABLISHMENT]: { hp: [2.2, 3], mp: [1.7, 2], atk: [1.3, 1.5] },
    [CultivationRealm.GOLDEN_CORE]: { hp: [4, 5], mp: [2.2, 3], atk: [1.6, 2] },
    [CultivationRealm.NASCENT_SOUL]: { hp: [6, 7], mp: [4, 5], atk: [2.2, 3] },
    [CultivationRealm.SPIRIT_TRANSFORMATION]: { hp: [8, 10], mp: [6, 7], atk: [4, 5] },
    [CultivationRealm.TRIBULATION]: { hp: [12, 15], mp: [8, 10], atk: [6, 8] },
    [CultivationRealm.EARTH_IMMORTAL]: { hp: [16, 20], mp: [12, 15], atk: [10, 12] },
};

const DIFFICULTY_MULTIPLIERS: Record<CultivationDifficulty, number> = {
    'Dễ': 0.5,
    'Thường': 1,
    'Khó': 2,
    'Ác Mộng': 5,
};

const EXP_BASE = 100;
const EXP_GROWTH_FACTOR = 3;

const SUB_STAGE_PERCENTAGES = {
    [CultivationSubStage.EARLY]: 0.25,
    [CultivationSubStage.MID]: 0.35,
    [CultivationSubStage.LATE]: 0.40,
};

// --- HELPER FUNCTIONS ---

const getRandomInRange = (min: number, max: number): number => {
    return Math.random() * (max - min) + min;
};

export const getRealmLevel = (realm: CultivationRealm): number => {
    return CULTIVATION_REALMS_ORDER.indexOf(realm);
};


// --- CORE LOGIC FUNCTIONS ---

export const calculateExpForRealm = (realm: CultivationRealm, difficulty: CultivationDifficulty): number => {
    const realmLevel = getRealmLevel(realm);
    if (realmLevel < 1) return 0; // Mortal realm requires no EXP to break through from

    const difficultyMultiplier = DIFFICULTY_MULTIPLIERS[difficulty];
    // Formula: EXP(cảnh giới N) = EXP cơ bản × (hệ số^(N×2)) x K
    // We calculate EXP for the *next* realm (N), so use realmLevel.
    const totalExp = EXP_BASE * Math.pow(EXP_GROWTH_FACTOR, (realmLevel * 2)) * difficultyMultiplier;
    return Math.floor(totalExp);
};

export const getExpForSubStages = (totalRealmExp: number): Record<CultivationSubStage, number> => {
    return {
        [CultivationSubStage.EARLY]: Math.floor(totalRealmExp * SUB_STAGE_PERCENTAGES[CultivationSubStage.EARLY]),
        [CultivationSubStage.MID]: Math.floor(totalRealmExp * SUB_STAGE_PERCENTAGES[CultivationSubStage.MID]),
        [CultivationSubStage.LATE]: Math.floor(totalRealmExp * SUB_STAGE_PERCENTAGES[CultivationSubStage.LATE]),
    };
};

export const calculateInitialStats = (): CharacterCoreStats => {
    // +/- 10% variance from base
    const variance = getRandomInRange(0.9, 1.1);
    const baseHp = Math.floor(100 * variance);
    const baseMp = Math.floor(10 * variance);
    const baseAtk = Math.floor(10 * variance);

    return {
        hp: baseHp,
        maxHp: baseHp,
        mp: baseMp,
        maxMp: baseMp,
        atk: baseAtk,
        def: 5,
        mdef: 5,
        agi: 10,
        critRate: 0.05, // 5%
        critDmg: 1.5,  // 150%
        cdr: 0,      // 0%
        tl: 2,
        maxTl: 2,
        cum: 0,
        // FIX: Added missing appearance stats to conform to CharacterCoreStats type.
        nhanSac: 80,
        miLuc: 80,
        vanKhi: 50,
    };
};

export const calculateBreakthroughStats = (
    currentStats: CharacterCoreStats,
    oldRealm: CultivationRealm,
    newRealm: CultivationRealm
): CharacterCoreStats => {
    const oldMultipliers = STAT_GROWTH_MULTIPLIERS[oldRealm];
    const newMultipliers = STAT_GROWTH_MULTIPLIERS[newRealm];
    
    // To get the base stats, we divide by a mid-point of the old realm's multiplier range.
    const baseHp = currentStats.maxHp / ((oldMultipliers.hp[0] + oldMultipliers.hp[1]) / 2);
    const baseMp = currentStats.maxMp / ((oldMultipliers.mp[0] + oldMultipliers.mp[1]) / 2);
    const baseAtk = currentStats.atk / ((oldMultipliers.atk[0] + oldMultipliers.atk[1]) / 2);

    // Calculate new stats with the new realm's random multiplier.
    const newMaxHp = Math.floor(baseHp * getRandomInRange(newMultipliers.hp[0], newMultipliers.hp[1]));
    const newMaxMp = Math.floor(baseMp * getRandomInRange(newMultipliers.mp[0], newMultipliers.mp[1]));
    const newAtk = Math.floor(baseAtk * getRandomInRange(newMultipliers.atk[0], newMultipliers.atk[1]));
    
    // Auxiliary stats increase slightly
    const newDef = currentStats.def + getRealmLevel(newRealm) * 2;
    const newMdef = currentStats.mdef + getRealmLevel(newRealm) * 2;
    const newAgi = currentStats.agi + getRealmLevel(newRealm) * 3;
    
    // TL increases on breakthrough
    const newMaxTl = currentStats.maxTl + 2;

    return {
        ...currentStats,
        hp: newMaxHp, // Fully heal on breakthrough
        maxHp: newMaxHp,
        mp: newMaxMp,
        maxMp: newMaxMp,
        atk: newAtk,
        def: newDef,
        mdef: newMdef,
        agi: newAgi,
        maxTl: newMaxTl,
        tl: newMaxTl, // Fully restore TL on breakthrough
    };
};