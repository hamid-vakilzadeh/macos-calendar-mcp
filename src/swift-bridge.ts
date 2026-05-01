import { execa } from "execa";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

//During development the binary lives at swift/.build/debug/apple-bridge
//relative to the repo root. dist/swift-bridge.js is two levels deep

const BRIDGE_PATH = resolve(__dirname, "..", "swift", ".build", "debug", "apple-bridge");

type BridgeEnvelope<T> = 
  | {status: "ok"; data: T} 
  | {status: "error"; error: {code: string; message: string}}

export class BridgeError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = "BridgeError"
  }
}

export async function runBridge<T>(args:string[]): Promise<T> {
  let result;
  try {
    result = await execa(BRIDGE_PATH, args, {
      reject: false, //don't throw on non-zero exit
      timeout: 30_000,
      stripFinalNewline: true,
    });
  } catch (err) {
    throw new BridgeError("spawn_failed", `failed to spawn apple-bridge: ${(err as Error).message}`);
  }
  
  let envelope: BridgeEnvelope<T>;
  try {
    envelope = JSON.parse(result.stdout) as BridgeEnvelope<T>;
  } catch {
    throw new BridgeError(
      "invalid_json",
      `apple-bridge produced non-JSON stdout. exit=${result.exitCode}, stderr=${result.stderr}`
    );
  }

  if (envelope.status === "error") {
    throw new BridgeError(envelope.error.code, envelope.error.message);
  }

  return envelope.data;
}