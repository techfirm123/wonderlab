
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  apiGet,
  apiPatch,
  apiPost,
} from "../../lib/api";

export type SpaceStatus = "ACTIVE" | "ARCHIVED";

export interface Space {
  id: string;
  name: string;
  description: string;
  status: SpaceStatus;
  createdAt: string;
  updatedAt: string;
}

interface CreateSpaceInput {
  name: string;
  description: string;
}

interface UpdateSpaceInput {
  name?: string;
  description?: string;
}

interface SpacesContextValue {
  spaces: Space[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createSpace: (input: CreateSpaceInput) => Promise<Space>;
  updateSpace: (
    id: string,
    input: UpdateSpaceInput,
  ) => Promise<Space>;
  archiveSpace: (id: string) => Promise<Space>;
}

const SpacesContext = createContext<SpacesContextValue | undefined>(
  undefined,
);

export function SpacesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiGet<Space[]>("/api/v1/spaces");
      setSpaces(response.data);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to load Spaces.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createSpace = useCallback(
    async (input: CreateSpaceInput) => {
      const response = await apiPost<Space>(
        "/api/v1/spaces",
        input,
      );

      const created = response.data;

      setSpaces((current) => [
        created,
        ...current.filter((space) => space.id !== created.id),
      ]);

      return created;
    },
    [],
  );

  const updateSpace = useCallback(
    async (id: string, input: UpdateSpaceInput) => {
      const response = await apiPatch<Space>(
        `/api/v1/spaces/${id}`,
        input,
      );

      const updated = response.data;

      setSpaces((current) =>
        current.map((space) =>
          space.id === updated.id ? updated : space,
        ),
      );

      return updated;
    },
    [],
  );

  const archiveSpace = useCallback(async (id: string) => {
    const response = await apiPost<Space>(
      `/api/v1/spaces/${id}/archive`,
    );

    const archived = response.data;

    setSpaces((current) =>
      current.filter((space) => space.id !== archived.id),
    );

    return archived;
  }, []);

  return (
    <SpacesContext.Provider
      value={{
        spaces,
        loading,
        error,
        refresh,
        createSpace,
        updateSpace,
        archiveSpace,
      }}
    >
      {children}
    </SpacesContext.Provider>
  );
}

export function useSpaces() {
  const context = useContext(SpacesContext);

  if (!context) {
    throw new Error(
      "useSpaces must be used within a SpacesProvider.",
    );
  }

  return context;
}
