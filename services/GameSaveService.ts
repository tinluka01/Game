import { GameState, SaveSlotInfo } from '../types';

const AUTO_SAVE_KEY = 'BMS_TG_AutoSaveData_0';
const getManualSaveKey = (slot: number) => `BMS_TG_ManualSaveData_${slot}`;
const MANUAL_SAVE_SLOTS = 5;

function validateAndHydrateGameState(parsedState: any): GameState | null {
  // Basic validation
  if (parsedState && parsedState.history && parsedState.playerStats && parsedState.worldContext) {
    // Ensure npcs array exists for backward compatibility
    if (!Array.isArray(parsedState.npcs)) {
      parsedState.npcs = [];
    }
    return parsedState as GameState;
  }
  return null;
}


// --- Auto Save ---

export function saveAutoSave(gameState: GameState): void {
  try {
    const serializedState = JSON.stringify(gameState);
    localStorage.setItem(AUTO_SAVE_KEY, serializedState);
  } catch (error) {
    console.error("Failed to save auto game to localStorage:", error);
  }
}

export function loadAutoSave(): GameState | null {
  try {
    const serializedState = localStorage.getItem(AUTO_SAVE_KEY);
    if (serializedState === null) {
      return null;
    }
    const parsed = JSON.parse(serializedState);
    return validateAndHydrateGameState(parsed);
  } catch (error) {
    console.error("Failed to load auto game from localStorage:", error);
    return null;
  }
}

export function hasAutoSave(): boolean {
  return localStorage.getItem(AUTO_SAVE_KEY) !== null;
}

export function deleteAutoSave(): void {
  try {
    localStorage.removeItem(AUTO_SAVE_KEY);
  } catch (error) {
    console.error("Failed to delete auto save from localStorage:", error);
  }
}

// --- Manual Save ---

export function saveManualSave(slot: number, gameState: GameState): void {
  if (slot < 1 || slot > MANUAL_SAVE_SLOTS) {
    console.error(`Invalid manual save slot: ${slot}`);
    return;
  }
  try {
    // Add a timestamp to the saved state for display purposes
    const stateWithTimestamp = { ...gameState, lastSaveTimestamp: new Date().toISOString() };
    const serializedState = JSON.stringify(stateWithTimestamp);
    localStorage.setItem(getManualSaveKey(slot), serializedState);
  } catch (error) {
    console.error(`Failed to save manual game to slot ${slot}:`, error);
  }
}

export function loadManualSave(slot: number): GameState | null {
  if (slot < 1 || slot > MANUAL_SAVE_SLOTS) {
    console.error(`Invalid manual load slot: ${slot}`);
    return null;
  }
  try {
    const serializedState = localStorage.getItem(getManualSaveKey(slot));
    if (serializedState === null) {
      return null;
    }
    const parsed = JSON.parse(serializedState);
    return validateAndHydrateGameState(parsed);
  } catch (error) {
    console.error(`Failed to load manual game from slot ${slot}:`, error);
    return null;
  }
}

export function getManualSaveSlotsInfo(): SaveSlotInfo[] {
  const slots: SaveSlotInfo[] = [];
  for (let i = 1; i <= MANUAL_SAVE_SLOTS; i++) {
    const gameState = loadManualSave(i);
    if (gameState) {
      const saveDate = (gameState as any).lastSaveTimestamp 
        ? new Date((gameState as any).lastSaveTimestamp).toLocaleString('vi-VN') 
        : 'Không rõ';
      slots.push({
        slotNumber: i,
        isEmpty: false,
        characterName: gameState.worldContext.character.name,
        turnCount: gameState.history.length,
        saveDate: saveDate,
      });
    } else {
      slots.push({
        slotNumber: i,
        isEmpty: true,
      });
    }
  }
  return slots;
}

export function hasAnyManualSave(): boolean {
  for (let i = 1; i <= MANUAL_SAVE_SLOTS; i++) {
    if (localStorage.getItem(getManualSaveKey(i)) !== null) {
      return true;
    }
  }
  return false;
}


// --- General ---

export function deleteAllLocalSaves(): void {
  try {
    deleteAutoSave();
    for (let i = 1; i <= MANUAL_SAVE_SLOTS; i++) {
        localStorage.removeItem(getManualSaveKey(i));
    }
  } catch (error) {
    console.error("Failed to delete all local saves:", error);
  }
}


// --- File-based Save/Load ---

/**
 * Saves the game state to a .json file and triggers a download.
 * @param gameState The current state of the game.
 */
export function saveToFile(gameState: GameState): void {
  try {
    const stateWithTimestamp = { ...gameState, lastSaveTimestamp: new Date().toISOString() };
    const serializedState = JSON.stringify(stateWithTimestamp, null, 2);
    const blob = new Blob([serializedState], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    const characterName = gameState.worldContext.character.name.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'character';
    const turnCount = gameState.history.length;
    a.download = `BMS-TG_${characterName}_Turn${turnCount}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Failed to save game to file:", error);
    alert("Không thể lưu game ra file.");
  }
}

/**
 * Loads a game state from a user-selected .json file.
 * @param file The .json file selected by the user.
 * @returns A promise that resolves with the parsed GameState.
 */
export function loadFromFile(file: File): Promise<GameState> {
  return new Promise((resolve, reject) => {
    if (!file || file.type !== 'application/json') {
      return reject(new Error("Vui lòng chọn một file save (.json) hợp lệ."));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsedState = JSON.parse(text);
        const validatedState = validateAndHydrateGameState(parsedState);
        if (validatedState) {
          resolve(validatedState);
        } else {
          reject(new Error("File save không hợp lệ hoặc bị hỏng. Nó có thể là một file thiết lập thế giới."));
        }
      } catch (e) {
        reject(new Error("Không thể đọc file save. File có thể bị hỏng."));
      }
    };
    reader.onerror = () => {
      reject(new Error("Đã xảy ra lỗi khi đọc file."));
    };
    reader.readAsText(file);
  });
}