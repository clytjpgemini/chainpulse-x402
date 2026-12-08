# 📈 ChainPulse — Crypto Token Risk Verdict, CEX/DEX Derivatives & DeFi Macro x402 API + MCP

Zero-API-key, pay-per-request trading intelligence built on Cloudflare Workers for autonomous AI agents via **x402 v2 (Base & Solana Mainnet USDC)** and **Streamable HTTP MCP**.

🌐 **Live Edge API**: https://chainpulse.clytjpgemini.workers.dev  
🆓 **Free Live Demo**: https://chainpulse.clytjpgemini.workers.dev/api/free/pulse  
🔌 **MCP Endpoint**: `https://chainpulse.clytjpgemini.workers.dev/mcp`

## Paid x402 Endpoints (`$0.01 USDC` on Base & Solana)

| Route | Price | Multi-Source Intelligence Synthesized |
| :--- | :---: | :--- |
| `GET /api/v1/token-verdict?chain=base&address=0x...` | `$0.01` | DexScreener liquidity/volume/buy-sell ratio + Honeypot.is live EVM buy/sell simulation + Solana RugCheck -> deterministic `0–100` safety score & `PASS / CAUTION / AVOID` verdict |
| `GET /api/v1/derivatives-pulse?asset=BTC` | `$0.01` | OKX (CEX) vs Hyperliquid (On-Chain Perp DEX) live funding APR, mark-index basis bps, CEX/DEX spread, combined open interest, Fear & Greed -> crowding & contrarian regime (`BTC`, `ETH`, `SOL`, `ALL`) |
| `GET /api/v1/defi-macro?chain=Base` | `$0.01` | DefiLlama multi-chain TVL dominance rankings + focus-chain metrics + live BTC/ETH/SOL spot index & Fear & Greed sentiment |

## Connect via MCP (Streamable HTTP)

```json
{
  "mcpServers": {
    "chainpulse": {
      "type": "streamable-http",
      "url": "https://chainpulse.clytjpgemini.workers.dev/mcp"
    }
  }
}
```

### MCP Tools
- `chainpulse_token_verdict` — Multi-source EVM & Solana token safety/rug-risk verdict
- `chainpulse_derivatives_pulse` — Cross-venue OKX vs Hyperliquid derivatives positioning signal
- `chainpulse_defi_macro` — Global multi-chain DeFi TVL dominance & sentiment snapshot

## Machine Discovery

- `/.well-known/x402` — x402 v2 payment & resources manifest
- `/openapi.json` — OpenAPI 3.1.0 specification
- `/mcp.json` — MCP server discovery card
- `/llms.txt` — LLM / AI agent discovery card
- Hub: [Hakimi Edge Matrix](https://clytjpgemini.github.io/)

License: MIT
