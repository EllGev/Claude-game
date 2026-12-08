# 🐍 Claude-game – נחש (Snake)

משחק נחש לדפדפן בעברית, למחשב ולטלפון, עם לוח מובילים משותף ב-Firebase.

## המשחק
- מובילים את הנחש לתפוחים. כל תפוח = **10 נקודות**, והנחש מתארך.
- כל 5 תפוחים המהירות עולה.
- פגיעה בקיר או בזנב = סוף המשחק.
- **מחשב:** חיצים או WASD, רווח להשהיה. **טלפון:** החלקה על הלוח או חיצים על המסך.

## מסכים
1. פתיחה והוראות + בחירת כינוי
2. משחק (ניקוד, שיא אישי, השהיה)
3. סיום משחק (שמירת התוצאה)
4. לוח מובילים (10 הגבוהים)

## פרטיות
נשמרים רק **כינוי**, מזהה אנונימי של Firebase, **ניקוד** וזמן. אין שם, אימייל או כל מידע אישי אחר. השיא האישי נשמר רק בדפדפן (localStorage).

## הקמת Firebase (פעם אחת)
1. היכנסו ל-[Firebase Console](https://console.firebase.google.com) ובחרו את הפרויקט (או צרו חדש).
2. **הוספת אפליקציית Web:** ⚙️ Project settings ← General ← Your apps ← לחצו על `</>` ← תנו שם ← Register app.
   העתיקו את האובייקט `firebaseConfig` שמופיע.
3. **התחברות אנונימית:** Build ← Authentication ← Get started ← Sign-in method ← Anonymous ← Enable ← Save.
4. **מסד נתונים:** Build ← Firestore Database ← Create database ← בחרו מיקום (למשל `eur3`) ← Start in **production mode**.
5. **כללי אבטחה:** ב-Firestore ← לשונית Rules ← מחקו את מה שיש, הדביקו את התוכן של [`firestore.rules`](firestore.rules) ← Publish.
6. הדביקו את הערכים מסעיף 2 בקובץ [`public/js/firebase-config.js`](public/js/firebase-config.js).
   (הערכים האלה לא סודיים – הם מיועדים לקוד בדפדפן; ההגנה היא בכללי האבטחה.)

> בלי שלב 6 המשחק עדיין עובד, אבל התוצאות לא נשמרות ואין לוח מובילים משותף.

## הרצה מקומית
הקבצים משתמשים ב-ES modules, ולכן צריך שרת מקומי (פתיחה ישירה של הקובץ לא תעבוד):

```bash
python3 -m http.server 8000 --directory public
```

ואז לפתוח בדפדפן: http://localhost:8000

## העלאה לאינטרנט (Firebase Hosting)
כתובת המשחק: **https://claude-game-7932a.web.app**

הפריסה נעשית אוטומטית דרך GitHub Actions (`.github/workflows/firebase-hosting.yml`) בכל push.
הגדרה חד-פעמית:
1. Firebase Console ← ⚙️ Project settings ← **Service accounts** ← **Generate new private key** ← יורד קובץ JSON.
2. GitHub ← הריפו ← **Settings** ← Secrets and variables ← **Actions** ← **New repository secret**.
   שם: `FIREBASE_SERVICE_ACCOUNT`, ערך: כל התוכן של קובץ ה-JSON.
3. מחקו את קובץ ה-JSON מהמחשב – אסור לשמור אותו בריפו או לשתף אותו.
4. GitHub ← **Actions** ← Deploy to Firebase Hosting ← **Run workflow**.

אפשרות חלופית – פריסה מהמחשב (צריך Node.js):
```bash
npm install -g firebase-tools
firebase login
firebase deploy --only hosting
```

## כללי אבטחה (`firestore.rules`) בקצרה
- קריאת לוח המובילים – רק למשתמש מחובר (אנונימי מספיק).
- כתיבת תוצאה – רק בשם המשתמש עצמו, רק השדות `uid`, `nickname`, `score`, `createdAt`;
  כינוי 2–15 תווים; ניקוד שלם, חיובי, עד 10000 ומתחלק ב-10; זמן נקבע על ידי השרת.
- אסור לעדכן או למחוק תוצאות. כל שאר המסד חסום.

## מבנה הקבצים
| קובץ | תפקיד |
|---|---|
| `README.md` | תיאור הפרויקט |
| `PRD.md` | מסמך התכנון (מה המשחק, חוקים, מסכים) |
| `CLAUDE.md` | הנחיות קבועות לסוכן |
| `public/index.html` | המסכים |
| `public/css/style.css` | עיצוב רספונסיבי |
| `public/js/game.js` | לוגיקת המשחק |
| `public/js/main.js` | מסכים, שליטה, חיבור ל-Firebase |
| `public/js/firebase.js` | התחברות אנונימית, שמירה ולוח מובילים |
| `public/js/firebase-config.js` | הגדרות הפרויקט |
| `firebase.json` | הגדרות Firebase (Hosting + Firestore) |
| `firestore.rules` | כללי אבטחה |
| `.github/workflows/firebase-hosting.yml` | פריסה אוטומטית |
