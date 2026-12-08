# CLAUDE.md – הנחיות קבועות לסוכן

## הפרויקט
משחק נחש בעברית עם Firebase. התכנון המלא נמצא ב-`PRD.md`.
כתובת האתר: https://claude-game-7932a.web.app (פרויקט Firebase: `claude-game-7932a`).

## מבנה
- `public/`: כל מה שעולה לאתר (`index.html`, `css/`, `js/`). קבצים חדשים של המשחק נכנסים לכאן.
- `public/js/game.js`: לוגיקת המשחק בלבד, בלי DOM, חוץ מה-canvas שמועבר אליו.
- `public/js/main.js`: מסכים, קלט, וחיבור בין המשחק ל-Firebase.
- `public/js/firebase.js`: כל הגישה ל-Firebase עוברת רק דרך הקובץ הזה.
- `firestore.rules`, `firebase.json`: הגדרות Firebase.
- `.github/workflows/firebase-hosting.yml`: פריסה אוטומטית בכל push ל-main.

## כללים
- **שפה:** כל הטקסט בממשק בעברית, `dir="rtl"`. הערות בקוד בעברית.
- **בלי build:** HTML, CSS ו-JS רגילים עם ES modules. ה-SDK של Firebase נטען מה-CDN של gstatic.
- **פרטיות:** לא לאסוף שום מידע מעבר לכינוי, uid אנונימי, ניקוד וזמן. לא להוסיף Analytics, אימייל או מיקום.
- **אבטחה:**
  - כל שדה חדש ב-Firestore מחייב עדכון של `firestore.rules`, ובדיקה ב-emulator לפני שמעלים.
  - הכללים לא מעלים אוטומטית: צריך להדביק אותם ב-Console או להריץ `firebase deploy --only firestore:rules`.
- **XSS:** טקסט שמגיע מהמשתמש, כמו כינויים, מוצג רק עם `textContent`, אף פעם לא עם `innerHTML`.
- **מובייל:** כל שינוי צריך לעבוד גם במגע (החלקה וחיצים) וגם במקלדת.
- **סודות:** `firebaseConfig` ציבורי וזה בסדר. מפתח ה-service account נמצא רק ב-GitHub Secrets (`FIREBASE_SERVICE_ACCOUNT`), ואסור להכניס אותו לריפו.

## הרצה ובדיקה
```bash
python3 -m http.server 8000 --directory public
```
- לבדוק במחשב ובתצוגת טלפון: פתיחה, משחק, סיום ולוח מובילים, בלי שגיאות בקונסולה.
- כללים: `firebase emulators:exec --only firestore "<test>"` עם `@firebase/rules-unit-testing`.

## GitHub
- לשמור גרסאות (commit) קטנות עם הודעה ברורה באנגלית.
- push ל-main מעלה את האתר אוטומטית, ולכן לבדוק לפני push.
