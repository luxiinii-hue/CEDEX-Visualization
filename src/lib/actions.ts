'use server';

import { collection, writeBatch, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { CedexData } from '@/lib/types';

export async function saveDataToFirestore(data: CedexData[]) {
  if (!db) {
    return { error: 'Firestore is not configured. Cannot save data.' };
  }

  if (!data || data.length === 0) {
    return { error: 'No data to save.' };
  }

  try {
    const batch = writeBatch(db);
    const dataCollection = collection(db, 'cedex-data');

    data.forEach((item) => {
      // Use a combination of fields for a more robust unique ID if sampleId isn't enough
      const docId = `${item.project}-${item.sampleId}-${item.date}`;
      const docRef = doc(dataCollection, docId);
      batch.set(docRef, item, { merge: true }); // Use merge to avoid overwriting if doc exists
    });

    await batch.commit();
    return { success: 'Data saved successfully to Firestore.' };
  } catch (error) {
    console.error('Error saving data to Firestore:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { error: `Failed to save data. ${errorMessage}` };
  }
}
