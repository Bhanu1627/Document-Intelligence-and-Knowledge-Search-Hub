// Dynamically import the ESM-only @openrouter/sdk and export a Promise
module.exports = (async () => {
  const mod = await import('@openrouter/sdk');
  const OpenRouter = mod.OpenRouter || (mod.default && mod.default.OpenRouter) || mod.default;
  return new OpenRouter({ apiKey: process.env.OPENROUTER_API_KEY });
})();
