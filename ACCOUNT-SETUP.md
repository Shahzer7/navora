# Shavora Google accounts

Use a Firebase project dedicated to Shavora. Deleting an account removes the Firebase Auth user for the entire project. Signed-in plans live under navoraProfiles/{uid}/applications/{college}. Each document represents one saved college. Account deletion removes these records before removing the Auth user. Sign out on shared devices.

Guest plans stay in browser storage. Account → Move guest plans imports them with confirmation. Existing cloud entries are skipped. Edits sync per field when controls change (notes save after a short pause or when you leave the text box). Concurrent edits to the same field use the last committed value. Wait for saving to finish before leaving.

1. Register a web app in Project settings. Enable Google in Authentication → Sign-in method. Add shahzer7.github.io under Authentication → Settings → Authorized domains.
2. Create the default Cloud Firestore database in production mode. Publish firestore.rules for a new database. For an existing database, merge the navoraProfiles match block into the current rules. Check for broader permissions that would allow other users to access these documents.
3. Verify unauthenticated and cross-user reads, writes and collection queries are denied. Verify the signed-in owner can read, create, edit and delete their own profile.
4. Replace null in firebase-config.mjs with the public web app configuration. Never include Admin SDK credentials or OAuth client secrets. Change the import version if a previous config is cached.
5. Test the live popup with a test account, save a profile, sign out and sign back in. Check the profile on another device and delete the test account. The browser suite mocks the provider and does not verify production auth or database rules.
