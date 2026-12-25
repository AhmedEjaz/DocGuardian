// The contract stores times in seconds, as Ethereum does.
export const formatDate = (seconds) =>
  new Date(seconds * 1000).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
