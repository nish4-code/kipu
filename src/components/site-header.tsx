"use client";

import Link from "next/link";
import { Bookmark, Menu, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "./theme-toggle";

const NAV_LINKS = [
  { href: "/categoria/empleos-y-practicas", label: "Empleos y Prácticas", short: "Empleos", cat: "empleos-y-practicas" },
  { href: "/categoria/cursos-y-becas", label: "Cursos y Becas", short: "Becas", cat: "cursos-y-becas" },
  { href: "/categoria/programas-y-subsidios", label: "Programas y Subsidios", short: "Subsidios", cat: "programas-y-subsidios" },
  { href: "/categoria/licitaciones-y-compras", label: "Licitaciones y Compras", short: "Licitaciones", cat: "licitaciones-y-compras" },
  { href: "/categoria/tramites-y-comunicados", label: "Trámites y Comunicados", short: "Trámites", cat: "tramites-y-comunicados" },
];

const EXTRA_LINKS = [
  { href: "/herramientas", label: "Herramientas gratuitas" },
  { href: "/guardados", label: "Mis guardados" },
  { href: "/guias", label: "Guías prácticas" },
  { href: "/sobre-nosotros", label: "Sobre nosotros" },
  { href: "/contacto", label: "Contacto" },
];

export function SiteHeader() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Kipu Perú";

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-lg print:hidden">
      <div className="flex h-14 w-full items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-10">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary font-heading text-xl font-extrabold text-primary-foreground">
            K
          </span>
          <span className="truncate font-heading text-xl font-extrabold tracking-tight">
            {siteName}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Rubros">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              data-cat={item.cat}
              className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {item.short}
            </Link>
          ))}
          <Link
            href="/herramientas"
            className="rounded-full px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            Herramientas
          </Link>
          <Link
            href="/guias"
            className="rounded-full px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            Guías
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/guardados"
            aria-label="Mis ofertas guardadas"
            className={buttonVariants({ variant: "outline", size: "icon", className: "h-10 w-10 rounded-full" })}
          >
            <Bookmark className="h-4 w-4" />
          </Link>
          <Link
            href="/#buscar"
            aria-label="Buscar oportunidades"
            className={buttonVariants({ variant: "outline", size: "icon", className: "h-10 w-10 rounded-full" })}
          >
            <Search className="h-4 w-4" />
          </Link>
          <ThemeToggle />
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-full lg:hidden"
                  aria-label="Abrir menú"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-80 max-w-[88vw]">
              <SheetHeader>
                <SheetTitle className="font-heading text-xl font-extrabold">{siteName}</SheetTitle>
              </SheetHeader>
              <nav className="mt-2 flex flex-col px-4">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-cat={item.cat}
                    className="flex items-center gap-3 border-b py-3.5 text-sm font-semibold"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="mt-3 grid gap-1">
                  {EXTRA_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
