"use client";

import * as React from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Question {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

interface QuizTrack {
  id: string;
  title: string;
  subtitle: string;
  questions: Question[];
}

const TRACKS: QuizTrack[] = [
  {
    id: "mtc",
    title: "Reglas de Transito MTC (A-I)",
    subtitle: "Preguntas clave del balotario oficial para licencia nueva o revalidacion.",
    questions: [
      {
        prompt: "Que indica una linea continua de color amarillo en el centro de la calzada?",
        options: [
          "Separacion de carriles del mismo sentido y permiso para adelantar.",
          "Separacion de sentidos opuestos y prohibicion de cruzarla para adelantar.",
          "Zona reservada exclusivamente para estacionamiento temporal.",
          "Cruce peatonal preferencial en zona escolar.",
        ],
        answerIndex: 1,
        explanation:
          "La linea amarilla continua divide flujos de sentido contrario y prohibe invadir el carril opuesto.",
      },
      {
        prompt: "Cual es el limite maximo de velocidad en zonas escolares urbanas en el Peru?",
        options: ["50 km/h", "40 km/h", "30 km/h", "20 km/h"],
        answerIndex: 2,
        explanation:
          "El Reglamento Nacional de Transito fija 30 km/h en zonas escolares y hospitales.",
      },
      {
        prompt: "Si el semaforo esta en luz roja y un policia de transito indica avanzar, que debes hacer?",
        options: [
          "Esperar obligatoriamente la luz verde del semaforo.",
          "Obedecer la indicacion del policia de transito.",
          "Tocar el claxon y detenerte en el cruce.",
          "Retroceder hacia el carril derecho.",
        ],
        answerIndex: 1,
        explanation:
          "Las indicaciones del policia asignado al control del transito prevalecen sobre semaforos y senales.",
      },
      {
        prompt: "Que documento es obligatorio portar (fisico o digital) para acreditar cobertura ante accidentes?",
        options: ["Tarjeta de propiedad del taller", "SOAT o CAT vigente", "Recibo de peaje", "Licencia municipal"],
        answerIndex: 1,
        explanation:
          "Todo vehiculo automotor debe contar con SOAT o Certificado contra Accidentes de Transito (CAT) vigente.",
      },
      {
        prompt: "Al aproximarse a un cruce peatonal sin semaforo donde un peaton esta cruzando, el conductor debe:",
        options: [
          "Acelerar para pasar antes que el peaton.",
          "Detener el vehiculo y ceder el paso al peaton.",
          "Usar luces altas para advertir al peaton.",
          "Tocar la bocina continuamente.",
        ],
        answerIndex: 1,
        explanation:
          "El peaton tiene derecho de paso en los cruces peatonales no regulados por semaforo.",
      },
      {
        prompt: "Que color de fondo tienen las senales preventivas de transito?",
        options: ["Rojo", "Azul", "Amarillo", "Verde"],
        answerIndex: 2,
        explanation:
          "Las senales preventivas tienen forma de rombo con fondo amarillo y simbolo negro.",
      },
    ],
  },
  {
    id: "servir",
    title: "Gestion Publica y CAS (SERVIR)",
    subtitle: "Conceptos frecuentes en evaluaciones tecnicas de convocatorias del Estado.",
    questions: [
      {
        prompt: "Bajo que decreto legislativo se regula el Contrato Administrativo de Servicios (CAS)?",
        options: ["Decreto Legislativo 276", "Decreto Legislativo 728", "Decreto Legislativo 1057", "Ley 30057"],
        answerIndex: 2,
        explanation:
          "El regimen especial CAS fue creado y regulado por el Decreto Legislativo N. 1057.",
      },
      {
        prompt: "Cuantos dias calendario de vacaciones pagadas corresponden al trabajador CAS tras un ano de servicio?",
        options: ["15 dias", "20 dias", "30 dias", "45 dias"],
        answerIndex: 2,
        explanation:
          "La Ley 29849 otorgo 30 dias calendario de vacaciones remuneradas al cumplir un ano de servicios en CAS.",
      },
      {
        prompt: "Que norma regula el Procedimiento Administrativo General en las entidades publicas del Peru?",
        options: ["Ley 27444", "Ley 30225", "Decreto Legislativo 1440", "Ley 27785"],
        answerIndex: 0,
        explanation:
          "La Ley N. 27444 (y su TUO) establece el regimen juridico del procedimiento administrativo general.",
      },
      {
        prompt: "Desde cuando se computa generalmente la experiencia laboral general en procesos CAS para carreras profesionales?",
        options: [
          "Desde el primer ciclo universitario.",
          "Desde la fecha de egreso acreditada con constancia.",
          "Unicamente desde la colegiatura.",
          "Solo desde contratos en el sector publico.",
        ],
        answerIndex: 1,
        explanation:
          "En convocatorias publicas, la experiencia general se computa desde la fecha de egreso (mas el reconocimiento parcial de practicas segun Ley 31396).",
      },
      {
        prompt: "Que entidad administra la plataforma oficial Talento Peru?",
        options: ["MTPE", "MEF", "SERVIR", "PCM - Secretaria Digital"],
        answerIndex: 2,
        explanation:
          "La Autoridad Nacional del Servicio Civil (SERVIR) administra Talento Peru para la difusion obligatoria de ofertas publicas.",
      },
      {
        prompt: "Cual es el plazo maximo general de un procedimiento administrativo de evaluacion previa segun la Ley 27444?",
        options: ["10 dias habiles", "15 dias habiles", "30 dias habiles", "60 dias habiles"],
        answerIndex: 2,
        explanation:
          "El plazo maximo general establecido por el TUO de la Ley 27444 es de 30 dias habiles salvo norma especial.",
      },
    ],
  },
  {
    id: "beca18",
    title: "Razonamiento Beca 18 (Pronabec)",
    subtitle: "Practica comprension logica y razonamiento matematico estilo Examen Nacional.",
    questions: [
      {
        prompt: "Si 4 becarios redactan 12 informes en 3 dias, cuantos informes redactaran 6 becarios en 5 dias al mismo ritmo?",
        options: ["20 informes", "25 informes", "30 informes", "36 informes"],
        answerIndex: 2,
        explanation:
          "Cada becario redacta 1 informe por dia (12 / 4 / 3 = 1). Entonces 6 becarios en 5 dias redactan 6 x 5 = 30 informes.",
      },
      {
        prompt: "En una urna hay 5 fichas rojas, 3 azules y 2 verdes. Cual es la probabilidad de sacar una ficha azul al azar?",
        options: ["1/5", "3/10", "1/2", "3/5"],
        answerIndex: 1,
        explanation:
          "Hay 10 fichas en total y 3 son azules, por lo que la probabilidad es 3/10 (30%).",
      },
      {
        prompt: "Completa la secuencia numerica: 3, 7, 15, 31, ...",
        options: ["47", "55", "62", "63"],
        answerIndex: 3,
        explanation:
          "Cada termino se obtiene multiplicando el anterior por 2 y sumando 1: 31 x 2 + 1 = 63.",
      },
      {
        prompt: "El precio de un libro de S/ 80 sube 25% y luego baja 20%. Cual es su precio final?",
        options: ["S/ 76", "S/ 80", "S/ 84", "S/ 85"],
        answerIndex: 1,
        explanation:
          "80 x 1.25 = 100; luego 100 x 0.80 = S/ 80.",
      },
      {
        prompt: "Si todos los postulantes seleccionados presentaron su constancia y Ana es seleccionada, entonces:",
        options: [
          "Ana podria no haber presentado su constancia.",
          "Ana presento su constancia.",
          "Solo Ana fue seleccionada.",
          "Ninguna de las anteriores.",
        ],
        answerIndex: 1,
        explanation:
          "Por deduccion directa (modus ponens), pertenecer al conjunto de seleccionados implica cumplir la condicion.",
      },
      {
        prompt: "Cual es el sinonimo mas cercano de la palabra 'vigente' en una convocatoria?",
        options: ["Caducado", "Activo", "Postergado", "Provisional"],
        answerIndex: 1,
        explanation:
          "En convocatorias y tramites, vigente equivale a activo o en vigor dentro del plazo establecido.",
      },
    ],
  },
];

export function QuizRunner() {
  const [trackId, setTrackId] = React.useState(TRACKS[0].id);
  const [answers, setAnswers] = React.useState<Record<number, number>>({});

  const track = TRACKS.find((t) => t.id === trackId) ?? TRACKS[0];
  const answeredCount = Object.keys(answers).length;
  const correctCount = track.questions.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.answerIndex ? 1 : 0),
    0
  );

  const selectTrack = (id: string) => {
    setTrackId(id);
    setAnswers({});
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => selectTrack(t.id)}
            className={`rounded-2xl border p-4 text-left transition-colors ${
              t.id === track.id
                ? "border-primary bg-primary/8"
                : "bg-card hover:border-foreground/30"
            }`}
          >
            <p className="text-sm font-extrabold">{t.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t.subtitle}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
        <div className="text-sm">
          <span className="font-extrabold">Progreso:</span> {answeredCount} de{" "}
          {track.questions.length} respondidas |{" "}
          <span className="font-extrabold text-primary">Aciertos: {correctCount}</span>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => setAnswers({})}>
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
          Reiniciar simulacro
        </Button>
      </div>

      <div className="space-y-4">
        {track.questions.map((question, qIndex) => {
          const picked = answers[qIndex];
          const hasAnswered = picked !== undefined;
          return (
            <div key={qIndex} className="space-y-3 rounded-2xl border bg-card p-5">
              <p className="text-base font-bold leading-snug">
                {qIndex + 1}. {question.prompt}
              </p>
              <div className="grid gap-2">
                {question.options.map((opt, optIndex) => {
                  const isPicked = picked === optIndex;
                  const isCorrect = optIndex === question.answerIndex;
                  let style = "border bg-background hover:bg-muted";
                  if (hasAnswered) {
                    if (isCorrect) style = "border-emerald-600 bg-emerald-500/10 font-semibold";
                    else if (isPicked) style = "border-destructive bg-destructive/10";
                  }
                  return (
                    <button
                      key={optIndex}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => setAnswers((prev) => ({ ...prev, [qIndex]: optIndex }))}
                      className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm transition-colors ${style}`}
                    >
                      <span>{opt}</span>
                      {hasAnswered && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {hasAnswered && isPicked && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-destructive" />
                      )}
                    </button>
                  );
                })}
              </div>
              {hasAnswered && (
                <p className="rounded-xl bg-secondary p-3 text-xs leading-relaxed text-muted-foreground">
                  <span className="font-bold text-foreground">Explicacion: </span>
                  {question.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
