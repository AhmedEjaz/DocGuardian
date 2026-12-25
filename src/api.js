const request = async (path, options) => {
  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new Error("Can't reach the server. Please try again.");
  }
  if (response.status === 204) return null;

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(
      new Error(body.error || "Something went wrong. Please try again."),
      { status: response.status }
    );
  }
  return body;
};

const postJson = (path, data = {}) =>
  request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

export const getSession = () => request("/session");
export const signIn = (role) => postJson("/session", { role });
export const signOut = () => request("/session", { method: "DELETE" });

export const getVerifiers = () => request("/verifiers");
export const getStudents = () => request("/students");

export const getDocuments = () => request("/documents");
export const documentUrl = (id) => `/api/documents/${id}/file`;
export const issueDocument = (studentId, file) => {
  const query = new URLSearchParams({ studentId, fileName: file.name });
  return request(`/documents?${query}`, {
    method: "POST",
    headers: { "Content-Type": "application/pdf" },
    body: file,
  });
};
export const deleteDocument = (id) =>
  request(`/documents/${id}`, { method: "DELETE" });

export const verify = (hash, signature) =>
  postJson("/verify", { hash, signature });

export const upgradePlan = () => postJson("/upgrade");
