import type { ReactElement } from "react";
import {
  SITE_HOST,
  TELEGRAM_CHANNEL_HANDLE,
} from "@/lib/constants";
import {
  categoryColor,
  formatSocialDeadline,
  formatSocialLocation,
  formatSocialSalary,
  shortHook,
  type SocialFormat,
  type SocialOpportunity,
} from "@/lib/social";

const CREAM = "#f7f4ef";
const INK = "#171614";
const WHITE = "#ffffff";
const BRAND = "#c8102e";
const CARD = "#171614";
const CARD_SOFT = "#252320";
const CARD_TEXT = "#fffaf4";
const CARD_MUTED = "#c9c4bc";
const CARD_LABEL = "#a8a29a";
const HEADER_MUTED = "#6b6660";
const DISPLAY = "Bricolage";
const BODY = "Figtree";

function clip(value: string, max: number): string {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1).trimEnd();
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > max * 0.55 ? cut.slice(0, lastSpace) : cut}…`;
}

function individualTitleSize(length: number, isStory: boolean): number {
  if (isStory) {
    if (length <= 40) return 82;
    if (length <= 62) return 72;
    if (length <= 88) return 62;
    return 54;
  }
  if (length <= 40) return 52;
  if (length <= 62) return 46;
  if (length <= 88) return 40;
  return 34;
}

interface FrameProps {
  items: SocialOpportunity[];
  isStory: boolean;
}

function Header({ isStory }: { isStory: boolean }) {
  const logo = isStory ? 72 : 48;
  const logoFont = isStory ? 44 : 30;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: logo,
            height: logo,
            borderRadius: isStory ? 20 : 14,
            background: BRAND,
            color: WHITE,
            fontFamily: DISPLAY,
            fontWeight: 800,
            fontSize: logoFont,
            lineHeight: 1,
          }}
        >
          K
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginLeft: isStory ? 18 : 12,
          }}
        >
          <span
            style={{
              fontFamily: DISPLAY,
              fontWeight: 800,
              fontSize: isStory ? 34 : 24,
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
              color: INK,
            }}
          >
            KIPU PERÚ
          </span>
          <span
            style={{
              fontFamily: BODY,
              fontWeight: 500,
              fontSize: isStory ? 19 : 13,
              color: HEADER_MUTED,
              marginTop: isStory ? 4 : 2,
            }}
          >
            Convocatorias oficiales en Perú
          </span>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          background: INK,
          color: WHITE,
          borderRadius: 999,
          padding: isStory ? "12px 22px" : "8px 14px",
          fontFamily: BODY,
          fontWeight: 800,
          fontSize: isStory ? 17 : 11,
          letterSpacing: "0.06em",
        }}
      >
        ACTUALIZADO HOY
      </div>
    </div>
  );
}

function Hook({ items, isStory }: FrameProps) {
  const hook = shortHook(items);
  const category = items[0]?.category_name ?? "Convocatoria";
  const eyebrow =
    items.length === 1 ? `${category} · OPORTUNIDAD VIGENTE` : "RESUMEN DIARIO";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        marginTop: isStory ? 38 : 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <div
          style={{
            width: isStory ? 28 : 20,
            height: isStory ? 5 : 4,
            background: BRAND,
            borderRadius: 999,
            marginRight: 12,
          }}
        />
        <span
          style={{
            fontFamily: BODY,
            fontWeight: 800,
            fontSize: isStory ? 17 : 12,
            letterSpacing: "0.08em",
            color: HEADER_MUTED,
          }}
        >
          {eyebrow.toUpperCase()}
        </span>
      </div>
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: isStory ? 58 : 36,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
          color: INK,
          marginTop: isStory ? 12 : 6,
        }}
      >
        {hook}
      </div>
    </div>
  );
}

function InfoTile({
  label,
  value,
  isStory,
  marginRight,
}: {
  label: string;
  value: string;
  isStory: boolean;
  marginRight?: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        background: CARD_SOFT,
        borderRadius: isStory ? 22 : 16,
        padding: isStory ? "22px 24px" : "14px 16px",
        marginRight: marginRight ?? 0,
      }}
    >
      <span
        style={{
          fontFamily: BODY,
          fontWeight: 800,
          fontSize: isStory ? 15 : 10,
          letterSpacing: "0.08em",
          color: CARD_LABEL,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: BODY,
          fontWeight: 700,
          fontSize: isStory ? 26 : 18,
          lineHeight: 1.2,
          color: CARD_TEXT,
          marginTop: isStory ? 8 : 4,
        }}
      >
        {value}
      </span>
    </div>
  );
}

function IndividualCard({ item, isStory }: { item: SocialOpportunity; isStory: boolean }) {
  const title = clip(item.title, isStory ? 150 : 105);
  const titleSize = individualTitleSize(title.length, isStory);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        background: CARD,
        borderRadius: isStory ? 36 : 26,
        padding: isStory ? "50px 52px" : "30px 32px",
        marginTop: isStory ? 28 : 16,
        color: CARD_TEXT,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: isStory ? 14 : 10,
              height: isStory ? 14 : 10,
              borderRadius: 999,
              background: categoryColor(item),
              marginRight: 12,
            }}
          />
          <span
            style={{
              fontFamily: BODY,
              fontWeight: 800,
              fontSize: isStory ? 20 : 13,
              letterSpacing: "0.08em",
              color: CARD_MUTED,
            }}
          >
            {clip(item.category_name.toUpperCase(), 34)}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            background: BRAND,
            color: WHITE,
            borderRadius: 999,
            padding: isStory ? "10px 18px" : "6px 12px",
            fontFamily: BODY,
            fontWeight: 800,
            fontSize: isStory ? 17 : 12,
          }}
        >
          CIERRE {formatSocialDeadline(item.deadline_at)}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          justifyContent: "center",
          paddingTop: isStory ? 24 : 14,
          paddingBottom: isStory ? 24 : 14,
        }}
      >
        <span
          style={{
            fontFamily: DISPLAY,
            fontWeight: 800,
            fontSize: titleSize,
            lineHeight: 1.05,
            letterSpacing: "-0.025em",
            color: CARD_TEXT,
          }}
        >
          {title}
        </span>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginTop: isStory ? 24 : 14,
          }}
        >
          <div
            style={{
              width: isStory ? 64 : 42,
              height: isStory ? 6 : 4,
              background: BRAND,
              borderRadius: 999,
              marginRight: isStory ? 16 : 12,
            }}
          />
          <span
            style={{
              fontFamily: BODY,
              fontWeight: 500,
              fontSize: isStory ? 27 : 18,
              color: CARD_MUTED,
            }}
          >
            {clip(item.entity_name, isStory ? 56 : 44)}
          </span>
        </div>
      </div>

      <div style={{ display: "flex", width: "100%" }}>
        <InfoTile
          label="SUELDO"
          value={clip(formatSocialSalary(item), isStory ? 34 : 42)}
          isStory={isStory}
          marginRight={isStory ? 16 : 10}
        />
        <InfoTile
          label="UBICACIÓN / MODALIDAD"
          value={clip(formatSocialLocation(item), isStory ? 46 : 52)}
          isStory={isStory}
          marginRight={isStory ? 16 : 10}
        />
        <InfoTile
          label="FECHA LÍMITE"
          value={formatSocialDeadline(item.deadline_at)}
          isStory={isStory}
        />
      </div>
    </div>
  );
}

function SummaryCard({
  item,
  isStory,
  count,
  height,
  marginBottom,
}: {
  item: SocialOpportunity;
  isStory: boolean;
  count: number;
  height: number;
  marginBottom: number;
}) {
  const titleMax = isStory
    ? count >= 5
      ? 80
      : count === 4
        ? 82
        : 90
    : count >= 5
      ? 58
      : count === 4
        ? 56
        : 74;
  const titleSize = isStory
    ? count >= 5
      ? 30
      : count === 4
        ? 34
        : 38
    : count >= 5
      ? 21
      : count === 4
        ? 23
        : 25;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height,
        background: CARD,
        borderRadius: isStory ? 28 : 20,
        padding: isStory ? "22px 30px" : "14px 22px",
        marginBottom,
        color: CARD_TEXT,
        justifyContent: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: isStory ? 12 : 9,
              height: isStory ? 12 : 9,
              borderRadius: 999,
              background: categoryColor(item),
              marginRight: 10,
            }}
          />
          <span
            style={{
              fontFamily: BODY,
              fontWeight: 800,
              fontSize: isStory ? 16 : 11,
              letterSpacing: "0.06em",
              color: CARD_MUTED,
            }}
          >
            {clip(item.category_name.toUpperCase(), isStory ? 30 : 24)}
          </span>
          <span
            style={{
              fontFamily: BODY,
              fontWeight: 500,
              fontSize: isStory ? 17 : 12,
              color: CARD_LABEL,
              marginLeft: 12,
            }}
          >
            {clip(item.entity_name, isStory ? 36 : 30)}
          </span>
        </div>
        <div
          style={{
            display: "flex",
            background: BRAND,
            color: WHITE,
            borderRadius: 999,
            padding: isStory ? "6px 14px" : "4px 10px",
            fontFamily: BODY,
            fontWeight: 800,
            fontSize: isStory ? 16 : 11,
          }}
        >
          Cierre {formatSocialDeadline(item.deadline_at)}
        </div>
      </div>

      <span
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: titleSize,
          lineHeight: 1.1,
          letterSpacing: "-0.02em",
          color: CARD_TEXT,
          marginTop: isStory ? 8 : 4,
        }}
      >
        {clip(item.title, titleMax)}
      </span>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginTop: isStory ? 12 : 6,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginRight: isStory ? 28 : 18,
          }}
        >
          <span
            style={{
              fontFamily: BODY,
              fontWeight: 800,
              fontSize: isStory ? 16 : 11,
              letterSpacing: "0.05em",
              color: CARD_LABEL,
              marginRight: 8,
            }}
          >
            SUELDO
          </span>
          <span
            style={{
              fontFamily: BODY,
              fontWeight: 700,
              fontSize: isStory ? 21 : 15,
              color: CARD_TEXT,
            }}
          >
            {clip(formatSocialSalary(item), isStory ? 26 : 22)}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <span
            style={{
              fontFamily: BODY,
              fontWeight: 800,
              fontSize: isStory ? 16 : 11,
              letterSpacing: "0.05em",
              color: CARD_LABEL,
              marginRight: 8,
            }}
          >
            UBICACIÓN
          </span>
          <span
            style={{
              fontFamily: BODY,
              fontWeight: 600,
              fontSize: isStory ? 21 : 15,
              color: CARD_MUTED,
            }}
          >
            {clip(formatSocialLocation(item), isStory ? 42 : 34)}
          </span>
        </div>
      </div>
    </div>
  );
}

function SummaryCards({ items, isStory }: FrameProps) {
  const count = items.length;
  const gap = isStory ? 18 : 10;
  const height = isStory
    ? count >= 5
      ? 238
      : count === 4
        ? 300
        : 360
    : count >= 5
      ? 126
      : count === 4
        ? 156
        : 190;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        justifyContent: "center",
        marginTop: isStory ? 26 : 14,
      }}
    >
      {items.map((item, index) => (
        <SummaryCard
          key={item.id}
          item={item}
          isStory={isStory}
          count={count}
          height={height}
          marginBottom={index < items.length - 1 ? gap : 0}
        />
      ))}
    </div>
  );
}

function Footer({ isStory }: { isStory: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: INK,
        padding: isStory ? "34px 64px" : "22px 44px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span
          style={{
            fontFamily: DISPLAY,
            fontWeight: 800,
            fontSize: isStory ? 44 : 30,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            color: WHITE,
          }}
        >
          {SITE_HOST}
        </span>
        <span
          style={{
            fontFamily: BODY,
            fontWeight: 400,
            fontSize: isStory ? 21 : 14,
            color: CARD_MUTED,
            marginTop: isStory ? 6 : 3,
          }}
        >
          Alertas en Telegram {TELEGRAM_CHANNEL_HANDLE} y WhatsApp
        </span>
      </div>
      <div
        style={{
          display: "flex",
          background: BRAND,
          color: WHITE,
          borderRadius: 999,
          padding: isStory ? "18px 30px" : "12px 20px",
          fontFamily: BODY,
          fontWeight: 800,
          fontSize: isStory ? 21 : 15,
        }}
      >
        Ver convocatorias
      </div>
    </div>
  );
}

export function renderSocialCard(
  items: SocialOpportunity[],
  format: SocialFormat
): ReactElement {
  const isStory = format !== "square";
  const width = 1080;
  const height = isStory ? 1920 : 1080;
  const padX = isStory ? 64 : 44;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        background: CREAM,
        fontFamily: BODY,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          padding: isStory ? `56px ${padX}px 32px` : `30px ${padX}px 22px`,
        }}
      >
        <Header isStory={isStory} />
        <Hook items={items} isStory={isStory} />
        {items.length === 1 ? (
          <IndividualCard item={items[0]} isStory={isStory} />
        ) : (
          <SummaryCards items={items} isStory={isStory} />
        )}
      </div>
      <Footer isStory={isStory} />
    </div>
  );
}
