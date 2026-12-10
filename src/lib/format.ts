export function formatRupiah(value: number): string {
  return "Rp" + value.toLocaleString("id-ID");
}

export function formatEventDate(isoDate: string): string {
  return new Date(isoDate + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
  });
}

export function describeError(error: unknown, fallback = "Gagal memuat katalog."): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message) return message;
  }
  return fallback;
}
