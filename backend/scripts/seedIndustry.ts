/**
 * seedIndustry.ts
 *
 * Seeds the Industries section (heading + 7 industries) into MongoDB.
 * Shape mirrors the IIndustries / IIndustry types used by the frontend.
 *
 * Place at:  backend/scripts/seedIndustry.ts
 * Run:       npx tsx scripts/seedIndustry.ts
 *
 * Needs MONGO_URI (or MONGODB_URI) in .env.
 * Adjust the model import below to match your backend path.
 */
import "dotenv/config";
import mongoose from "mongoose";
// 👇 adjust to your model path/export name
import { Industries } from "../src/app/modules/industries/industries.model";

type L = [en: string, ar: string];

const loc = ([en, ar]: L) => ({ en, ar });

interface IndustrySeed {
  slug: string;
  name: L; // card title, e.g. Healthcare
  sub: L;
  short: L;
  challenges: L[]; // 6
  why: L[]; // 6
  counter: [label: L, value: string][]; // 4
  desc: {
    intro: L[]; // paragraphs
    solutions: L[]; // bullet list under "How We Help"
    outcomes: L[]; // paragraphs under "Results You Can Expect"
  };
}

// Put the card images in your uploads folder with these names
// (or use full Cloudinary URLs).
const IMG_BASE = "/uploads/industries";

const H_HELP: L = ["How We Help", "كيف نساعدك"];
const H_RESULTS: L = ["Results You Can Expect", "النتائج التي يمكنك توقعها"];

const buildDesc = (d: IndustrySeed["desc"]) => {
  const build = (i: 0 | 1) =>
    [
      ...d.intro.map((p) => `<p>${p[i]}</p>`),
      `<h3>${H_HELP[i]}</h3>`,
      `<ul>${d.solutions.map((s) => `<li>${s[i]}</li>`).join("")}</ul>`,
      `<h3>${H_RESULTS[i]}</h3>`,
      ...d.outcomes.map((p) => `<p>${p[i]}</p>`),
    ].join("");
  return { en: build(0), ar: `<div dir="rtl">${build(1)}</div>` };
};

const buildIndustry = (s: IndustrySeed) => ({
  img: `${IMG_BASE}/${s.slug}.jpg`,
  title: loc(["IT Solutions for", "حلول تقنية لقطاع"]),
  highlightText: loc(s.name),
  subTitle: loc(s.sub),
  shortDesc: loc(s.short),
  challengesTitle: loc([
    `Challenges in ${s.name[0]}`,
    `التحديات في قطاع ${s.name[1]}`,
  ]),
  whyTitle: loc([
    `Why Choose Us for ${s.name[0]}`,
    `لماذا تختارنا في قطاع ${s.name[1]}`,
  ]),
  challenges: s.challenges.map((c) => ({ label: loc(c) })),
  Why: s.why.map((w) => ({ label: loc(w) })),
  counter: s.counter.map(([label, value]) => ({
    label: loc(label),
    value: { en: value, ar: value },
  })),
  desc: buildDesc(s.desc),
  isDeleted: false,
});

// -------------------------------------------------------------------
// DATA – same order as the industries on the website
// NOTE: counter values are placeholders – edit them to your real numbers.
// -------------------------------------------------------------------
const INDUSTRIES: IndustrySeed[] = [
  {
    slug: "healthcare",
    name: ["Healthcare", "الرعاية الصحية"],
    sub: ["Secure, connected digital care", "رعاية رقمية آمنة ومترابطة"],
    short: [
      "Hospital, clinic and lab software with secure patient data and always-on IT.",
      "برمجيات للمستشفيات والعيادات والمختبرات مع بيانات مرضى آمنة وبنية تقنية تعمل دون انقطاع.",
    ],
    challenges: [
      ["Protecting sensitive patient records", "حماية سجلات المرضى الحساسة"],
      [
        "Disconnected HIS, lab and pharmacy systems",
        "أنظمة المستشفى والمختبر والصيدلية غير المترابطة",
      ],
      [
        "Downtime that puts patient care at risk",
        "توقف الأنظمة الذي يهدد رعاية المرضى",
      ],
      [
        "Compliance with health-data regulations",
        "الامتثال للوائح البيانات الصحية",
      ],
      [
        "Long queues and manual appointment handling",
        "طوابير طويلة وحجز مواعيد يدوي",
      ],
      [
        "Ageing medical-room IT hardware",
        "أجهزة تقنية قديمة في الأقسام الطبية",
      ],
    ],
    why: [
      [
        "Experience with clinics, hospitals & labs",
        "خبرة مع العيادات والمستشفيات والمختبرات",
      ],
      [
        "Security-first, privacy-aware design",
        "تصميم يضع الأمان والخصوصية أولاً",
      ],
      [
        "24/7 support with fast on-site response",
        "دعم على مدار الساعة واستجابة ميدانية سريعة",
      ],
      [
        "Integration with existing medical systems",
        "تكامل مع الأنظمة الطبية الحالية",
      ],
      [
        "Bilingual English / Arabic interfaces",
        "واجهات ثنائية اللغة عربي / إنجليزي",
      ],
      [
        "Scalable from one clinic to a hospital group",
        "قابلة للتوسع من عيادة واحدة إلى مجموعة مستشفيات",
      ],
    ],
    counter: [
      [["Clinics & Hospitals Supported", "عيادات ومستشفيات مدعومة"], "25+"],
      [["System Uptime", "جاهزية الأنظمة"], "99.9%"],
      [["Patient Records Secured", "سجلات مرضى مؤمّنة"], "1M+"],
      [["Support Availability", "توفر الدعم"], "24/7"],
    ],
    desc: {
      intro: [
        [
          "Healthcare providers depend on technology that is fast, reliable and secure. From front-desk registration to the lab and pharmacy, every minute of downtime or every lost record directly affects patient care.",
          "يعتمد مقدمو الرعاية الصحية على تقنية سريعة وموثوقة وآمنة. فمن التسجيل في الاستقبال إلى المختبر والصيدلية، كل دقيقة توقف أو سجل مفقود تؤثر مباشرة على رعاية المرضى.",
        ],
        [
          "We design and support IT environments for clinics, polyclinics, hospitals and diagnostic labs, combining modern software with resilient infrastructure and strong data protection.",
          "نصمم وندعم بيئات تقنية المعلومات للعيادات والمجمعات الطبية والمستشفيات ومختبرات التشخيص، بدمج برمجيات حديثة مع بنية تحتية مرنة وحماية قوية للبيانات.",
        ],
      ],
      solutions: [
        [
          "Hospital & clinic management software with patient registration, billing and appointments",
          "برمجيات إدارة المستشفيات والعيادات مع تسجيل المرضى والفوترة والمواعيد",
        ],
        [
          "Electronic medical records (EMR) with role-based access and audit trails",
          "السجلات الطبية الإلكترونية (EMR) مع صلاحيات حسب الدور وسجلات تدقيق",
        ],
        [
          "Lab, radiology and pharmacy system integration",
          "ربط أنظمة المختبر والأشعة والصيدلية",
        ],
        [
          "Secure networks, Wi-Fi and server rooms built for 24/7 operation",
          "شبكات وواي فاي وغرف خوادم آمنة مصممة للعمل على مدار الساعة",
        ],
        [
          "Encrypted backups and disaster recovery for patient data",
          "نسخ احتياطي مشفّر وتعافٍ من الكوارث لبيانات المرضى",
        ],
        [
          "Queue management, digital signage and patient self-service kiosks",
          "إدارة الطوابير واللوحات الرقمية وأكشاك الخدمة الذاتية للمرضى",
        ],
      ],
      outcomes: [
        [
          "Our clients reduce waiting times, eliminate paperwork errors and gain a single, accurate view of each patient — while meeting privacy and compliance requirements.",
          "يقلل عملاؤنا أوقات الانتظار ويتخلصون من أخطاء الأوراق ويحصلون على رؤية موحدة ودقيقة لكل مريض، مع الالتزام بمتطلبات الخصوصية والامتثال.",
        ],
        [
          "With proactive monitoring and an annual maintenance contract, your medical staff can focus on care, not on computers.",
          "ومع المراقبة الاستباقية وعقد الصيانة السنوي، يتفرغ طاقمك الطبي للرعاية بدلاً من الانشغال بالأجهزة.",
        ],
      ],
    },
  },
  {
    slug: "education",
    name: ["Education", "التعليم"],
    sub: ["Smarter schools and campuses", "مدارس وجامعات أذكى"],
    short: [
      "Campus networks, learning platforms and school management software.",
      "شبكات الحرم التعليمي ومنصات التعلم وبرمجيات إدارة المدارس.",
    ],
    challenges: [
      [
        "Unreliable Wi-Fi across large campuses",
        "ضعف شبكة الواي فاي في الحرم الكبير",
      ],
      ["Limited budgets for IT upgrades", "ميزانيات محدودة لتحديث التقنية"],
      ["Managing hundreds of student devices", "إدارة مئات أجهزة الطلاب"],
      ["Keeping students safe online", "حماية الطلاب على الإنترنت"],
      [
        "Manual attendance, fees and result processing",
        "الحضور والرسوم والنتائج بشكل يدوي",
      ],
      ["Smooth remote and hybrid learning", "تعلم عن بُعد وهجين بسلاسة"],
    ],
    why: [
      [
        "Education-ready, budget-friendly packages",
        "حزم مناسبة للتعليم وبأسعار مدروسة",
      ],
      [
        "Campus-wide Wi-Fi design and deployment",
        "تصميم وتنفيذ واي فاي لكامل الحرم",
      ],
      [
        "Content filtering & child-safe security",
        "تصفية المحتوى وأمان مناسب للأطفال",
      ],
      [
        "Custom ERP for fees, attendance & exams",
        "نظام ERP مخصص للرسوم والحضور والامتحانات",
      ],
      ["Device leasing and AMC for labs", "تأجير الأجهزة وعقود صيانة للمعامل"],
      ["Training for teachers and administrators", "تدريب للمعلمين والإداريين"],
    ],
    counter: [
      [["Schools & Institutes Served", "مدارس ومعاهد مخدومة"], "30+"],
      [["Student Devices Managed", "أجهزة طلاب مُدارة"], "5,000+"],
      [["Campus Wi-Fi Uptime", "جاهزية واي فاي الحرم"], "99.5%"],
      [["Support Availability", "توفر الدعم"], "24/7"],
    ],
    desc: {
      intro: [
        [
          "Modern education runs on technology — from smart classrooms and computer labs to online assessments and parent communication. Schools and colleges need IT that is dependable, safe and affordable.",
          "يعتمد التعليم الحديث على التقنية، من الفصول الذكية ومعامل الحاسوب إلى الاختبارات الإلكترونية والتواصل مع أولياء الأمور. وتحتاج المدارس والكليات إلى تقنية موثوقة وآمنة وبتكلفة مناسبة.",
        ],
        [
          "We help schools, colleges and training institutes build connected campuses and digitise administration so teachers can spend more time teaching.",
          "نساعد المدارس والكليات ومعاهد التدريب على بناء حرم تعليمي مترابط ورقمنة الإدارة ليقضي المعلمون وقتاً أكبر في التدريس.",
        ],
      ],
      solutions: [
        [
          "School & college management software for admissions, attendance, fees, timetables and results",
          "برمجيات إدارة المدارس والكليات للقبول والحضور والرسوم والجداول والنتائج",
        ],
        [
          "Campus-wide Wi-Fi and structured cabling",
          "واي فاي وكابلات منظمة لكامل الحرم",
        ],
        [
          "Computer labs, interactive displays and smart-classroom setups",
          "معامل حاسوب وشاشات تفاعلية وتجهيز الفصول الذكية",
        ],
        [
          "Learning management systems and online exam platforms",
          "أنظمة إدارة التعلم ومنصات الاختبارات الإلكترونية",
        ],
        [
          "Web filtering and endpoint security for student devices",
          "تصفية الويب وحماية الأجهزة لأجهزة الطلاب",
        ],
        [
          "Parent mobile apps for notices, fee payment and progress reports",
          "تطبيقات جوال لأولياء الأمور للإشعارات والدفع وتقارير التقدم",
        ],
      ],
      outcomes: [
        [
          "Institutions we support see less admin work, faster fee collection, safer internet use and a more engaging classroom experience.",
          "تلاحظ المؤسسات التي ندعمها انخفاض العمل الإداري وتسارع تحصيل الرسوم وأماناً أكبر على الإنترنت وتجربة صفية أكثر تفاعلاً.",
        ],
        [
          "Flexible AMC and leasing plans keep labs running year-round without a large upfront investment.",
          "وتحافظ خطط الصيانة السنوية والتأجير المرنة على عمل المعامل طوال العام دون استثمار أولي كبير.",
        ],
      ],
    },
  },
  {
    slug: "retail-ecommerce",
    name: ["Retail & E-commerce", "التجزئة والتجارة الإلكترونية"],
    sub: ["Sell more, online and in-store", "بِع أكثر عبر الإنترنت وفي المتجر"],
    short: [
      "POS, inventory, online stores and payments for modern retailers.",
      "نقاط بيع ومخزون ومتاجر إلكترونية ومدفوعات للتجار العصريين.",
    ],
    challenges: [
      [
        "Stock mismatches between store and website",
        "عدم تطابق المخزون بين المتجر والموقع",
      ],
      ["Slow checkout and billing errors", "بطء الدفع وأخطاء الفوترة"],
      ["Managing many branches and warehouses", "إدارة فروع ومستودعات متعددة"],
      [
        "Low online visibility and conversions",
        "ضعف الظهور والتحويل عبر الإنترنت",
      ],
      ["Payment security and fraud risk", "أمان المدفوعات ومخاطر الاحتيال"],
      [
        "No clear view of sales and profit",
        "غياب رؤية واضحة للمبيعات والأرباح",
      ],
    ],
    why: [
      [
        "POS, billing and inventory in one system",
        "نقاط البيع والفوترة والمخزون في نظام واحد",
      ],
      [
        "Fast, SEO-ready bilingual online stores",
        "متاجر إلكترونية سريعة ومهيأة للبحث وثنائية اللغة",
      ],
      [
        "Barcode, printer and hardware supply",
        "توريد الباركود والطابعات والأجهزة",
      ],
      ["Secure payment gateway integration", "ربط آمن ببوابات الدفع"],
      ["Real-time sales dashboards", "لوحات مبيعات لحظية"],
      ["Support during peak sale seasons", "دعم خلال مواسم الذروة"],
    ],
    counter: [
      [["Retail Businesses Served", "أعمال تجزئة مخدومة"], "60+"],
      [["Online Stores Launched", "متاجر إلكترونية أُطلقت"], "20+"],
      [["Invoices Processed Monthly", "فواتير شهرياً"], "100K+"],
      [["Support Availability", "توفر الدعم"], "24/7"],
    ],
    desc: {
      intro: [
        [
          "Today's shoppers expect a seamless experience whether they walk into your store, browse your website or order on mobile. Retailers need systems that keep stock, prices and orders in sync everywhere.",
          "يتوقع المتسوقون اليوم تجربة سلسة سواء دخلوا متجرك أو تصفحوا موقعك أو طلبوا عبر الجوال. ويحتاج التجار إلى أنظمة تُبقي المخزون والأسعار والطلبات متزامنة في كل مكان.",
        ],
        [
          "We build and support the complete retail technology stack — from the billing counter to the online storefront — so you can sell more and worry less.",
          "نبني وندعم منظومة التجزئة التقنية كاملة، من كاونتر الفوترة إلى المتجر الإلكتروني، لتبيع أكثر وتقلق أقل.",
        ],
      ],
      solutions: [
        [
          "Billing & inventory software with barcode, GST/VAT invoicing and multi-branch support",
          "برمجيات الفوترة والمخزون بالباركود وفواتير ضريبية ودعم الفروع المتعددة",
        ],
        [
          "POS terminals, receipt printers, scanners and cash drawers",
          "أجهزة نقاط البيع وطابعات الإيصالات وقارئات الباركود وأدراج النقد",
        ],
        [
          "E-commerce websites and mobile apps with Arabic and English storefronts",
          "مواقع تجارة إلكترونية وتطبيقات جوال بواجهات عربية وإنجليزية",
        ],
        [
          "Payment gateway, delivery and marketplace integrations",
          "ربط بوابات الدفع والتوصيل والأسواق الإلكترونية",
        ],
        [
          "SEO and digital marketing to bring in customers",
          "تحسين محركات البحث والتسويق الرقمي لجذب العملاء",
        ],
        [
          "Sales analytics dashboards for owners and managers",
          "لوحات تحليل المبيعات للملاك والمدراء",
        ],
      ],
      outcomes: [
        [
          "Retailers gain accurate stock, faster checkout, fewer billing mistakes and a growing online channel — all visible in one dashboard.",
          "يحصل التجار على مخزون دقيق ودفع أسرع وأخطاء فوترة أقل وقناة إلكترونية متنامية، يظهر كل ذلك في لوحة واحدة.",
        ],
        [
          "Our support team stays available during festivals and sales campaigns, when downtime costs the most.",
          "ويبقى فريق الدعم لدينا متاحاً خلال المواسم والحملات، حيث يكون التوقف أكثر كلفة.",
        ],
      ],
    },
  },
  {
    slug: "manufacturing",
    name: ["Manufacturing", "التصنيع"],
    sub: ["Connected, efficient production", "إنتاج متصل وفعّال"],
    short: [
      "ERP, IoT and industrial networks that keep factories running.",
      "أنظمة ERP وإنترنت الأشياء وشبكات صناعية تُبقي المصانع تعمل.",
    ],
    challenges: [
      [
        "Unplanned machine and system downtime",
        "توقف الآلات والأنظمة غير المخطط له",
      ],
      [
        "Poor visibility of production and inventory",
        "ضعف الرؤية على الإنتاج والمخزون",
      ],
      [
        "Paper-based quality and maintenance records",
        "سجلات الجودة والصيانة الورقية",
      ],
      [
        "Harsh environments for IT equipment",
        "بيئات قاسية على المعدات التقنية",
      ],
      [
        "Cyber risk to operational technology",
        "المخاطر السيبرانية على التقنية التشغيلية",
      ],
      [
        "Disconnected shop floor and office systems",
        "انفصال أنظمة الإنتاج عن أنظمة المكاتب",
      ],
    ],
    why: [
      ["ERP and production-planning expertise", "خبرة في ERP وتخطيط الإنتاج"],
      [
        "IoT sensors for real-time machine data",
        "حساسات IoT لبيانات الآلات اللحظية",
      ],
      [
        "Rugged networks and industrial-grade hardware",
        "شبكات متينة وأجهزة صناعية",
      ],
      ["Segmented, secure OT / IT networks", "شبكات OT / IT آمنة ومقسمة"],
      ["Preventive maintenance contracts (AMC)", "عقود صيانة وقائية (AMC)"],
      ["Custom software for your exact process", "برمجيات مخصصة لعمليتك بدقة"],
    ],
    counter: [
      [["Factories & Plants Served", "مصانع ومنشآت مخدومة"], "15+"],
      [["Machines Connected", "آلات متصلة"], "500+"],
      [["Downtime Reduced", "تقليل التوقف"], "40%"],
      [["Support Availability", "توفر الدعم"], "24/7"],
    ],
    desc: {
      intro: [
        [
          "In manufacturing, every minute of stopped production is lost revenue. Factories need technology that connects machines, people and data across the plant and the head office.",
          "في التصنيع، كل دقيقة توقف إنتاج تعني خسارة في الإيرادات. تحتاج المصانع إلى تقنية تربط الآلات والأفراد والبيانات عبر المصنع والمكتب الرئيسي.",
        ],
        [
          "We deliver ERP, automation and infrastructure solutions that improve visibility, reduce waste and keep production running smoothly.",
          "نقدّم حلول ERP والأتمتة والبنية التحتية التي تحسّن الرؤية وتقلل الهدر وتُبقي الإنتاج يسير بسلاسة.",
        ],
      ],
      solutions: [
        [
          "ERP for production planning, inventory, purchasing and costing",
          "أنظمة ERP لتخطيط الإنتاج والمخزون والمشتريات والتكاليف",
        ],
        [
          "IoT sensors and dashboards for machine status, energy and output",
          "حساسات ولوحات IoT لحالة الآلات والطاقة والإنتاج",
        ],
        [
          "Industrial Wi-Fi, fibre backbone and rugged network equipment",
          "واي فاي صناعي وشبكة ألياف ضوئية ومعدات شبكات متينة",
        ],
        [
          "Barcode / RFID tracking for raw materials and finished goods",
          "تتبع بالباركود / RFID للمواد الخام والمنتجات النهائية",
        ],
        [
          "Cyber security for plant networks and critical systems",
          "أمن سيبراني لشبكات المصنع والأنظمة الحيوية",
        ],
        [
          "Backup and disaster recovery for production data",
          "نسخ احتياطي وتعافٍ من الكوارث لبيانات الإنتاج",
        ],
      ],
      outcomes: [
        [
          "Manufacturers gain real-time insight, fewer breakdowns, tighter inventory control and faster decisions from reliable data.",
          "يحصل المصنّعون على رؤية لحظية وأعطال أقل وتحكم أدق بالمخزون وقرارات أسرع اعتماداً على بيانات موثوقة.",
        ],
        [
          "Scheduled maintenance and quick on-site response protect your uptime and your delivery commitments.",
          "وتحمي الصيانة المجدولة والاستجابة الميدانية السريعة جاهزيتك والتزاماتك بالتسليم.",
        ],
      ],
    },
  },
  {
    slug: "hospitality",
    name: ["Hospitality", "الضيافة"],
    sub: ["Technology that delights guests", "تقنية تُسعد الضيوف"],
    short: [
      "Hotel, restaurant and resort systems for seamless guest experiences.",
      "أنظمة للفنادق والمطاعم والمنتجعات لتجربة ضيوف سلسة.",
    ],
    challenges: [
      [
        "Slow check-in and booking handling",
        "بطء تسجيل الدخول ومعالجة الحجوزات",
      ],
      [
        "Guest Wi-Fi that drops or slows down",
        "واي فاي الضيوف الضعيف أو المتقطع",
      ],
      [
        "Disconnected front desk, kitchen and billing",
        "انفصال الاستقبال والمطبخ والفوترة",
      ],
      ["Protecting guest and payment data", "حماية بيانات الضيوف والمدفوعات"],
      ["Managing multiple properties centrally", "إدارة منشآت متعددة مركزياً"],
      ["Rising energy and operating costs", "ارتفاع تكاليف الطاقة والتشغيل"],
    ],
    why: [
      [
        "Hotel & restaurant software specialists",
        "متخصصون في برمجيات الفنادق والمطاعم",
      ],
      ["High-density guest Wi-Fi design", "تصميم واي فاي عالي الكثافة للضيوف"],
      ["Smart-room automation and IoT", "أتمتة الغرف الذكية وإنترنت الأشياء"],
      [
        "PCI-aware payment & data security",
        "أمان للمدفوعات والبيانات يراعي معايير PCI",
      ],
      [
        "Centralised multi-property reporting",
        "تقارير مركزية للمنشآت المتعددة",
      ],
      ["Round-the-clock support, 365 days", "دعم على مدار الساعة طوال العام"],
    ],
    counter: [
      [["Hotels & Restaurants Served", "فنادق ومطاعم مخدومة"], "20+"],
      [["Smart Rooms Installed", "غرف ذكية مُركّبة"], "800+"],
      [["Guest Wi-Fi Uptime", "جاهزية واي فاي الضيوف"], "99.9%"],
      [["Support Availability", "توفر الدعم"], "24/7"],
    ],
    desc: {
      intro: [
        [
          "In hospitality, technology is part of the guest experience. A fast check-in, reliable Wi-Fi, a connected restaurant and a comfortable smart room all shape how guests remember your property.",
          "في قطاع الضيافة، التقنية جزء من تجربة الضيف. فتسجيل الدخول السريع وواي فاي موثوق ومطعم متصل وغرفة ذكية مريحة كلها تصنع انطباع الضيوف عن منشأتك.",
        ],
        [
          "We equip hotels, resorts, restaurants and cafés with integrated systems that make operations smoother and guests happier.",
          "نجهز الفنادق والمنتجعات والمطاعم والمقاهي بأنظمة متكاملة تجعل التشغيل أسلس والضيوف أكثر سعادة.",
        ],
      ],
      solutions: [
        [
          "Property management, booking and billing software",
          "برمجيات إدارة المنشآت والحجوزات والفوترة",
        ],
        [
          "Restaurant POS, kitchen display and table-ordering systems",
          "نقاط بيع المطاعم وشاشات المطبخ وأنظمة طلب الطاولات",
        ],
        [
          "High-capacity guest Wi-Fi with secure login portals",
          "واي فاي عالي السعة للضيوف مع بوابات دخول آمنة",
        ],
        [
          "Smart-room automation for lighting, climate, curtains and locks",
          "أتمتة الغرف الذكية للإضاءة والتكييف والستائر والأقفال",
        ],
        [
          "CCTV, access control and digital signage",
          "كاميرات المراقبة والتحكم بالدخول واللوحات الرقمية",
        ],
        [
          "Energy-management sensors to cut operating costs",
          "حساسات إدارة الطاقة لخفض تكاليف التشغيل",
        ],
      ],
      outcomes: [
        [
          "Properties see faster service, fewer billing errors, happier guests and lower energy bills, with live reports for owners and managers.",
          "تشهد المنشآت خدمة أسرع وأخطاء فوترة أقل وضيوفاً أكثر رضا وفواتير طاقة أقل، مع تقارير لحظية للملاك والمدراء.",
        ],
        [
          "Our 24/7 team understands that hospitality never closes, and neither does our support.",
          "ويدرك فريقنا العامل على مدار الساعة أن الضيافة لا تتوقف، وكذلك دعمنا.",
        ],
      ],
    },
  },
  {
    slug: "banking-finance",
    name: ["Banking & Finance", "الخدمات المصرفية والمالية"],
    sub: [
      "Secure, compliant financial technology",
      "تقنية مالية آمنة وملتزمة بالمعايير",
    ],
    short: [
      "Secure infrastructure, fintech apps and compliance for financial firms.",
      "بنية تحتية آمنة وتطبيقات مالية وامتثال للمؤسسات المالية.",
    ],
    challenges: [
      [
        "Strict security and regulatory compliance",
        "متطلبات أمان وامتثال تنظيمي صارمة",
      ],
      [
        "Rising phishing, fraud and ransomware threats",
        "تزايد التصيد والاحتيال وفيروسات الفدية",
      ],
      ["Zero tolerance for system downtime", "عدم التسامح مع توقف الأنظمة"],
      ["Legacy systems that are hard to modernise", "أنظمة قديمة يصعب تحديثها"],
      [
        "Growing customer demand for digital channels",
        "تزايد الطلب على القنوات الرقمية",
      ],
      [
        "Reliable audit trails and data retention",
        "سجلات تدقيق وحفظ بيانات موثوقة",
      ],
    ],
    why: [
      [
        "Security-first architecture and testing",
        "بنية واختبارات تضع الأمان أولاً",
      ],
      [
        "High-availability infrastructure and DR",
        "بنية عالية التوافرية وتعافٍ من الكوارث",
      ],
      [
        "Experience building fintech and payment apps",
        "خبرة في بناء تطبيقات التقنية المالية والدفع",
      ],
      [
        "Penetration testing & security audits",
        "اختبار الاختراق وتدقيق الأمان",
      ],
      [
        "Secure integration with legacy core systems",
        "تكامل آمن مع الأنظمة الأساسية القديمة",
      ],
      ["Strict confidentiality and NDAs", "سرية صارمة واتفاقيات عدم إفصاح"],
    ],
    counter: [
      [["Financial Firms Served", "مؤسسات مالية مخدومة"], "10+"],
      [["Security Audits Completed", "عمليات تدقيق أمني منجزة"], "50+"],
      [["System Availability", "توافرية الأنظمة"], "99.99%"],
      [["Support Availability", "توفر الدعم"], "24/7"],
    ],
    desc: {
      intro: [
        [
          "Banks, microfinance firms, insurers, exchange houses and fintech start-ups handle the most sensitive data there is. Customers expect their money and information to be protected and available at all times.",
          "تتعامل البنوك وشركات التمويل الصغير وشركات التأمين ومحلات الصرافة وشركات التقنية المالية مع أكثر البيانات حساسية. ويتوقع العملاء حماية أموالهم ومعلوماتهم وتوفرها في كل وقت.",
        ],
        [
          "We provide secure, resilient technology and custom software that help financial organisations modernise services while meeting regulatory expectations.",
          "نوفر تقنية آمنة ومرنة وبرمجيات مخصصة تساعد المؤسسات المالية على تحديث خدماتها مع تلبية التوقعات التنظيمية.",
        ],
      ],
      solutions: [
        [
          "Layered cyber security: firewalls, endpoint protection, email security and SIEM monitoring",
          "أمن سيبراني متعدد الطبقات: جدران نارية وحماية الأجهزة وأمن البريد ومراقبة SIEM",
        ],
        [
          "Vulnerability assessment and penetration testing",
          "تقييم الثغرات واختبار الاختراق",
        ],
        [
          "High-availability servers, storage and disaster-recovery sites",
          "خوادم وتخزين عالية التوافرية ومواقع تعافٍ من الكوارث",
        ],
        [
          "Mobile banking, wallet and payment application development",
          "تطوير تطبيقات الخدمات المصرفية عبر الجوال والمحافظ والدفع",
        ],
        [
          "Loan, customer and accounting software with audit trails",
          "برمجيات القروض والعملاء والمحاسبة مع سجلات تدقيق",
        ],
        [
          "Secure branch networking, VPN and zero-trust access",
          "شبكات فروع آمنة وVPN ووصول بمبدأ انعدام الثقة",
        ],
      ],
      outcomes: [
        [
          "Financial clients benefit from stronger protection, near-zero downtime, faster digital services and audit-ready records.",
          "يستفيد عملاؤنا الماليون من حماية أقوى وتوقف شبه معدوم وخدمات رقمية أسرع وسجلات جاهزة للتدقيق.",
        ],
        [
          "Every engagement is covered by strict confidentiality, so your data and your customers' trust stay safe.",
          "وتغطي كل مهمة سرية صارمة، لتبقى بياناتك وثقة عملائك محفوظة.",
        ],
      ],
    },
  },
  {
    slug: "real-estate",
    name: ["Real Estate", "العقارات"],
    sub: [
      "Smarter buildings and property management",
      "مبانٍ وإدارة عقارات أذكى",
    ],
    short: [
      "Property software, smart buildings and secure networks for developers.",
      "برمجيات عقارات ومبانٍ ذكية وشبكات آمنة للمطورين.",
    ],
    challenges: [
      [
        "Tracking leads, units and payments manually",
        "متابعة العملاء والوحدات والدفعات يدوياً",
      ],
      [
        "Managing tenants, rent and maintenance requests",
        "إدارة المستأجرين والإيجارات وطلبات الصيانة",
      ],
      ["Connecting multiple buildings and sites", "ربط مبانٍ ومواقع متعددة"],
      [
        "Security and access control for large properties",
        "الأمن والتحكم بالدخول في العقارات الكبيرة",
      ],
      ["Rising building energy costs", "ارتفاع تكاليف طاقة المباني"],
      ["Standing out with a strong online presence", "التميز بحضور رقمي قوي"],
    ],
    why: [
      [
        "Property & tenant management software",
        "برمجيات إدارة العقارات والمستأجرين",
      ],
      [
        "Smart building and IoT specialists",
        "متخصصون في المباني الذكية وإنترنت الأشياء",
      ],
      [
        "Structured cabling for towers and communities",
        "كابلات منظمة للأبراج والمجمعات",
      ],
      [
        "CCTV, access control and intercom integration",
        "تكامل الكاميرات والتحكم بالدخول والإنتركم",
      ],
      ["Websites and CRM for sales teams", "مواقع وأنظمة CRM لفرق المبيعات"],
      [
        "Long-term AMC for building systems",
        "عقود صيانة طويلة الأمد لأنظمة المباني",
      ],
    ],
    counter: [
      [["Developments Supported", "مشاريع مدعومة"], "35+"],
      [["Units with Smart Systems", "وحدات بأنظمة ذكية"], "3,000+"],
      [["Energy Savings Achieved", "توفير الطاقة المحقق"], "25%"],
      [["Support Availability", "توفر الدعم"], "24/7"],
    ],
    desc: {
      intro: [
        [
          "Real estate today is about more than bricks and land. Buyers and tenants expect smart homes, secure communities, easy online services and responsive management.",
          "لم يعد العقار اليوم مجرد حجر وأرض. يتوقع المشترون والمستأجرون منازل ذكية ومجمعات آمنة وخدمات إلكترونية سهلة وإدارة سريعة الاستجابة.",
        ],
        [
          "We support developers, brokers and property managers with the software and infrastructure to sell faster, manage better and operate more efficiently.",
          "ندعم المطورين والوسطاء ومديري العقارات بالبرمجيات والبنية التحتية اللازمة للبيع بشكل أسرع والإدارة بشكل أفضل والتشغيل بكفاءة أعلى.",
        ],
      ],
      solutions: [
        [
          "Real estate CRM and property-listing websites with Arabic and English support",
          "نظام CRM عقاري ومواقع عرض العقارات بدعم العربية والإنجليزية",
        ],
        [
          "Tenant, lease, rent-collection and maintenance management software",
          "برمجيات إدارة المستأجرين والعقود وتحصيل الإيجارات والصيانة",
        ],
        [
          "Smart-home and smart-building automation for lighting, climate and security",
          "أتمتة المنازل والمباني الذكية للإضاءة والتكييف والأمان",
        ],
        [
          "Structured cabling, Wi-Fi and fibre for towers and communities",
          "كابلات منظمة وواي فاي وألياف ضوئية للأبراج والمجمعات",
        ],
        [
          "CCTV, access control, parking and visitor-management systems",
          "كاميرات مراقبة وتحكم بالدخول ومواقف وإدارة الزوار",
        ],
        [
          "Energy monitoring to reduce building running costs",
          "مراقبة الطاقة لخفض تكاليف تشغيل المباني",
        ],
      ],
      outcomes: [
        [
          "Developers and managers close deals faster, collect rent on time, respond to tenants quickly and cut energy costs.",
          "يُنجز المطورون والمدراء الصفقات أسرع ويحصّلون الإيجارات في موعدها ويستجيبون للمستأجرين بسرعة ويخفضون تكاليف الطاقة.",
        ],
        [
          "With a long-term maintenance plan, your building systems stay reliable for residents for years.",
          "ومع خطة صيانة طويلة الأمد، تبقى أنظمة مبناك موثوقة للسكان لسنوات.",
        ],
      ],
    },
  },
];

// -------------------------------------------------------------------
// SECTION HEADING
// -------------------------------------------------------------------
const SECTION = {
  title: loc(["Industries", "القطاعات"]),
  highlightText: loc(["We Serve", "التي نخدمها"]),
  subTitle: loc([
    "Tailored IT, software and digital solutions built around the needs of your industry.",
    "حلول تقنية وبرمجية ورقمية مصممة خصيصاً لاحتياجات قطاعك.",
  ]),
};

// -------------------------------------------------------------------
// RUN
// -------------------------------------------------------------------
async function seedIndustry() {
  const uri = process.env.DATABASE_URL || process.env.DATABASE_URL;
  if (!uri)
    throw new Error("DATABASE_URL (or DATABASE_URL) is not set in .env");

  await mongoose.connect(uri);
  console.log("✅ MongoDB connected");

  // single-section document: replace instead of duplicating
  const removed = await Industries.deleteMany({});
  console.log(
    `🗑️  Removed ${removed.deletedCount} existing industries document(s)`,
  );

  const doc = await Industries.create({
    ...SECTION,
    industry: INDUSTRIES.map(buildIndustry),
    isDeleted: false,
  });

  console.log(
    `🌱 Seeded Industries section with ${doc.industry.length} industries`,
  );
}

seedIndustry()
  .catch((err) => {
    console.error("❌ Seeding failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    console.log("🔌 MongoDB disconnected");
  });
