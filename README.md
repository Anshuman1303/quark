# Quark

#### Live: [https://quark.anshumangarg.com](https://quark.anshumangarg.com/)

#### Video Demo: [https://youtu.be/V_cHYTRkuYU](https://youtu.be/V_cHYTRkuYU)

## Try It

A chat needs someone on the other end, so use two accounts:

1. Open [quark.anshumangarg.com](https://quark.anshumangarg.com/), register an account, say `alice1`, and log in. Passwords need at least 8 characters, including a capital letter and a digit.
2. Open the site again in a private/incognito window (or another browser) and register and log in as a second account, say `bob1`.
3. As `alice1`, press **+** (or **New chat**) at the bottom of the chat list, type `bob1` and press Enter, then send a message.
4. The chat appears in `bob1`'s list within a couple of seconds, and the two can now message each other.

## What is Quark?

Quark is a messaging service that uses post-quantum end-to-end encryption. Specifically, CRYSTALS-KYBER (Kyber-768) from the NIST PQC Round 3 Submissions. I used [crystals-kyber-javascript](https://github.com/antontutoveanu/crystals-kyber-javascript).

### How the Encryption Works

All encryption happens in the browser. The server only stores and relays data it cannot read: it never receives the password, the secret key or the text of a message.

- **Registering:** the browser turns the password and the username into two keys with PBKDF2 (600,000 rounds): a login key, which is sent to the server and stored as a bcrypt hash, and an unlock key, which never leaves the browser. It then creates a Kyber-768 key pair, locks the secret key with the unlock key (AES-256-GCM) and uploads the public key and the locked secret key.
- **Logging in:** the browser derives both keys from the password and the username, sends the login key and gets back its locked secret key, which it opens with the unlock key. The unlock key is kept in the browser, locked with a key that only the server session holds, so the user stays unlocked across page reloads until they log out. Neither the browser's copy nor the server's key can open it alone.
- **First message:** when a user, let's say Alice, messages another user, let's say Bob, for the first time, her browser creates a shared secret and its encapsulation using Bob's public key. The encapsulation is stored in the table "friends" along with Alice's copy of the shared secret, locked with her unlock key.
- **Opening the chat:** when Bob opens the chat, his browser recovers the same shared secret from the encapsulation using his secret key and stores his own locked copy. The encapsulation is then deleted.
- **Messages** are encrypted with AES-256-GCM using a key derived from the shared secret, and the server stores only the ciphertext.

Every encrypted value carries a label that ties it to its user or conversation, so data handed back in the wrong place fails to decrypt. Password strength is checked in the browser, since the password never reaches the server.

### What Is Not Protected Yet

- The server still sees who talks to whom and when.
- A dishonest server could hand out a fake public key, or start a conversation pretending to be someone else. There are no key fingerprints or signatures yet.
- Like any web app, the server delivers the code that does the encryption, so a compromised server could deliver altered code.
- Forgetting the password means losing all messages, since nobody else can unlock them.

### Frontend Features

The UI/UX is thoughtfully designed. Some features, in no particular order:

- Show password button: It shows the inputted password when hovered and toggles show/hide when clicked
- The app has a dark theme but uses CSS variables to easily create light or other themes in the future.
- React router is used in the app so that when navigating between pages, the webpage doesn't reload.
- When messaging, new lines are possible by pressing shift+enter. When the enter key is pressed, the message is sent, and the text input clears. New lines are rendered as expected.
- The time at which the message is sent is shown with every message. The date is shown at the top of the messages from that date.

## Tech Stack

- node js
- react js
- express js
- crystals-kyber
- Web Crypto API
- MySQL

## Structure

- [app](./app/) contains the frontend react app; all encryption code is in [app/src/crypto](./app/src/crypto/)
- [backend](./backend/) contains a build of the frontend app and the backend node.js app
- [backend/model/schema.sql](./backend/model/schema.sql) is the database schema
- custom [scripts](./backend/package.json) to test the project

## Running Locally

1. Create an empty MySQL or MariaDB database and load [backend/model/schema.sql](./backend/model/schema.sql) into it. Databases from before end-to-end encryption cannot be migrated; start from an empty one.
2. Copy [backend/.env.example](./backend/.env.example) to `backend/.env` and fill it in.
3. Run `npm install` in both `app` and `backend`.
4. In `backend`, run `npm run get` to build the frontend into `backend/public`, then `node index.js` to serve everything on http://localhost:3500.

For frontend development, `npm start` in `app` runs on port 3000 and forwards API requests to the backend.

## TODO LIST

I am still adding additional features!

- [ ] Responsive UI
- [x] Search through chats
- [ ] Ability to star messages
- [ ] Customizations
  - [ ] chat colors
  - [ ] chat backgrounds
- [ ] Profile Pictures
- [ ] Ability to change the username

## NOTES

- I am just a student. I have used information provided on the internet to make sure the app is as secure as possible. It is very likely that there are some security flaws in the app. In that case, feel free to contact me via [email](mailto:anshuman.garg1303@gmail.com)
- If you host the app, set a long random session `secret` in backend/.env, serve it over HTTPS with `NODE_ENV=production`, and list your site in `ALLOWED_ORIGINS`
- The config is configured with local testing in mind
