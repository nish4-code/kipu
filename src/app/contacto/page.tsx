import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Comunicate con el equipo editorial para reportar actualizaciones, correcciones o consultas generales.",
  alternates: { canonical: "/contacto" },
};

export default function ContactPage() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contacto@convocaperu.pe";

  return (
    <div className="max-w-[72ch] space-y-8 px-4 py-10 sm:px-6 lg:px-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Contacto</h1>
        <p className="text-muted-foreground">
          Si detectaste una fecha actualizada, un enlace roto o tienes una consulta editorial,
          escribenos mediante el siguiente formulario o directamente a nuestro correo corporativo.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Enviar un mensaje</CardTitle>
          <CardDescription>
            Correo directo:{" "}
            <a href={`mailto:${contactEmail}`} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
              <Mail className="h-3.5 w-3.5" />
              {contactEmail}
            </a>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ContactForm />
        </CardContent>
      </Card>
    </div>
  );
}
