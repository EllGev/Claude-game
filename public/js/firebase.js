// חיבור ל-Firebase: התחברות אנונימית, שמירת תוצאות ולוח מובילים.
import { firebaseConfig } from './firebase-config.js';

const SDK = 'https://www.gstatic.com/firebasejs/10.14.1';

export const isConfigured =
  !!firebaseConfig.apiKey && !String(firebaseConfig.apiKey).includes('REPLACE_ME');

let api = null; // נטען רק כשצריך ורק אם יש config

async function load() {
  if (!isConfigured) throw new Error('NOT_CONFIGURED');
  if (api) return api;
  const [{ initializeApp }, auth, fs] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-auth.js`),
    import(`${SDK}/firebase-firestore.js`),
  ]);
  const app = initializeApp(firebaseConfig);
  api = {
    auth: auth.getAuth(app),
    db: fs.getFirestore(app),
    signInAnonymously: auth.signInAnonymously,
    fs,
  };
  return api;
}

/** התחברות אנונימית. מחזיר uid. Firebase זוכר את המשתמש בין ביקורים. */
export async function signIn() {
  const { auth, signInAnonymously } = await load();
  if (auth.currentUser) return auth.currentUser.uid;
  const cred = await signInAnonymously(auth);
  return cred.user.uid;
}

export function currentUid() {
  return api?.auth.currentUser?.uid || null;
}

/** שמירת תוצאה. נשמרים רק: uid אנונימי, כינוי, ניקוד וזמן. */
export async function saveScore(nickname, score) {
  const { db, fs } = await load();
  const uid = await signIn();
  await fs.addDoc(fs.collection(db, 'scores'), {
    uid,
    nickname,
    score,
    createdAt: fs.serverTimestamp(),
  });
}

/** 10 התוצאות הגבוהות */
export async function getTopScores(n = 10) {
  const { db, fs } = await load();
  await signIn(); // הכללים מתירים קריאה רק למשתמש מחובר
  const q = fs.query(fs.collection(db, 'scores'), fs.orderBy('score', 'desc'), fs.limit(n));
  const snap = await fs.getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
