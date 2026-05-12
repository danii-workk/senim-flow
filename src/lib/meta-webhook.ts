const metaVerifyToken = process.env.SENIM_META_VERIFY_TOKEN ?? "";

export function isMetaVerifyConfigured() {
  return metaVerifyToken.trim().length >= 8;
}

export function verifyMetaWebhookRequest(url: string) {
  const requestUrl = new URL(url);
  const mode = requestUrl.searchParams.get("hub.mode");
  const verifyToken = requestUrl.searchParams.get("hub.verify_token");
  const challenge = requestUrl.searchParams.get("hub.challenge");

  const isValid =
    mode === "subscribe" &&
    Boolean(challenge) &&
    isMetaVerifyConfigured() &&
    verifyToken === metaVerifyToken;

  return {
    isValid,
    challenge,
  };
}
