"use client";

import * as React from "react";
import { ImagePlus, LayoutTemplate, Plus, Printer, RotateCcw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type TemplateId = "clasico" | "cas" | "moderno" | "compacto";

interface CvExperience {
  id: number;
  role: string;
  company: string;
  period: string;
  summary: string;
}

interface CvEducation {
  id: number;
  degree: string;
  institution: string;
  year: string;
}

interface CvState {
  template: TemplateId;
  accent: string;
  photoUrl: string;
  fullName: string;
  headline: string;
  dni: string;
  phone: string;
  email: string;
  city: string;
  linkedin: string;
  profile: string;
  skills: string;
  languages: string;
  courses: string;
  experiences: CvExperience[];
  educations: CvEducation[];
}

const STORAGE_KEY = "kipu_cv_draft_v2";

const TEMPLATES: { id: TemplateId; name: string; desc: string }[] = [
  { id: "clasico", name: "Clasico ATS", desc: "Ideal para Empleos Peru y empresas" },
  { id: "cas", name: "Formato CAS", desc: "Estructurado para convocatorias SERVIR" },
  { id: "moderno", name: "Moderno 2 Col", desc: "Barra lateral limpia y visual" },
  { id: "compacto", name: "Compacto 1 Pag", desc: "Maximo contenido en una hoja A4" },
];

const ACCENTS = [
  { name: "Negro", hex: "#1c1917" },
  { name: "Azul marino", hex: "#1e3a5f" },
  { name: "Rojo Peru", hex: "#b91c1c" },
  { name: "Verde bosque", hex: "#14532d" },
  { name: "Pizarra", hex: "#334155" },
];

const DEFAULT_CV: CvState = {
  template: "clasico",
  accent: "#1e3a5f",
  photoUrl: "",
  fullName: "Nombre y Apellidos",
  headline: "Profesional en Administracion / Ingenieria",
  dni: "00000000",
  phone: "+51 999 999 999",
  email: "correo@ejemplo.com",
  city: "Lima, Peru",
  linkedin: "",
  profile:
    "Profesional con experiencia en gestion administrativa y atencion ciudadana en el sector publico y privado, orientado a resultados y cumplimiento de metas.",
  skills:
    "Gestion publica, Ofimatica avanzada (Excel, Word), SIGA / SIAF basico, Redaccion de informes",
  languages: "Espanol (Nativo), Ingles (Intermedio)",
  courses:
    "Diplomado en Gestion Publica (120 horas) - 2025\nCurso de Contrataciones del Estado (90 horas) - 2024",
  experiences: [
    {
      id: 1,
      role: "Asistente Administrativo",
      company: "Entidad Publica / Empresa S.A.C.",
      period: "Marzo 2024 - Actualidad",
      summary:
        "Seguimiento de expedientes, elaboracion de informes tecnicos, control documentario y coordinacion con areas usuarias.",
    },
  ],
  educations: [
    {
      id: 1,
      degree: "Bachiller / Titulado en Administracion",
      institution: "Universidad Nacional",
      year: "Egreso: Diciembre 2022",
    },
  ],
};

function parseLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseCommaList(text: string): string[] {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function CvPreview({ cv }: { cv: CvState }) {
  const courseList = parseLines(cv.courses);
  const skillList = parseCommaList(cv.skills);
  const contactItems = [
    cv.dni ? `DNI: ${cv.dni}` : "",
    cv.city,
    cv.phone,
    cv.email,
    cv.linkedin,
  ].filter(Boolean);

  if (cv.template === "moderno") {
    return (
      <div className="grid min-h-[26cm] grid-cols-1 overflow-hidden rounded-2xl border bg-white text-stone-900 shadow-sm sm:grid-cols-[34%_66%] print:grid-cols-[34%_66%] print:rounded-none print:border-0 print:shadow-none">
        <aside
          className="space-y-5 p-6 text-white"
          style={{ backgroundColor: cv.accent }}
        >
          {cv.photoUrl && (
            <img
              src={cv.photoUrl}
              alt={cv.fullName}
              className="h-24 w-24 rounded-full border-2 border-white/40 object-cover"
            />
          )}
          <div>
            <h2 className="text-xl font-extrabold leading-tight">
              {cv.fullName || "Nombre y Apellidos"}
            </h2>
            <p className="mt-1 text-xs font-medium text-white/80">{cv.headline}</p>
          </div>

          <div className="space-y-1.5 border-t border-white/20 pt-4 text-xs text-white/90">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-white/65">
              Contacto
            </h3>
            {contactItems.map((item, i) => (
              <p key={i} className="break-words">
                {item}
              </p>
            ))}
          </div>

          {skillList.length > 0 && (
            <div className="space-y-2 border-t border-white/20 pt-4">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                Habilidades
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {skillList.map((skill, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {cv.languages.trim() && (
            <div className="space-y-1.5 border-t border-white/20 pt-4 text-xs text-white/90">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                Idiomas
              </h3>
              <p>{cv.languages}</p>
            </div>
          )}
        </aside>

        <div className="space-y-5 p-6 sm:p-8">
          {cv.profile && (
            <section>
              <h3
                className="border-b pb-1 text-xs font-extrabold uppercase tracking-wider"
                style={{ color: cv.accent, borderColor: `${cv.accent}33` }}
              >
                Perfil Profesional
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-stone-700">{cv.profile}</p>
            </section>
          )}

          {cv.experiences.length > 0 && (
            <section>
              <h3
                className="border-b pb-1 text-xs font-extrabold uppercase tracking-wider"
                style={{ color: cv.accent, borderColor: `${cv.accent}33` }}
              >
                Experiencia Laboral
              </h3>
              <div className="mt-3 space-y-3.5">
                {cv.experiences.map((exp) => (
                  <div key={exp.id} className="border-l-2 pl-3" style={{ borderColor: cv.accent }}>
                    <div className="flex flex-wrap items-baseline justify-between gap-1">
                      <p className="text-sm font-bold text-stone-950">{exp.role}</p>
                      <span className="text-[11px] font-medium text-stone-500">{exp.period}</span>
                    </div>
                    {exp.company && (
                      <p className="text-xs font-semibold text-stone-600">{exp.company}</p>
                    )}
                    {exp.summary && (
                      <p className="mt-1 text-xs leading-relaxed text-stone-700">{exp.summary}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {cv.educations.length > 0 && (
            <section>
              <h3
                className="border-b pb-1 text-xs font-extrabold uppercase tracking-wider"
                style={{ color: cv.accent, borderColor: `${cv.accent}33` }}
              >
                Formacion Academica
              </h3>
              <div className="mt-2.5 space-y-2">
                {cv.educations.map((edu) => (
                  <div key={edu.id} className="flex flex-wrap justify-between gap-1 text-xs">
                    <p>
                      <span className="font-bold text-stone-950">{edu.degree}</span>
                      {edu.institution ? ` - ${edu.institution}` : ""}
                    </p>
                    <span className="text-stone-500">{edu.year}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {courseList.length > 0 && (
            <section>
              <h3
                className="border-b pb-1 text-xs font-extrabold uppercase tracking-wider"
                style={{ color: cv.accent, borderColor: `${cv.accent}33` }}
              >
                Cursos y Especializaciones
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-stone-700">
                {courseList.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    );
  }

  if (cv.template === "cas") {
    return (
      <div className="rounded-2xl border bg-white p-6 text-stone-900 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <div
          className="flex items-center justify-between gap-4 border-b-2 pb-4"
          style={{ borderColor: cv.accent }}
        >
          <div>
            <p
              className="text-[11px] font-extrabold uppercase tracking-widest"
              style={{ color: cv.accent }}
            >
              Curriculum Vitae - Formato Sector Publico / CAS
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-stone-950">
              {cv.fullName || "Nombre y Apellidos"}
            </h2>
            <p className="text-sm font-semibold text-stone-700">{cv.headline}</p>
          </div>
          {cv.photoUrl && (
            <img
              src={cv.photoUrl}
              alt={cv.fullName}
              className="h-20 w-20 shrink-0 rounded-lg border object-cover"
            />
          )}
        </div>

        <table className="mt-4 w-full border-collapse border border-stone-300 text-xs">
          <tbody>
            <tr className="border-b border-stone-300">
              <td className="w-1/4 bg-stone-100 p-2 font-bold">DNI</td>
              <td className="w-1/4 p-2">{cv.dni || "-"}</td>
              <td className="w-1/4 bg-stone-100 p-2 font-bold">Ciudad</td>
              <td className="w-1/4 p-2">{cv.city || "-"}</td>
            </tr>
            <tr>
              <td className="bg-stone-100 p-2 font-bold">Telefono</td>
              <td className="p-2">{cv.phone || "-"}</td>
              <td className="bg-stone-100 p-2 font-bold">Correo</td>
              <td className="break-all p-2">{cv.email || "-"}</td>
            </tr>
          </tbody>
        </table>

        {cv.profile && (
          <section className="mt-5">
            <h3
              className="px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white"
              style={{ backgroundColor: cv.accent }}
            >
              1. Resumen Profesional
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-800">{cv.profile}</p>
          </section>
        )}

        {cv.educations.length > 0 && (
          <section className="mt-5">
            <h3
              className="px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white"
              style={{ backgroundColor: cv.accent }}
            >
              2. Formacion Academica (Acreditar con constancia de egreso / titulo)
            </h3>
            <table className="mt-2 w-full border-collapse border border-stone-300 text-xs">
              <thead>
                <tr className="bg-stone-100 text-left">
                  <th className="border border-stone-300 p-2">Grado / Titulo</th>
                  <th className="border border-stone-300 p-2">Institucion</th>
                  <th className="border border-stone-300 p-2">Fecha / Egreso</th>
                </tr>
              </thead>
              <tbody>
                {cv.educations.map((edu) => (
                  <tr key={edu.id}>
                    <td className="border border-stone-300 p-2 font-semibold">{edu.degree}</td>
                    <td className="border border-stone-300 p-2">{edu.institution}</td>
                    <td className="border border-stone-300 p-2">{edu.year}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {cv.experiences.length > 0 && (
          <section className="mt-5">
            <h3
              className="px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white"
              style={{ backgroundColor: cv.accent }}
            >
              3. Experiencia Laboral General y Especifica
            </h3>
            <div className="mt-2.5 space-y-3">
              {cv.experiences.map((exp) => (
                <div key={exp.id} className="border border-stone-300 p-3 text-xs">
                  <div className="flex flex-wrap justify-between gap-2 font-bold text-stone-950">
                    <span>
                      {exp.role} {exp.company ? `| ${exp.company}` : ""}
                    </span>
                    <span className="text-stone-600">{exp.period}</span>
                  </div>
                  {exp.summary && (
                    <p className="mt-1 leading-relaxed text-stone-700">{exp.summary}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {courseList.length > 0 && (
          <section className="mt-5">
            <h3
              className="px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white"
              style={{ backgroundColor: cv.accent }}
            >
              4. Cursos y Programas de Especializacion
            </h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-stone-800">
              {courseList.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>
        )}

        {(cv.skills.trim() || cv.languages.trim()) && (
          <section className="mt-5">
            <h3
              className="px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white"
              style={{ backgroundColor: cv.accent }}
            >
              5. Conocimientos Tecnicos e Idiomas
            </h3>
            <div className="mt-2 space-y-1 text-xs text-stone-800">
              {cv.skills.trim() && (
                <p>
                  <span className="font-bold">Herramientas: </span>
                  {cv.skills}
                </p>
              )}
              {cv.languages.trim() && (
                <p>
                  <span className="font-bold">Idiomas: </span>
                  {cv.languages}
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (cv.template === "compacto") {
    return (
      <div className="overflow-hidden rounded-2xl border bg-white text-stone-900 shadow-sm print:rounded-none print:border-0 print:shadow-none">
        <div className="h-2.5 w-full" style={{ backgroundColor: cv.accent }} />
        <div className="space-y-4 p-6 sm:p-7 print:p-2">
          <header className="flex items-start justify-between gap-4 border-b pb-3">
            <div>
              <h2 className="text-xl font-extrabold text-stone-950">
                {cv.fullName || "Nombre y Apellidos"}
              </h2>
              <p className="text-xs font-bold" style={{ color: cv.accent }}>
                {cv.headline}
              </p>
              <p className="mt-1 text-[11px] text-stone-600">{contactItems.join(" | ")}</p>
            </div>
            {cv.photoUrl && (
              <img
                src={cv.photoUrl}
                alt={cv.fullName}
                className="h-16 w-16 shrink-0 rounded-full object-cover"
              />
            )}
          </header>

          {cv.profile && <p className="text-xs leading-relaxed text-stone-700">{cv.profile}</p>}

          <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr] print:grid-cols-[1.4fr_1fr]">
            <div className="space-y-4">
              {cv.experiences.length > 0 && (
                <section>
                  <h3
                    className="text-[11px] font-extrabold uppercase tracking-wider"
                    style={{ color: cv.accent }}
                  >
                    Experiencia
                  </h3>
                  <div className="mt-1.5 space-y-2.5">
                    {cv.experiences.map((exp) => (
                      <div key={exp.id}>
                        <p className="text-xs font-bold text-stone-950">
                          {exp.role} {exp.company ? `- ${exp.company}` : ""}
                        </p>
                        <p className="text-[11px] text-stone-500">{exp.period}</p>
                        {exp.summary && (
                          <p className="mt-0.5 text-[11px] leading-snug text-stone-700">
                            {exp.summary}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {courseList.length > 0 && (
                <section>
                  <h3
                    className="text-[11px] font-extrabold uppercase tracking-wider"
                    style={{ color: cv.accent }}
                  >
                    Cursos y Certificaciones
                  </h3>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-stone-700">
                    {courseList.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <div className="space-y-4 border-t pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0 print:border-l print:border-t-0 print:pl-4 print:pt-0">
              {cv.educations.length > 0 && (
                <section>
                  <h3
                    className="text-[11px] font-extrabold uppercase tracking-wider"
                    style={{ color: cv.accent }}
                  >
                    Educacion
                  </h3>
                  <div className="mt-1.5 space-y-2 text-[11px]">
                    {cv.educations.map((edu) => (
                      <div key={edu.id}>
                        <p className="font-bold text-stone-950">{edu.degree}</p>
                        <p className="text-stone-700">{edu.institution}</p>
                        <p className="text-stone-500">{edu.year}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {skillList.length > 0 && (
                <section>
                  <h3
                    className="text-[11px] font-extrabold uppercase tracking-wider"
                    style={{ color: cv.accent }}
                  >
                    Habilidades
                  </h3>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {skillList.map((skill, i) => (
                      <span
                        key={i}
                        className="rounded border border-stone-300 px-1.5 py-0.5 text-[10px] font-medium text-stone-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {cv.languages.trim() && (
                <section>
                  <h3
                    className="text-[11px] font-extrabold uppercase tracking-wider"
                    style={{ color: cv.accent }}
                  >
                    Idiomas
                  </h3>
                  <p className="mt-1 text-[11px] text-stone-700">{cv.languages}</p>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border bg-white p-6 text-stone-900 shadow-sm sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
      <header
        className="flex items-start justify-between gap-4 border-b-2 pb-4"
        style={{ borderColor: cv.accent }}
      >
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-stone-950">
            {cv.fullName || "Nombre y Apellidos"}
          </h2>
          <p className="mt-0.5 text-sm font-semibold" style={{ color: cv.accent }}>
            {cv.headline}
          </p>
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-600">
            {contactItems.map((item, i) => (
              <span key={i}>{item}</span>
            ))}
          </p>
        </div>
        {cv.photoUrl && (
          <img
            src={cv.photoUrl}
            alt={cv.fullName}
            className="h-20 w-20 shrink-0 rounded-xl border object-cover"
          />
        )}
      </header>

      {cv.profile && (
        <section className="mt-5">
          <h3
            className="text-xs font-extrabold uppercase tracking-wider"
            style={{ color: cv.accent }}
          >
            Perfil Profesional
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-800">{cv.profile}</p>
        </section>
      )}

      {cv.experiences.length > 0 && (
        <section className="mt-5">
          <h3
            className="text-xs font-extrabold uppercase tracking-wider"
            style={{ color: cv.accent }}
          >
            Experiencia Laboral
          </h3>
          <div className="mt-2 space-y-3">
            {cv.experiences.map((exp) => (
              <div key={exp.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-bold text-stone-950">
                    {exp.role} {exp.company ? `- ${exp.company}` : ""}
                  </p>
                  <span className="text-xs font-medium text-stone-500">{exp.period}</span>
                </div>
                {exp.summary && (
                  <p className="mt-1 text-xs leading-relaxed text-stone-700">{exp.summary}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {cv.educations.length > 0 && (
        <section className="mt-5">
          <h3
            className="text-xs font-extrabold uppercase tracking-wider"
            style={{ color: cv.accent }}
          >
            Formacion Academica
          </h3>
          <div className="mt-2 space-y-2">
            {cv.educations.map((edu) => (
              <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-bold text-stone-900">
                  {edu.degree}{" "}
                  <span className="font-normal text-stone-700">
                    {edu.institution ? `| ${edu.institution}` : ""}
                  </span>
                </p>
                <span className="text-xs text-stone-500">{edu.year}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {courseList.length > 0 && (
        <section className="mt-5">
          <h3
            className="text-xs font-extrabold uppercase tracking-wider"
            style={{ color: cv.accent }}
          >
            Cursos y Especializaciones
          </h3>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-stone-800">
            {courseList.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </section>
      )}

      {(cv.skills.trim() || cv.languages.trim()) && (
        <section className="mt-5">
          <h3
            className="text-xs font-extrabold uppercase tracking-wider"
            style={{ color: cv.accent }}
          >
            Competencias e Idiomas
          </h3>
          {cv.skills.trim() && (
            <p className="mt-1.5 text-xs leading-relaxed text-stone-800">{cv.skills}</p>
          )}
          {cv.languages.trim() && (
            <p className="mt-1 text-xs text-stone-600">Idiomas: {cv.languages}</p>
          )}
        </section>
      )}
    </div>
  );
}

export function CvGenerator() {
  const [cv, setCv] = React.useState<CvState>(DEFAULT_CV);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setCv({ ...DEFAULT_CV, ...(JSON.parse(raw) as Partial<CvState>) });
    } catch {
      return;
    }
  }, []);

  React.useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
    } catch {
      return;
    }
  }, [cv]);

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("La foto debe pesar menos de 2 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCv((prev) => ({ ...prev, photoUrl: reader.result as string }));
        toast.success("Foto agregada al CV");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setCv(DEFAULT_CV);
    toast.success("Plantilla restablecida");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="h-5 w-5 text-primary" />
            <h2 className="text-base font-extrabold">Elige tu plantilla y color</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENTS.map((item) => (
              <button
                key={item.hex}
                type="button"
                aria-label={`Color ${item.name}`}
                onClick={() => setCv({ ...cv, accent: item.hex })}
                className={`h-7 w-7 rounded-full border-2 transition-transform ${
                  cv.accent === item.hex ? "scale-110 border-foreground" : "border-transparent"
                }`}
                style={{ backgroundColor: item.hex }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setCv({ ...cv, template: tpl.id })}
              className={`rounded-xl border p-3 text-left transition-colors ${
                cv.template === tpl.id
                  ? "border-primary bg-primary/8"
                  : "bg-background hover:bg-muted"
              }`}
            >
              <p className="text-sm font-extrabold">{tpl.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{tpl.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
        <div className="space-y-6 rounded-2xl border bg-card p-5 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
            <h2 className="text-lg font-extrabold">Completa tus datos</h2>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={handleReset}>
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                Limpiar
              </Button>
              <Button type="button" size="sm" onClick={() => window.print()}>
                <Printer className="mr-1.5 h-4 w-4" />
                Descargar PDF
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-background px-3 py-2 text-xs font-bold hover:bg-muted">
              <ImagePlus className="h-4 w-4" />
              {cv.photoUrl ? "Cambiar foto" : "Agregar foto (opcional)"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>
            {cv.photoUrl && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setCv({ ...cv, photoUrl: "" })}
              >
                <X className="mr-1 h-3.5 w-3.5" />
                Quitar foto
              </Button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              value={cv.fullName}
              onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
              placeholder="Nombre completo"
            />
            <Input
              value={cv.headline}
              onChange={(e) => setCv({ ...cv, headline: e.target.value })}
              placeholder="Puesto o carrera"
            />
            <Input
              value={cv.dni}
              onChange={(e) => setCv({ ...cv, dni: e.target.value })}
              placeholder="DNI"
            />
            <Input
              value={cv.phone}
              onChange={(e) => setCv({ ...cv, phone: e.target.value })}
              placeholder="Celular"
            />
            <Input
              value={cv.email}
              onChange={(e) => setCv({ ...cv, email: e.target.value })}
              placeholder="Correo electronico"
            />
            <Input
              value={cv.city}
              onChange={(e) => setCv({ ...cv, city: e.target.value })}
              placeholder="Ciudad y departamento"
            />
            <Input
              value={cv.linkedin}
              onChange={(e) => setCv({ ...cv, linkedin: e.target.value })}
              placeholder="LinkedIn o portafolio (opcional)"
              className="sm:col-span-2"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground">Resumen profesional</label>
            <Textarea
              rows={3}
              value={cv.profile}
              onChange={(e) => setCv({ ...cv, profile: e.target.value })}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Experiencia laboral</h3>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setCv({
                    ...cv,
                    experiences: [
                      ...cv.experiences,
                      { id: Date.now(), role: "", company: "", period: "", summary: "" },
                    ],
                  })
                }
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Agregar
              </Button>
            </div>
            {cv.experiences.map((exp) => (
              <div key={exp.id} className="space-y-2 rounded-xl border bg-background p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={exp.role}
                    onChange={(e) =>
                      setCv({
                        ...cv,
                        experiences: cv.experiences.map((x) =>
                          x.id === exp.id ? { ...x, role: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Cargo"
                  />
                  <Input
                    value={exp.company}
                    onChange={(e) =>
                      setCv({
                        ...cv,
                        experiences: cv.experiences.map((x) =>
                          x.id === exp.id ? { ...x, company: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Empresa o entidad"
                  />
                </div>
                <div className="flex gap-2">
                  <Input
                    value={exp.period}
                    onChange={(e) =>
                      setCv({
                        ...cv,
                        experiences: cv.experiences.map((x) =>
                          x.id === exp.id ? { ...x, period: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Ej. Enero 2023 - Diciembre 2024"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() =>
                      setCv({
                        ...cv,
                        experiences: cv.experiences.filter((x) => x.id !== exp.id),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
                <Textarea
                  rows={2}
                  value={exp.summary}
                  onChange={(e) =>
                    setCv({
                      ...cv,
                      experiences: cv.experiences.map((x) =>
                        x.id === exp.id ? { ...x, summary: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="Principales funciones y logros"
                />
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Formacion academica</h3>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setCv({
                    ...cv,
                    educations: [
                      ...cv.educations,
                      { id: Date.now(), degree: "", institution: "", year: "" },
                    ],
                  })
                }
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Agregar
              </Button>
            </div>
            {cv.educations.map((edu) => (
              <div
                key={edu.id}
                className="grid gap-2 rounded-xl border bg-background p-3 sm:grid-cols-3"
              >
                <Input
                  value={edu.degree}
                  onChange={(e) =>
                    setCv({
                      ...cv,
                      educations: cv.educations.map((x) =>
                        x.id === edu.id ? { ...x, degree: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="Grado o titulo"
                />
                <Input
                  value={edu.institution}
                  onChange={(e) =>
                    setCv({
                      ...cv,
                      educations: cv.educations.map((x) =>
                        x.id === edu.id ? { ...x, institution: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="Universidad o instituto"
                />
                <div className="flex gap-1">
                  <Input
                    value={edu.year}
                    onChange={(e) =>
                      setCv({
                        ...cv,
                        educations: cv.educations.map((x) =>
                          x.id === edu.id ? { ...x, year: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Fecha egreso"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() =>
                      setCv({
                        ...cv,
                        educations: cv.educations.filter((x) => x.id !== edu.id),
                      })
                    }
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground">
              Cursos y especializaciones (uno por linea, incluye horas lectivas para CAS)
            </label>
            <Textarea
              rows={3}
              value={cv.courses}
              onChange={(e) => setCv({ ...cv, courses: e.target.value })}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground">
                Habilidades (separadas por coma)
              </label>
              <Input
                value={cv.skills}
                onChange={(e) => setCv({ ...cv, skills: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-muted-foreground">Idiomas</label>
              <Input
                value={cv.languages}
                onChange={(e) => setCv({ ...cv, languages: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="lg:sticky lg:top-20">
          <CvPreview cv={cv} />
        </div>
      </div>
    </div>
  );
}
