import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

import AppShell from "./components/layout/AppShell";

import type {
  ConnectionStatus,
} from "./components/ui/StatusBadge";

import "./design-system/global.css";
import "./App.css";

function App() {
  const [connection, setConnection] =
    useState<ConnectionStatus>("checking");

  useEffect(() => {
    let active = true;

    async function verifyConnection() {
      try {
        await invoke<string>("greet", {
          name: "WonderLab",
        });

        if (active) {
          setConnection("connected");
        }
      } catch {
        if (active) {
          setConnection("unavailable");
        }
      }
    }

    void verifyConnection();

    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell connection={connection} />
  );
}

export default App;