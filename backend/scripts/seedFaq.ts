import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { Faq } from "../src/app/modules/faq/faq.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

const faq = (question: Text, answer: Text) => ({
  question,
  answer,
  status: "active" as const,
});

const faqs = [
  // ───────────── Company & services ─────────────
  faq(
    L("What services do you offer?", "ما الخدمات التي تقدمونها؟"),
    L(
      "We build AI solutions (chatbots, automation, computer vision and predictive analytics), mobile apps, websites and e-commerce stores. We also supply, install and support IT equipment such as POS systems, CCTV, networking, firewalls, phone systems, servers, computers and printers.",
      "نطور حلول الذكاء الاصطناعي (روبوتات المحادثة والأتمتة والرؤية الحاسوبية والتحليلات التنبؤية)، وتطبيقات الجوال والمواقع والمتاجر الإلكترونية. كما نوفر ونركّب وندعم معدات تقنية المعلومات مثل أنظمة نقاط البيع وكاميرات المراقبة والشبكات وجدران الحماية وأنظمة الهاتف والخوادم والحواسيب والطابعات.",
    ),
  ),
  faq(
    L("How do I get started?", "كيف أبدأ التعامل معكم؟"),
    L(
      "Contact us and tell us about your idea or problem. We will arrange a discovery conversation to understand your goals, users and challenges, and then send you a clear plan with scope, timeline and cost.",
      "تواصل معنا وأخبرنا عن فكرتك أو مشكلتك. سنرتب محادثة استكشافية لنفهم أهدافك ومستخدميك وتحدياتك، ثم نرسل لك خطة واضحة بالنطاق والجدول الزمني والتكلفة.",
    ),
  ),
  faq(
    L("What is your work process?", "ما هي آلية عملكم؟"),
    L(
      "We follow five steps: Discover (we learn your goals), Plan (a roadmap with scope and milestones), Design (interfaces you approve before we build), Develop (secure, tested code) and Launch (smooth deployment followed by ongoing support).",
      "نتبع خمس خطوات: الاستكشاف (نتعرف على أهدافك)، والتخطيط (خارطة طريق بالنطاق والمراحل)، والتصميم (واجهات تعتمدها قبل البناء)، والتطوير (كود آمن ومختبر)، والإطلاق (نشر سلس يتبعه دعم مستمر).",
    ),
  ),
  faq(
    L("How long does a project take?", "كم يستغرق تنفيذ المشروع؟"),
    L(
      "It depends on the size and complexity of the project. A simple website is much faster than a mobile app or an AI system. We agree on a clear timeline with milestones during the planning step and we stick to it.",
      "يعتمد ذلك على حجم المشروع وتعقيده. فالموقع البسيط أسرع بكثير من تطبيق الجوال أو نظام الذكاء الاصطناعي. نتفق على جدول زمني واضح بمراحل محددة أثناء التخطيط ونلتزم به.",
    ),
  ),
  faq(
    L("How much will my project cost?", "كم ستبلغ تكلفة مشروعي؟"),
    L(
      "The cost depends on what you need. After the discovery step we give you an honest quote with a clear scope, with no hidden costs or surprises.",
      "تعتمد التكلفة على ما تحتاجه. بعد مرحلة الاستكشاف نقدم لك عرض سعر صادقاً بنطاق عمل واضح، دون تكاليف خفية أو مفاجآت.",
    ),
  ),

  // ───────────── AI services ─────────────
  faq(
    L(
      "What is an AI chatbot and how can it help my business?",
      "ما هو روبوت المحادثة الذكي وكيف يفيد شركتي؟",
    ),
    L(
      "An AI chatbot answers customer questions 24/7, qualifies leads and connects to your CRM and support tools. It is trained on your own content and hands the conversation to your team when a person is needed, so customers get fast help and your team focuses on important conversations.",
      "روبوت المحادثة الذكي يجيب عن أسئلة العملاء على مدار الساعة ويصنّف العملاء المحتملين ويتكامل مع نظام إدارة العملاء وأدوات الدعم. يتم تدريبه على محتواك الخاص ويحوّل المحادثة إلى فريقك عند الحاجة، فيحصل العملاء على مساعدة سريعة ويركز فريقك على المحادثات المهمة.",
    ),
  ),
  faq(
    L(
      "Can the chatbot talk to customers in Arabic and English?",
      "هل يستطيع الروبوت التحدث مع العملاء بالعربية والإنجليزية؟",
    ),
    L(
      "Yes. Our chatbots are built to understand and reply in both Arabic and English, so each customer can talk in the language they prefer.",
      "نعم. تم بناء روبوتاتنا لتفهم وترد بالعربية والإنجليزية معاً، ليتحدث كل عميل باللغة التي يفضلها.",
    ),
  ),
  faq(
    L(
      "What can AI automation do for my team?",
      "ماذا تستطيع الأتمتة بالذكاء الاصطناعي أن تقدم لفريقي؟",
    ),
    L(
      "AI automation takes over repetitive work such as approval routing, data entry and document processing. It saves hours every week, reduces mistakes and lets your people spend their time on higher value work.",
      "تتولى الأتمتة بالذكاء الاصطناعي الأعمال المتكررة مثل توجيه الموافقات وإدخال البيانات ومعالجة المستندات. وهي توفر ساعات كل أسبوع وتقلل الأخطاء وتتيح لموظفيك التفرغ للأعمال الأعلى قيمة.",
    ),
  ),
  faq(
    L("What is computer vision used for?", "فيما تُستخدم الرؤية الحاسوبية؟"),
    L(
      "Computer vision turns images and camera video into useful information. Common uses are object detection, image recognition, quality inspection on production lines and smart surveillance with real-time alerts.",
      "تحوّل الرؤية الحاسوبية الصور وفيديو الكاميرات إلى معلومات مفيدة. ومن استخداماتها الشائعة الكشف عن الأجسام والتعرف على الصور وفحص الجودة في خطوط الإنتاج والمراقبة الذكية مع تنبيهات فورية.",
    ),
  ),
  faq(
    L(
      "What is predictive analytics and what data do I need?",
      "ما هي التحليلات التنبؤية وما البيانات التي أحتاجها؟",
    ),
    L(
      "Predictive analytics uses your past data to forecast demand, risk and customer behaviour. You usually need sales, customer or operations records. We review your data, prepare it, train the models and show the results in clear dashboards.",
      "تستخدم التحليلات التنبؤية بياناتك السابقة للتنبؤ بالطلب والمخاطر وسلوك العملاء. تحتاج عادة إلى سجلات المبيعات أو العملاء أو العمليات. نراجع بياناتك ونجهزها وندرب النماذج ونعرض النتائج في لوحات معلومات واضحة.",
    ),
  ),

  // ───────────── Development ─────────────
  faq(
    L("Which technologies do you use?", "ما التقنيات التي تستخدمونها؟"),
    L(
      "We work with React, Node.js, PHP, Bootstrap, WordPress, WooCommerce and Umbraco for web and CMS projects, Swift and Kotlin for mobile apps, MySQL and SQL Server for databases, and Figma for design.",
      "نعمل بتقنيات React وNode.js وPHP وBootstrap وWordPress وWooCommerce وUmbraco لمشاريع الويب وأنظمة إدارة المحتوى، وSwift وKotlin لتطبيقات الجوال، وMySQL وSQL Server لقواعد البيانات، وFigma للتصميم.",
    ),
  ),
  faq(
    L(
      "Do you build mobile apps for both iOS and Android?",
      "هل تطورون تطبيقات الجوال لنظامي iOS وأندرويد؟",
    ),
    L(
      "Yes. We build apps for iPhone and Android, from the first design to publishing on the App Store and Google Play, and we keep supporting and updating them after launch.",
      "نعم. نطور تطبيقات للآيفون والأندرويد، من التصميم الأول حتى النشر على آب ستور وجوجل بلاي، ونواصل دعمها وتحديثها بعد الإطلاق.",
    ),
  ),
  faq(
    L(
      "Can you build an online store for my business?",
      "هل يمكنكم بناء متجر إلكتروني لشركتي؟",
    ),
    L(
      "Yes. We build fast, mobile-friendly e-commerce stores with product management, secure payments, order tracking and Arabic and English versions, using platforms like WooCommerce or custom development.",
      "نعم. نبني متاجر إلكترونية سريعة ومناسبة للجوال مع إدارة المنتجات والدفع الآمن وتتبع الطلبات ونسختين عربية وإنجليزية، باستخدام منصات مثل ووكومرس أو التطوير المخصص.",
    ),
  ),

  // ───────────── IT products ─────────────
  faq(
    L(
      "Do you supply and install IT equipment?",
      "هل توفرون وتركّبون معدات تقنية المعلومات؟",
    ),
    L(
      "Yes. We supply, install and support POS systems, network switches, CCTV cameras, routers and Wi-Fi access points, door access and time attendance, Fortigate firewalls, Grandstream IP-PABX phone systems, servers and storage, laptops and desktops, and printers and scanners.",
      "نعم. نوفر ونركّب وندعم أنظمة نقاط البيع وسويتشات الشبكات وكاميرات المراقبة والراوترات ونقاط الوصول اللاسلكية وأنظمة التحكم في الدخول والحضور وجدران حماية فورتيجيت وسنترالات IP-PABX من جراند ستريم والخوادم وأنظمة التخزين واللابتوبات وأجهزة سطح المكتب والطابعات والماسحات الضوئية.",
    ),
  ),

  // ───────────── Support, security, trust ─────────────
  faq(
    L(
      "Do you provide support after the project is launched?",
      "هل تقدمون الدعم بعد إطلاق المشروع؟",
    ),
    L(
      "Yes. We offer fast support whenever you need it, even after launch, and we keep your solution updated as your business grows.",
      "نعم. نقدم دعماً سريعاً وقتما تحتاجه، حتى بعد الإطلاق، ونبقي حلك محدّثاً مع نمو أعمالك.",
    ),
  ),
  faq(
    L("Is my data safe with you?", "هل بياناتي آمنة لديكم؟"),
    L(
      "Security is built into every solution we deliver. We follow secure development practices, test at every stage and can protect your network with firewalls, backups and access control.",
      "الأمان مدمج في كل حل نقدمه. نتبع ممارسات تطوير آمنة ونختبر في كل مرحلة، ويمكننا حماية شبكتك بجدران الحماية والنسخ الاحتياطي والتحكم في الدخول.",
    ),
  ),
  faq(
    L(
      "Can I see examples of your work?",
      "هل يمكنني الاطلاع على نماذج من أعمالكم؟",
    ),
    L(
      "Yes. Visit the Portfolio section of our website to see mobile apps, websites, e-commerce stores and AI products we have built for clients in different industries.",
      "نعم. تفضل بزيارة قسم أعمالنا في موقعنا لمشاهدة تطبيقات الجوال والمواقع والمتاجر الإلكترونية ومنتجات الذكاء الاصطناعي التي طورناها لعملاء في مختلف القطاعات.",
    ),
  ),
];

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  // each FAQ is its own document; matched by the English question so re-running is safe
  const result = await Faq.bulkWrite(
    faqs.map((item) => ({
      updateOne: {
        filter: { "question.en": item.question.en },
        update: { $set: item },
        upsert: true,
      },
    })),
  );

  console.log(
    `Added ${result.upsertedCount} FAQs, updated ${result.modifiedCount}`,
  );
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
