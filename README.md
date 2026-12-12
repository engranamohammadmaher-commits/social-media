# Route Posts — Social Media App (React)

مشروع واجب **Social Media - React** شغال على الـ API الرسمي:

`https://route-posts.routemisr.com`

## خطوات التشغيل

1. اعمل فولدر جديد اسمه `route-posts` على جهازك.
2. جواه اعمل الفولدرات دي: `src` و `src/components` و `src/pages`.
3. حطي كل ملف في مكانه زي شجرة الملفات اللي تحت، وشيلي `.txt` من آخر اسم كل ملف.
4. افتحي التيرمنال جوه فولدر `route-posts` واكتبي:

```bash
npm install
npm run dev
```

5. افتحي الرابط اللي هيظهر (عادة `http://localhost:5173`).

محتاجة Node.js مثبت على الجهاز. لو مش مثبت، نزّليه من nodejs.org (نسخة LTS).

## شجرة الملفات

```
route-posts/
  index.html
  package.json
  vite.config.js
  README.md
  src/
    main.jsx
    App.jsx
    api.js
    auth.jsx
    utils.js
    index.css
    components/
      Avatar.jsx
      CommentsSection.jsx
      ConfirmDialog.jsx
      Navbar.jsx
      PostCard.jsx
      PostComposer.jsx
      SuggestedFriends.jsx
      icons.jsx
    pages/
      AuthPage.jsx
      Feed.jsx
      PostDetails.jsx
      Profile.jsx
      ChangePassword.jsx
```

## اللي موجود في المشروع

| المطلوب في الواجب | مكانه |
| --- | --- |
| Sign up | صفحة `/auth` تابة Register |
| Login | صفحة `/auth` تابة Login |
| الصفحة الرئيسية فيها كل البوستات | `/feed` (توبس Feed / My Posts / Community / Saved) |
| تفاصيل بوست وكل الكومنتات | `/posts/:postId` |
| صفحة البروفايل | `/profile` |
| إنشاء وتعديل وحذف بوست | الكومبوزر + قائمة `...` على البوست |
| إنشاء وتعديل وحذف كومنت | قسم الكومنتات تحت البوست |
| تغيير الباسورد | `/settings/password` |

إضافات صغيرة كمان: لايك للبوست، لايك للكومنت، شير، متابعة الناس المقترحة، رفع صورة مع البوست أو الكومنت.

## التقنيات

- React 18 + Vite
- React Router (HashRouter)
- Tailwind CSS v4
- Fetch API

## ملاحظات

- التوكن محفوظ في `localStorage` وبيروح لوحده لو انتهت صلاحيته.
- كل نداءات الـ API في `src/api.js`، فلو الـ base URL اتغير بيتعدل من مكان واحد.
- الكود من غير أي تعليقات.
