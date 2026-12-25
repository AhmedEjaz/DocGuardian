const fs = require("fs");
const path = require("path");
const { createHash } = require("crypto");
const app = require("./app");
const chain = require("./chain");
const { setSamples } = require("./workspaces");

const PORT = process.env.PORT || 4000;
const SAMPLES = path.join(__dirname, "..", "public", "samples");

// Degrees that are already issued when the demo starts.
const issued = [
  { studentId: "daniel", fileName: "daniel-costa-degree.pdf" },
  { studentId: "sofia", fileName: "sofia-petrov-degree.pdf" },
];

const start = async () => {
  await chain.start();

  const documents = [];
  for (const { studentId, fileName } of issued) {
    const file = fs.readFileSync(path.join(SAMPLES, fileName));
    const hash = `0x${createHash("sha256").update(file).digest("hex")}`;
    const record = await chain.issue(hash);
    documents.push({ id: studentId, studentId, fileName, file, hash, ...record });
  }
  setSamples(documents);

  app.listen(PORT, () => console.log(`DocGuardian is running on port ${PORT}`));
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
