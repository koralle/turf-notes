import { useEffect, useState } from "react";

type Listener = (message: string) => void;

const listeners = new Set<Listener>();

/** 画面をまたいで読み上げ用の短い通知を流す。 */
export const announce = (message: string) => {
  for (const listener of listeners) {
    listener(message);
  }
};

/** AppShell に置く status 領域の文言。一定時間で消す。 */
export const useLiveAnnouncement = () => {
  const [message, setMessage] = useState("");

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const listener: Listener = (next) => {
      setMessage(next);
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        setMessage("");
      }, 4000);
    };

    listeners.add(listener);

    return () => {
      listeners.delete(listener);
      clearTimeout(timeout);
    };
  }, []);

  return message;
};
