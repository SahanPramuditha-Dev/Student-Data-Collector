# Firebase Setup

## 1. Enable Authentication
- Open Firebase Console -> Authentication -> Sign-in method.
- Enable `Google`.
- Open Authentication -> Settings -> Authorized domains.
- Ensure both `localhost` and `127.0.0.1` are present.

## 2. Apply Firestore Rules
- Open Firebase Console -> Firestore Database -> Rules.
- Copy contents from `firestore.rules` and publish.
- If you changed collection name casing (`Students` vs `students`), keep both rule blocks.
- Rules now enforce:
  - all authenticated users can read records
  - only owners (`createdByUid`) can edit/delete their own records
  - records with matching Google email can be claimed to `createdByUid` on edit

## 3. Verify
- Open `login.html` and sign in with Google.
- After sign-in you should be redirected to `index.html`.
- Submit a student from the main page.
- Confirm data appears under Firestore collection: `Students`.
- Try saving the same Student ID again; it should be blocked as duplicate.
- Sign in with a different Google account; that user should see the records but only be able to edit/delete their own.

## 4. Existing Data Note
- Records created before owner-based rules may not contain `createdByUid`.
- After publishing updated rules, owners can edit a legacy record once to auto-attach `createdByUid`.
