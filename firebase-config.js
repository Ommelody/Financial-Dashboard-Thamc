// Firebase initialization for the Financial BI Dashboard.
// Uses the modular Firebase v10 Web SDK loaded directly from Google's CDN
// (works on any static host, including GitHub Pages — no build step needed).
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  collection,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCo2o4DmEfxt3X9m_GtDiUNRJJHHz56Ltw",
  authDomain: "financial-statements-90e19.firebaseapp.com",
  projectId: "financial-statements-90e19",
  storageBucket: "financial-statements-90e19.firebasestorage.app",
  messagingSenderId: "1043476875861",
  appId: "1:1043476875861:web:c3adae696332818b4662dc",
  measurementId: "G-ZP0GPLJXMG",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

const IMPORTS_COLLECTION = "imports";

// Save one statement type's imported rows to Firestore.
// docId is one of: trialBalance | incomeStatement | balanceSheet | cashFlow | notes
export async function saveImport(docId, payload) {
  const ref = doc(db, IMPORTS_COLLECTION, docId);
  await setDoc(ref, {
    fileName: payload.fileName,
    importedAt: payload.importedAt instanceof Date ? payload.importedAt : new Date(payload.importedAt),
    rows: payload.rows,
    errors: payload.errors || [],
  });
}

// Load one statement type's saved import (or null if none saved yet).
export async function loadImport(docId) {
  const ref = doc(db, IMPORTS_COLLECTION, docId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    fileName: data.fileName,
    importedAt: data.importedAt && data.importedAt.toDate ? data.importedAt.toDate() : new Date(data.importedAt),
    rows: data.rows || [],
    errors: data.errors || [],
  };
}

// Load all 5 statement types at once. Returns { trialBalance, incomeStatement, balanceSheet, cashFlow, notes }.
export async function loadAllImports(docIds) {
  const out = {};
  await Promise.all(
    docIds.map(async (id) => {
      out[id] = await loadImport(id);
    })
  );
  return out;
}

export async function clearImportDoc(docId) {
  const ref = doc(db, IMPORTS_COLLECTION, docId);
  await deleteDoc(ref);
}

// ---- Baseline (seed) data: the audited figures from financial-data.js ----
// Stored as a single JSON string field to sidestep Firestore's no-nested-array rule.
export async function saveBaseline(dataObj) {
  const ref = doc(db, "baseline", "financialData");
  await setDoc(ref, {
    json: JSON.stringify(dataObj),
    updatedAt: new Date(),
  });
}

export async function loadBaseline() {
  const ref = doc(db, "baseline", "financialData");
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const d = snap.data();
  return {
    data: d.json ? JSON.parse(d.json) : null,
    updatedAt: d.updatedAt && d.updatedAt.toDate ? d.updatedAt.toDate() : null,
  };
}
