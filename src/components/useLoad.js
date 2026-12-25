import { useEffect, useState } from "react";

// Loads data once when a page opens. Pass a function from api.js.
export default function useLoad(load) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    load()
      .then(setData)
      .catch((e) => setError(e.message));
  }, [load]);

  return { data, setData, error };
}
