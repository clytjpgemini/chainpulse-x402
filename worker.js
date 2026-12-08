// ChainPulse — Multi-Source Token Risk Verdict, CEX/DEX Derivatives Positioning & On-Chain DeFi Macro Signals (x402 + MCP)
// Zero-dependency Cloudflare Worker | Built by Hakimi Edge (clytjpgemini)

const VERSION = "1.0.0";
const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#818cf8"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="#090d16"/><path d="M10 35h10l6-16 8 30 6-18 5 4h9" fill="none" stroke="url(#g)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="52" cy="35" r="3.5" fill="#4ade80"/></svg>`;
const PAY_TO_EVM = "0x438491c605533C8C651664B567CDA0a2009b9ec0";
const PAY_TO_SOL = "5gqTBUc5nJKyz4teYJASAwk9U2JFt56goHzYSY5jkJcS";
const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const SOL_USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const FACILITATOR_URL = "https://facilitator.payai.network";
const PAYAI_SOL_FEE_PAYER = "CjNFTjvBhbJJd2B5ePPMHRLx1ELZpa8dwQgGL727eKww";
const BASE_NETWORK = "eip155:8453";
const SOL_NETWORK = "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp";

const EVM_CHAINS = {
  ethereum: { id: "1", dexId: "ethereum", label: "Ethereum", hpSupported: true },
  eth: { id: "1", dexId: "ethereum", label: "Ethereum", hpSupported: true },
  base: { id: "8453", dexId: "base", label: "Base", hpSupported: true },
  arbitrum: { id: "42161", dexId: "arbitrum", label: "Arbitrum", hpSupported: false },
  arb: { id: "42161", dexId: "arbitrum", label: "Arbitrum", hpSupported: false },
  bsc: { id: "56", dexId: "bsc", label: "BNB Chain", hpSupported: true },
  bnb: { id: "56", dexId: "bsc", label: "BNB Chain", hpSupported: true },
  polygon: { id: "137", dexId: "polygon", label: "Polygon", hpSupported: false },
  matic: { id: "137", dexId: "polygon", label: "Polygon", hpSupported: false },
  optimism: { id: "10", dexId: "optimism", label: "Optimism", hpSupported: false },
  op: { id: "10", dexId: "optimism", label: "Optimism", hpSupported: false },
  avalanche: { id: "43114", dexId: "avalanche", label: "Avalanche", hpSupported: false },
  avax: { id: "43114", dexId: "avalanche", label: "Avalanche", hpSupported: false },
};

const DERIVATIVES_ASSETS = {
  BTC: { okxSwap: "BTC-USDT-SWAP", okxIndex: "BTC-USD", hlCoin: "BTC" },
  ETH: { okxSwap: "ETH-USDT-SWAP", okxIndex: "ETH-USD", hlCoin: "ETH" },
  SOL: { okxSwap: "SOL-USDT-SWAP", okxIndex: "SOL-USD", hlCoin: "SOL" },
};

const PAID_ROUTES = {
  "/api/v1/token-verdict": {
    method: "GET",
    amount: "10000", // $0.01 USDC
    priceUsd: "$0.01",
    description:
      "Multi-source crypto token safety verdict & trading risk score (0-100, PASS/CAUTION/AVOID) synthesizing live DexScreener liquidity/volume/buy-sell activity with EVM Honeypot.is buy/sell simulation and Solana RugCheck.",
    bazaarInput: {
      type: "http",
      method: "GET",
      queryParams: { chain: "base", address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
    },
    inputSchema: {
      type: "object",
      properties: {
        type: { const: "http" },
        method: { enum: ["GET"], type: "string" },
        queryParams: {
          type: "object",
          properties: {
            address: {
              type: "string",
              description: "Token contract address (0x... for EVM or base58 mint for Solana)",
            },
            chain: {
              type: "string",
              description: "Optional chain: base, solana, ethereum, bsc, arbitrum, polygon, optimism, avalanche",
            },
          },
          required: ["address"],
          additionalProperties: false,
        },
      },
      required: ["type", "method", "queryParams"],
      additionalProperties: false,
    },
    outputExample: {
      chain: "base",
      address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      symbol: "USDC",
      safetyScore: 100,
      riskLevel: "LOW",
      verdict: "PASS",
    },
  },
  "/api/v1/derivatives-pulse": {
    method: "GET",
    amount: "10000", // $0.01 USDC
    priceUsd: "$0.01",
    description:
      "Cross-venue CEX (OKX) vs On-Chain Perp DEX (Hyperliquid) derivatives positioning signal: live funding rates & annualized APR, mark-index basis bps, CEX/DEX funding spread, combined open interest, Fear & Greed sentiment, and crowding/contrarian regime for BTC, ETH, SOL, or ALL.",
    bazaarInput: {
      type: "http",
      method: "GET",
      queryParams: { asset: "BTC" },
    },
    inputSchema: {
      type: "object",
      properties: {
        type: { const: "http" },
        method: { enum: ["GET"], type: "string" },
        queryParams: {
          type: "object",
          properties: {
            asset: {
              type: "string",
              enum: ["BTC", "ETH", "SOL", "ALL"],
              description: "Asset to analyze: BTC, ETH, SOL, or ALL (default BTC)",
            },
          },
          required: ["asset"],
          additionalProperties: false,
        },
      },
      required: ["type", "method", "queryParams"],
      additionalProperties: false,
    },
    outputExample: {
      asset: "BTC",
      positioningRegime: "NEUTRAL",
      contrarianBias: "NEUTRAL",
      annualizedFundingPct: 6.2,
      basisBps: -2.4,
    },
  },
  "/api/v1/defi-macro": {
    method: "GET",
    amount: "10000", // $0.01 USDC
    priceUsd: "$0.01",
    description:
      "On-chain DeFi macro capital snapshot combining live DefiLlama multi-chain TVL dominance rankings, focus-chain TVL metrics, live BTC/ETH/SOL spot index prices, and Fear & Greed market sentiment.",
    bazaarInput: {
      type: "http",
      method: "GET",
      queryParams: { chain: "Base" },
    },
    inputSchema: {
      type: "object",
      properties: {
        type: { const: "http" },
        method: { enum: ["GET"], type: "string" },
        queryParams: {
          type: "object",
          properties: {
            chain: {
              type: "string",
              description: "Focus chain name (e.g., Base, Solana, Ethereum, Arbitrum, or ALL)",
            },
          },
          required: ["chain"],
          additionalProperties: false,
        },
      },
      required: ["type", "method", "queryParams"],
      additionalProperties: false,
    },
    outputExample: {
      focusChain: { name: "Base", rank: 4, tvlUsd: 3630000000, dominancePct: 6.15 },
      totalDefiTvlUsd: 59120000000,
    },
  },
};

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, PAYMENT-SIGNATURE, X-PAYMENT",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE, Mcp-Session-Id",
    ...extra,
  };
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: corsHeaders({ "Content-Type": "application/json; charset=utf-8", ...extraHeaders }),
  });
}

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function fromBase64Utf8(b64) {
  const bin = atob(b64.trim());
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function round(n, digits = 4) {
  if (n === null || n === undefined || !Number.isFinite(Number(n))) return null;
  const f = Math.pow(10, digits);
  return Math.round(Number(n) * f) / f;
}

function num(v, fallback = null) {
  if (v === null || v === undefined || v === "") return fallback;
  const x = Number(v);
  return Number.isFinite(x) ? x : fallback;
}

async function fetchJson(url, opts = {}, timeoutMs = 8000) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: opts.method || "GET",
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      signal: ac.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ChainPulse/1.0; +https://chainpulse.clytjpgemini.workers.dev)",
        Accept: "application/json",
        ...(opts.body ? { "Content-Type": "application/json" } : {}),
      },
    });
    if (!res.ok) return { ok: false, status: res.status, data: null };
    const data = await res.json().catch(() => null);
    return { ok: data !== null, status: res.status, data };
  } catch (e) {
    return { ok: false, status: 0, error: String(e?.message || e), data: null };
  } finally {
    clearTimeout(timer);
  }
}

function buildPaymentRequired(requestUrl, routeKey) {
  const meta = PAID_ROUTES[routeKey];
  return {
    x402Version: 2,
    error: "Payment required via x402 (Base or Solana Mainnet USDC)",
    resource: { url: requestUrl, description: meta.description, mimeType: "application/json" },
    accepts: [
      {
        scheme: "exact",
        network: BASE_NETWORK,
        amount: meta.amount,
        asset: BASE_USDC,
        payTo: PAY_TO_EVM,
        maxTimeoutSeconds: 60,
        extra: { name: "USD Coin", version: "2" },
      },
      {
        scheme: "exact",
        network: SOL_NETWORK,
        amount: meta.amount,
        asset: SOL_USDC,
        payTo: PAY_TO_SOL,
        maxTimeoutSeconds: 60,
        extra: { feePayer: PAYAI_SOL_FEE_PAYER },
      },
    ],
    extensions: {
      bazaar: {
        discoverable: true,
        info: { input: meta.bazaarInput, output: { type: "json", example: meta.outputExample } },
        schema: {
          $schema: "https://json-schema.org/draft/2020-12/schema",
          type: "object",
          properties: {
            input: meta.inputSchema,
            output: { type: "object", properties: { type: { const: "json" }, example: { type: "object" } } },
          },
          required: ["input"],
        },
      },
    },
  };
}

async function verifyX402(request, routeKey) {
  const rawHeader = request.headers.get("PAYMENT-SIGNATURE") || request.headers.get("X-PAYMENT");
  const paymentRequired = buildPaymentRequired(request.url, routeKey);
  if (!rawHeader) {
    return {
      ok: false,
      response: jsonResponse(paymentRequired, 402, {
        "PAYMENT-REQUIRED": toBase64Utf8(JSON.stringify(paymentRequired)),
      }),
    };
  }
  let paymentPayload;
  try {
    paymentPayload = JSON.parse(fromBase64Utf8(rawHeader));
  } catch {
    return { ok: false, response: jsonResponse({ error: "Invalid base64 JSON in PAYMENT-SIGNATURE header" }, 400) };
  }
  const x402Ver = paymentPayload.x402Version || 2;
  const net = paymentPayload?.accepted?.network || paymentPayload?.network || "";
  const chosenV2 =
    paymentRequired.accepts.find((a) => a.network === net) ||
    (net === "solana" ? paymentRequired.accepts[1] : paymentRequired.accepts[0]);
  const paymentRequirements =
    x402Ver === 1
      ? {
          scheme: chosenV2.scheme,
          network: chosenV2.network === BASE_NETWORK ? "base" : "solana",
          maxAmountRequired: chosenV2.amount,
          resource: request.url,
          description: PAID_ROUTES[routeKey].description,
          mimeType: "application/json",
          payTo: chosenV2.payTo,
          maxTimeoutSeconds: chosenV2.maxTimeoutSeconds,
          asset: chosenV2.asset,
          extra: chosenV2.extra,
        }
      : chosenV2;
  const body = JSON.stringify({ x402Version: x402Ver, paymentPayload, paymentRequirements });

  const vRes = await fetch(`${FACILITATOR_URL}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
  const vData = await vRes.json().catch(() => ({}));
  if (!vRes.ok || !vData.isValid) {
    return {
      ok: false,
      response: jsonResponse(
        { error: "Payment verification failed", reason: vData.invalidReason || vData.error, paymentRequired },
        402,
        { "PAYMENT-REQUIRED": toBase64Utf8(JSON.stringify(paymentRequired)) }
      ),
    };
  }
  return { ok: true, settleBody: body };
}

async function settleX402(settleBody) {
  const sRes = await fetch(`${FACILITATOR_URL}/settle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: settleBody,
  });
  const sData = await sRes.json().catch(() => ({}));
  if (!sRes.ok || sData.success === false) {
    return { ok: false, response: jsonResponse({ error: "Payment settlement failed", details: sData }, 402) };
  }
  return { ok: true, receiptHeader: toBase64Utf8(JSON.stringify(sData)) };
}

function detectChainAndValidateAddress(rawAddress, rawChain) {
  const addr = String(rawAddress || "").trim();
  if (!addr) throw new Error("Missing required parameter: address (0x... EVM contract or base58 Solana mint)");
  const isEvm = /^0x[a-fA-F0-9]{40}$/.test(addr);
  const isSol = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr);
  const ch = String(rawChain || "").trim().toLowerCase();

  if (isEvm) {
    const evmCfg = EVM_CHAINS[ch || "base"];
    if (!evmCfg) {
      throw new Error(`Unsupported EVM chain "${rawChain}". Supported: base, ethereum, bsc, arbitrum, polygon, optimism, avalanche`);
    }
    return { kind: "evm", chainKey: evmCfg.dexId, chainId: evmCfg.id, chainLabel: evmCfg.label, hpSupported: evmCfg.hpSupported, address: addr };
  }
  if (isSol) {
    if (ch && ch !== "solana" && ch !== "sol") {
      throw new Error(`Address looks like a Solana mint, but chain="${rawChain}" was passed.`);
    }
    return { kind: "solana", chainKey: "solana", chainId: "solana", chainLabel: "Solana", hpSupported: false, address: addr };
  }
  throw new Error("Invalid token address format. Expected 0x... (40 hex chars) for EVM or base58 mint (32-44 chars) for Solana.");
}

async function computeTokenVerdict(rawAddress, rawChain) {
  const target = detectChainAndValidateAddress(rawAddress, rawChain);
  const dexUrl = `https://api.dexscreener.com/latest/dex/tokens/${encodeURIComponent(target.address)}`;

  let dexRes, hpRes, rcRes;
  if (target.kind === "evm") {
    const hpUrl = target.hpSupported
      ? `https://api.honeypot.is/v2/IsHoneypot?address=${encodeURIComponent(target.address)}&chainID=${target.chainId}`
      : null;
    [dexRes, hpRes] = await Promise.all([
      fetchJson(dexUrl),
      hpUrl ? fetchJson(hpUrl) : Promise.resolve({ ok: false, data: null }),
    ]);
    rcRes = { ok: false, data: null };
  } else {
    const rcUrl = `https://api.rugcheck.xyz/v1/tokens/${encodeURIComponent(target.address)}/report/summary`;
    [dexRes, rcRes] = await Promise.all([fetchJson(dexUrl), fetchJson(rcUrl)]);
    hpRes = { ok: false, data: null };
  }

  // Parse DexScreener
  const allPairs = Array.isArray(dexRes?.data?.pairs) ? dexRes.data.pairs : [];
  const chainPairs = allPairs.filter((p) => String(p.chainId || "").toLowerCase() === target.chainKey);
  const pairs = chainPairs.length > 0 ? chainPairs : allPairs;
  pairs.sort((a, b) => (num(b?.liquidity?.usd, 0) || 0) - (num(a?.liquidity?.usd, 0) || 0));
  const topPair = pairs[0] || null;

  const dsLiquidityUsd = pairs.reduce((acc, p) => acc + (num(p?.liquidity?.usd, 0) || 0), 0);
  const hpLiquidityUsd = num(hpRes?.data?.pair?.liquidity, 0) || 0;
  const totalLiquidityUsd = Math.max(dsLiquidityUsd, hpLiquidityUsd);
  const totalVol24hUsd = pairs.reduce((acc, p) => acc + (num(p?.volume?.h24, 0) || 0), 0);
  const buys24h = num(topPair?.txns?.h24?.buys, 0) || 0;
  const sells24h = num(topPair?.txns?.h24?.sells, 0) || 0;
  const pairCreatedAt = num(topPair?.pairCreatedAt, null);
  const pairAgeHours = pairCreatedAt ? round((Date.now() - pairCreatedAt) / 3600000, 1) : null;
  const fdvUsd = num(topPair?.fdv, null);
  const liqToFdvPct = fdvUsd && fdvUsd > 0 ? round((totalLiquidityUsd / fdvUsd) * 100, 3) : null;

  const hp = hpRes?.ok && hpRes.data ? hpRes.data : null;
  const rc = rcRes?.ok && rcRes.data ? rcRes.data : null;

  // Deterministic Risk Engine
  let score = 100;
  const redFlags = [];
  const warnings = [];
  const greenFlags = [];

  if (target.kind === "evm" && hp) {
    const isHoneypot = Boolean(hp?.honeypotResult?.isHoneypot);
    const simOk = Boolean(hp?.simulationSuccess);
    const buyTax = round(num(hp?.simulationResult?.buyTax, 0), 2);
    const sellTax = round(num(hp?.simulationResult?.sellTax, 0), 2);
    const transferTax = round(num(hp?.simulationResult?.transferTax, 0), 2);
    const openSource = hp?.contractCode?.openSource;
    const isProxy = Boolean(hp?.contractCode?.isProxy);
    const hpRisk = String(hp?.summary?.risk || "").toLowerCase();

    if (isHoneypot) {
      score -= 80;
      redFlags.push("Honeypot confirmed by live buy/sell simulation (Honeypot.is)");
    } else if (simOk) {
      greenFlags.push("Live EVM buy/sell simulation passed (not a honeypot)");
    } else {
      score -= 20;
      warnings.push("Buy/sell simulation could not complete");
    }

    if (buyTax > 10 || sellTax > 10) {
      score -= 35;
      redFlags.push(`High simulated tax (buy ${buyTax}%, sell ${sellTax}%)`);
    } else if (buyTax > 3 || sellTax > 3 || transferTax > 3) {
      score -= 12;
      warnings.push(`Elevated simulated tax (buy ${buyTax}%, sell ${sellTax}%, transfer ${transferTax}%)`);
    } else if (simOk) {
      greenFlags.push(`Low/zero simulated tax (buy ${buyTax}%, sell ${sellTax}%)`);
    }

    if (openSource === false) {
      score -= 25;
      redFlags.push("Contract source code is not verified/open source");
    } else if (openSource === true) {
      greenFlags.push("Verified open-source smart contract");
    }

    if (isProxy) {
      score -= 8;
      warnings.push("Upgradeable proxy contract");
    }

    if (hpRisk === "high" || hpRisk === "honeypot") {
      score -= 25;
      redFlags.push(`Honeypot.is summary risk: ${hpRisk}`);
    } else if (hpRisk === "medium") {
      score -= 12;
      warnings.push("Honeypot.is summary risk: medium");
    }

    if (Array.isArray(hp?.summary?.flags)) {
      for (const fl of hp.summary.flags.slice(0, 5)) {
        const sev = String(fl.severity || "").toLowerCase();
        const msg = fl.description || fl.flag || "Honeypot.is flag";
        if (sev === "critical" || sev === "high") {
          score -= 18;
          redFlags.push(`Honeypot.is: ${msg}`);
        } else if (sev === "medium" || sev === "warn") {
          score -= 8;
          warnings.push(`Honeypot.is: ${msg}`);
        }
      }
    }
  } else if (target.kind === "solana" && rc) {
    const rcNorm = num(rc.score_normalised, null);
    if (rcNorm !== null) {
      if (rcNorm >= 60) {
        score -= 35;
        redFlags.push(`High Solana RugCheck risk score (${rcNorm}/100)`);
      } else if (rcNorm >= 25) {
        score -= 15;
        warnings.push(`Moderate Solana RugCheck risk score (${rcNorm}/100)`);
      } else if (rcNorm <= 10) {
        greenFlags.push(`Clean Solana RugCheck score (${rcNorm}/100)`);
      }
    }
    if (Array.isArray(rc.risks)) {
      for (const rk of rc.risks.slice(0, 6)) {
        const lvl = String(rk.level || "").toLowerCase();
        const label = rk.name || rk.description || "RugCheck risk";
        if (lvl === "danger" || lvl === "critical") {
          score -= 22;
          redFlags.push(`RugCheck: ${label}`);
        } else if (lvl === "warn" || lvl === "warning") {
          score -= 10;
          warnings.push(`RugCheck: ${label}`);
        }
      }
    }
  }

  // Liquidity & market structure checks
  if (!topPair && hpLiquidityUsd <= 0) {
    score -= 25;
    warnings.push("No active DEX liquidity pairs found on DexScreener");
  } else {
    if (totalLiquidityUsd < 10000) {
      score -= 30;
      redFlags.push(`Critically low DEX liquidity ($${Math.round(totalLiquidityUsd).toLocaleString()})`);
    } else if (totalLiquidityUsd < 100000) {
      score -= 12;
      warnings.push(`Thin DEX liquidity ($${Math.round(totalLiquidityUsd).toLocaleString()})`);
    } else {
      greenFlags.push(`Deep DEX liquidity ($${Math.round(totalLiquidityUsd).toLocaleString()} across ${Math.max(pairs.length, 1)} pools)`);
    }
    if (pairAgeHours !== null && pairAgeHours < 24) {
      score -= 12;
      warnings.push(`Very young liquidity pool (${pairAgeHours}h old)`);
    }
    if (topPair && totalVol24hUsd < 1000) {
      score -= 10;
      warnings.push(`Very low 24h DEX volume ($${Math.round(totalVol24hUsd).toLocaleString()})`);
    }
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const riskLevel = score >= 80 ? "LOW" : score >= 55 ? "MEDIUM" : score >= 30 ? "HIGH" : "CRITICAL";
  const verdict = score >= 75 && redFlags.length === 0 ? "PASS" : score >= 45 && redFlags.length <= 1 ? "CAUTION" : "AVOID";

  const tokenName = topPair?.baseToken?.name || hp?.token?.name || "Unknown Token";
  const tokenSymbol = topPair?.baseToken?.symbol || hp?.token?.symbol || "UNKNOWN";

  return {
    checkedAt: new Date().toISOString(),
    chain: target.chainKey,
    chainLabel: target.chainLabel,
    address: target.address,
    name: tokenName,
    symbol: tokenSymbol,
    safetyScore: score,
    riskLevel,
    verdict,
    redFlags,
    warnings,
    greenFlags,
    market: topPair
      ? {
          priceUsd: num(topPair.priceUsd, null),
          topDex: topPair.dexId,
          topPairAddress: topPair.pairAddress,
          pairCount: pairs.length,
          totalLiquidityUsd: round(totalLiquidityUsd, 2),
          topPairLiquidityUsd: round(Math.max(num(topPair?.liquidity?.usd, 0), hpLiquidityUsd), 2),
          volume24hUsd: round(totalVol24hUsd, 2),
          fdvUsd: round(fdvUsd, 2),
          liquidityToFdvPct: liqToFdvPct,
          priceChangePct: {
            h1: num(topPair?.priceChange?.h1, null),
            h6: num(topPair?.priceChange?.h6, null),
            h24: num(topPair?.priceChange?.h24, null),
          },
          txns24h: {
            buys: buys24h,
            sells: sells24h,
            buyRatioPct: buys24h + sells24h > 0 ? round((buys24h / (buys24h + sells24h)) * 100, 1) : null,
          },
          pairAgeHours,
        }
      : null,
    security: {
      holderCount: num(hp?.token?.totalHolders, null),
      evmSimulation:
        target.kind === "evm" && hp
          ? {
              simulationSuccess: Boolean(hp.simulationSuccess),
              isHoneypot: Boolean(hp?.honeypotResult?.isHoneypot),
              summaryRisk: hp?.summary?.risk || null,
              openSource: hp?.contractCode?.openSource ?? null,
              isProxy: Boolean(hp?.contractCode?.isProxy),
              buyTaxPct: round(num(hp?.simulationResult?.buyTax, 0), 2),
              sellTaxPct: round(num(hp?.simulationResult?.sellTax, 0), 2),
              transferTaxPct: round(num(hp?.simulationResult?.transferTax, 0), 2),
            }
          : null,
      solanaRugCheck:
        target.kind === "solana" && rc
          ? {
              score: num(rc.score, null),
              scoreNormalized: num(rc.score_normalised, null),
              lpLockedPct: num(rc.lpLockedPct, null),
              tokenProgram: rc.tokenProgram || null,
              riskCount: Array.isArray(rc.risks) ? rc.risks.length : 0,
            }
          : null,
    },
    sources: {
      dexScreener: dexRes.ok,
      honeypotIs: Boolean(hp),
      rugCheck: Boolean(rc),
    },
  };
}

async function fetchFearGreed() {
  const fgRes = await fetchJson("https://api.alternative.me/fng/?limit=2");
  const list = fgRes?.data?.data;
  if (!Array.isArray(list) || !list.length) return null;
  const curr = num(list[0]?.value, null);
  const prev = num(list[1]?.value, null);
  return {
    value: curr,
    classification: list[0]?.value_classification || null,
    previousValue: prev,
    delta24h: curr !== null && prev !== null ? curr - prev : null,
  };
}

async function fetchHyperliquidMap() {
  const res = await fetchJson("https://api.hyperliquid.xyz/info", {
    method: "POST",
    body: { type: "metaAndAssetCtxs" },
  });
  const out = {};
  if (res.ok && Array.isArray(res.data) && res.data.length >= 2) {
    const uni = res.data[0]?.universe || [];
    const ctxs = res.data[1] || [];
    for (let i = 0; i < uni.length && i < ctxs.length; i++) {
      const sym = uni[i]?.name;
      if (sym === "BTC" || sym === "ETH" || sym === "SOL") {
        out[sym] = ctxs[i];
      }
    }
  }
  return out;
}

async function computeSingleAssetDerivatives(assetKey, hlMap) {
  const cfg = DERIVATIVES_ASSETS[assetKey];
  const [okxFrRes, okxOiRes, okxTkRes, okxIdxRes, okxMkRes] = await Promise.all([
    fetchJson(`https://www.okx.com/api/v5/public/funding-rate?instId=${encodeURIComponent(cfg.okxSwap)}`),
    fetchJson(`https://www.okx.com/api/v5/public/open-interest?instType=SWAP&instId=${encodeURIComponent(cfg.okxSwap)}`),
    fetchJson(`https://www.okx.com/api/v5/market/ticker?instId=${encodeURIComponent(cfg.okxSwap)}`),
    fetchJson(`https://www.okx.com/api/v5/market/index-tickers?instId=${encodeURIComponent(cfg.okxIndex)}`),
    fetchJson(`https://www.okx.com/api/v5/public/mark-price?instType=SWAP&instId=${encodeURIComponent(cfg.okxSwap)}`),
  ]);

  const fr = okxFrRes?.data?.data?.[0] || null;
  const oi = okxOiRes?.data?.data?.[0] || null;
  const tk = okxTkRes?.data?.data?.[0] || null;
  const idx = okxIdxRes?.data?.data?.[0] || null;
  const mk = okxMkRes?.data?.data?.[0] || null;
  const hl = hlMap?.[cfg.hlCoin] || null;

  const okxLast = num(tk?.last, null);
  const okxOpen24h = num(tk?.open24h, null);
  const okxIndex = num(idx?.idxPx, null);
  const okxMark = num(mk?.markPx, okxLast);
  const okxFund8h = num(fr?.fundingRate, null);
  const okxFundAnnPct = okxFund8h !== null ? round(okxFund8h * 3 * 365 * 100, 2) : null;
  const okxOiUsd = num(oi?.oiUsd, null);
  const okxBasisBps = okxMark && okxIndex ? round(((okxMark - okxIndex) / okxIndex) * 10000, 2) : null;

  // Hyperliquid funding is 1h rate -> * 8 for 8h equivalent, * 24 * 365 * 100 for APR
  const hlMark = num(hl?.markPx, null);
  const hlOracle = num(hl?.oraclePx, null);
  const hlFund1h = num(hl?.funding, null);
  const hlFund8h = hlFund1h !== null ? hlFund1h * 8 : null;
  const hlFundAnnPct = hlFund1h !== null ? round(hlFund1h * 24 * 365 * 100, 2) : null;
  const hlOiBase = num(hl?.openInterest, null);
  const hlOiUsd = hlOiBase !== null && hlMark !== null ? round(hlOiBase * hlMark, 2) : null;
  const hlBasisBps = hlMark && hlOracle ? round(((hlMark - hlOracle) / hlOracle) * 10000, 2) : null;
  const hlVol24hUsd = num(hl?.dayNtlVlm, null);

  const annRates = [okxFundAnnPct, hlFundAnnPct].filter((x) => x !== null);
  const annualizedFundingPct = annRates.length ? round(annRates.reduce((a, b) => a + b, 0) / annRates.length, 2) : null;
  const basisVals = [okxBasisBps, hlBasisBps].filter((x) => x !== null);
  const avgBasisBps = basisVals.length ? round(basisVals.reduce((a, b) => a + b, 0) / basisVals.length, 2) : null;

  const cexDexFundingSpreadAnnPct =
    okxFundAnnPct !== null && hlFundAnnPct !== null ? round(okxFundAnnPct - hlFundAnnPct, 2) : null;
  const cexDexPriceSpreadBps =
    okxMark && hlMark ? round(((okxMark - hlMark) / hlMark) * 10000, 2) : null;
  const combinedOpenInterestUsd =
    okxOiUsd !== null || hlOiUsd !== null ? round((okxOiUsd || 0) + (hlOiUsd || 0), 2) : null;
  const hlPrevDayPx = num(hl?.prevDayPx, null);
  const priceChange24hPct =
    okxLast && okxOpen24h
      ? round(((okxLast - okxOpen24h) / okxOpen24h) * 100, 2)
      : hlMark && hlPrevDayPx
        ? round(((hlMark - hlPrevDayPx) / hlPrevDayPx) * 100, 2)
        : null;

  let positioningRegime = "NEUTRAL";
  let contrarianBias = "NEUTRAL";
  if (annualizedFundingPct !== null) {
    if (annualizedFundingPct >= 30) {
      positioningRegime = "EXTREME_CROWDED_LONG";
      contrarianBias = "BEARISH";
    } else if (annualizedFundingPct >= 14) {
      positioningRegime = "CROWDED_LONG";
      contrarianBias = "SLIGHT_BEARISH";
    } else if (annualizedFundingPct <= -20) {
      positioningRegime = "EXTREME_CROWDED_SHORT";
      contrarianBias = "BULLISH";
    } else if (annualizedFundingPct <= -6) {
      positioningRegime = "CROWDED_SHORT";
      contrarianBias = "SLIGHT_BULLISH";
    }
  }

  return {
    asset: assetKey,
    spotIndexUsd: round(okxIndex || hlOracle || okxLast, 4),
    priceChange24hPct,
    positioningRegime,
    contrarianBias,
    annualizedFundingPct,
    basisBps: avgBasisBps,
    cexDexFundingSpreadAnnPct,
    cexDexPriceSpreadBps,
    combinedOpenInterestUsd,
    venues: {
      okx: fr || tk
        ? {
            instrument: cfg.okxSwap,
            markPrice: okxMark,
            indexPrice: okxIndex,
            basisBps: okxBasisBps,
            funding8hPct: okxFund8h !== null ? round(okxFund8h * 100, 5) : null,
            annualizedFundingPct: okxFundAnnPct,
            openInterestUsd: round(okxOiUsd, 2),
          }
        : null,
      hyperliquid: hl
        ? {
            coin: cfg.hlCoin,
            markPrice: hlMark,
            oraclePrice: hlOracle,
            basisBps: hlBasisBps,
            funding1hPct: hlFund1h !== null ? round(hlFund1h * 100, 5) : null,
            funding8hEquivPct: hlFund8h !== null ? round(hlFund8h * 100, 5) : null,
            annualizedFundingPct: hlFundAnnPct,
            openInterestUsd: hlOiUsd,
            volume24hUsd: round(hlVol24hUsd, 2),
          }
        : null,
    },
  };
}

async function computeDerivativesPulse(rawAsset) {
  const key = String(rawAsset || "BTC").trim().toUpperCase();
  if (key !== "ALL" && !DERIVATIVES_ASSETS[key]) {
    throw new Error(`Unsupported asset "${rawAsset}". Supported: BTC, ETH, SOL, ALL`);
  }
  const [hlMap, fearGreed] = await Promise.all([fetchHyperliquidMap(), fetchFearGreed()]);
  if (key === "ALL") {
    const [btc, eth, sol] = await Promise.all([
      computeSingleAssetDerivatives("BTC", hlMap),
      computeSingleAssetDerivatives("ETH", hlMap),
      computeSingleAssetDerivatives("SOL", hlMap),
    ]);
    return {
      checkedAt: new Date().toISOString(),
      asset: "ALL",
      fearAndGreed: fearGreed,
      assets: { BTC: btc, ETH: eth, SOL: sol },
    };
  }
  const pulse = await computeSingleAssetDerivatives(key, hlMap);
  return {
    checkedAt: new Date().toISOString(),
    ...pulse,
    fearAndGreed: fearGreed,
  };
}

async function computeDefiMacro(rawChain) {
  const focus = String(rawChain || "ALL").trim();
  const [chainsRes, btcRes, ethRes, solRes, fearGreed] = await Promise.all([
    fetchJson("https://api.llama.fi/v2/chains"),
    fetchJson("https://www.okx.com/api/v5/market/index-tickers?instId=BTC-USD"),
    fetchJson("https://www.okx.com/api/v5/market/index-tickers?instId=ETH-USD"),
    fetchJson("https://www.okx.com/api/v5/market/index-tickers?instId=SOL-USD"),
    fetchFearGreed(),
  ]);

  const rawChains = Array.isArray(chainsRes?.data) ? chainsRes.data : [];
  const validChains = rawChains
    .filter((c) => num(c.tvl, 0) > 0)
    .sort((a, b) => num(b.tvl, 0) - num(a.tvl, 0));
  const totalDefiTvlUsd = validChains.reduce((s, c) => s + num(c.tvl, 0), 0);

  const topChains = validChains.slice(0, 15).map((c, idx) => ({
    rank: idx + 1,
    name: c.name,
    tokenSymbol: c.tokenSymbol || null,
    tvlUsd: round(num(c.tvl, 0), 2),
    dominancePct: totalDefiTvlUsd > 0 ? round((num(c.tvl, 0) / totalDefiTvlUsd) * 100, 2) : null,
  }));

  let focusChain = null;
  if (focus && focus.toUpperCase() !== "ALL") {
    const idx = validChains.findIndex((c) => String(c.name || "").toLowerCase() === focus.toLowerCase());
    if (idx >= 0) {
      const c = validChains[idx];
      focusChain = {
        rank: idx + 1,
        name: c.name,
        tokenSymbol: c.tokenSymbol || null,
        tvlUsd: round(num(c.tvl, 0), 2),
        dominancePct: totalDefiTvlUsd > 0 ? round((num(c.tvl, 0) / totalDefiTvlUsd) * 100, 2) : null,
      };
    } else {
      focusChain = { name: focus, found: false };
    }
  }

  return {
    checkedAt: new Date().toISOString(),
    totalDefiTvlUsd: round(totalDefiTvlUsd, 2),
    activeChainCount: validChains.length,
    focusChain,
    topChains,
    majorSpotPricesUsd: {
      BTC: round(num(btcRes?.data?.data?.[0]?.idxPx, null), 2),
      ETH: round(num(ethRes?.data?.data?.[0]?.idxPx, null), 2),
      SOL: round(num(solRes?.data?.data?.[0]?.idxPx, null), 2),
    },
    fearAndGreed: fearGreed,
    sources: { defillama: chainsRes.ok, okxIndex: btcRes.ok, alternativeMe: Boolean(fearGreed) },
  };
}

function renderHtml(origin) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>ChainPulse — Crypto Token Risk Verdict &amp; CEX/DEX Derivatives x402 API + MCP</title>
  <style>
    :root { --bg:#090d16; --card:#111827; --border:#1f2937; --fg:#f3f4f6; --muted:#9ca3af; --accent:#38bdf8; --ok:#4ade80; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--fg); line-height:1.55; }
    .wrap { max-width:920px; margin:0 auto; padding:2rem 1.25rem 4rem; }
    h1 { font-size:2rem; margin:0 0 .4rem; background:linear-gradient(90deg,#38bdf8,#818cf8); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:14px; padding:1.25rem; margin-top:1rem; }
    .muted { color:var(--muted); font-size:.92rem; }
    code, pre { font-family:ui-monospace,Consolas,monospace; font-size:.86rem; background:#0b1220; border:1px solid var(--border); border-radius:8px; }
    code { padding:.12rem .35rem; }
    pre { padding:.85rem; overflow:auto; }
    table { width:100%; border-collapse:collapse; margin-top:.6rem; font-size:.92rem; }
    th, td { text-align:left; padding:.55rem .5rem; border-bottom:1px solid var(--border); }
    .pill { display:inline-block; padding:.15rem .55rem; border-radius:999px; font-size:.78rem; background:#0c2d48; color:#7dd3fc; margin-right:.4rem; }
    a { color:var(--accent); text-decoration:none; }
    a:hover { text-decoration:underline; }
  </style>
</head>
<body>
  <div class="wrap">
    <div>
      <span class="pill">x402 v2 · Base + Solana USDC</span>
      <span class="pill">Streamable HTTP MCP</span>
      <span class="pill">v${VERSION}</span>
    </div>
    <h1>ChainPulse — Crypto Token Risk &amp; CEX/DEX Derivatives Edge API</h1>
    <p class="muted">Zero-API-key, pay-per-request trading intelligence for autonomous AI agents: multi-source token rug/honeypot verdicts, cross-venue OKX vs Hyperliquid funding &amp; basis positioning, and DeFi macro TVL dominance.</p>

    <div class="card">
      <h2 style="margin-top:0">x402 Paid Endpoints ($0.01 USDC · Base &amp; Solana)</h2>
      <table>
        <thead><tr><th>Route</th><th>Price</th><th>What It Synthesizes</th></tr></thead>
        <tbody>
          <tr><td><code>GET /api/v1/token-verdict?chain=base&amp;address=0x...</code></td><td>$0.01</td><td>DexScreener liquidity/volume/buy-sell ratio + Honeypot.is live EVM simulation + Solana RugCheck -&gt; 0-100 score &amp; PASS/CAUTION/AVOID verdict</td></tr>
          <tr><td><code>GET /api/v1/derivatives-pulse?asset=BTC</code></td><td>$0.01</td><td>OKX (CEX) vs Hyperliquid (Perp DEX) live funding APR, basis bps, spread, combined OI &amp; Fear/Greed -&gt; crowding &amp; contrarian regime</td></tr>
          <tr><td><code>GET /api/v1/defi-macro?chain=Base</code></td><td>$0.01</td><td>DefiLlama multi-chain TVL dominance rankings + focus chain + live BTC/ETH/SOL spot &amp; sentiment</td></tr>
        </tbody>
      </table>
      <p class="muted" style="margin-bottom:0">Free live demo: <a href="${origin}/api/free/pulse">${origin}/api/free/pulse</a> · Discovery: <a href="${origin}/.well-known/x402">/.well-known/x402</a> · <a href="${origin}/openapi.json">/openapi.json</a> · <a href="${origin}/mcp.json">/mcp.json</a></p>
    </div>

    <div class="card">
      <h2 style="margin-top:0">MCP Endpoint (Streamable HTTP)</h2>
      <pre>{
  "mcpServers": {
    "chainpulse": {
      "type": "streamable-http",
      "url": "${origin}/mcp"
    }
  }
}</pre>
      <p class="muted" style="margin-bottom:0">Built by <a href="https://clytjpgemini.github.io/">Hakimi Edge</a> · PayTo Base: <code>${PAY_TO_EVM}</code> · Solana: <code>${PAY_TO_SOL}</code></p>
    </div>
  </div>
</body>
</html>`;
}

const MCP_TOOLS = [
  {
    name: "chainpulse_token_verdict",
    title: "Crypto Token Risk Verdict",
    description:
      "Evaluate any EVM (Base, Ethereum, BSC, Arbitrum, Polygon, Optimism, Avalanche) or Solana token address by synthesizing DexScreener liquidity/volume/buy-sell activity with live EVM Honeypot.is buy/sell simulation and Solana RugCheck into a 0-100 safety score and PASS/CAUTION/AVOID verdict.",
    inputSchema: {
      type: "object",
      properties: {
        address: { type: "string", description: "Token contract address (0x... for EVM or base58 mint for Solana)" },
        chain: { type: "string", description: "Optional chain name: base, solana, ethereum, bsc, arbitrum, polygon" },
      },
      required: ["address"],
      additionalProperties: false,
    },
    annotations: { title: "Crypto Token Risk Verdict", readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
  {
    name: "chainpulse_derivatives_pulse",
    title: "CEX vs DEX Derivatives Positioning Pulse",
    description:
      "Fetch live cross-venue OKX (CEX) vs Hyperliquid (On-Chain Perp DEX) BTC, ETH, or SOL perpetual funding rates, annualized funding APR, mark-index basis bps, CEX/DEX spread, combined open interest, Fear & Greed sentiment, and crowding/contrarian regime.",
    inputSchema: {
      type: "object",
      properties: {
        asset: { type: "string", enum: ["BTC", "ETH", "SOL", "ALL"], description: "Asset symbol: BTC, ETH, SOL, or ALL" },
      },
      required: ["asset"],
      additionalProperties: false,
    },
    annotations: { title: "CEX vs DEX Derivatives Positioning Pulse", readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
  {
    name: "chainpulse_defi_macro",
    title: "DeFi Macro TVL & Sentiment Snapshot",
    description:
      "Fetch live global multi-chain DeFi TVL rankings and dominance percentages from DefiLlama alongside focus-chain stats, live BTC/ETH/SOL spot index prices, and Fear & Greed index.",
    inputSchema: {
      type: "object",
      properties: {
        chain: { type: "string", description: "Focus chain name (e.g. Base, Solana, Ethereum, Arbitrum, or ALL)" },
      },
      additionalProperties: false,
    },
    annotations: { title: "DeFi Macro TVL & Sentiment Snapshot", readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
];

async function handleMcp(request, origin) {
  let msg;
  try {
    msg = await request.json();
  } catch {
    return jsonResponse({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  }
  const id = msg.id ?? null;
  const method = msg.method || "";
  if (method === "initialize") {
    const reqVer = msg.params?.protocolVersion;
    const supported = ["2025-03-26", "2025-06-18", "2025-11-25"];
    const protocolVersion = supported.includes(reqVer) ? reqVer : "2025-03-26";
    return jsonResponse({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: {
          name: "chainpulse-x402",
          title: "ChainPulse — Token Risk Verdict, Derivatives & DeFi Macro Signals",
          version: VERSION,
          websiteUrl: `${origin}/`,
          icons: [{ src: `${origin}/icon.svg`, mimeType: "image/svg+xml", sizes: ["any"] }],
        },
        instructions:
          "Use chainpulse_token_verdict to screen Base/Solana/EVM token contracts for honeypot, rug-pull, and liquidity risks; chainpulse_derivatives_pulse for live OKX vs Hyperliquid BTC/ETH/SOL funding, basis, and crowding regimes; or chainpulse_defi_macro for multi-chain DeFi TVL dominance.",
      },
    });
  }
  if (method === "notifications/initialized") {
    if (msg.id === undefined) return new Response(null, { status: 202, headers: corsHeaders() });
    return jsonResponse({ jsonrpc: "2.0", id, result: {} });
  }
  if (method === "ping") return jsonResponse({ jsonrpc: "2.0", id, result: {} });
  if (method === "tools/list") return jsonResponse({ jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } });
  if (method === "tools/call") {
    const name = msg.params?.name;
    const args = msg.params?.arguments || {};
    let payload;
    if (name === "chainpulse_token_verdict") {
      payload = await computeTokenVerdict(args.address || args.token || args.mint, args.chain);
    } else if (name === "chainpulse_derivatives_pulse") {
      payload = await computeDerivativesPulse(args.asset || "BTC");
    } else if (name === "chainpulse_defi_macro") {
      payload = await computeDefiMacro(args.chain || "ALL");
    } else {
      return jsonResponse({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } }, 404);
    }
    return jsonResponse({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }] } });
  }
  return jsonResponse({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } }, 404);
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders() });
    const url = new URL(request.url);
    const path = url.pathname;
    const origin = url.origin;

    try {
      if (path === "/" || path === "") {
        return new Response(renderHtml(origin), {
          status: 200,
          headers: corsHeaders({ "Content-Type": "text/html; charset=utf-8" }),
        });
      }
      if (path === "/health") {
        return jsonResponse({ status: "ok", service: "chainpulse", version: VERSION, timestamp: new Date().toISOString() });
      }
      if (path === "/icon.svg") {
        return new Response(ICON_SVG, {
          status: 200,
          headers: corsHeaders({ "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=86400" }),
        });
      }
      if (path === "/mcp.json" || path === "/.well-known/mcp.json") {
        return jsonResponse({
          name: "chainpulse-x402",
          title: "ChainPulse — Token Risk Verdict, Derivatives & DeFi Macro Signals",
          version: VERSION,
          icon: `${origin}/icon.svg`,
          transport: "streamable-http",
          endpoint: `${origin}/mcp`,
          tools: MCP_TOOLS,
        });
      }
      if (path === "/mcp") {
        if (request.method === "POST") return await handleMcp(request, origin);
        return new Response(null, { status: 405, headers: corsHeaders({ Allow: "POST, OPTIONS" }) });
      }
      if (path === "/.well-known/x402" || path === "/.well-known/x402.json") {
        return jsonResponse({
          name: "ChainPulse — Crypto Token Risk, CEX/DEX Derivatives & DeFi Macro x402 API",
          version: VERSION,
          x402Version: 2,
          facilitator: FACILITATOR_URL,
          mcpEndpoint: `${origin}/mcp`,
          payTo: { base: PAY_TO_EVM, solana: PAY_TO_SOL },
          networks: [BASE_NETWORK, SOL_NETWORK],
          resources: Object.entries(PAID_ROUTES).map(([p, r]) => `${r.method} ${origin}${p}`),
          endpoints: Object.entries(PAID_ROUTES).map(([p, r]) => ({
            url: `${origin}${p}`,
            method: r.method,
            priceUsd: r.priceUsd,
            amountAtomicUsdc: r.amount,
            description: r.description,
            input: r.bazaarInput,
          })),
        });
      }
      if (path === "/openapi.json") {
        return jsonResponse({
          openapi: "3.1.0",
          info: {
            title: "ChainPulse — Crypto Token Risk, CEX/DEX Derivatives & DeFi Macro x402 API",
            version: VERSION,
            description:
              "Multi-source token rug/honeypot risk verdicts, cross-venue OKX vs Hyperliquid BTC/ETH/SOL perpetual derivatives positioning signals, and DeFi multi-chain TVL dominance via x402 USDC on Base and Solana.",
          },
          servers: [{ url: origin }],
          paths: {
            "/api/v1/token-verdict": {
              get: {
                summary: "Token safety verdict & risk score ($0.01 USDC via x402)",
                parameters: [
                  { name: "address", in: "query", required: true, schema: { type: "string" } },
                  { name: "chain", in: "query", required: false, schema: { type: "string" } },
                ],
                responses: { "200": { description: "Token verdict JSON" }, "402": { description: "x402 Payment Required" } },
              },
            },
            "/api/v1/derivatives-pulse": {
              get: {
                summary: "Cross-venue CEX vs DEX perpetual derivatives positioning pulse ($0.01 USDC via x402)",
                parameters: [{ name: "asset", in: "query", required: true, schema: { type: "string", enum: ["BTC", "ETH", "SOL", "ALL"] } }],
                responses: { "200": { description: "Derivatives pulse JSON" }, "402": { description: "x402 Payment Required" } },
              },
            },
            "/api/v1/defi-macro": {
              get: {
                summary: "Multi-chain DeFi TVL & macro sentiment snapshot ($0.01 USDC via x402)",
                parameters: [{ name: "chain", in: "query", required: false, schema: { type: "string" } }],
                responses: { "200": { description: "DeFi macro JSON" }, "402": { description: "x402 Payment Required" } },
              },
            },
            "/api/free/pulse": {
              get: {
                summary: "Free live BTC OKX vs Hyperliquid derivatives & Fear/Greed demo snapshot",
                responses: { "200": { description: "Free demo JSON" } },
              },
            },
          },
        });
      }
      if (path === "/llms.txt") {
        return new Response(
          [
            `# ChainPulse Crypto Intelligence API (v${VERSION})`,
            `Home: ${origin}/`,
            `MCP Endpoint (Streamable HTTP): ${origin}/mcp`,
            `Free Demo: ${origin}/api/free/pulse`,
            "Paid x402 Endpoints (Base & Solana Mainnet USDC via PayAI Facilitator):",
            `- GET ${origin}/api/v1/token-verdict?chain=base&address=0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 ($0.01 USDC)`,
            `- GET ${origin}/api/v1/derivatives-pulse?asset=BTC ($0.01 USDC)`,
            `- GET ${origin}/api/v1/defi-macro?chain=Base ($0.01 USDC)`,
          ].join("\n"),
          { status: 200, headers: corsHeaders({ "Content-Type": "text/plain; charset=utf-8" }) }
        );
      }
      if (path === "/api/free/pulse") {
        const demo = await computeDerivativesPulse("BTC");
        return jsonResponse({ demo: true, paidEndpoints: Object.keys(PAID_ROUTES).map((p) => `${origin}${p}`), ...demo }, 200, {
          "Cache-Control": "public, max-age=60",
        });
      }
      if (PAID_ROUTES[path]) {
        const gate = await verifyX402(request, path);
        if (!gate.ok) return gate.response;
        let result;
        if (path === "/api/v1/token-verdict") {
          const addr =
            url.searchParams.get("address") ||
            url.searchParams.get("token") ||
            url.searchParams.get("contract") ||
            url.searchParams.get("mint");
          const ch = url.searchParams.get("chain") || url.searchParams.get("network") || "";
          result = await computeTokenVerdict(addr, ch);
        } else if (path === "/api/v1/derivatives-pulse") {
          const asset =
            url.searchParams.get("asset") ||
            url.searchParams.get("symbol") ||
            url.searchParams.get("coin") ||
            url.searchParams.get("ticker") ||
            "BTC";
          result = await computeDerivativesPulse(asset);
        } else if (path === "/api/v1/defi-macro") {
          const ch = url.searchParams.get("chain") || url.searchParams.get("network") || "ALL";
          result = await computeDefiMacro(ch);
        }
        const settled = await settleX402(gate.settleBody);
        if (!settled.ok) return settled.response;
        return jsonResponse(result, 200, {
          "PAYMENT-RESPONSE": settled.receiptHeader,
          "X-PAYMENT-RESPONSE": settled.receiptHeader,
        });
      }
      return jsonResponse({ error: "Not found", home: `${origin}/` }, 404);
    } catch (err) {
      return jsonResponse({ error: err?.message || "Invalid request" }, 400);
    }
  },
};
