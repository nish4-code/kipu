import type { Metadata } from "next";
import { SavedBoard } from "@/components/saved-board";

export const metadata: Metadata = {
  title: "Ofertas Guardadas y Comparador",
  description:
    "Revisa tus empleos, becas y licitaciones guardadas y comparalas lado a lado antes de postular.",
  robots: { index: false, follow: true },
};

export default function SavedPage() {
  return (
    <div className="w-full">
      <section className="border-b px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-3xl font-extrabold sm:text-5xl">Mis ofertas guardadas</h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Se guardan localmente en tu navegador sin necesidad de crear cuenta. Selecciona 2 o 3
            para compararlas lado a lado.
          </p>
        </div>
      </section>
      <section className="px-4 py-8 sm:px-6 lg:px-10">
        <SavedBoard />
      </section>
    </div>
  );
}
