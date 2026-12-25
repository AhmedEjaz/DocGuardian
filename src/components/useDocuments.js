import { useEffect, useState } from "react";
import { getDocuments } from "../api";

export default function useDocuments() {
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDocuments()
      .then(setDocuments)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return { documents, error, loading };
}
