import { createServer as createHttpServer } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import next from "next";

const ROOT = dirname(fileURLToPath(import.meta.url));

// 让 PORT / TLS_* 也能写在 .env.local 里。
// Next.js 自己也会加载环境变量，这里提前加载只是为了在监听端口前拿到配置。
if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile(join(ROOT, ".env.local"));
  } catch {
    // 没有 .env.local 时忽略，继续使用系统环境变量。
  }
}

function readArg(names) {
  for (let index = 0; index < process.argv.length; index += 1) {
    if (names.includes(process.argv[index])) return process.argv[index + 1];
  }
  return undefined;
}

const dev = process.env.NODE_ENV !== "production";
const hostname = readArg(["-H", "--hostname"]) || process.env.HOST || "0.0.0.0";
const port = Number.parseInt(
  readArg(["-p", "--port"]) || process.env.PORT || "3000",
  10,
);

const CERT_DIR = resolve(ROOT, process.env.TLS_CERT_DIR || "cert");
const CERT_KEY_PASSPHRASE = process.env.TLS_KEY_PASSPHRASE || undefined;

function entryExists(path) {
  try {
    // 用 lstat：证书有时是 symlink，链接失效也要在这里发现并给出明确错误。
    return Boolean(lstatSync(path));
  } catch {
    return false;
  }
}

function readPair(certPath, keyPath, source) {
  try {
    return {
      cert: readFileSync(certPath),
      key: readFileSync(keyPath),
      passphrase: CERT_KEY_PASSPHRASE,
      certPath,
      keyPath,
      source,
    };
  } catch (error) {
    throw new Error(
      `读取证书失败（${source}）：${certPath} / ${keyPath}\n${error.message}`,
    );
  }
}

/**
 * 证书查找顺序：
 * 1. TLS_CERT_PATH + TLS_KEY_PATH（显式指定，优先）
 * 2. cert/ 下的常见命名组合
 * 3. cert/ 下恰好只有一个 .crt/.cer/.pem 与一个 .key 时自动配对
 *
 * 找到证书就用 HTTPS；完全没有证书就回退 HTTP。
 * 证书存在但无法识别/读取时直接报错，避免误以为已启用 HTTPS。
 */
function loadTlsOptions() {
  const tlsEnabled = process.env.TLS_ENABLED?.trim().toLowerCase();
  if (tlsEnabled === "false" || tlsEnabled === "0" || tlsEnabled === "off") {
    return null;
  }

  const certFromEnv = process.env.TLS_CERT_PATH?.trim();
  const keyFromEnv = process.env.TLS_KEY_PATH?.trim();
  if (certFromEnv || keyFromEnv) {
    if (!certFromEnv || !keyFromEnv) {
      throw new Error("TLS_CERT_PATH 和 TLS_KEY_PATH 必须同时设置。");
    }
    return readPair(
      resolve(ROOT, certFromEnv),
      resolve(ROOT, keyFromEnv),
      "环境变量",
    );
  }

  const commonPairs = [
    ["fullchain.pem", "privkey.pem"],
    ["cert.pem", "privkey.pem"],
    ["cert.pem", "key.pem"],
    ["server.crt", "server.key"],
    ["tls.crt", "tls.key"],
  ];
  for (const [certName, keyName] of commonPairs) {
    const certPath = join(CERT_DIR, certName);
    const keyPath = join(CERT_DIR, keyName);
    if (entryExists(certPath) && entryExists(keyPath)) {
      return readPair(certPath, keyPath, "cert 目录");
    }
  }

  let files;
  try {
    files = readdirSync(CERT_DIR).filter((name) => !name.startsWith("."));
  } catch {
    return null;
  }

  const certFiles = files.filter(
    (name) =>
      /\.(crt|cer|pem)$/i.test(name) &&
      !/key|privkey/i.test(name) &&
      name.toLowerCase() !== "chain.pem",
  );
  const keyFiles = files.filter(
    (name) =>
      /\.key$/i.test(name) || /(^|[-_.])(key|privkey)\.pem$/i.test(name),
  );

  if (certFiles.length === 0 && keyFiles.length === 0) return null;

  if (certFiles.length === 1 && keyFiles.length === 1) {
    return readPair(
      join(CERT_DIR, certFiles[0]),
      join(CERT_DIR, keyFiles[0]),
      "cert 目录自动匹配",
    );
  }

  throw new Error(
    [
      `无法在 ${CERT_DIR} 中确定唯一证书对。`,
      `证书文件：${certFiles.join(", ") || "无"}`,
      `私钥文件：${keyFiles.join(", ") || "无"}`,
      "请改名为 fullchain.pem + privkey.pem，或设置 TLS_CERT_PATH / TLS_KEY_PATH。",
    ].join("\n"),
  );
}

const app = next({ dev, dir: ROOT, hostname, port });
const handle = app.getRequestHandler();

try {
  await app.prepare();

  const tls = loadTlsOptions();
  const server = tls
    ? createHttpsServer(
        { key: tls.key, cert: tls.cert, passphrase: tls.passphrase },
        (req, res) => handle(req, res),
      )
    : createHttpServer((req, res) => handle(req, res));

  server.on("error", (error) => {
    console.error(`服务启动失败：${error.message}`);
    process.exit(1);
  });

  server.listen(port, hostname, () => {
    const scheme = tls ? "https" : "http";
    console.log(`> Context Gap ready on ${scheme}://${hostname}:${port}`);
    if (tls) {
      console.log(`> TLS certificate: ${tls.certPath}`);
      console.log(`> TLS private key: ${tls.keyPath}`);
    } else {
      console.log(
        `> 未启用 TLS（未找到证书或 TLS_ENABLED=false），当前使用 HTTP。证书目录：${CERT_DIR}`,
      );
    }
  });

  const shutdown = (signal) => {
    console.log(`\n收到 ${signal}，正在关闭服务…`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
