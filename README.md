# Ninetails Home

| File | What's in it |
|---|---|
| `index.html` | Page structure and text |
| `styles.css` | Colours, layout and screen sizes |
| `config.js` | Your settings: Firebase, contact details, donations |
| `script.js` | Pet list, filters and popups |
| `accounts.js` | Login, sign up and adoption requests |
| `firestore.rules` | Database security rules |
| `photos/` | Pictures |

Without Firebase settings the site is a preview: it saves nothing.

## Go live

### 1. Set up Firebase (accounts and requests)
1. At console.firebase.google.com, create a project.
2. Authentication > Sign-in method: turn on **Email/Password**.
3. Firestore Database: create a database in production mode.
4. Firestore Database > Rules: paste in `firestore.rules` and publish.
5. Project settings > Your apps > Web: register an app. Copy `apiKey`,
   `authDomain`, `projectId` and `appId` into `config.js`.

### 2. Fill in your details
- Contact details in `config.js`.
- Real pets in `script.js` and their photos in `photos/`.
- Set `samplePets: false` in `config.js`.
- Check the About and Privacy text in `index.html`.

### 3. Put it online
1. Upload this whole folder to a static host, such as Netlify or Firebase Hosting.
2. In Firebase, Authentication > Settings > Authorized domains: add your site's address.

### 4. Test before sharing
- Sign up with your own email and open the confirmation link (check spam).
- Log out, log in, and try "Forgot password".
- Send an adoption request. It appears in Firestore under `adoptionRequests`.
- Send the same request again. It should be refused.

Requests do not email you. Check Firestore regularly.
