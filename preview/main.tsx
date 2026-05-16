import "@shopify/polaris/build/esm/styles.css";
import { AppProvider } from "@shopify/polaris";
import en from "@shopify/polaris/locales/en.json";
import { createRoot } from "react-dom/client";
import {
  DressAppMarketingPage,
  dressAppAssetShowcaseExamples,
  dressAppDefaultPlans,
} from "../DressAppMarketingPage";
import "./preview.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("#root missing");
}

createRoot(root).render(
  <AppProvider i18n={en}>
    <DressAppMarketingPage
      merchantShopDomain="preview.local (not connected to Shopify)"
      examples={dressAppAssetShowcaseExamples}
      plans={dressAppDefaultPlans}
      onSelectPlan={(id) => console.info("[DressApp preview] plan selected:", id)}
      autoRotateSeconds={5}
    />
  </AppProvider>
);
