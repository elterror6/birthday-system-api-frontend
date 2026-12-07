import config from "../config.js";

const baseURL = config.baseURL_API || window.location.origin;

async function get(path) {
  const token = sessionStorage.getItem("jwt");
  const response = await fetch(new URL(path, baseURL), {
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const error = new Error(`La API respondió con estado ${response.status}`);
    error.response = { status: response.status, data };
    throw error;
  }

  return { data };
}

export default { get };
