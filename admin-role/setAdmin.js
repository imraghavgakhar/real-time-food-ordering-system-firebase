const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const email = "admin@gmail.com"; // <-- CHANGE THIS

admin.auth()
  .getUserByEmail(email)
  .then(user => {
    return admin.auth().setCustomUserClaims(user.uid, {
      role: "admin"
    });
  })
  .then(() => {
    console.log("✅ Admin role assigned successfully!");
    process.exit();
  })
  .catch(error => {
    console.error("Error:", error);
    process.exit();
  });
