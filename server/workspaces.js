const { randomBytes, randomUUID } = require("crypto");

// Each visitor gets a private workspace, so nobody sees another visitor's
// uploads. Workspaces live in memory and are removed after an hour unused.
const MAX_AGE_MS = 60 * 60 * 1000;
const MAX_WORKSPACES = 300;
const MAX_UPLOADS = 5;
const MAX_STORED_BYTES = 60 * 1024 * 1024;

const students = [
  { id: "amina", name: "Amina Rahman", degree: "BSc Software Engineering" },
  { id: "daniel", name: "Daniel Costa", degree: "BSc Data Science" },
  { id: "sofia", name: "Sofia Petrov", degree: "MSc Information Systems" },
];

const users = {
  university: { role: "university", name: "Example University" },
  student: { role: "student", name: "Amina Rahman", studentId: "amina" },
};

const workspaces = new Map();
let samples = [];

const setSamples = (documents) => {
  samples = documents;
};

const uploadedBytes = (workspace) =>
  workspace.uploads.reduce((sum, document) => sum + document.file.length, 0);

const storedBytes = () =>
  [...workspaces.values()].reduce((sum, w) => sum + uploadedBytes(w), 0);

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
  const workspace = { user: null, uploads: [], lastUsed: Date.now() };
  workspaces.set(id, workspace);
  return { id, workspace };
};

const documentsFor = (workspace) => {
  const documents = [...workspace.uploads, ...samples];
  const { role, studentId } = workspace.user;
  return role === "university"
    ? documents
    : documents.filter((document) => document.studentId === studentId);
};

const isFull = (workspace) => workspace.uploads.length >= MAX_UPLOADS;

const addUpload = (workspace, details) => {
  const document = { id: randomUUID(), ...details };
  workspace.uploads.unshift(document);
  while (storedBytes() > MAX_STORED_BYTES && workspaces.size > 1) {
    removeOldest();
  }
  return document;
};

module.exports = {
  MAX_UPLOADS,
  students,
  users,
  setSamples,
  find,
  create,
  documentsFor,
  isFull,
  addUpload,
};
