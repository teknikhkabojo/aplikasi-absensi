import { GAS_URL, API_KEY } from "@/config"

function addApiKey(url) {
  if (!API_KEY) return url
  if (!url) return GAS_URL + "?apiKey=" + API_KEY
  const fullUrl = url.startsWith("http") ? url : GAS_URL + url
  const sep = fullUrl.includes("?") ? "&" : "?"
  return fullUrl + sep + "apiKey=" + API_KEY
}

function injectApiKeyInBody(body) {
  if (!API_KEY || !body) return body
  try {
    if (body instanceof URLSearchParams) {
      const payloadStr = body.get("payload")
      if (payloadStr) {
        const parsed = JSON.parse(payloadStr)
        if (parsed && typeof parsed === "object") {
          parsed.apiKey = API_KEY
          const newParams = new URLSearchParams()
          newParams.set("payload", JSON.stringify(parsed))
          return newParams
        }
      }
      return body
    }
  } catch {
    return body
  }
  return body
}

export async function gasFetch(url, options = {}) {
  const finalUrl = addApiKey(url)
  const { body, ...rest } = options
  const finalBody = injectApiKeyInBody(body)
  return fetch(finalUrl, {
    ...rest,
    ...(finalBody !== undefined ? { body: finalBody } : {}),
  })
}

export { GAS_URL, API_KEY }
