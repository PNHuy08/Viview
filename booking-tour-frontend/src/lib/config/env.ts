function trimTrailingSlash(value: string) {
  return value.replace(/\/$/, "");
}

export const env = {
  apiBaseUrl: trimTrailingSlash(
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080",
  ),
  useMockApi: process.env.NEXT_PUBLIC_USE_MOCK_API === "true",
};
