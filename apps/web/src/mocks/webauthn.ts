import { HttpResponse, http } from "msw";
import { onTestFinished } from "vite-plus/test";
import { commands } from "vite-plus/test/browser";

import { defaultUser } from "./rpc";

declare module "vitest/internal/browser" {
  interface BrowserCommands {
    enableVirtualAuthenticator: () => Promise<string>;
    removeVirtualAuthenticator: (authenticatorId: string) => Promise<void>;
  }
}

/** 実際の WebAuthn を仮想認証器で通す。登録した資格情報はテストごとに破棄する。 */
export const useVirtualAuthenticator = async () => {
  const authenticatorId = await commands.enableVirtualAuthenticator();

  onTestFinished(async () => {
    await commands.removeVirtualAuthenticator(authenticatorId);
  });
};

const hostnameOf = (request: Request): string => {
  try {
    return new URL(request.url).hostname;
  } catch {
    return "localhost";
  }
};

/** Better Auth のパスキー登録が要求する WebAuthn オプション。 */
export const passkeyRegistrationOptions = (request: Request) => ({
  attestation: "none",
  authenticatorSelection: {
    residentKey: "required",
    userVerification: "preferred",
  },
  challenge: "Y2hhbGxlbmdl",
  pubKeyCredParams: [{ alg: -7, type: "public-key" }],
  rp: { id: hostnameOf(request), name: "Turf Notes" },
  timeout: 60_000,
  user: {
    displayName: defaultUser.name,
    id: "dXNlci0x",
    name: defaultUser.email,
  },
});

/** パスキー登録の HTTP を 2 本ぶん用意する。登録オプションと検証結果だけを差し替えられる。 */
export const passkeyRegistrationHandlers = (
  onCreate: (request: Request) => Response | Promise<Response>,
  onVerified?: () => void
) => [
  http.get(
    "/api/auth/passkey/generate-register-options",
    ({ request }): Response | Promise<Response> => onCreate(request)
  ),
  http.post("/api/auth/passkey/verify-registration", () => {
    onVerified?.();

    return HttpResponse.json({ user: defaultUser });
  }),
];
