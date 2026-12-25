const path = require("path");
const { createHash } = require("crypto");
const express = require("express");
const { rateLimit } = require("express-rate-limit");
const chain = require("./chain");
const workspaces = require("./workspaces");
const { cidFromHash } = require("../shared/cid.mjs");

const COOKIE = "docguardian";
const COOKIE_PATTERN = /(?:^|; )docguardian=([0-9a-f]{48})(?:;|$)/;
const HASH_PATTERN = /^0x[0-9a-f]{64}$/;
const SIGNATURE_PATTERN = /^0x[0-9a-f]{130}$/;

const PLAN_LIMITS = { "Free Plan": 1, "Pro Plan": 50 };

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // Render sits in front of the app

app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("X-Frame-Options", "DENY");
  res.set("Referrer-Policy", "no-referrer");
  next();
});

const api = express.Router();
app.use("/api", api);

const limit = (count, minutes = 1) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit: count,
    message: { error: "Too many requests. Please wait a moment." },
  });

api.use(limit(200));
api.use(express.json({ limit: "10kb" }));

api.use((req, res, next) => {
  const match = COOKIE_PATTERN.exec(req.headers.cookie || "");
  req.workspace = match && workspaces.find(match[1]);
  next();
});

// Express 4 doesn't catch errors from async handlers by itself.
const handle = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);

const fail = (res, status, error) => res.status(status).json({ error });

const requireRole =
  (...roles) =>
  (req, res, next) => {
    const user = req.workspace?.user;
    if (!user) return fail(res, 401, "Please sign in first.");
    if (!roles.includes(user.role)) {
      return fail(res, 403, "This account can't do that.");
    }
    next();
  };

const openWorkspace = (req, res) => {
  if (!req.workspace) {
    const { id, workspace } = workspaces.create();
    req.workspace = workspace;
    res.cookie(COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      secure: req.secure,
    });
  }
  return req.workspace;
};

const publicDocument = ({ file, ...document }) => ({
  ...document,
  cid: cidFromHash(document.hash),
});

// Accounts

api.get("/session", (req, res) => {
  const user = req.workspace?.user;
  res.json({
    user: user || null,
    walletAddress: chain.issuerAddress,
  });
});

// This demo has no real accounts. The browser sends only a role, never the
// details typed into the sign-in and sign-up forms.
api.post("/session", (req, res) => {
  const workspace = openWorkspace(req, res);
  const user = workspaces.findDemoUser(workspace, req.body.role);
  if (!user) return fail(res, 400, "Unknown demo account.");

  workspace.user = user;
  res.json({ user });
});

api.delete("/session", (req, res) => {
  if (req.workspace) req.workspace.user = null;
  res.status(204).end();
});

// Tables

api.get("/verifiers", requireRole("admin"), (req, res) => {
  res.json(workspaces.usersWithRole(req.workspace, "verifier"));
});

api.get("/students", requireRole("admin", "verifier"), (req, res) => {
  const students = workspaces.usersWithRole(req.workspace, "student");
  res.json(
    students.map((student) => ({
      ...student,
      documents: workspaces
        .documentsOf(req.workspace, student.id)
        .map(publicDocument),
    }))
  );
});

// Documents

api.get("/documents", requireRole("student"), (req, res) => {
  const { workspace } = req;
  res.json(workspaces.documentsOf(workspace, workspace.user.id).map(publicDocument));
});

api.get(
  "/documents/:id/file",
  requireRole("admin", "verifier", "student"),
  (req, res) => {
    const { user } = req.workspace;
    const document = workspaces.findDocument(req.workspace, req.params.id);
    const hidden = user.role === "student" && document?.studentId !== user.id;
    if (!document || hidden) return fail(res, 404, "Document not found.");

    res.type("application/pdf");
    res.attachment(document.fileName);
    res.send(document.file);
  }
);

api.post(
  "/documents",
  requireRole("admin"),
  limit(20, 10),
  express.raw({ type: "application/pdf", limit: "2mb" }),
  handle(async (req, res) => {
    const file = req.body;
    const { studentId, fileName } = req.query;
    const students = workspaces.usersWithRole(req.workspace, "student");

    if (!students.some((student) => student.id === studentId)) {
      return fail(res, 400, "Choose a student first.");
    }
    if (!Buffer.isBuffer(file) || file.toString("latin1", 0, 5) !== "%PDF-") {
      return fail(res, 400, "Please upload a PDF file.");
    }
    if (workspaces.isFull(req.workspace)) {
      return fail(res, 409, `The demo allows ${workspaces.MAX_UPLOADS} uploads per visitor.`);
    }

    const hash = `0x${createHash("sha256").update(file).digest("hex")}`;
    const document = workspaces.addUpload(req.workspace, {
      studentId,
      fileName: String(fileName || "document.pdf").slice(0, 100),
      file,
      hash,
      ...(await chain.issue(hash)),
    });
    res.status(201).json(publicDocument(document));
  })
);

// Deleting an upload also withdraws its record, so the degree stops verifying.
api.delete(
  "/documents/:id",
  requireRole("admin"),
  handle(async (req, res) => {
    const document = workspaces.removeUpload(req.workspace, req.params.id);
    if (!document) return fail(res, 404, "Document not found.");

    await chain.withdraw(document.hash, () =>
      workspaces.isHashInUse(document.hash)
    );
    res.status(204).end();
  })
);

// Verification is public, so anyone can scan a QR code. The browser sends only
// the hash and never the document. Signed-in verifiers have a plan limit.

api.post(
  "/verify",
  handle(async (req, res) => {
    const { hash, signature } = req.body;
    if (
      !HASH_PATTERN.test(hash) ||
      (signature !== undefined && !SIGNATURE_PATTERN.test(signature))
    ) {
      return fail(res, 400, "This isn't a DocGuardian code.");
    }

    const user = req.workspace?.user;
    const usesPlan = user?.role === "verifier" && signature !== undefined;
    if (usesPlan && user.documentsVerified >= PLAN_LIMITS[user.plan]) {
      return fail(res, 402, "To further verify the QR codes, upgrade your plan from the dashboard.");
    }

    const recoveredAddress =
      signature === undefined ? null : chain.recoverSigner(hash, signature);
    const signatureValid =
      signature === undefined ? null : recoveredAddress === chain.issuerAddress;
    const record = await chain.findRecord(hash);

    if (usesPlan && signatureValid && record && !record.withdrawnAt) {
      user.documentsVerified += 1;
    }
    res.json({
      cid: cidFromHash(hash),
      signatureValid,
      recoveredAddress,
      signerAddress: chain.issuerAddress,
      record,
    });
  })
);

// The payment is simulated, so upgrading only changes the plan.
api.post("/upgrade", requireRole("verifier"), (req, res) => {
  req.workspace.user.plan = "Pro Plan";
  res.json({ user: req.workspace.user });
});

api.use((req, res) => fail(res, 404, "Not found."));

// The built React app. Unknown paths get index.html for React Router.

const build = path.join(__dirname, "..", "build");
app.use(express.static(build));
app.get("*", (req, res) => res.sendFile(path.join(build, "index.html")));

app.use((error, req, res, next) => {
  if (error.type === "entity.too.large") {
    return fail(res, 413, "The file must be under 2 MB.");
  }
  if (error.status >= 400 && error.status < 500) {
    return fail(res, error.status, "Invalid request.");
  }
  console.error(error);
  fail(res, 500, "Something went wrong. Please try again.");
});

module.exports = app;
