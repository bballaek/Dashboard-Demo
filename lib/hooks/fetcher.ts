import { demoFetcher } from "@/lib/demo/store";

export const swrDefaults = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  dedupingInterval: 60000,
} as const;

export const fetcher = demoFetcher;
