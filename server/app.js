const path = require("path");
const { createHash } = require("crypto");
const express = require("express");
const { rateLimit } = require("express-rate-limit");
const chain = require("./chain");
const workspaces = require("./workspaces");

const COOKIE = "docguardian";
const HASH_PATTERN = /^0x[0-9a-f]{64}$/;
const SIGNATURE_PATTERN = /^0x[0-9a-f]{130}$/;

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // Render sits in front of the app

app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Referrer-Policy", "no-referrer");
  next();
});

const api = express.Router();
app.use("/api", api);

api.use(rateLimit({ windowMs: 60_000, limit: 120 }));
api.use(express.json({ limit: "10kb" }));

api.use((req, res, next) => {
  const match = (req.headers.cookie || "").match(/docguardian=([0-9a-f]{48})/);
  req.workspace = match && workspaces.find(match[1]);
  next();
});

const requireUser = (req, res, next) => {
  if (!req.workspace?.user) {
    return res.status(401).json({ error: "Please sign in to the demo first." });
  }
  next();
};

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.workspace.user.role)) {
    return res.status(403).json({ error: "This account can't do that." });
  }
  next();
};

const toJson = ({ file, ...document }) => ({
  ...document,
  student: workspaces.students.find((s) => s.id === document.studentId),
});

// Session

api.get("/session", (req, res) => {
  res.json({
    user: req.workspace?.user || null,
    students: workspaces.students,
  });
});

api.post("/session", (req, res) => {
  const { role } = req.body;
  if (!Object.hasOwn(workspaces.users, role)) {
    return res.status(400).json({ error: "Unknown demo account." });
  }

  // Switching accounts keeps the workspace, so a visitor can issue a degree
  // as the university and then see it as the student.
  if (!req.workspace) {
    const { id, workspace } = workspaces.create();
    req.workspace = workspace;
    res.cookie(COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      secure: req.secure,
    });
  }
  req.workspace.user = workspaces.users[role];
  res.json({ user: req.workspace.user, students: workspaces.students });
});

api.delete("/session", (req, res) => {
  if (req.workspace) req.workspace.user = null;
  res.status(204).end();
});

// Documents

const documentReaders = [requireUser, requireRole("university", "student")];

api.get("/documents", documentReaders, (req, res) => {
  res.json(workspaces.documentsFor(req.workspace).map(toJson));
});

api.get("/documents/:id/file", documentReaders, (req, res) => {
  const document = workspaces
    .documentsFor(req.workspace)
    .find((d) => d.id === req.params.id);
  if (!document) return res.status(404).json({ error: "Document not found." });

  res.type("application/pdf");
  res.attachment(document.fileName);
  res.send(document.file);
});

api.post(
  "/documents",
  requireUser,
  requireRole("university"),
  rateLimit({ windowMs: 10 * 60_000, limit: 20 }),
  express.raw({ type: "application/pdf", limit: "2mb" }),
  async (req, res, next) => {
    try {
      const file = req.body;
      const { studentId, fileName } = req.query;

      if (!workspaces.students.some((s) => s.id === studentId)) {
        return res.status(400).json({ error: "Choose a student first." });
      }
      if (!Buffer.isBuffer(file) || !file.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
        return res.status(400).json({ error: "Please upload a PDF file." });
      }
      if (workspaces.isFull(req.workspace)) {
        return res.status(409).json({
          error: `The demo allows ${workspaces.MAX_UPLOADS} uploads per visitor.`,
        });
      }

      const hash = `0x${createHash("sha256").update(file).digest("hex")}`;
      const { signature, registeredAt } = await chain.issue(hash);

      const document = workspaces.addUpload(req.workspace, {
        studentId,
        fileName: String(fileName || "document.pdf").slice(0, 100),
        file,
        hash,
        signature,
        registeredAt,
      });
      res.status(201).json(toJson(document));
    } catch (error) {
      next(error);
    }
  }
);

// Deleting an upload also withdraws its record, so the degree stops verifying.
api.delete(
  "/documents/:id",
  requireUser,
  requireRole("university"),
  async (req, res, next) => {
    try {
      const document = workspaces.removeUpload(req.workspace, req.params.id);
      if (!document) {
        return res.status(404).json({ error: "Document not found." });
      }
      await chain.withdraw(document.hash, () =>
        workspaces.isHashInUse(document.hash)
      );
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  }
);

// Verifiers

api.get("/verifiers", requireUser, requireRole("university"), (req, res) => {
  res.json(workspaces.verifiersFor(req.workspace));
});

api.get("/checks", requireUser, requireRole("verifier"), (req, res) => {
  const { documentsVerified, checks } = req.workspace;
  res.json({ documentsVerified, checks });
});

const describe = (signatureValid, record) => {
  if (signatureValid === false) return "Signature not valid";
  if (!record) return "No record found";
  return record.withdrawnAt ? "Withdrawn" : "Verified";
};

// Verification is public: an employer needs no account to check a degree.
// The browser sends only the hash, so the document itself is never uploaded.

api.post("/verify", async (req, res, next) => {
  try {
    const { hash, signature } = req.body;
    if (
      !HASH_PATTERN.test(hash) ||
      (signature !== undefined && !SIGNATURE_PATTERN.test(signature))
    ) {
      return res.status(400).json({ error: "This isn't a DocGuardian code." });
    }

    const signatureValid =
      signature === undefined ? null : chain.signedByIssuer(hash, signature);
    const record = await chain.findRecord(hash);

    if (req.workspace?.user?.role === "verifier") {
      workspaces.addCheck(req.workspace, {
        type: signature === undefined ? "PDF" : "QR code",
        result: describe(signatureValid, record),
      });
    }
    res.json({ signatureValid, record });
  } catch (error) {
    next(error);
  }
});

api.use((req, res) => res.status(404).json({ error: "Not found." }));

// The built React app. Unknown paths get index.html for React Router.

const build = path.join(__dirname, "..", "build");
app.use(express.static(build));
app.get("*", (req, res) => res.sendFile(path.join(build, "index.html")));

app.use((error, req, res, next) => {
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "The file must be under 2 MB." });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: "Invalid request." });
  }
  console.error(error);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

module.exports = app;
