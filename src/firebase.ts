// Mock Firebase / Firestore implementation using localStorage

export const db = { isMock: true };
export const app = { name: "[MockApp]" };

// Helper to get collection data from localStorage
const getCollectionData = (collectionName: string): Record<string, any> => {
  try {
    const raw = localStorage.getItem(`edu_db_${collectionName}`);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    console.error("Failed to read from localStorage:", e);
    return {};
  }
};

// Helper to set collection data to localStorage
const setCollectionData = (collectionName: string, data: Record<string, any>) => {
  try {
    localStorage.setItem(`edu_db_${collectionName}`, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to write to localStorage:", e);
  }
};

// Listeners registry for each collection
const collectionListeners: Record<string, Set<() => void>> = {};

const notifyCollectionListeners = (collectionName: string) => {
  const listeners = collectionListeners[collectionName];
  if (listeners) {
    listeners.forEach((listener) => {
      try {
        listener();
      } catch (e) {
        console.error(`Error notifying listener for ${collectionName}:`, e);
      }
    });
  }
};

export function doc(_dbInstance: any, collectionName: string, id: string) {
  return { collectionName, id };
}

export function collection(_dbInstance: any, collectionName: string) {
  return { collectionName };
}

export async function getDoc(docRef: { collectionName: string; id: string }) {
  const { collectionName, id } = docRef;
  const colData = getCollectionData(collectionName);
  const docData = colData[id];
  
  return {
    exists: () => docData !== undefined,
    id,
    data: () => docData
  };
}

export async function getDocFromServer(docRef: { collectionName: string; id: string }) {
  return getDoc(docRef);
}

export async function setDoc(docRef: { collectionName: string; id: string }, data: any) {
  const { collectionName, id } = docRef;
  const colData = getCollectionData(collectionName);
  colData[id] = { ...data };
  setCollectionData(collectionName, colData);
  notifyCollectionListeners(collectionName);
}

export async function updateDoc(docRef: { collectionName: string; id: string }, updateData: any) {
  const { collectionName, id } = docRef;
  const colData = getCollectionData(collectionName);
  if (colData[id]) {
    colData[id] = { ...colData[id], ...updateData };
    setCollectionData(collectionName, colData);
    notifyCollectionListeners(collectionName);
  }
}

export async function addDoc(collectionRef: { collectionName: string }, data: any) {
  const { collectionName } = collectionRef;
  const id = `${collectionName.slice(0, 3)}-${Date.now()}`;
  const colData = getCollectionData(collectionName);
  colData[id] = { ...data, id };
  setCollectionData(collectionName, colData);
  notifyCollectionListeners(collectionName);
  return { id };
}

export function onSnapshot(collectionRef: { collectionName: string }, callback: (snapshot: any) => void) {
  const { collectionName } = collectionRef;
  
  const trigger = () => {
    const data = getCollectionData(collectionName);
    const docs = Object.entries(data).map(([id, val]) => ({
      id,
      data: () => val
    }));
    
    const snapshot = {
      forEach: (cb: (doc: any) => void) => {
        docs.forEach(cb);
      },
      docs
    };
    callback(snapshot);
  };

  // Trigger once initially
  trigger();

  // Register listener
  if (!collectionListeners[collectionName]) {
    collectionListeners[collectionName] = new Set();
  }
  collectionListeners[collectionName].add(trigger);

  // Return unsubscribe function
  return () => {
    collectionListeners[collectionName]?.delete(trigger);
  };
}
