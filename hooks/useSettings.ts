import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Settings, ApiKeySource } from '../types';

// New: List of default API keys for rotation.
const DEFAULT_API_KEYS = [
  "AIzaSyDZWsb-UkBUef0PkkBy0GqaS_ot7kHlEqw",
  "AIzaSyAqWkF1C8w1G78_UhMCOlbAfM9t4CRsW4U",
  "AIzaSyAWygxbPzJzntYVePPoetvSshKhjX6BUKw",
  "AIzaSyCbu80amG8vxdTr52CrHkELfI0jZtoWSRU",
  "AIzaSyD0_0kFBXgCi7_ayRD-3-1weP7RoPxbsVg",
  "AIzaSyD1nUD-tTqYsCfEK4FTqpez7HaH885aIcg"
];


export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const storedSettings = localStorage.getItem('appSettings');
      if (storedSettings) {
        const parsed = JSON.parse(storedSettings);
        
        // Migration from old format (customApiKey: string) to new format (customApiKeys: string[])
        if (typeof parsed.customApiKey === 'string' && !Array.isArray(parsed.customApiKeys)) {
          return {
            apiKeySource: parsed.apiKeySource || ApiKeySource.DEFAULT,
            customApiKeys: parsed.customApiKey ? [parsed.customApiKey] : [],
            currentApiKeyIndex: 0,
            currentDefaultKeyIndex: 0, // Add new field for migration
          };
        }

        // Basic validation for new format
        if (parsed.apiKeySource && Array.isArray(parsed.customApiKeys) && typeof parsed.currentApiKeyIndex === 'number') {
           // Hydrate default key index for older saves
          if (typeof parsed.currentDefaultKeyIndex !== 'number') {
            parsed.currentDefaultKeyIndex = 0;
          }
          return parsed;
        }
      }
    } catch (error) {
      console.error("Failed to parse settings from localStorage", error);
    }
    // Default settings
    return {
      apiKeySource: ApiKeySource.DEFAULT,
      customApiKeys: [],
      currentApiKeyIndex: 0,
      currentDefaultKeyIndex: 0, // Add new field for default state
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('appSettings', JSON.stringify(settings));
    } catch (error) {
      console.error("Failed to save settings to localStorage", error);
    }
  }, [settings]);

  const setApiKeySource = (source: ApiKeySource) => {
    setSettings(prev => ({ ...prev, apiKeySource: source }));
  };

  const setCustomApiKeys = (keys: string[]) => {
    setSettings(prev => {
        // Ensure the current index is valid after keys are removed.
        const newIndex = Math.max(0, Math.min(prev.currentApiKeyIndex, keys.length - 1));
        return { ...prev, customApiKeys: keys, currentApiKeyIndex: newIndex };
    });
  };

  const rotateApiKey = useCallback(() => {
    setSettings(prev => {
      if (prev.apiKeySource === ApiKeySource.CUSTOM) {
        const validKeys = prev.customApiKeys.filter(k => k && k.trim() !== '');
        if (validKeys.length <= 1) {
          return prev; // No rotation possible for custom keys.
        }
        const nextIndex = (prev.currentApiKeyIndex + 1) % prev.customApiKeys.length;
        console.log(`Rotating CUSTOM API key from index ${prev.currentApiKeyIndex} to ${nextIndex}`);
        return { ...prev, currentApiKeyIndex: nextIndex };
      } else { // ApiKeySource.DEFAULT
        const nextIndex = (prev.currentDefaultKeyIndex + 1) % DEFAULT_API_KEYS.length;
        console.log(`Rotating DEFAULT API key from index ${prev.currentDefaultKeyIndex} to ${nextIndex}`);
        return { ...prev, currentDefaultKeyIndex: nextIndex };
      }
    });
  }, []);

  const setCurrentApiKeyIndex = (index: number) => {
    setSettings(prev => {
      if (prev.apiKeySource !== ApiKeySource.CUSTOM || index < 0 || index >= prev.customApiKeys.length) {
        return prev; // Invalid index or not in custom mode
      }
      if (index !== prev.currentApiKeyIndex) {
         console.log(`Manually setting API key to index: ${index}`);
         return { ...prev, currentApiKeyIndex: index };
      }
      return prev;
    });
  };
  
  const effectiveApiKey = useMemo(() => {
    if (settings.apiKeySource === ApiKeySource.CUSTOM) {
        const keys = settings.customApiKeys;
        const index = settings.currentApiKeyIndex;
        if (keys && keys.length > 0 && index >= 0 && index < keys.length) {
            return keys[index];
        }
        return ''; // No custom key available
    }
    // Use the rotating default key.
    const defaultKey = DEFAULT_API_KEYS[settings.currentDefaultKeyIndex] || DEFAULT_API_KEYS[0];
    // FIX: Removed process.env.API_KEY override to ensure default key rotation works as intended.
    return defaultKey;
  }, [settings]);
  
  const isKeyConfigured = useMemo(() => {
      if (settings.apiKeySource === ApiKeySource.DEFAULT) {
          // The default keys are hardcoded, so it's always "configured".
          return true;
      }
      return settings.customApiKeys.some(key => key && !!key.trim());
  }, [settings]);

  const geminiService = useMemo(() => {
    if (!effectiveApiKey) {
      return null;
    }
    try {
      return new GoogleGenAI({ apiKey: effectiveApiKey });
    } catch (error) {
      console.error("Failed to initialize Gemini AI Client:", error);
      return null;
    }
  }, [effectiveApiKey]);

  return {
    settings,
    setApiKeySource,
    setCustomApiKeys,
    rotateApiKey,
    setCurrentApiKeyIndex,
    effectiveApiKey,
    isKeyConfigured,
    geminiService,
  };
}