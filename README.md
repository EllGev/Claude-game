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
6. הדביקו את הערכים מסעיף 2 בקובץ [`js/firebase-config.js`](js/firebase-config.js).
   (הערכים האלה לא סודיים – הם מיועדים לקוד בדפדפן; ההגנה היא בכללי האבטחה.)

> בלי שלב 6 המשחק עדיין עובד, אבל התוצאות לא נשמרות ואין לוח מובילים משותף.

## הרצה מקומית
הקבצים משתמשים ב-ES modules, ולכן צריך שרת מקומי (פתיחה ישירה של הקובץ לא תעבוד):

```bash
python3 -m http.server 8000
```

ואז לפתוח בדפדפן: http://localhost:8000

## העלאה לאינטרנט (Firebase Hosting)
מהמחשב שלכם, בתיקיית הפרויקט (צריך [Node.js](https://nodejs.org)):

```bash
npm install -g firebase-tools
firebase login
firebase deploy --project YOUR_PROJECT_ID
```

הפקודה מעלה את המשחק וגם את כללי האבטחה. בסוף תקבלו כתובת כמו `https://YOUR_PROJECT_ID.web.app`, שעובדת גם בטלפון.
את `YOUR_PROJECT_ID` מוצאים ב-Project settings, וזה אותו ערך כמו `projectId` ב-`js/firebase-config.js`.

## כללי אבטחה (`firestore.rules`) בקצרה
- קריאת לוח המובילים – רק למשתמש מחובר (אנונימי מספיק).
- כתיבת תוצאה – רק בשם המשתמש עצמו, רק השדות `uid`, `nickname`, `score`, `createdAt`;
  כינוי 2–15 תווים; ניקוד שלם, חיובי, עד 10000 ומתחלק ב-10; זמן נקבע על ידי השרת.
- אסור לעדכן או למחוק תוצאות. כל שאר המסד חסום.

## מבנה הקבצים
| קובץ | תפקיד |
|---|---|
| `index.html` | המסכים |
| `css/style.css` | עיצוב רספונסיבי |
| `js/game.js` | לוגיקת המשחק |
| `js/main.js` | מסכים, שליטה, חיבור ל-Firebase |
| `js/firebase.js` | התחברות אנונימית, שמירה ולוח מובילים |
| `js/firebase-config.js` | הגדרות הפרויקט שלכם |
| `firestore.rules` | כללי אבטחה |
