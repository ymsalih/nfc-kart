/**
 * Bütün yanıtlara eklenen güvenlik başlıkları (next.config.ts).
 * Sayfalar önbellekten geldiği için istek başına nonce üretilemez, bu yüzden Next.js'in satır içi
 * betiklerine izin verilir. Dışarıdan betik, stil ya da çerçeve yüklenemez; form ve istekler yalnızca bize gider.
 */
export function securityHeaders({ isHttps, isDev, isTrial }: { isHttps: boolean; isDev: boolean; isTrial: boolean }): { key: string; value: string }[] {
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    // Paneldeki önizleme kendi sayfamızı çerçevede açar.
    "frame-src 'self'",
    "frame-ancestors 'self'",
    ...(isHttps ? ["upgrade-insecure-requests"] : []),
  ];
  return [
    { key: "Content-Security-Policy", value: policy.join("; ") },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
    // Alt alan adları bilerek dışarıda: orada https olmayan başka bir hizmet olabilir.
    ...(isHttps ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
    ...(isTrial ? [{ key: "X-Robots-Tag", value: "noindex" }] : []),
  ];
}
