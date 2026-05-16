import { useCallback, useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import {
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  Divider,
  Icon,
  Image,
  InlineGrid,
  InlineStack,
  Layout,
  List,
  Page,
  Text,
  UnstyledButton,
} from "@shopify/polaris";
import {
  AdjustIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CameraFlipIcon,
  ChartHistogramGrowthIcon,
  ColorIcon,
  ImageMagicIcon,
  MeasurementSizeIcon,
  PersonAddIcon,
  PersonFilledIcon,
  PersonSegmentIcon,
  ShieldCheckMarkIcon,
} from "@shopify/polaris-icons";

import dressAppIcon from "./assets/DressApp Icon.png";
import demo1Original from "./assets/demo1_original.jpg";
import demo1TryOnXs from "./assets/demo1_xs.png";
import demo1TryOnS from "./assets/demo1_s.png";
import demo1TryOnM from "./assets/demo1_m.png";
import demo1TryOnL from "./assets/demo1_l.png";
import demo1TryOnXl from "./assets/demo1_xl.png";
import demoUser from "./assets/demo_user.jpeg";

/**
 * Embedded admin UI for DressApp (Polaris).
 *
 * Integration (typical Shopify Remix app):
 * - Ensure the app root wraps routes with Polaris `AppProvider` (and your i18n).
 * - Create a route (e.g. `app/routes/app.dressapp.tsx`) that renders this component
 *   and passes `examples` from metafields, environment, or your backend.
 * - Register the route in the admin navigation (e.g. `ui-nav-menu` / App Bridge nav).
 */

export type TryOnSizeResult = {
  /** Size label shown on chips (e.g. XS, M) */
  size: string;
  /** Try-on render for this size (URL or bundled asset string from Vite) */
  resultImageUrl: string;
  /** Optional line under the try-on image (e.g. fit vs body measurement) */
  tryOnFitLabel?: string;
  /** Optional fit narrative shown above the measurement pill; if omitted, a detailed hint is inferred from `size` for common letter sizes */
  tryOnFitDescription?: string;
};

export type TryOnExample = {
  /** Product image URL shown in the showcase */
  productImageUrl: string;
  /** Customer / model photo URL; shown as a small preview on the try-on image */
  userImageUrl?: string;
  /** Single try-on image when you do not use `tryOnBySize` */
  resultImageUrl?: string;
  /** Per-size try-on images; when set, size chips appear and drive the try-on pane */
  tryOnBySize?: ReadonlyArray<TryOnSizeResult>;
  /** Optional line under the product image (e.g. recommended size) */
  recommendedSizeLabel?: string;
  /** Second line inside the recommended-size pill (defaults in UI if omitted) */
  recommendedSizeSupportingText?: string;
  /** Short label for the slide (e.g. â€œSummer dressâ€) */
  caption: string;
  /** Optional second line under the title (e.g. color or variant) */
  subtitle?: string;
};

export type MonthlyPlan = {
  id: string;
  name: string;
  priceLabel: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  ctaLabel: string;
};

export type DressAppMarketingPageProps = {
  /** Shown under the page title */
  merchantShopDomain?: string;
  /** Rotating try-on examples; empty hides the roulette */
  examples: TryOnExample[];
  /** Monthly plans to render */
  plans: MonthlyPlan[];
  /** Called when a plan CTA is pressed */
  onSelectPlan?: (planId: string) => void;
  /** Seconds between automatic roulette steps (0 = manual only) */
  autoRotateSeconds?: number;
  /** Demo storefront opened from â€œVisit demo storeâ€; if omitted, click logs a console error */
  demoStoreUrl?: string;
};

function validatedImageUrl(url: string | undefined): string | null {
  const trimmed = url?.trim();
  if (!trimmed) {
    console.error(
      "[DressApp] Missing image URL for marketing showcase. Pass valid URLs in `examples`."
    );
    return null;
  }
  return trimmed;
}

function normalizeTryOnSizeList(example: TryOnExample): TryOnSizeResult[] {
  if (example.tryOnBySize && example.tryOnBySize.length > 0) {
    return example.tryOnBySize.map((row) => ({
      size: row.size,
      resultImageUrl: row.resultImageUrl,
      tryOnFitLabel: row.tryOnFitLabel,
      tryOnFitDescription: row.tryOnFitDescription,
    }));
  }
  const single = validatedImageUrl(example.resultImageUrl);
  if (single) {
    return [{ size: "Try-on", resultImageUrl: single }];
  }
  return [];
}

function defaultTryOnSizeIndex(sizes: ReadonlyArray<{ size: string }>): number {
  if (sizes.length === 0) return 0;
  const m = sizes.findIndex((s) => s.size.trim().toUpperCase() === "M");
  if (m >= 0) return m;
  return Math.min(sizes.length - 1, Math.max(0, Math.floor(sizes.length / 2)));
}

function openConfiguredExternalLink(
  url: string | undefined,
  propName: keyof DressAppMarketingPageProps
) {
  const trimmed = url?.trim();
  if (!trimmed) {
    console.error(
      `[DressApp] ${String(propName)} is not configured. Pass \`${String(propName)}\` to DressAppMarketingPage.`
    );
    return;
  }
  window.open(trimmed, "_blank", "noopener,noreferrer");
}

export function DressAppMarketingPage({
  examples,
  plans,
  onSelectPlan,
  autoRotateSeconds = 6,
  demoStoreUrl,
}: DressAppMarketingPageProps) {
  const [index, setIndex] = useState(0);
  const count = examples.length;

  const go = useCallback(
    (delta: number) => {
      if (count === 0) return;
      setIndex((i) => (i + delta + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (count <= 1 || autoRotateSeconds <= 0) return;
    const id = window.setInterval(() => go(1), autoRotateSeconds * 1000);
    return () => window.clearInterval(id);
  }, [count, autoRotateSeconds, go]);

  const current = useMemo(() => {
    if (count === 0) return null;
    return examples[Math.min(index, count - 1)];
  }, [count, examples, index]);

  const topPlans = plans.slice(0, 3);
  const bottomPlans = plans.slice(3);

  return (
    <Page title="DressApp" titleHidden>
      <BlockStack gap="500">
        <Layout>
          <Layout.Section>
            <Box paddingBlockStart="400">
            <BlockStack gap="400">
              <Card roundedAbove="sm">
                <Box paddingBlockStart="300">
                <BlockStack gap="300">
                  <BlockStack gap="100">
                    <InlineStack gap="100" blockAlign="center" wrap={false}>
                      <Box
                        overflowX="hidden"
                        overflowY="hidden"
                        borderRadius="200"
                        width="40px"
                      >
                        <Image
                          source={dressAppIcon}
                          alt=""
                          width={40}
                          height={40}
                          style={{ display: "block" }}
                        />
                      </Box>
                      <Text as="h2" variant="headingLg">
                        {"\u00A0\u00A0"}DressApp
                      </Text>
                    </InlineStack>
                    <Text as="p" variant="headingSm">
                      <span style={{ color: "var(--p-color-text-info)" }}>
                        Premium AI-Powered Virtual Try-on
                      </span>
                    </Text>
                  </BlockStack>
                  <Text as="p" variant="bodyMd">
                    DressApp lets shoppers upload a photo, select their measurements and
                    virtually try on clothes from your shop while getting size
                    recommendations and fit-accurate visualization.
                  </Text>
                </BlockStack>
                </Box>
              </Card>

              <InlineGrid columns={{ xs: 1, sm: 3 }} gap="400">
                <Card roundedAbove="sm">
                  <BlockStack gap="200" inlineAlign="center">
                    <Icon source={PersonAddIcon} tone="success" />
                    <Text as="h3" variant="headingSm" alignment="center" tone="success">
                      Get New Customers
                    </Text>
                  </BlockStack>
                </Card>
                <Card roundedAbove="sm">
                  <BlockStack gap="200" inlineAlign="center">
                    <Icon source={ChartHistogramGrowthIcon} tone="success" />
                    <Text as="h3" variant="headingSm" alignment="center" tone="success">
                      Increase Conversions
                    </Text>
                  </BlockStack>
                </Card>
                <Card roundedAbove="sm">
                  <BlockStack gap="200" inlineAlign="center">
                    <Icon source={ShieldCheckMarkIcon} tone="success" />
                    <Text as="h3" variant="headingSm" alignment="center" tone="success">
                      Reduce Returns
                    </Text>
                  </BlockStack>
                </Card>
              </InlineGrid>

              <Card roundedAbove="sm">
                <BlockStack gap="400">
                  <Text as="h2" variant="headingLg">
                    Features
                  </Text>
                  <BlockStack gap="300">
                    <InlineStack gap="300" blockAlign="start" wrap={false}>
                      <Box minWidth="20px">
                        <Icon source={ImageMagicIcon} tone="base" />
                      </Box>
                      <Text as="p" variant="bodyMd">
                        Size and Fit-Accurate Visualizations
                      </Text>
                    </InlineStack>
                    <InlineStack gap="300" blockAlign="start" wrap={false}>
                      <Box minWidth="20px">
                        <Icon source={MeasurementSizeIcon} tone="base" />
                      </Box>
                      <Text as="p" variant="bodyMd">
                        Accurate Size Support from XXS to 5XL
                      </Text>
                    </InlineStack>
                    <InlineStack gap="300" blockAlign="start" wrap={false}>
                      <Box minWidth="20px">
                        <Icon source={CameraFlipIcon} tone="base" />
                      </Box>
                      <Text as="p" variant="bodyMd">
                        Front and Back Try-ons
                      </Text>
                    </InlineStack>
                    <InlineStack gap="300" blockAlign="start" wrap={false}>
                      <Box minWidth="20px">
                        <Icon source={ColorIcon} tone="base" />
                      </Box>
                      <Text as="p" variant="bodyMd">
                        Color Selection for Current Product to Try On
                      </Text>
                    </InlineStack>
                    <InlineStack gap="300" blockAlign="start" wrap={false}>
                      <Box minWidth="20px">
                        <Icon source={PersonFilledIcon} tone="base" />
                      </Box>
                      <Text as="p" variant="bodyMd">
                        Realistic User Model
                      </Text>
                    </InlineStack>
                    <InlineStack gap="300" blockAlign="start" wrap={false}>
                      <Box minWidth="20px">
                        <Icon source={MeasurementSizeIcon} tone="base" />
                      </Box>
                      <Text as="p" variant="bodyMd">
                        Size Recommendation Based on User Measurements
                      </Text>
                    </InlineStack>
                    <InlineStack gap="300" blockAlign="start" wrap={false}>
                      <Box minWidth="20px">
                        <Icon source={AdjustIcon} tone="base" />
                      </Box>
                      <Text as="p" variant="bodyMd">
                        User Preferences For Size Recommendation (Oversized/Tight)
                      </Text>
                    </InlineStack>
                    <InlineStack gap="300" blockAlign="start" wrap={false}>
                      <Box minWidth="20px">
                        <Icon source={PersonSegmentIcon} tone="base" />
                      </Box>
                      <Text as="p" variant="bodyMd">
                        Fit Description - How It Will Feel On The User
                      </Text>
                    </InlineStack>
                  </BlockStack>
                </BlockStack>
              </Card>

              <Card roundedAbove="sm">
                <BlockStack gap="400">
                  <BlockStack gap="200">
                    <Text as="h2" variant="headingLg">
                      Explore DressApp
                    </Text>
                    <Text as="p" variant="bodyMd" tone="subdued">
                      See the shopper experience on our demo store.
                    </Text>
                  </BlockStack>
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() =>
                      openConfiguredExternalLink(demoStoreUrl, "demoStoreUrl")
                    }
                  >
                    Visit Demo Store
                  </Button>
                </BlockStack>
              </Card>

              <Card roundedAbove="sm">
                <BlockStack gap="400">
                  <Text as="h2" variant="headingLg">
                    Try-on in action
                  </Text>
                  <Text as="p" variant="bodyMd" tone="subdued">
                    Product and Try-On side by side, pick a size to visualize it on the user.
                  </Text>

                  {count === 0 ? (
                    <Box padding="400" background="bg-surface-secondary" borderRadius="200">
                      <BlockStack gap="200">
                        <Text as="p" variant="bodyMd" fontWeight="semibold">
                          No examples configured
                        </Text>
                        <Text as="p" variant="bodySm" tone="subdued">
                          Pass real image URLs in the <code>examples</code> prop (from
                          your CDN, metafields, or app settings). Empty props are logged
                          to the console for debugging.
                        </Text>
                      </BlockStack>
                    </Box>
                  ) : current ? (
                    <TryOnShowcasePanel
                      example={current}
                      itemIndex={index}
                      totalCount={count}
                      onPrev={() => go(-1)}
                      onNext={() => go(1)}
                    />
                  ) : null}
                </BlockStack>
              </Card>
            </BlockStack>
            </Box>
          </Layout.Section>

          <Layout.Section>
            <Box paddingBlockStart="400" paddingBlockEnd="500">
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">
                Monthly plans
              </Text>
              {topPlans.length > 0 ? (
                <InlineGrid columns={{ xs: 1, sm: 3 }} gap="400">
                  {topPlans.map((plan) => (
                    <div
                      key={plan.id}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        minWidth: 0,
                        minHeight: "100%",
                      }}
                    >
                      <PlanCard plan={plan} onSelectPlan={onSelectPlan} />
                    </div>
                  ))}
                </InlineGrid>
              ) : null}
              {bottomPlans.length > 0 ? (
                <InlineGrid columns={{ xs: 1, sm: 2 }} gap="400">
                  {bottomPlans.map((plan) => (
                    <div
                      key={plan.id}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        minWidth: 0,
                        minHeight: "100%",
                      }}
                    >
                      <PlanCard plan={plan} onSelectPlan={onSelectPlan} />
                    </div>
                  ))}
                </InlineGrid>
              ) : null}
            </BlockStack>
            </Box>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}

const TRY_ON_SHOWCASE_ACCENT = "#a5affb";
const TRY_ON_SHOWCASE_MUTED = "#888888";
const TRY_ON_SHOWCASE_SURFACE = "#121212";
const TRY_ON_SHOWCASE_PREVIEW_BG = "#1a1a1a";

/** Showcase footer pills (recommended size + fit hint) */
const SHOWCASE_PILL_PURPLE_BORDER = "#6236ff";
const SHOWCASE_PILL_GOLD_BORDER = "#a68a64";
const SHOWCASE_PILL_GOLD_TEXT = "#c4a574";
const SHOWCASE_PILL_FIT_ALERT_BORDER = "#dc2626";
const SHOWCASE_PILL_FIT_ALERT_TEXT = "#f87171";
const SHOWCASE_PILL_FIT_GOOD_HIGHLIGHT = "#4ade80";
const SHOWCASE_PILL_FIT_GOOD_BORDER = "#22c55e";
const SHOWCASE_PILL_BG = "rgba(14, 14, 14, 0.92)";
const SHOWCASE_PILL_SUPPORTING_TEXT = "#9ca8c4";
const SHOWCASE_RECOMMENDED_SIZE_SUB_DEFAULT =
  "Based on your measurements";
const SHOWCASE_PILL_DESC_BORDER = "rgba(156, 168, 196, 0.4)";
const SHOWCASE_SIZE_BADGE_BG = "rgba(10, 12, 18, 0.9)";
const SHOWCASE_SIZE_BADGE_BORDER = "rgba(156, 168, 196, 0.42)";
const SHOWCASE_SIZE_BADGE_TEXT = "#dce4f2";

/** Label on the try-on image (e.g. XS, S, M, L, XL). */
function tryOnImageSizeOverlayLabel(size: string | undefined): string | null {
  const raw = size?.trim();
  if (!raw) return null;
  const key = raw.toUpperCase();
  if (key === "TRY-ON") return null;
  return key;
}

function defaultFitDescriptionForSize(size: string | undefined): string | null {
  const raw = size?.trim();
  if (!raw) return null;
  const u = raw.toUpperCase();
  if (u === "TRY-ON") return null;
  if (u === "XXXS" || u === "XXS" || u === "2XS")
    return "Runs very small and snug—tight across your chest, waist, and hips with almost no extra room. Hard to layer much underneath. Sleeves and hem may sit a bit short.";
  if (u === "XS")
    return "Fits close and tailored through your middle, with a defined waist. You might feel a light pull when you reach or twist. Hips stay neat without extra fabric hanging off.";
  if (u === "S")
    return "Slim but comfortable—hugs your chest and waist without feeling stuck, with a little room at the hips. You can still sit, bend, and raise your arms without it riding up.";
  if (u === "M")
    return "Feels like it was made for you—sits well on chest, waist, and hips without feeling tight or baggy. Shoulders, sleeves, and length should look and feel right.";
  if (u === "L")
    return "A bit roomier through the middle, with more fabric at the hips and seat. Shoulders feel relaxed and sleeves may run slightly long. Easy to wear all day or with a thin shirt underneath.";
  if (u === "XL" || u === "XXL" || u === "2XL" || u === "XXXL" || u === "3XL")
    return "Loose and roomy with plenty of space in the chest and stomach. Relaxed shoulders and longer sleeves and hem. Built for comfort, airflow, and wearing layers—not a fitted look.";
  return null;
}

function resolveTryOnFitDescription(
  row: TryOnSizeResult | undefined
): string | null {
  const custom = row?.tryOnFitDescription?.trim();
  if (custom) return custom;
  return defaultFitDescriptionForSize(row?.size);
}

function TryOnShowcasePanel({
  example,
  itemIndex,
  totalCount,
  onPrev,
  onNext,
}: {
  example: TryOnExample;
  itemIndex: number;
  totalCount: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const tryOnOptions = useMemo(() => normalizeTryOnSizeList(example), [example]);

  const [sizeIndex, setSizeIndex] = useState(() => defaultTryOnSizeIndex(tryOnOptions));

  useEffect(() => {
    const opts = normalizeTryOnSizeList(example);
    setSizeIndex(defaultTryOnSizeIndex(opts));
  }, [
    itemIndex,
    example.caption,
    example.productImageUrl,
    example.resultImageUrl,
    example.tryOnBySize,
    example.recommendedSizeLabel,
    example.recommendedSizeSupportingText,
  ]);

  const safeSizeIndex = Math.min(
    sizeIndex,
    Math.max(0, tryOnOptions.length - 1)
  );
  const selectedTryOn = tryOnOptions[safeSizeIndex];

  const productUrl = validatedImageUrl(example.productImageUrl);
  const userPreviewUrl = validatedImageUrl(example.userImageUrl);
  const tryOnUrl = selectedTryOn
    ? validatedImageUrl(selectedTryOn.resultImageUrl)
    : null;

  const tryOnSlideStripBase = useMemo(() => {
    if (tryOnOptions.length === 0) return null;
    return {
      imageUrls: tryOnOptions.map((row) =>
        validatedImageUrl(row.resultImageUrl)
      ),
      alts: tryOnOptions.map(
        (row) => `Virtual try-on â€” size ${row.size}`
      ),
      durationMs: 320,
    };
  }, [tryOnOptions]);

  return (
    <div
      style={{
        borderRadius: 16,
        overflow: "hidden",
        background: TRY_ON_SHOWCASE_SURFACE,
        color: "#ffffff",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
        }}
      >
        <style>{`
          .dressapp-tryon-pair {
            display: grid;
            grid-template-columns: 1fr;
            gap: 12px;
            flex: 1;
            min-height: 0;
            align-items: stretch;
          }
          @media (min-width: 420px) {
            .dressapp-tryon-pair {
              grid-template-columns: 1fr 1fr;
            }
          }
          .dressapp-tryon-size-toolbar {
            --dressapp-size-accent: ${TRY_ON_SHOWCASE_ACCENT};
            --dressapp-size-muted: ${TRY_ON_SHOWCASE_MUTED};
          }
          .dressapp-tryon-size-btn {
            border: none;
            cursor: pointer;
            border-radius: 999px;
            padding: 8px 14px;
            font-size: 13px;
            font-weight: 600;
            min-width: 44px;
            transition:
              background 0.22s ease-out,
              color 0.22s ease-out,
              transform 0.18s ease-out,
              box-shadow 0.18s ease-out;
          }
          .dressapp-tryon-size-btn--inactive {
            color: var(--dressapp-size-muted);
            background: #2a2a2a;
          }
          .dressapp-tryon-size-btn--inactive:hover {
            color: #d4d4d4;
            background: #3a3a3a;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
          }
          .dressapp-tryon-size-btn--inactive:active {
            transform: translateY(0);
            box-shadow: none;
          }
          .dressapp-tryon-size-btn--active {
            color: #0b0b0b;
            background: var(--dressapp-size-accent);
          }
          .dressapp-tryon-size-btn--active:hover {
            transform: translateY(-1px);
            box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.2),
              0 6px 16px rgba(165, 175, 251, 0.35);
          }
          .dressapp-tryon-size-btn--active:active {
            transform: translateY(0);
            box-shadow: none;
          }
          .dressapp-tryon-size-btn:focus-visible {
            outline: 2px solid var(--dressapp-size-accent);
            outline-offset: 2px;
          }
        `}</style>
        {/* Preview column */}
        <div
          style={{
            background: TRY_ON_SHOWCASE_PREVIEW_BG,
            padding: 24,
            display: "flex",
            flexDirection: "column",
            minHeight: 320,
            gap: 14,
          }}
        >
          <div className="dressapp-tryon-pair">
            <TryOnShowcaseImagePane
              label="Product"
              imageUrl={productUrl}
              alt="Product"
              showSilhouette
              footerVariant="recommended"
              footerText={example.recommendedSizeLabel}
              footerSupportingText={example.recommendedSizeSupportingText}
            />
            <TryOnShowcaseImagePane
              key={`tryon-slide-${itemIndex}`}
              label={
                selectedTryOn
                  ? `Try-on Â· ${selectedTryOn.size}`
                  : "Try-on"
              }
              imageUrl={tryOnUrl}
              alt={
                selectedTryOn
                  ? `Virtual try-on â€” size ${selectedTryOn.size}`
                  : "Virtual try-on"
              }
              showSilhouette
              userPreviewImageUrl={userPreviewUrl}
              footerVariant="fit"
              footerText={selectedTryOn?.tryOnFitLabel}
              footerFitDescription={resolveTryOnFitDescription(selectedTryOn)}
              footerFitAlert={(() => {
                const s = selectedTryOn?.size?.trim().toUpperCase();
                return s === "XS" || s === "XL";
              })()}
              imageOverlaySizeLabel={tryOnImageSizeOverlayLabel(
                selectedTryOn?.size
              )}
              slideStrip={
                tryOnSlideStripBase
                  ? {
                      ...tryOnSlideStripBase,
                      activeIndex: safeSizeIndex,
                    }
                  : undefined
              }
            />
          </div>

          {tryOnOptions.length > 0 ? (
            <div
              role="toolbar"
              aria-label="Try-on size"
              className="dressapp-tryon-size-toolbar"
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {tryOnOptions.map((row, i) => {
                const active = i === safeSizeIndex;
                return (
                  <button
                    key={`${row.size}-${i}`}
                    type="button"
                    onClick={() => setSizeIndex(i)}
                    className={`dressapp-tryon-size-btn ${
                      active
                        ? "dressapp-tryon-size-btn--active"
                        : "dressapp-tryon-size-btn--inactive"
                    }`}
                  >
                    {row.size}
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              style={{
                textAlign: "center",
                fontSize: 13,
                color: TRY_ON_SHOWCASE_MUTED,
              }}
            >
              No try-on images configured for this example â€” add{" "}
              <code style={{ color: TRY_ON_SHOWCASE_ACCENT }}>tryOnBySize</code> or{" "}
              <code style={{ color: TRY_ON_SHOWCASE_ACCENT }}>resultImageUrl</code>.
            </div>
          )}
          {totalCount > 1 ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginTop: "auto",
              }}
            >
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous example"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  border: "none",
                  cursor: "pointer",
                  background: "#2a2a2a",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span style={{ color: "#ffffff", display: "flex" }}>
                  <Icon source={ArrowLeftIcon} tone="inherit" />
                </span>
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next example"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  border: "none",
                  cursor: "pointer",
                  background: "#2a2a2a",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span style={{ color: "#ffffff", display: "flex" }}>
                  <Icon source={ArrowRightIcon} tone="inherit" />
                </span>
              </button>
            </div>
          ) : null}
        </div>

      </div>
    </div>
  );
}

/** Horizontal slide between try-on assets (e.g. per size). */
type TryOnShowcaseSlideStrip = {
  imageUrls: ReadonlyArray<string | null>;
  alts: ReadonlyArray<string>;
  activeIndex: number;
  durationMs: number;
};

function isGoodFitFitLabel(trimmed: string): boolean {
  return /^GOOD FIT\s*-\s*/i.test(trimmed);
}

function TryOnShowcaseFitDescriptionPill({ text }: { text: string }) {
  const t = text.trim();
  if (!t) return null;
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        width: "100%",
      }}
    >
      <div
        style={{
          boxSizing: "border-box",
          maxWidth: "100%",
          width: "100%",
          borderRadius: 14,
          border: `1px solid ${SHOWCASE_PILL_DESC_BORDER}`,
          background: SHOWCASE_PILL_BG,
          padding: "9px 14px",
          textAlign: "left",
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.01em",
            lineHeight: 1.45,
            color: SHOWCASE_PILL_SUPPORTING_TEXT,
            maxWidth: "100%",
            whiteSpace: "normal",
            overflowWrap: "anywhere",
          }}
        >
          {t}
        </div>
      </div>
    </div>
  );
}

function TryOnShowcaseFooterPill({
  variant,
  primary,
  supporting,
  fitAlert,
}: {
  variant: "recommended" | "fit";
  primary: string;
  supporting?: string | null;
  /** Fit pill only: red border/text for edge sizes (e.g. XS / XL). */
  fitAlert?: boolean;
}) {
  const p = primary.trim();
  if (!p) {
    return null;
  }

  const rowCenter: CSSProperties = {
    display: "flex",
    justifyContent: "center",
    width: "100%",
  };

  if (variant === "recommended") {
    const sub =
      (supporting ?? "").trim() || SHOWCASE_RECOMMENDED_SIZE_SUB_DEFAULT;
    return (
      <div style={rowCenter}>
        <div
          style={{
            boxSizing: "border-box",
            maxWidth: "100%",
            width: "max-content",
            borderRadius: 999,
            border: `1px solid ${SHOWCASE_PILL_PURPLE_BORDER}`,
            background: SHOWCASE_PILL_BG,
            padding: "10px 18px",
            textAlign: "left",
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#ffffff",
              lineHeight: 1.25,
            }}
          >
            {p}
          </div>
          <div
            style={{
              marginTop: 4,
              fontSize: 11,
              fontWeight: 500,
              color: SHOWCASE_PILL_SUPPORTING_TEXT,
              lineHeight: 1.35,
            }}
          >
            {sub}
          </div>
        </div>
      </div>
    );
  }

  const goodFit = isGoodFitFitLabel(p);
  const fitBorder = goodFit
    ? SHOWCASE_PILL_FIT_GOOD_BORDER
    : fitAlert
      ? SHOWCASE_PILL_FIT_ALERT_BORDER
      : SHOWCASE_PILL_GOLD_BORDER;
  const fitText = goodFit
    ? SHOWCASE_PILL_FIT_GOOD_HIGHLIGHT
    : fitAlert
      ? SHOWCASE_PILL_FIT_ALERT_TEXT
      : SHOWCASE_PILL_GOLD_TEXT;

  return (
    <div style={rowCenter}>
      <div
        style={{
          boxSizing: "border-box",
          maxWidth: "100%",
          width: "max-content",
          borderRadius: 999,
          border: `1px solid ${fitBorder}`,
          background: SHOWCASE_PILL_BG,
          padding: "8px 16px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            lineHeight: 1.3,
            whiteSpace: "nowrap",
            color: fitText,
          }}
        >
          {p}
        </div>
      </div>
    </div>
  );
}

function TryOnShowcaseSizeBadge({ label }: { label: string }) {
  const text = label.trim();
  if (!text) return null;
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: 10,
        bottom: 10,
        zIndex: 2,
        boxSizing: "border-box",
        borderRadius: 8,
        border: `1px solid ${SHOWCASE_SIZE_BADGE_BORDER}`,
        background: SHOWCASE_SIZE_BADGE_BG,
        padding: "5px 11px",
        pointerEvents: "none",
      }}
    >
      <span
        style={{
          display: "block",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.07em",
          textTransform: "uppercase",
          lineHeight: 1.2,
          color: SHOWCASE_SIZE_BADGE_TEXT,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    </div>
  );
}

function TryOnShowcaseUserPreview({
  imageUrl,
  expanded,
  onToggle,
}: {
  imageUrl: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-label={
        expanded ? "Show virtual try-on" : "Show original user photo"
      }
      aria-pressed={expanded}
      style={{
        position: "absolute",
        right: 10,
        bottom: 10,
        zIndex: 3,
        padding: 0,
        border: "none",
        background: "none",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 4,
        maxWidth: "calc(100% - 20px)",
      }}
    >
      <span
        aria-hidden
        style={{
          fontSize: 8,
          fontWeight: 700,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: "rgba(255, 255, 255, 0.95)",
          background: "rgba(0, 0, 0, 0.72)",
          border: "1px solid rgba(255, 255, 255, 0.28)",
          borderRadius: 6,
          padding: "3px 6px",
          whiteSpace: "nowrap",
          lineHeight: 1.2,
          boxShadow: "0 1px 6px rgba(0, 0, 0, 0.35)",
        }}
      >
        ORIGINAL USER PHOTO
      </span>
      <div
        aria-hidden
        style={{
          width: 52,
          height: 52,
          borderRadius: 8,
          overflow: "hidden",
          border: expanded
            ? "2px solid rgba(255, 255, 255, 1)"
            : "2px solid rgba(255, 255, 255, 0.92)",
          boxShadow: expanded
            ? "0 0 0 2px rgba(255, 255, 255, 0.35), 0 2px 10px rgba(0, 0, 0, 0.45)"
            : "0 2px 10px rgba(0, 0, 0, 0.4)",
        }}
      >
      <Image
        source={imageUrl}
        alt=""
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "top center",
          display: "block",
        }}
        onError={() => {
          console.error(
            `[DressApp] User preview image failed to load. URL: ${imageUrl}`
          );
        }}
      />
      </div>
    </button>
  );
}

function TryOnShowcaseImagePane({
  label,
  imageUrl,
  alt,
  showSilhouette,
  userPreviewImageUrl,
  footerText,
  footerVariant = "fit",
  footerSupportingText,
  footerFitAlert,
  footerFitDescription,
  imageOverlaySizeLabel,
  slideStrip,
}: {
  label: string;
  imageUrl: string | null;
  alt: string;
  showSilhouette?: boolean;
  /** Small customer photo overlay (try-on pane, bottom-right) */
  userPreviewImageUrl?: string | null;
  /** Size code on try-on image (bottom-left), e.g. XS, S, M */
  imageOverlaySizeLabel?: string | null;
  footerText?: string;
  /** Purple two-line pill vs gold single-line fit pill */
  footerVariant?: "recommended" | "fit";
  /** Second line for the recommended pill (UI default if omitted) */
  footerSupportingText?: string;
  /** Fit pill only: highlight XS / XL in red */
  footerFitAlert?: boolean;
  /** Fit pane only: descriptive copy above the measurement fit pill (wraps when long) */
  footerFitDescription?: string | null;
  slideStrip?: TryOnShowcaseSlideStrip;
}) {
  const [showOriginalUserPhoto, setShowOriginalUserPhoto] = useState(false);
  const slideActiveIndex = slideStrip?.activeIndex;

  useEffect(() => {
    setShowOriginalUserPhoto(false);
  }, [imageUrl, slideActiveIndex]);

  const showingUserPhoto =
    showOriginalUserPhoto && Boolean(userPreviewImageUrl);

  if (slideStrip && slideStrip.imageUrls.length > 0) {
    const n = slideStrip.imageUrls.length;
    const idx = Math.min(Math.max(0, slideStrip.activeIndex), n - 1);
    const slidePct = 100 / n;
    const transform = `translateX(-${(idx * 100) / n}%)`;

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 8,
          minWidth: 0,
          flex: 1,
          alignSelf: "stretch",
          minHeight: 0,
        }}
      >
        <div
          style={{
            fontSize: 11,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: TRY_ON_SHOWCASE_MUTED,
            fontWeight: 600,
          }}
        >
          {label}
        </div>
        <div
          style={{
            position: "relative",
            borderRadius: 12,
            overflow: "hidden",
            background: "#141414",
            flex: "0 0 auto",
            width: "100%",
            minWidth: 0,
            aspectRatio: "3 / 4",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {showSilhouette ? <TryOnSilhouetteDecoration /> : null}
          <div
            style={{
              position: "relative",
              zIndex: 1,
              width: "100%",
              height: "100%",
              overflow: "hidden",
            }}
          >
            {showingUserPhoto ? (
              <Image
                source={userPreviewImageUrl!}
                alt="Original user photo"
                style={{
                  position: "relative",
                  zIndex: 1,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "top center",
                  display: "block",
                }}
                onError={() => {
                  console.error(
                    `[DressApp] User photo failed to load in showcase (${label}). URL: ${userPreviewImageUrl}`
                  );
                }}
              />
            ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                height: "100%",
                width: `${n * 100}%`,
                transform,
                transition: `transform ${slideStrip.durationMs}ms cubic-bezier(0.32, 0.72, 0, 1)`,
              }}
            >
              {slideStrip.imageUrls.map((url, i) => (
                <div
                  key={`tryon-slide-cell-${i}`}
                  style={{
                    flex: `0 0 ${slidePct}%`,
                    height: "100%",
                    minWidth: 0,
                    position: "relative",
                  }}
                >
                  {url ? (
                    <Image
                      source={url}
                      alt={slideStrip.alts[i] ?? alt}
                      style={{
                        position: "relative",
                        zIndex: 1,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                      onError={() => {
                        console.error(
                          `[DressApp] Showcase image failed to load (${label}, slide ${i}). URL: ${url}`
                        );
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        position: "relative",
                        zIndex: 1,
                        padding: 16,
                        textAlign: "center",
                        color: TRY_ON_SHOWCASE_MUTED,
                        fontSize: 12,
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      Missing image â€” see console.
                    </div>
                  )}
                </div>
              ))}
            </div>
            )}
          </div>
          {imageOverlaySizeLabel && !showingUserPhoto ? (
            <TryOnShowcaseSizeBadge label={imageOverlaySizeLabel} />
          ) : null}
          {userPreviewImageUrl ? (
            <TryOnShowcaseUserPreview
              imageUrl={userPreviewImageUrl}
              expanded={showOriginalUserPhoto}
              onToggle={() => setShowOriginalUserPhoto((v) => !v)}
            />
          ) : null}
        </div>
        {footerVariant === "fit" &&
        (footerFitDescription?.trim() || footerText?.trim()) ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              alignItems: "stretch",
            }}
          >
            {footerFitDescription?.trim() ? (
              <TryOnShowcaseFitDescriptionPill text={footerFitDescription.trim()} />
            ) : null}
            {footerText?.trim() ? (
              <TryOnShowcaseFooterPill
                variant={footerVariant}
                primary={footerText}
                supporting={footerSupportingText}
                fitAlert={footerVariant === "fit" ? footerFitAlert : undefined}
              />
            ) : null}
          </div>
        ) : footerText?.trim() ? (
          <TryOnShowcaseFooterPill
            variant={footerVariant}
            primary={footerText}
            supporting={footerSupportingText}
            fitAlert={footerVariant === "fit" ? footerFitAlert : undefined}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        minWidth: 0,
        flex: 1,
        alignSelf: "stretch",
        minHeight: 0,
      }}
    >
      <div
        style={{
          fontSize: 11,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          color: TRY_ON_SHOWCASE_MUTED,
          fontWeight: 600,
        }}
      >
        {label}
      </div>
      <div
        style={{
          position: "relative",
          borderRadius: 12,
          overflow: "hidden",
          background: "#141414",
          flex: "0 0 auto",
          width: "100%",
          minWidth: 0,
          aspectRatio: "3 / 4",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {showSilhouette ? <TryOnSilhouetteDecoration /> : null}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            height: "100%",
          }}
        >
          {showingUserPhoto ? (
            <Image
              source={userPreviewImageUrl!}
              alt="Original user photo"
              style={{
                position: "relative",
                zIndex: 1,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "top center",
                display: "block",
              }}
              onError={() => {
                console.error(
                  `[DressApp] User photo failed to load in showcase (${label}). URL: ${userPreviewImageUrl}`
                );
              }}
            />
          ) : imageUrl ? (
            <Image
              source={imageUrl}
              alt={alt}
              style={{
                position: "relative",
                zIndex: 1,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
              onError={() => {
                console.error(
                  `[DressApp] Showcase image failed to load (${label}). URL: ${imageUrl}`
                );
              }}
            />
          ) : (
            <div
              style={{
                position: "relative",
                zIndex: 1,
                padding: 16,
                textAlign: "center",
                color: TRY_ON_SHOWCASE_MUTED,
                fontSize: 12,
              }}
            >
              Missing image — see console.
            </div>
          )}
        </div>
        {imageOverlaySizeLabel && !showingUserPhoto ? (
          <TryOnShowcaseSizeBadge label={imageOverlaySizeLabel} />
        ) : null}
        {userPreviewImageUrl ? (
          <TryOnShowcaseUserPreview
            imageUrl={userPreviewImageUrl}
            expanded={showOriginalUserPhoto}
            onToggle={() => setShowOriginalUserPhoto((v) => !v)}
          />
        ) : null}
      </div>
      {footerVariant === "fit" &&
      (footerFitDescription?.trim() || footerText?.trim()) ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            alignItems: "stretch",
          }}
        >
          {footerFitDescription?.trim() ? (
            <TryOnShowcaseFitDescriptionPill text={footerFitDescription.trim()} />
          ) : null}
          {footerText?.trim() ? (
            <TryOnShowcaseFooterPill
              variant={footerVariant}
              primary={footerText}
              supporting={footerSupportingText}
              fitAlert={footerVariant === "fit" ? footerFitAlert : undefined}
            />
          ) : null}
        </div>
      ) : footerText?.trim() ? (
        <TryOnShowcaseFooterPill
          variant={footerVariant}
          primary={footerText}
          supporting={footerSupportingText}
          fitAlert={footerVariant === "fit" ? footerFitAlert : undefined}
        />
      ) : null}
    </div>
  );
}

/** Plan CTA look (custom UnstyledButton — gradients, depth, hover). */
function planCtaStyle(planId: string, hovered: boolean): CSSProperties {
  type PlanCtaTokens = {
    top: string;
    bottom: string;
    color: string;
    shadow: string;
    shadowHover: string;
    /** Subtle top highlight for a â€œchamferedâ€ edge */
    insetHighlight: string;
  };

  const byId: Record<string, PlanCtaTokens> = {
    starter: {
      top: "#5b21b6",
      bottom: "#3b0764",
      color: "#ffffff",
      shadow: "0 1px 0 rgba(255,255,255,0.1) inset, 0 1px 2px rgba(0,0,0,0.1), 0 4px 12px rgba(59, 7, 100, 0.4)",
      shadowHover:
        "0 1px 0 rgba(255,255,255,0.14) inset, 0 2px 4px rgba(0,0,0,0.12), 0 8px 20px rgba(59, 7, 100, 0.48)",
      insetHighlight: "rgba(255,255,255,0.18)",
    },
    growth: {
      top: "#14532d",
      bottom: "#031a0c",
      color: "#ffffff",
      shadow: "0 1px 0 rgba(255,255,255,0.06) inset, 0 1px 2px rgba(0,0,0,0.12), 0 4px 12px rgba(3, 26, 12, 0.48)",
      shadowHover:
        "0 1px 0 rgba(255,255,255,0.08) inset, 0 2px 4px rgba(0,0,0,0.14), 0 8px 20px rgba(3, 26, 12, 0.55)",
      insetHighlight: "rgba(255,255,255,0.12)",
    },
    pro: {
      top: "#1d4ed8",
      bottom: "#172554",
      color: "#ffffff",
      shadow: "0 1px 0 rgba(255,255,255,0.1) inset, 0 1px 2px rgba(0,0,0,0.1), 0 4px 12px rgba(23, 37, 84, 0.4)",
      shadowHover:
        "0 1px 0 rgba(255,255,255,0.14) inset, 0 2px 4px rgba(0,0,0,0.12), 0 8px 20px rgba(23, 37, 84, 0.48)",
      insetHighlight: "rgba(255,255,255,0.18)",
    },
    enterprise: {
      top: "#b8942a",
      bottom: "#5c4308",
      color: "#ffffff",
      shadow: "0 1px 0 rgba(255,255,255,0.28) inset, 0 1px 2px rgba(0,0,0,0.12), 0 4px 12px rgba(74, 54, 6, 0.34)",
      shadowHover:
        "0 1px 0 rgba(255,255,255,0.34) inset, 0 2px 4px rgba(0,0,0,0.14), 0 8px 20px rgba(74, 54, 6, 0.42)",
      insetHighlight: "rgba(255,255,255,0.38)",
    },
    "enterprise-plus": {
      top: "#ea580c",
      bottom: "#7c2d12",
      color: "#ffffff",
      shadow: "0 1px 0 rgba(255,255,255,0.14) inset, 0 1px 2px rgba(0,0,0,0.1), 0 4px 12px rgba(124, 45, 18, 0.44)",
      shadowHover:
        "0 1px 0 rgba(255,255,255,0.18) inset, 0 2px 4px rgba(0,0,0,0.12), 0 8px 20px rgba(124, 45, 18, 0.52)",
      insetHighlight: "rgba(255,255,255,0.18)",
    },
  };

  const fill =
    byId[planId] ??
    ({
      top: "var(--p-color-bg-fill)",
      bottom: "var(--p-color-bg-fill)",
      color: "var(--p-color-text-on-color)",
      shadow: "var(--p-shadow-100)",
      shadowHover: "var(--p-shadow-200)",
      insetHighlight: "rgba(255,255,255,0.15)",
    } satisfies PlanCtaTokens);

  const base: CSSProperties = {
    width: "100%",
    display: "block",
    boxSizing: "border-box",
    margin: 0,
    cursor: "pointer",
    border: `1px solid rgba(0,0,0,0.12)`,
    borderTopColor: fill.insetHighlight,
    borderRadius: "var(--p-border-radius-300)",
    paddingBlock: "var(--p-space-300)",
    paddingInline: "var(--p-space-400)",
    minHeight: "40px",
    fontSize: "var(--p-font-size-350)",
    fontWeight: 600,
    fontFamily: "var(--p-font-family-body)",
    letterSpacing: "0.02em",
    color: fill.color,
    textShadow: "0 1px 1px rgba(0,0,0,0.18)",
    backgroundColor: fill.bottom,
    backgroundImage: `linear-gradient(180deg, ${fill.top} 0%, ${fill.bottom} 100%)`,
    boxShadow: hovered ? fill.shadowHover : fill.shadow,
    transform: hovered ? "translateY(-1px)" : "translateY(0)",
    filter: hovered ? "brightness(1.04)" : "brightness(1)",
    transition:
      "box-shadow 0.22s cubic-bezier(0.4, 0, 0.2, 1), transform 0.22s cubic-bezier(0.4, 0, 0.2, 1), filter 0.22s cubic-bezier(0.4, 0, 0.2, 1)",
    WebkitFontSmoothing: "antialiased",
  };

  return base;
}

function TryOnSilhouetteDecoration() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 320"
      style={{
        position: "absolute",
        inset: 0,
        margin: "auto",
        width: "55%",
        maxWidth: 200,
        opacity: 0.22,
        pointerEvents: "none",
      }}
    >
      <path
        fill="#6a6a6a"
        d="M100 18c12 0 22 10 22 22 0 8-4 15-10 19 18 4 32 18 36 36l8 40c2 10-6 19-16 19h-8l-6 86c-1 14-13 24-27 24s-26-10-27-24l-6-86h-8c-10 0-18-9-16-19l8-40c4-18 18-32 36-36-6-4-10-11-10-19 0-12 10-22 22-22z"
      />
    </svg>
  );
}

function PlanCard({
  plan,
  onSelectPlan,
}: {
  plan: MonthlyPlan;
  onSelectPlan?: (planId: string) => void;
}) {
  const [ctaHovered, setCtaHovered] = useState(false);

  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        gap: "var(--p-space-300)",
        background: "var(--p-color-bg-surface)",
        borderRadius: "var(--p-border-radius-300)",
        boxShadow: "var(--p-shadow-100)",
        padding: "var(--p-space-400)",
        paddingBlockEnd: "var(--p-space-500)",
        overflow: "clip",
      }}
    >
      <InlineStack align="space-between" blockAlign="start">
        <Text as="h3" variant="headingMd">
          {plan.name}
        </Text>
        {plan.highlighted ? <Badge tone="attention">Popular</Badge> : null}
      </InlineStack>
      <Text as="p" variant="headingLg">
        {plan.priceLabel}
      </Text>
      <Text as="p" variant="bodySm" tone="subdued">
        {plan.description}
      </Text>
      <Divider />
      <div style={{ flex: "1 1 auto", minHeight: 0 }}>
        <List>
          {plan.features.map((f) => (
            <List.Item key={f}>{f}</List.Item>
          ))}
        </List>
      </div>
      <UnstyledButton
        type="button"
        onClick={() => onSelectPlan?.(plan.id)}
        onMouseEnter={() => setCtaHovered(true)}
        onMouseLeave={() => setCtaHovered(false)}
        style={planCtaStyle(plan.id, ctaHovered)}
      >
        {plan.ctaLabel}
      </UnstyledButton>
    </div>
  );
}

/** Built-in demo using bundled `assets/demo1_*` images (Vite / Remix with asset imports). */
export const dressAppAssetShowcaseExamples: TryOnExample[] = [
  {
    caption: "Casual blazer",
    subtitle: "Navy â€” switch size to preview each try-on render",
    productImageUrl: demo1Original,
    userImageUrl: demoUser,
    recommendedSizeLabel: "Recommended Size: L",
    tryOnBySize: [
      { size: "XS", resultImageUrl: demo1TryOnXs, tryOnFitLabel: "Small By 12.2cm" },
      { size: "S", resultImageUrl: demo1TryOnS, tryOnFitLabel: "Small By 6.8cm" },
      { size: "M", resultImageUrl: demo1TryOnM, tryOnFitLabel: "GOOD FIT - SMALL BY 1.1CM" },
      { size: "L", resultImageUrl: demo1TryOnL, tryOnFitLabel: "GOOD FIT - LARGE BY 3.6CM" },
      { size: "XL", resultImageUrl: demo1TryOnXl, tryOnFitLabel: "Large By 9.4cm" },
    ],
  },
];

/** Default copy you can import from your Remix route and override prices via env. */
export const dressAppDefaultPlans: MonthlyPlan[] = [
  {
    id: "starter",
    name: "Starter",
    priceLabel: "$20 / month",
    description: "Get started with virtual try-on and clear usage visibility.",
    features: [
      "100 try-ons / month",
      "24/7 support",
      "Usage dashboard",
    ],
    ctaLabel: "Choose Starter",
  },
  {
    id: "growth",
    name: "Growth",
    priceLabel: "$50 / month",
    description: "More try-ons plus hands-on help shaping the experience.",
    features: [
      "300 try-ons / month",
      "24/7 support",
      "Usage dashboard",
      "Customization",
      "Dedicated success manager",
    ],
    highlighted: true,
    ctaLabel: "Choose Growth",
  },
  {
    id: "pro",
    name: "Pro",
    priceLabel: "$100 / month",
    description: "Higher volume with a path for product-specific requests.",
    features: [
      "600 try-ons / month",
      "24/7 support",
      "Usage dashboard",
      "Customization",
      "Dedicated success manager",
      "Custom feature requests",
    ],
    ctaLabel: "Choose Pro",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    priceLabel: "$250 / month",
    description: "Maximum listed volume with full success and product partnership.",
    features: [
      "1,500 try-ons / month",
      "24/7 support",
      "Usage dashboard",
      "Customization",
      "Dedicated success manager",
      "Custom feature requests",
    ],
    ctaLabel: "Choose Enterprise",
  },
  {
    id: "enterprise-plus",
    name: "Enterprise+",
    priceLabel: "Contact sales",
    description: "Contact sales for custom plansâ€”limits, terms, and scope tailored to you.",
    features: ["Custom plans available through sales"],
    ctaLabel: "Contact sales",
  },
];
