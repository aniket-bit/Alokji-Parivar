import { apiClient } from "@/lib/apiClient";

/** Download invoice via API (never exposes S3 URL). */
export async function downloadInvoiceFile(downloadPath: string, filename: string): Promise<void> {
  const res = await apiClient.get(downloadPath, { responseType: "blob" });
  const blob = new Blob([res.data], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
