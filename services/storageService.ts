
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { 
  ref, 
  uploadString, 
  getDownloadURL 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';
import { db, storageBucket } from './firebase';
import { Lead, FirmSettings, SubscriptionStatus, Voicemail } from '../types';

const LEADS_COLLECTION = 'leads';
const FIRMS_COLLECTION = 'firms';
const VOICEMAILS_COLLECTION = 'voicemails';

export const storage = {
  // Leads Management
  subscribeToLeads: (firmId: string, callback: (leads: Lead[]) => void) => {
    const q = query(
      collection(db, LEADS_COLLECTION), 
      where('firmId', '==', firmId),
      orderBy('timestamp', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const leads = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lead));
      callback(leads);
    });
  },

  getLeads: async (firmId: string): Promise<Lead[]> => {
    const q = query(
      collection(db, LEADS_COLLECTION), 
      where('firmId', '==', firmId),
      orderBy('timestamp', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lead));
  },

  getLead: async (id: string): Promise<Lead | null> => {
    const docRef = doc(db, LEADS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Lead : null;
  },

  saveLead: async (lead: Lead) => {
    const uploadedAttachments = await Promise.all(lead.attachments.map(async (file) => {
      if (file.data.startsWith('http')) return file;
      const fileRef = ref(storageBucket, `leads/${lead.id}/${file.name}`);
      await uploadString(fileRef, file.data, 'data_url');
      const url = await getDownloadURL(fileRef);
      return { ...file, data: url };
    }));

    const leadData = { ...lead, attachments: uploadedAttachments };
    await setDoc(doc(db, LEADS_COLLECTION, lead.id), leadData);
  },

  deleteLead: async (id: string) => {
    await deleteDoc(doc(db, LEADS_COLLECTION, id));
  },

  // Voicemail Management
  subscribeToVoicemails: (firmId: string, callback: (voicemails: Voicemail[]) => void) => {
    const q = query(
      collection(db, VOICEMAILS_COLLECTION), 
      where('firmId', '==', firmId),
      orderBy('timestamp', 'desc')
    );
    return onSnapshot(q, (snapshot) => {
      const vms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Voicemail));
      callback(vms);
    });
  },

  deleteVoicemail: async (id: string) => {
    await deleteDoc(doc(db, VOICEMAILS_COLLECTION, id));
  },

  // Firm Settings Management
  getFirmSettingsByOwner: async (ownerId: string): Promise<FirmSettings | null> => {
    const q = query(collection(db, FIRMS_COLLECTION), where('ownerId', '==', ownerId));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    return snapshot.docs[0].data() as FirmSettings;
  },

  subscribeToFirmSettingsByOwner: (ownerId: string, callback: (settings: FirmSettings | null) => void) => {
    const q = query(collection(db, FIRMS_COLLECTION), where('ownerId', '==', ownerId));
    return onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        callback(null);
      } else {
        callback(snapshot.docs[0].data() as FirmSettings);
      }
    });
  },

  getFirmSettings: async (firmId: string): Promise<FirmSettings | null> => {
    const docRef = doc(db, FIRMS_COLLECTION, firmId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() as FirmSettings : null;
  },

  subscribeToFirmSettings: (firmId: string, callback: (settings: FirmSettings) => void) => {
    const docRef = doc(db, FIRMS_COLLECTION, firmId);
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data() as FirmSettings);
      }
    });
  },

  saveFirmSettings: async (firmId: string, settings: FirmSettings) => {
    // Task 2: Use setDoc with merge: true for robust "healing" and updates
    await setDoc(doc(db, FIRMS_COLLECTION, firmId), settings, { merge: true });
  }
};
