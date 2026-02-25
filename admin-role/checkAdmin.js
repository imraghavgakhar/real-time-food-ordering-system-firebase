const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const email = "admin@gmail.com";

admin.auth()
  .getUserByEmail(email)
  .then(user => {
    console.log("Custom Claims:", user.customClaims);
    process.exit();
  })
  .catch(console.error);
