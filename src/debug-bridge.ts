import { execa } from "execa";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const BRIDGE_PATH = resolve(__dirname, "..", "swift", ".build", "debug", "apple-bridge");

const subcommand = process.argv[2] ?? "version";

const result = await execa(BRIDGE_PATH, [subcommand], {
  reject: false,
  timeout: 30_000,
  stripFinalNewline: true,
});

console.log("=== execa result ===");
console.log("exitCode:", result.exitCode);
console.log("stdout:  ", JSON.stringify(result.stdout));
console.log("stderr:  ", JSON.stringify(result.stderr));
console.log("failed:  ", result.failed);
console.log("timedOut:", result.timedOut);
console.log("command: ", result.command);
