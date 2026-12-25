const { randomBytes, randomUUID } = require("crypto");

// Each visitor gets a private workspace with its own plan and uploads, so nobody
// sees another visitor's files. Workspaces live in memory and are
// removed after an hour unused.
const MAX_AGE_MS = 60 * 60 * 1000;
const MAX_WORKSPACES = 300;
const MAX_STORED_BYTES = 60 * 1024 * 1024;
const MAX_UPLOADS = 5;

const demoUsers = [
  { id: "admin", role: "admin", name: "Admin User", email: "admin@docguardian.example", phone: "+351 210 000 001", isDemo: true },
  { id: "verifier", role: "verifier", name: "Bright Hiring", email: "verifier@docguardian.example", phone: "+351 210 000 002", isDemo: true, plan: "Free Plan", documentsVerified: 0 },
  { id: "lumen", role: "verifier", name: "Lumen Logistics", email: "people@lumen.example", phone: "+351 210 000 003", plan: "Pro Plan", documentsVerified: 14 },
  { id: "harbour", role: "verifier", name: "Harbour Bank", email: "checks@harbour.example", phone: "+351 210 000 004", plan: "Free Plan", documentsVerified: 1 },
  { id: "amina", role: "student", name: "Amina Rahman", email: "student@docguardian.example", phone: "+351 210 000 005", isDemo: true },
  { id: "daniel", role: "student", name: "Daniel Costa", email: "daniel@student.example", phone: "+351 210 000 006" },
  { id: "sofia", role: "student", name: "Sofia Petrov", email: "sofia@student.example", phone: "+351 210 000 007" },
];

const workspaces = new Map();
let samples = [];

const setSamples = (documents) => {
  samples = documents;
};

const storedBytes = () =>
  [...workspaces.values()]
    .flatMap((workspace) => workspace.uploads)
    .reduce((sum, document) => sum + document.file.length, 0);

// A Map keeps insertion order and find() moves used workspaces to the end,
// so the first one is always the least recently used.
const removeOldest = () => workspaces.delete(workspaces.keys().next().value);

const removeExpired = () => {
  for (const [id, workspace] of workspaces) {
    if (Date.now() - workspace.lastUsed > MAX_AGE_MS) workspaces.delete(id);
  }
};

const find = (id) => {
  removeExpired();
  const workspace = workspaces.get(id);
  if (!workspace) return null;

  workspace.lastUsed = Date.now();
  workspaces.delete(id);
  workspaces.set(id, workspace);
  return workspace;
};

const create = () => {
  removeExpired();
  while (workspaces.size >= MAX_WORKSPACES) removeOldest();

  const id = randomBytes(24).toString("hex");
  const workspace = {
    user: null,
    users: demoUsers.map((user) => ({ ...user })),
    uploads: [],
    lastUsed: Date.now(),
  };
  workspaces.set(id, workspace);
  return { id, workspace };
};

// Users

const usersWithRole = (workspace, role) =>
  workspace.users.filter((user) => user.role === role);

const findDemoUser = (workspace, role) =>
  workspace.users.find((user) => user.isDemo && user.role === role);

// Documents

const documentsOf = (workspace, studentId) =>
  [
    ...workspace.uploads.map((document) => ({ ...document, canDelete: true })),
    ...samples,
  ].filter((document) => document.studentId === studentId);

const findDocument = (workspace, id) =>
  [...workspace.uploads, ...samples].find((document) => document.id === id);

const isFull = (workspace) => workspace.uploads.length >= MAX_UPLOADS;

const addUpload = (workspace, details) => {
  const document = { id: randomUUID(), ...details };
  workspace.uploads.unshift(document);
  while (storedBytes() > MAX_STORED_BYTES && workspaces.size > 1) {
    removeOldest();
  }
  return document;
};

const removeUpload = (workspace, id) => {
  const index = workspace.uploads.findIndex((document) => document.id === id);
  return index === -1 ? null : workspace.uploads.splice(index, 1)[0];
};

const isHashInUse = (hash) =>
  [...samples, ...[...workspaces.values()].flatMap((w) => w.uploads)].some(
    (document) => document.hash === hash
  );

module.exports = {
  MAX_UPLOADS,
  setSamples,
  find,
  create,
  usersWithRole,
  findDemoUser,
  documentsOf,
  findDocument,
  isFull,
  addUpload,
  removeUpload,
  isHashInUse,
};
