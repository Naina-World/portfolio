import bcrypt from "bcryptjs";
const p = process.argv[2];
if (!p || p.length < 12) throw new Error("Use a password of 12+ characters");
console.log(Buffer.from(bcrypt.hashSync(p, 12)).toString("base64"));
