import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { AboutUs } from "../src/app/modules/aboutUs/about.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

const highlight = (icon: string, title: Text, desc: Text) => ({
  icon,
  title,
  desc,
});

// NOTE: `icon` holds a Lucide icon name (Target, Eye, Gem). Change it if your frontend expects something else.
const highlights = [
  highlight(
    "Target",
    L("Our Mission", "رسالتنا"),
    L(
      "To deliver reliable, innovative and scalable technology solutions that help our clients grow and succeed.",
      "تقديم حلول تقنية موثوقة ومبتكرة وقابلة للتوسع تساعد عملاءنا على النمو والنجاح.",
    ),
  ),
  highlight(
    "Eye",
    L("Our Vision", "رؤيتنا"),
    L(
      "To be a globally trusted technology partner, known for quality, creativity and long-term client relationships.",
      "أن نكون شريكاً تقنياً موثوقاً عالمياً، معروفاً بالجودة والإبداع وعلاقات العملاء طويلة الأمد.",
    ),
  ),
  highlight(
    "Gem",
    L("Our Core Values", "قيمنا الأساسية"),
    L(
      "Quality, integrity, innovation and care. We work honestly, put our clients first and never stop improving.",
      "الجودة والنزاهة والابتكار والاهتمام. نعمل بصدق ونضع عملاءنا أولاً ولا نتوقف عن التحسين.",
    ),
  ),
];

const data = {
  title: L(
    "Building technology that moves businesses forward",
    "نبني تقنية تدفع الأعمال إلى الأمام",
  ),
  // first paragraph
  subTitle: L(
    "We are a team of designers, engineers and strategists who turn ideas into reliable digital products, from mobile apps and ecommerce platforms to websites and AI-powered solutions.",
    "نحن فريق من المصممين والمهندسين والاستراتيجيين نحوّل الأفكار إلى منتجات رقمية موثوقة، من تطبيقات الجوال ومنصات التجارة الإلكترونية إلى المواقع والحلول المدعومة بالذكاء الاصطناعي.",
  ),
  highlightsTitle: L("What Drives Us", "ما يحركنا"),
  // second paragraph
  shortDesc: L(
    "Our approach is simple: understand the problem, build with care and keep improving. That is how we have earned long-term trust from clients across industries.",
    "نهجنا بسيط: نفهم المشكلة، ونبني بعناية، ونواصل التحسين. وبهذه الطريقة كسبنا ثقة العملاء على المدى الطويل في مختلف القطاعات.",
  ),
  // NOTE: replace with your real uploaded image path
  img: "/img/about/about-us.jpg",
  highlights,
  isDeleted: false,
};

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  // warn about fields that are not in your schema (Mongoose would silently drop them)
  const paths = AboutUs.schema.paths as Record<string, any>;
  const missing = Object.keys(data).filter((k) => !(k in paths));
  if (missing.length) {
    console.warn(
      `WARNING: these fields are not in your schema and will be dropped: ${missing.join(", ")}`,
    );
  }

  // About Us is a single document: create it, or overwrite it when it already exists
  const doc = await AboutUs.findOneAndUpdate(
    {},
    { $set: data },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  console.log(`About Us saved (id: ${doc._id})`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
