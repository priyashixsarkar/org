/* ════════════════════════════════════════════════════════════════════════════
   scripts/check-mail.js: tests the email settings in .env without opening the website.
     node scripts/check-mail.js          logs in to your mail account and says OK or why it failed (sends nothing)
     node scripts/check-mail.js --send   also sends one short test email to MAIL_TO
   Run it from the project folder:  npm.cmd run mail:test   (or:  npm.cmd run mail:test -- --send)
   It never prints your username or password.
   ════════════════════════════════════════════════════════════════════════════ */
const fs = require("fs");
const path = require("path");

const env = Object.assign({}, process.env);
try {
  fs.readFileSync(path.join(__dirname, "..", ".env"), "utf8").replace(/^\uFEFF/, "").split(/\r?\n/).forEach((l) => {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !l.trim().startsWith("#") && env[m[1]] === undefined) env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  });
} catch (e) { console.log("Could not read .env in the project folder."); process.exit(1); }

const host = (env.SMTP_HOST || "").trim(), port = Number(env.SMTP_PORT) || 587;
const user = (env.SMTP_USER || "").trim(), pass = (env.SMTP_PASS || "").trim();
const to = (env.MAIL_TO || "orgindia@orgindia.com").trim(), from = (env.MAIL_FROM || user || to).trim();

if (!host) { console.log("SMTP_HOST is empty in .env, so emails are switched off. Fill in the SMTP_ lines first."); process.exit(1); }
if (!user || !pass) { console.log("SMTP_USER or SMTP_PASS is empty in .env."); process.exit(1); }
if (/gmail|googlemail/i.test(host) && pass.replace(/\s/g, "").length !== 16) {
  console.log("Heads-up: Gmail needs a 16-letter App Password, and SMTP_PASS has " + pass.replace(/\s/g, "").length + " characters.\n" +
    "Create one at https://myaccount.google.com/apppasswords (2-Step Verification must be on), then paste it into SMTP_PASS without spaces.\n");
}

const transport = require("nodemailer").createTransport({
  host, port, secure: port === 465 || /^(1|true|yes)$/i.test(env.SMTP_SECURE || ""), auth: { user, pass },
});
const clean = (s) => String(s).replace(/\s+/g, " ").split(pass).join("***").split(user).join("<user>");

transport.verify().then(() => {
  console.log("Login OK: the mail account accepted the username and password.");
  if (!process.argv.includes("--send")) { console.log("Run with --send to also send a test email to " + to + "."); return; }
  return transport.sendMail({ from, to, subject: "ORG India website: test email", text: "If you can read this, enquiry emails from the website will reach this address." })
    .then(() => console.log("Test email sent to " + to + ". Check the inbox (and the spam folder)."));
}).catch((e) => { console.log("FAILED: " + clean(e.message)); process.exit(1); });
