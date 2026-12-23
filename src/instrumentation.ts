import type { Instrumentation } from "next";

/** Yakalanmayan bütün sunucu hataları. Next.js hatayı günlüğe kendisi yazar, burası yöneticiye haber verir. */
export const onRequestError: Instrumentation.onRequestError = async (error, _request, { routePath, routeType }) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { sendAlert } = await import("@/lib/report-error");
  // Adresin kendisi değil kalıbı: arama kutusuna yazılan ad ya da numara e-postaya düşmesin.
  await sendAlert(error, `${routePath} (${routeType})`);
};
