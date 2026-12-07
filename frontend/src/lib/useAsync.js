import { useCallback, useEffect, useState } from "react";

export default function useAsync(load) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({ load: null, version: -1, data: null, error: null });

  useEffect(() => {
    let active = true;
    load()
      .then((data) => active && setResult({ load, version, data, error: null }))
      .catch((error) => active && setResult({ load, version, data: null, error }));
    return () => {
      active = false;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const settled = result.load === load && result.version === version;

  return { data: result.data, error: settled ? result.error : null, loading: !settled, reload };
}
