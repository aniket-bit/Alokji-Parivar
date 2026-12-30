import { ExternalStyleRedirect } from "@/components/ExternalStyleRedirect";

/** Legacy `/store` alias — catalog lives at `/shop`. */
export default function StoreRedirectPage() {
  return <ExternalStyleRedirect href="/shop" />;
}
