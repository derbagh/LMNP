import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  BIENS: '@lmnp:biens',
  DEPENSES: '@lmnp:depenses',
  SETTINGS: '@lmnp:settings',
};

export async function loadBiens() {
  const raw = await AsyncStorage.getItem(KEYS.BIENS);
  return raw ? JSON.parse(raw) : [];
}

export async function saveBiens(biens) {
  await AsyncStorage.setItem(KEYS.BIENS, JSON.stringify(biens));
}

export async function loadDepenses() {
  const raw = await AsyncStorage.getItem(KEYS.DEPENSES);
  return raw ? JSON.parse(raw) : [];
}

export async function saveDepenses(depenses) {
  await AsyncStorage.setItem(KEYS.DEPENSES, JSON.stringify(depenses));
}

export async function loadSettings() {
  const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
  return raw ? JSON.parse(raw) : { anthropicApiKey: '' };
}

export async function saveSettings(settings) {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}
