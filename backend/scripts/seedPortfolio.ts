import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { Portfolio } from "../src/app/modules/ourPortfolio/ourPotfolio.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

// Filter tabs: the English value must match the tab names on the site exactly
const CAT = {
  mobile: L("Mobile Apps", "تطبيقات الجوال"),
  website: L("Website", "المواقع الإلكترونية"),
  ecommerce: L("E-Commerce", "التجارة الإلكترونية"),
  ai: L("AI-Products", "منتجات الذكاء الاصطناعي"),
  others: L("Others", "أخرى"),
};

const project = (img: string, category: Text, projectName: Text) => ({
  img,
  category,
  projectName,
  status: "active" as const,
});

// NOTE: replace the image paths with your real uploaded images
// The first 4 (Mobile Apps) come from your screenshot; the others are sample projects, edit them to your real work
const portfolioList = [
  // ───────────── Mobile Apps ─────────────
  project(
    "/img/portfolio/interior-design-app.jpg",
    CAT.mobile,
    L("Interior Design App", "تطبيق التصميم الداخلي"),
  ),
  project(
    "/img/portfolio/automarket.jpg",
    CAT.mobile,
    L("AutoMarket", "أوتو ماركت"),
  ),
  project(
    "/img/portfolio/b-service.jpg",
    CAT.mobile,
    L("B Service", "بي سيرفس"),
  ),
  project(
    "/img/portfolio/classifieds-marketplace.jpg",
    CAT.mobile,
    L("Classifieds Marketplace", "سوق الإعلانات المبوبة"),
  ),

  // ───────────── Website ─────────────
  project(
    "/img/portfolio/corporate-website.jpg",
    CAT.website,
    L("Corporate Website", "موقع الشركة"),
  ),
  project(
    "/img/portfolio/real-estate-portal.jpg",
    CAT.website,
    L("Real Estate Portal", "بوابة العقارات"),
  ),
  project(
    "/img/portfolio/education-platform.jpg",
    CAT.website,
    L("Education Platform", "منصة تعليمية"),
  ),
  project(
    "/img/portfolio/clinic-website.jpg",
    CAT.website,
    L("Healthcare Clinic Website", "موقع عيادة طبية"),
  ),

  // ───────────── E-Commerce ─────────────
  project(
    "/img/portfolio/fashion-store.jpg",
    CAT.ecommerce,
    L("Fashion Online Store", "متجر أزياء إلكتروني"),
  ),
  project(
    "/img/portfolio/electronics-marketplace.jpg",
    CAT.ecommerce,
    L("Electronics Marketplace", "سوق الإلكترونيات"),
  ),
  project(
    "/img/portfolio/grocery-delivery.jpg",
    CAT.ecommerce,
    L("Grocery Delivery Store", "متجر توصيل البقالة"),
  ),

  // ───────────── AI-Products ─────────────
  project(
    "/img/portfolio/ai-support-chatbot.jpg",
    CAT.ai,
    L("AI Customer Support Chatbot", "روبوت دعم العملاء الذكي"),
  ),
  project(
    "/img/portfolio/sales-forecasting.jpg",
    CAT.ai,
    L("Sales Forecasting Dashboard", "لوحة توقع المبيعات"),
  ),
  project(
    "/img/portfolio/quality-inspection.jpg",
    CAT.ai,
    L("Smart Quality Inspection", "نظام فحص الجودة الذكي"),
  ),

  // ───────────── Others ─────────────
  project(
    "/img/portfolio/hr-payroll.jpg",
    CAT.others,
    L("HR & Payroll System", "نظام الموارد البشرية والرواتب"),
  ),
  project(
    "/img/portfolio/inventory-system.jpg",
    CAT.others,
    L("Inventory Management System", "نظام إدارة المخزون"),
  ),
];

const heading = {
  title: L("Our", "معرض"),
  highlightText: L("Portfolio", "أعمالنا"),
  subTitle: L(
    "A selection of apps, websites and AI products we have built for clients across different industries.",
    "مجموعة مختارة من التطبيقات والمواقع ومنتجات الذكاء الاصطناعي التي طورناها لعملاء في مختلف القطاعات.",
  ),
};

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  const section =
    (await Portfolio.findOne()) ??
    new Portfolio({ ...heading, portfolioList: [] });

  let added = 0;
  let updated = 0;

  for (const item of portfolioList) {
    // same project name can exist in two tabs, so match on name + category
    const existing = section.portfolioList.find(
      (p: any) =>
        p.projectName?.en === item.projectName.en &&
        p.category?.en === item.category.en,
    );
    if (existing) {
      // update in place so re-running refreshes the data
      (existing as any).set(item);
      updated++;
    } else {
      section.portfolioList.push(item as any);
      added++;
    }
  }

  section.markModified("portfolioList");
  await section.save();
  console.log(`Added ${added} projects, updated ${updated}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
