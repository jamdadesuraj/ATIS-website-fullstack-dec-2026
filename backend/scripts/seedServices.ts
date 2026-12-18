/**
 * seedServices.ts
 *
 * Seeds the Services section (heading + 19 service cards) into MongoDB.
 * Shape mirrors services.interface.ts / the RTK Query types on the frontend.
 *
 * Place at:  backend/scripts/seedServices.ts
 * Run:       npx tsx scripts/seedServices.ts
 *
 * Needs MONGO_URI (or MONGODB_URI) in .env.
 * Adjust the model import below to match your backend path.
 */
import "dotenv/config";
import mongoose from "mongoose";
// 👇 adjust to your model path/export name
import { Services } from "../src/app/modules/services/services.model";

type L = [en: string, ar: string];

const loc = ([en, ar]: L) => ({ en, ar });

interface ServiceSeed {
  slug: string;
  name: L;
  sub: L;
  short: L;
  desc: L[]; // paragraphs
  includes: L[]; // 6 items
  strategy: L[]; // 6 steps
}

// Put the card images in your uploads / public folder with these names
// (or change IMG_BASE / use full Cloudinary-S3 URLs).
const IMG_BASE = "/uploads/services";

const buildService = (s: ServiceSeed) => ({
  img: `${IMG_BASE}/${s.slug}.jpg`,
  serviceName: loc(s.name),
  subTitle: loc(s.sub),
  shortDesc: loc(s.short),
  desc: {
    en: s.desc.map((p) => `<p>${p[0]}</p>`).join(""),
    ar: s.desc.map((p) => `<p dir="rtl">${p[1]}</p>`).join(""),
  },
  includes: s.includes.map((i) => ({ label: loc(i) })),
  StrategyTitle: loc(["Our Strategy", "استراتيجيتنا"]),
  StrategySubTitle: loc([
    `Our proven step-by-step approach to ${s.name[0]}`,
    `منهجيتنا المجرّبة خطوة بخطوة في ${s.name[1]}`,
  ]),
  Strategy: s.strategy.map((t, i) => ({
    title: loc(t),
    img: `${IMG_BASE}/strategy/${s.slug}-${i + 1}.jpg`,
  })),
  isDeleted: false,
});

// -------------------------------------------------------------------
// DATA – same order as the services page
// -------------------------------------------------------------------
const SERVICES: ServiceSeed[] = [
  // ======================= ROW 1 =======================
  {
    slug: "it-support-assistance",
    name: ["IT Support & Assistance", "الدعم والمساعدة التقنية"],
    sub: ["Fast help, whenever you need it", "مساعدة سريعة وقتما تحتاجها"],
    short: [
      "Responsive helpdesk and on-site support to keep your team productive.",
      "مكتب مساعدة سريع ودعم ميداني لإبقاء فريقك منتجاً.",
    ],
    desc: [
      [
        "Technology problems cost time and money. Our support engineers resolve hardware, software, email and network issues quickly — by phone, remote session or on-site visit — so your people can get back to work.",
        "تكلّف المشكلات التقنية الوقت والمال. يقوم مهندسو الدعم لدينا بحل مشكلات الأجهزة والبرامج والبريد الإلكتروني والشبكات بسرعة، عبر الهاتف أو الاتصال عن بُعد أو الزيارة الميدانية، ليعود موظفوك إلى العمل فوراً.",
      ],
      [
        "Every request is logged, prioritised and tracked until it is closed, and you receive clear reports so you always know what was fixed and what needs attention.",
        "يتم تسجيل كل طلب وتحديد أولويته ومتابعته حتى إغلاقه، وتصلك تقارير واضحة لتعرف دائماً ما تم إصلاحه وما يحتاج إلى اهتمام.",
      ],
    ],
    includes: [
      ["Helpdesk & ticketing system", "مكتب المساعدة ونظام التذاكر"],
      ["Remote desktop support", "دعم سطح المكتب عن بُعد"],
      ["On-site engineer visits", "زيارات المهندسين الميدانية"],
      ["Hardware & software troubleshooting", "إصلاح أعطال الأجهزة والبرامج"],
      [
        "Email, printer & network issue resolution",
        "حل مشكلات البريد والطابعات والشبكة",
      ],
      ["User onboarding & training", "تأهيل وتدريب المستخدمين"],
    ],
    strategy: [
      ["Request Intake & Ticket Logging", "استقبال الطلب وتسجيل التذكرة"],
      ["Priority & Severity Classification", "تصنيف الأولوية ودرجة الخطورة"],
      ["Remote Diagnosis & Quick Fix", "التشخيص عن بُعد والحل السريع"],
      ["On-site Escalation When Required", "التصعيد الميداني عند الحاجة"],
      ["Resolution & User Confirmation", "الحل وتأكيد المستخدم"],
      ["Root-cause Analysis & Reporting", "تحليل السبب الجذري وإعداد التقارير"],
    ],
  },
  {
    slug: "amc-annual-maintenance-contract",
    name: ["AMC – Annual Maintenance Contract", "عقد الصيانة السنوي (AMC)"],
    sub: [
      "Predictable IT costs, zero surprises",
      "تكاليف تقنية ثابتة دون مفاجآت",
    ],
    short: [
      "Yearly maintenance plans covering your IT assets with scheduled visits.",
      "خطط صيانة سنوية تغطي أصولك التقنية مع زيارات دورية مجدولة.",
    ],
    desc: [
      [
        "Our Annual Maintenance Contracts give you a fixed yearly cost for keeping computers, servers, printers and network equipment in perfect working order — no unexpected repair bills.",
        "تمنحك عقود الصيانة السنوية تكلفة سنوية ثابتة للحفاظ على الحواسيب والخوادم والطابعات ومعدات الشبكة بحالة عمل ممتازة، دون فواتير إصلاح مفاجئة.",
      ],
      [
        "Plans are available as comprehensive (parts and labour) or non-comprehensive (labour only), with scheduled preventive visits and priority response for breakdowns.",
        "تتوفر الخطط بنظام شامل (قطع غيار وأجور) أو غير شامل (أجور فقط)، مع زيارات وقائية مجدولة واستجابة ذات أولوية للأعطال.",
      ],
    ],
    includes: [
      ["Scheduled preventive maintenance visits", "زيارات صيانة وقائية مجدولة"],
      ["Priority breakdown response", "استجابة ذات أولوية للأعطال"],
      ["Comprehensive & non-comprehensive plans", "خطط شاملة وغير شاملة"],
      ["Asset register & health reports", "سجل الأصول وتقارير الحالة"],
      ["Spare parts replacement", "استبدال قطع الغيار"],
      ["Dedicated account engineer", "مهندس مخصص لحسابك"],
    ],
    strategy: [
      ["IT Asset Audit & Inventory", "جرد وتدقيق الأصول التقنية"],
      ["Risk & Equipment Age Assessment", "تقييم المخاطر وعمر المعدات"],
      ["Custom Contract & SLA Definition", "تحديد العقد واتفاقية مستوى الخدمة"],
      ["Scheduled Preventive Maintenance", "الصيانة الوقائية المجدولة"],
      ["Breakdown Response & Repair", "الاستجابة للأعطال والإصلاح"],
      [
        "Quarterly Review & Renewal Planning",
        "المراجعة الربعية وتخطيط التجديد",
      ],
    ],
  },
  {
    slug: "managed-it-services",
    name: ["Managed IT Services", "خدمات تقنية المعلومات المُدارة"],
    sub: [
      "Your outsourced IT department",
      "قسم تقنية المعلومات الخارجي لشركتك",
    ],
    short: [
      "Proactive monitoring and management of your complete IT environment.",
      "مراقبة وإدارة استباقية لبيئة تقنية المعلومات بالكامل.",
    ],
    desc: [
      [
        "We act as your complete IT department — monitoring, patching, securing and supporting your users and infrastructure around the clock for a predictable monthly fee.",
        "نعمل كقسم تقنية معلومات متكامل لديك، نراقب ونحدّث ونؤمّن ونقدّم الدعم لمستخدميك وبنيتك التحتية على مدار الساعة مقابل رسوم شهرية ثابتة.",
      ],
      [
        "By fixing problems before they cause downtime, we reduce risk, cut IT costs and free your team to focus on the business.",
        "من خلال إصلاح المشكلات قبل أن تتسبب في توقف العمل، نقلل المخاطر ونخفض تكاليف التقنية ونتيح لفريقك التركيز على أعماله.",
      ],
    ],
    includes: [
      ["24/7 monitoring & alerting", "مراقبة وتنبيهات على مدار الساعة"],
      ["Patch & update management", "إدارة التحديثات والترقيعات"],
      ["User & access management", "إدارة المستخدمين والصلاحيات"],
      ["Backup & disaster recovery", "النسخ الاحتياطي والتعافي من الكوارث"],
      ["Vendor & licence management", "إدارة الموردين والتراخيص"],
      ["Monthly performance reports", "تقارير الأداء الشهرية"],
    ],
    strategy: [
      ["Infrastructure Discovery & Assessment", "اكتشاف وتقييم البنية التحتية"],
      ["Onboarding & Tool Deployment", "التهيئة ونشر أدوات الإدارة"],
      ["Proactive 24/7 Monitoring", "المراقبة الاستباقية على مدار الساعة"],
      [
        "Patching, Security & Backup Routines",
        "التحديثات والأمان والنسخ الاحتياطي",
      ],
      ["Helpdesk & User Support", "مكتب المساعدة ودعم المستخدمين"],
      [
        "Monthly Reporting & Strategic IT Review",
        "التقارير الشهرية ومراجعة استراتيجية التقنية",
      ],
    ],
  },
  {
    slug: "software-hardware-reselling-leasing",
    name: [
      "Software & Hardware Reselling & Leasing",
      "بيع وتأجير البرمجيات والأجهزة",
    ],
    sub: ["The right tech, buy or lease", "التقنية المناسبة، شراءً أو تأجيراً"],
    short: [
      "Genuine hardware and licensed software, available to buy or lease.",
      "أجهزة أصلية وبرمجيات مرخصة متاحة للشراء أو التأجير.",
    ],
    desc: [
      [
        "We supply branded laptops, desktops, servers, networking gear and genuine software licences from leading manufacturers, at competitive prices and with full warranty support.",
        "نوفر حواسيب محمولة ومكتبية وخوادم ومعدات شبكات وتراخيص برمجيات أصلية من كبرى الشركات المصنعة بأسعار تنافسية ودعم كامل للضمان.",
      ],
      [
        "Prefer not to invest upfront? Our flexible leasing and rental plans let you upgrade regularly while keeping your cash flow healthy.",
        "لا تفضل الدفع المقدم؟ تتيح لك خطط التأجير والإيجار المرنة لدينا تحديث أجهزتك بانتظام مع الحفاظ على سيولتك المالية.",
      ],
    ],
    includes: [
      [
        "Branded laptops, desktops & workstations",
        "حواسيب محمولة ومكتبية ومحطات عمل من علامات موثوقة",
      ],
      ["Servers, storage & networking hardware", "خوادم وتخزين ومعدات شبكات"],
      [
        "Genuine OS, Office & security licences",
        "تراخيص أصلية لأنظمة التشغيل وأوفيس والحماية",
      ],
      ["Short & long-term leasing plans", "خطط تأجير قصيرة وطويلة الأمد"],
      ["Bulk & corporate pricing", "أسعار خاصة للكميات والشركات"],
      [
        "Installation, setup & warranty support",
        "التركيب والإعداد ودعم الضمان",
      ],
    ],
    strategy: [
      ["Requirement & Budget Discussion", "مناقشة الاحتياجات والميزانية"],
      ["Product Selection & Comparison", "اختيار المنتجات ومقارنتها"],
      [
        "Quotation & Buy-or-Lease Planning",
        "عرض السعر وتخطيط الشراء أو التأجير",
      ],
      ["Procurement & Quality Check", "التوريد وفحص الجودة"],
      ["Delivery, Installation & Configuration", "التسليم والتركيب والإعداد"],
      ["Warranty, Renewal & Upgrade Support", "الضمان والتجديد ودعم الترقية"],
    ],
  },
  {
    slug: "smart-home-automation-iot",
    name: [
      "Smart Home Automation & IoT",
      "أتمتة المنازل الذكية وإنترنت الأشياء",
    ],
    sub: ["Control your space from anywhere", "تحكم في مساحتك من أي مكان"],
    short: [
      "Connected lighting, climate, security and appliances in one app.",
      "إضاءة وتكييف وأمان وأجهزة متصلة في تطبيق واحد.",
    ],
    desc: [
      [
        "We design and install smart home, villa and office automation that brings lighting, air-conditioning, curtains, security and entertainment under one simple control.",
        "نصمم وننفذ أنظمة أتمتة للمنازل والفلل والمكاتب تجمع الإضاءة والتكييف والستائر والأمان والترفيه تحت تحكم واحد بسيط.",
      ],
      [
        "Our IoT solutions also include sensors and dashboards for energy monitoring, asset tracking and facility management, helping you save energy and respond faster.",
        "تشمل حلول إنترنت الأشياء لدينا أيضاً حساسات ولوحات متابعة لمراقبة الطاقة وتتبع الأصول وإدارة المرافق، لتوفير الطاقة والاستجابة بشكل أسرع.",
      ],
    ],
    includes: [
      ["Smart lighting & scene control", "إضاءة ذكية والتحكم بالمشاهد"],
      ["Smart AC, curtains & appliances", "تكييف وستائر وأجهزة ذكية"],
      ["Smart locks, CCTV & alarms", "أقفال وكاميرات مراقبة وإنذارات ذكية"],
      ["Voice assistant & mobile app control", "تحكم صوتي وعبر تطبيق الجوال"],
      ["Energy monitoring sensors", "حساسات مراقبة الطاقة"],
      ["Custom IoT dashboards & integrations", "لوحات IoT وتكاملات مخصصة"],
    ],
    strategy: [
      [
        "Site Survey & Lifestyle Consultation",
        "معاينة الموقع واستشارة أسلوب الحياة",
      ],
      ["Automation Design & Device Selection", "تصميم الأتمتة واختيار الأجهزة"],
      ["Wiring & Network Preparation", "تجهيز الأسلاك والشبكة"],
      ["Device Installation & Integration", "تركيب الأجهزة ودمجها"],
      ["Scenes, Rules & App Configuration", "ضبط المشاهد والقواعد والتطبيق"],
      ["User Training & Ongoing Support", "تدريب المستخدم والدعم المستمر"],
    ],
  },
  {
    slug: "cyber-security-solutions",
    name: ["Cyber Security Solutions", "حلول الأمن السيبراني"],
    sub: ["Protect what matters most", "احمِ ما هو أهم"],
    short: [
      "Layered defence against threats, breaches and data loss.",
      "حماية متعددة الطبقات ضد التهديدات والاختراقات وفقدان البيانات.",
    ],
    desc: [
      [
        "Cyber attacks are growing in number and sophistication. We protect your business with layered security — from the network edge to every laptop, mailbox and cloud account.",
        "تتزايد الهجمات السيبرانية عدداً وتعقيداً. نحمي عملك بأمان متعدد الطبقات، من حدود الشبكة إلى كل حاسوب وصندوق بريد وحساب سحابي.",
      ],
      [
        "We assess your risks, close the gaps, monitor for threats and train your staff, so you stay compliant and resilient.",
        "نقيّم مخاطرك ونسد الثغرات ونراقب التهديدات وندرّب موظفيك لتبقى ملتزماً بالمعايير وقادراً على الصمود.",
      ],
    ],
    includes: [
      ["Next-gen firewall & UTM", "جدار ناري متقدم وحلول UTM"],
      [
        "Endpoint protection (EDR/antivirus)",
        "حماية الأجهزة الطرفية (EDR / مضاد فيروسات)",
      ],
      [
        "Vulnerability assessment & penetration testing",
        "تقييم الثغرات واختبار الاختراق",
      ],
      [
        "Email security & anti-phishing",
        "أمن البريد الإلكتروني ومكافحة التصيد",
      ],
      [
        "Data encryption & backup protection",
        "تشفير البيانات وحماية النسخ الاحتياطية",
      ],
      ["Security awareness training", "تدريب التوعية الأمنية"],
    ],
    strategy: [
      ["Security Posture & Risk Assessment", "تقييم الوضع الأمني والمخاطر"],
      ["Vulnerability Scanning & Pen-testing", "فحص الثغرات واختبار الاختراق"],
      [
        "Security Architecture & Policy Design",
        "تصميم البنية الأمنية والسياسات",
      ],
      [
        "Deploy Firewalls, Endpoint & Email Protection",
        "نشر الجدران النارية وحماية الأجهزة والبريد",
      ],
      [
        "24/7 Threat Monitoring & Incident Response",
        "مراقبة التهديدات والاستجابة للحوادث",
      ],
      ["Staff Training & Compliance Review", "تدريب الموظفين ومراجعة الامتثال"],
    ],
  },
  {
    slug: "billing-inventory-management-software",
    name: [
      "Billing & Inventory Management Software",
      "برامج الفوترة وإدارة المخزون",
    ],
    sub: ["Run sales and stock with confidence", "أدر مبيعاتك ومخزونك بثقة"],
    short: [
      "Invoicing, stock control and reporting in one easy-to-use system.",
      "الفوترة والتحكم بالمخزون والتقارير في نظام واحد سهل الاستخدام.",
    ],
    desc: [
      [
        "Our billing and inventory software brings sales, purchases, stock, customers and accounts into one system — ideal for retail shops, wholesalers, distributors and warehouses.",
        "يجمع برنامج الفوترة والمخزون لدينا المبيعات والمشتريات والمخزون والعملاء والحسابات في نظام واحد، وهو مثالي لمحلات التجزئة وتجار الجملة والموزعين والمستودعات.",
      ],
      [
        "Create tax-compliant invoices in seconds, track stock in real time, avoid shortages and over-stocking, and get clear reports on profit and performance.",
        "أنشئ فواتير متوافقة ضريبياً في ثوانٍ، وتتبع المخزون لحظياً، وتجنب النقص والتكدّس، واحصل على تقارير واضحة عن الأرباح والأداء.",
      ],
    ],
    includes: [
      ["Tax-ready invoicing (GST / VAT)", "فواتير جاهزة ضريبياً (GST / VAT)"],
      [
        "Real-time stock & multi-warehouse tracking",
        "تتبع المخزون لحظياً وتعدد المستودعات",
      ],
      [
        "Barcode scanning & POS integration",
        "مسح الباركود والربط مع نقاط البيع",
      ],
      [
        "Purchase, supplier & customer management",
        "إدارة المشتريات والموردين والعملاء",
      ],
      [
        "Low-stock alerts & reorder planning",
        "تنبيهات انخفاض المخزون وتخطيط إعادة الطلب",
      ],
      ["Sales, profit & stock reports", "تقارير المبيعات والأرباح والمخزون"],
    ],
    strategy: [
      ["Business Process & Workflow Study", "دراسة العمليات وسير العمل"],
      ["Software Configuration & Customisation", "إعداد البرنامج وتخصيصه"],
      [
        "Product, Customer & Stock Data Migration",
        "نقل بيانات المنتجات والعملاء والمخزون",
      ],
      ["Barcode, Printer & POS Setup", "إعداد الباركود والطابعات ونقاط البيع"],
      ["Staff Training & Pilot Run", "تدريب الموظفين والتشغيل التجريبي"],
      [
        "Go-live, Backup & Continuous Support",
        "التشغيل الفعلي والنسخ الاحتياطي والدعم المستمر",
      ],
    ],
  },

  // ======================= ROW 2 =======================
  {
    slug: "network-connectivity",
    name: ["Network Connectivity", "الاتصال بالشبكات"],
    sub: ["Fast, stable and secure networks", "شبكات سريعة ومستقرة وآمنة"],
    short: [
      "Structured cabling, Wi-Fi and WAN design for reliable connectivity.",
      "كابلات منظمة وشبكات واي فاي وتصميم شبكات واسعة لاتصال موثوق.",
    ],
    desc: [
      [
        "A reliable network is the backbone of every modern business. We design, install and maintain wired and wireless networks that deliver speed, stability and security.",
        "الشبكة الموثوقة هي عمود أي عمل حديث. نصمم وننفذ ونصون الشبكات السلكية واللاسلكية التي توفر السرعة والاستقرار والأمان.",
      ],
      [
        "From a single office to multi-branch connectivity over VPN and leased lines, we make sure your teams stay connected without interruption.",
        "من مكتب واحد إلى ربط فروع متعددة عبر الـVPN والخطوط المخصصة، نضمن بقاء فرقك متصلة دون انقطاع.",
      ],
    ],
    includes: [
      [
        "Structured cabling (Cat6 / fibre)",
        "الكابلات المهيكلة (Cat6 / ألياف ضوئية)",
      ],
      ["Enterprise Wi-Fi & access points", "شبكات واي فاي ونقاط وصول للمؤسسات"],
      ["LAN, WAN & multi-branch VPN", "شبكات LAN وWAN وVPN للفروع"],
      [
        "Switches, routers & load balancing",
        "المبدلات والموجهات وموازنة الأحمال",
      ],
      ["Network monitoring & troubleshooting", "مراقبة الشبكة وإصلاح الأعطال"],
      [
        "Internet link & ISP coordination",
        "خطوط الإنترنت والتنسيق مع المزودين",
      ],
    ],
    strategy: [
      ["Site Survey & Requirement Analysis", "مسح الموقع وتحليل المتطلبات"],
      ["Network Design & Topology Planning", "تصميم الشبكة وتخطيط الهيكل"],
      ["Cabling & Hardware Installation", "تمديد الكابلات وتركيب الأجهزة"],
      [
        "Configuration, VLANs & Security Policies",
        "الإعداد وVLAN وسياسات الأمان",
      ],
      [
        "Speed, Coverage & Failover Testing",
        "اختبار السرعة والتغطية والتحويل التلقائي",
      ],
      ["Documentation, Monitoring & Maintenance", "التوثيق والمراقبة والصيانة"],
    ],
  },
  {
    slug: "server-storage-solutions",
    name: ["Server & Storage Solutions", "حلول الخوادم والتخزين"],
    sub: ["Power and capacity that scales", "قوة وسعة قابلة للتوسع"],
    short: [
      "Enterprise servers, SAN/NAS storage and virtualisation.",
      "خوادم للمؤسسات وتخزين SAN/NAS وحلول المحاكاة الافتراضية.",
    ],
    desc: [
      [
        "We design, supply and configure servers and storage that run your applications and protect your data — on-premise, hybrid or in the cloud.",
        "نصمم ونورّد ونهيئ الخوادم وأنظمة التخزين التي تشغّل تطبيقاتك وتحمي بياناتك، سواء محلياً أو هجيناً أو في السحابة.",
      ],
      [
        "With virtualisation, redundancy and automated backups, you get high availability today and room to grow tomorrow.",
        "بفضل المحاكاة الافتراضية والتكرار والنسخ الاحتياطي الآلي، تحصل على توافرية عالية اليوم ومساحة للنمو غداً.",
      ],
    ],
    includes: [
      ["Rack, tower & blade servers", "خوادم راك وبرج وبليد"],
      ["SAN / NAS storage arrays", "مصفوفات تخزين SAN / NAS"],
      [
        "Virtualisation (VMware / Hyper-V)",
        "المحاكاة الافتراضية (VMware / Hyper-V)",
      ],
      ["Active Directory & file servers", "Active Directory وخوادم الملفات"],
      [
        "Backup, replication & disaster recovery",
        "النسخ الاحتياطي والنسخ المتماثل والتعافي",
      ],
      ["Server room setup, UPS & cooling", "تجهيز غرفة الخوادم وUPS والتبريد"],
    ],
    strategy: [
      ["Workload & Capacity Assessment", "تقييم أحمال العمل والسعة"],
      ["Architecture & Hardware Sizing", "تصميم البنية وتحديد مواصفات الأجهزة"],
      ["Server & Storage Deployment", "تركيب الخوادم وأنظمة التخزين"],
      [
        "Virtualisation & Services Configuration",
        "إعداد المحاكاة الافتراضية والخدمات",
      ],
      [
        "Backup, Redundancy & Failover Setup",
        "إعداد النسخ الاحتياطي والتكرار والتحويل",
      ],
      [
        "Performance Tuning & Ongoing Maintenance",
        "ضبط الأداء والصيانة المستمرة",
      ],
    ],
  },
  {
    slug: "software-development",
    name: ["Software Development", "تطوير البرمجيات"],
    sub: ["Custom software built around you", "برمجيات مخصصة مصممة لك"],
    short: [
      "Tailor-made business applications that fit the way you work.",
      "تطبيقات أعمال مخصصة تتناسب مع طريقة عملك.",
    ],
    desc: [
      [
        "Off-the-shelf software rarely fits perfectly. Our developers build custom applications — ERP, CRM, HR, logistics and more — around your exact processes.",
        "نادراً ما تناسب البرمجيات الجاهزة احتياجاتك تماماً. يبني مطورونا تطبيقات مخصصة، مثل ERP وCRM والموارد البشرية والخدمات اللوجستية، حول عملياتك بدقة.",
      ],
      [
        "We follow agile delivery with clean architecture, automated testing and secure coding, so your software is easy to maintain and ready to scale.",
        "نعتمد التسليم الرشيق مع بنية نظيفة واختبارات آلية وبرمجة آمنة، لتكون برمجياتك سهلة الصيانة وجاهزة للتوسع.",
      ],
    ],
    includes: [
      ["Business requirement analysis", "تحليل متطلبات الأعمال"],
      ["Custom ERP, CRM & HR systems", "أنظمة ERP وCRM وموارد بشرية مخصصة"],
      ["Desktop & web applications", "تطبيقات سطح المكتب والويب"],
      [
        "API development & third-party integration",
        "تطوير واجهات API والربط مع أطراف خارجية",
      ],
      [
        "Database design & data migration",
        "تصميم قواعد البيانات ونقل البيانات",
      ],
      ["Maintenance, upgrades & support", "الصيانة والتحديثات والدعم"],
    ],
    strategy: [
      ["Requirement Gathering & Analysis", "جمع المتطلبات وتحليلها"],
      [
        "Solution Architecture & Tech Stack Selection",
        "تصميم الحل واختيار التقنيات",
      ],
      ["UI Prototyping & Client Approval", "نمذجة الواجهات واعتماد العميل"],
      ["Agile Development in Sprints", "التطوير الرشيق على مراحل"],
      ["QA Testing & Security Review", "اختبار الجودة ومراجعة الأمان"],
      [
        "Deployment, Training & Long-term Support",
        "النشر والتدريب والدعم طويل الأمد",
      ],
    ],
  },
  {
    slug: "product-development",
    name: ["Product Development", "تطوير المنتجات"],
    sub: ["From idea to market-ready product", "من الفكرة إلى منتج جاهز للسوق"],
    short: [
      "Turn your idea into a validated, launch-ready digital product.",
      "حوّل فكرتك إلى منتج رقمي مُختبَر وجاهز للإطلاق.",
    ],
    desc: [
      [
        "Have a product idea? We partner with startups and enterprises to take it from concept to market — combining strategy, design and engineering in one team.",
        "لديك فكرة منتج؟ نشارك الشركات الناشئة والكبرى في نقلها من المفهوم إلى السوق، بفريق واحد يجمع الاستراتيجية والتصميم والهندسة.",
      ],
      [
        "We validate early with real users, build a focused MVP, and then iterate using feedback and data until your product finds its market.",
        "نتحقق مبكراً مع مستخدمين حقيقيين، ونبني منتجاً أولياً مركزاً، ثم نطوّره بناءً على الملاحظات والبيانات حتى يجد منتجك مكانه في السوق.",
      ],
    ],
    includes: [
      ["Idea validation & market research", "اختبار الفكرة وأبحاث السوق"],
      [
        "Product roadmap & feature prioritisation",
        "خارطة طريق المنتج وترتيب المزايا",
      ],
      ["UX prototyping", "نماذج تجربة المستخدم الأولية"],
      ["MVP design & development", "تصميم وتطوير المنتج الأولي (MVP)"],
      [
        "Beta testing & user feedback loops",
        "اختبار بيتا وحلقات ملاحظات المستخدمين",
      ],
      ["Launch & scaling support", "دعم الإطلاق والتوسع"],
    ],
    strategy: [
      ["Idea Discovery & Market Validation", "استكشاف الفكرة والتحقق من السوق"],
      ["Product Vision & Roadmap", "رؤية المنتج وخارطة الطريق"],
      ["Prototype & User Testing", "النموذج الأولي واختبار المستخدمين"],
      ["MVP Build", "بناء المنتج الأولي (MVP)"],
      ["Beta Launch & Feedback Analysis", "إطلاق بيتا وتحليل الملاحظات"],
      [
        "Public Launch & Continuous Iteration",
        "الإطلاق العام والتطوير المستمر",
      ],
    ],
  },
  {
    slug: "web-development",
    name: ["Web Development", "تطوير المواقع الإلكترونية"],
    sub: [
      "Fast, modern, bilingual websites",
      "مواقع حديثة وسريعة وثنائية اللغة",
    ],
    short: [
      "Responsive websites and web apps built with modern frameworks.",
      "مواقع وتطبيقات ويب متجاوبة مبنية بأحدث الأطر.",
    ],
    desc: [
      [
        "Your website is your digital storefront. We build fast, secure and beautifully responsive websites and web applications using modern technologies like Next.js and React.",
        "موقعك الإلكتروني هو واجهتك الرقمية. نبني مواقع وتطبيقات ويب سريعة وآمنة ومتجاوبة بتقنيات حديثة مثل Next.js وReact.",
      ],
      [
        "Every site is SEO-optimised, easy to manage through an admin panel, and supports English and Arabic (RTL) out of the box.",
        "كل موقع محسّن لمحركات البحث وسهل الإدارة عبر لوحة تحكم، ويدعم العربية والإنجليزية (RTL) بشكل مدمج.",
      ],
    ],
    includes: [
      ["Corporate & portfolio websites", "مواقع الشركات والأعمال"],
      ["E-commerce stores & payment gateways", "متاجر إلكترونية وبوابات دفع"],
      ["Next.js / React web applications", "تطبيقات ويب بـ Next.js / React"],
      ["Admin dashboard & CMS", "لوحة تحكم ونظام إدارة محتوى"],
      [
        "English / Arabic (RTL) multilingual support",
        "دعم متعدد اللغات عربي / إنجليزي (RTL)",
      ],
      [
        "Hosting, SSL & performance optimisation",
        "الاستضافة وSSL وتحسين الأداء",
      ],
    ],
    strategy: [
      [
        "Goals, Audience & Sitemap Planning",
        "تحديد الأهداف والجمهور وخريطة الموقع",
      ],
      ["Wireframes & Visual Design", "الهياكل والتصميم البصري"],
      [
        "Frontend Development (Responsive & RTL)",
        "تطوير الواجهة (متجاوب وRTL)",
      ],
      [
        "Backend, API & CMS Integration",
        "الخلفية وواجهات API وربط نظام المحتوى",
      ],
      [
        "SEO, Speed & Cross-browser Testing",
        "تحسين البحث والسرعة واختبار المتصفحات",
      ],
      ["Deployment, Analytics & Maintenance", "النشر والتحليلات والصيانة"],
    ],
  },
  {
    slug: "mobile-app-development",
    name: ["Mobile App Development", "تطوير تطبيقات الجوال"],
    sub: ["Apps your users will love", "تطبيقات سيحبها مستخدموك"],
    short: [
      "Native and cross-platform apps for iOS and Android.",
      "تطبيقات أصلية ومتعددة المنصات لنظامي iOS وAndroid.",
    ],
    desc: [
      [
        "We create polished, high-performance mobile apps for iOS and Android — from customer apps and delivery platforms to internal field-force tools.",
        "ننشئ تطبيقات جوال متقنة وعالية الأداء لنظامي iOS وAndroid، من تطبيقات العملاء ومنصات التوصيل إلى أدوات الفرق الميدانية الداخلية.",
      ],
      [
        "Using React Native, Flutter or native code, we deliver smooth user experiences, secure backends and store-ready releases.",
        "باستخدام React Native أو Flutter أو الشيفرة الأصلية، نقدّم تجارب استخدام سلسة وخوادم آمنة وإصدارات جاهزة للنشر على المتاجر.",
      ],
    ],
    includes: [
      ["iOS & Android native apps", "تطبيقات iOS وAndroid الأصلية"],
      [
        "Cross-platform (React Native / Flutter)",
        "تطبيقات متعددة المنصات (React Native / Flutter)",
      ],
      ["Push notifications & in-app payments", "الإشعارات والدفع داخل التطبيق"],
      ["GPS, maps & real-time features", "الخرائط وGPS والميزات اللحظية"],
      ["Backend, API & admin panel", "الخلفية وواجهات API ولوحة الإدارة"],
      ["App Store & Play Store publishing", "النشر على App Store وPlay Store"],
    ],
    strategy: [
      [
        "App Idea, Features & User Flow Definition",
        "تحديد فكرة التطبيق والمزايا ومسار المستخدم",
      ],
      [
        "UI/UX Design & Clickable Prototype",
        "تصميم الواجهة والتجربة ونموذج تفاعلي",
      ],
      [
        "Technology Selection (Native vs Cross-platform)",
        "اختيار التقنية (أصلي أو متعدد المنصات)",
      ],
      ["App & Backend Development", "تطوير التطبيق والخلفية"],
      [
        "Device Testing, Performance & Security Checks",
        "اختبار الأجهزة والأداء والأمان",
      ],
      [
        "Store Submission, Launch & Updates",
        "الرفع للمتاجر والإطلاق والتحديثات",
      ],
    ],
  },
  {
    slug: "cloud-services",
    name: ["Cloud Services", "الخدمات السحابية"],
    sub: ["Move to the cloud, confidently", "انتقل إلى السحابة بثقة"],
    short: [
      "Cloud migration, hosting and management on AWS, Azure and more.",
      "ترحيل واستضافة وإدارة سحابية على AWS وAzure وغيرها.",
    ],
    desc: [
      [
        "We help businesses move to the cloud safely — migrating servers, applications and data to AWS, Microsoft Azure or Google Cloud with minimal downtime.",
        "نساعد الشركات على الانتقال إلى السحابة بأمان، بترحيل الخوادم والتطبيقات والبيانات إلى AWS أو Microsoft Azure أو Google Cloud بأقل توقف ممكن.",
      ],
      [
        "After migration we manage, secure and optimise your cloud environment so you pay only for what you use and stay protected.",
        "بعد الترحيل ندير بيئتك السحابية ونؤمّنها ونحسّنها لتدفع مقابل ما تستخدمه فقط وتبقى محمياً.",
      ],
    ],
    includes: [
      ["Cloud readiness assessment", "تقييم الجاهزية للسحابة"],
      [
        "Server, app & database migration",
        "ترحيل الخوادم والتطبيقات وقواعد البيانات",
      ],
      ["AWS, Azure & Google Cloud", "AWS وAzure وGoogle Cloud"],
      [
        "Microsoft 365 & Google Workspace setup",
        "إعداد Microsoft 365 وGoogle Workspace",
      ],
      ["Cloud backup & disaster recovery", "النسخ الاحتياطي والتعافي السحابي"],
      [
        "Cost optimisation & 24/7 monitoring",
        "تحسين التكلفة والمراقبة المستمرة",
      ],
    ],
    strategy: [
      ["Cloud Readiness & Workload Assessment", "تقييم الجاهزية وأحمال العمل"],
      ["Cloud Platform & Architecture Design", "تصميم المنصة والبنية السحابية"],
      ["Migration Planning & Pilot", "تخطيط الترحيل والتجربة الأولية"],
      ["Data & Application Migration", "ترحيل البيانات والتطبيقات"],
      [
        "Security, Access & Compliance Setup",
        "إعداد الأمان والصلاحيات والامتثال",
      ],
      [
        "Monitoring, Cost Optimisation & Support",
        "المراقبة وتحسين التكلفة والدعم",
      ],
    ],
  },

  // ======================= ROW 3 =======================
  {
    slug: "data-analytics",
    name: ["Data Analytics", "تحليل البيانات"],
    sub: ["Turn data into decisions", "حوّل البيانات إلى قرارات"],
    short: [
      "Dashboards and insights that reveal what's driving your business.",
      "لوحات معلومات وتحليلات تكشف ما يحرّك أعمالك.",
    ],
    desc: [
      [
        "Your business generates data every day. We collect, clean and visualise it so you can spot trends, track KPIs and make faster, better-informed decisions.",
        "ينتج عملك بيانات كل يوم. نجمعها وننظفها ونعرضها بصرياً لتكتشف الاتجاهات وتتابع المؤشرات وتتخذ قرارات أسرع وأدق.",
      ],
      [
        "From interactive dashboards to forecasting models, we turn scattered spreadsheets and systems into a single source of truth.",
        "من لوحات المعلومات التفاعلية إلى نماذج التنبؤ، نحوّل الجداول والأنظمة المتفرقة إلى مصدر واحد موثوق للحقيقة.",
      ],
    ],
    includes: [
      [
        "Interactive BI dashboards (Power BI / Tableau)",
        "لوحات ذكاء أعمال تفاعلية (Power BI / Tableau)",
      ],
      [
        "Data collection, cleaning & integration",
        "جمع البيانات وتنظيفها ودمجها",
      ],
      ["Data warehouse & ETL pipelines", "مستودعات البيانات وخطوط ETL"],
      ["KPI & performance reporting", "تقارير المؤشرات والأداء"],
      ["Predictive analytics & forecasting", "التحليلات التنبؤية والتوقعات"],
      ["Automated scheduled reports", "تقارير آلية مجدولة"],
    ],
    strategy: [
      ["Business Goals & KPI Definition", "تحديد أهداف العمل والمؤشرات"],
      ["Data Source Audit & Collection", "تدقيق مصادر البيانات وجمعها"],
      [
        "Data Cleaning, Integration & Modelling",
        "تنظيف البيانات ودمجها ونمذجتها",
      ],
      ["Dashboard & Report Design", "تصميم لوحات المعلومات والتقارير"],
      ["Insight Generation & Forecasting", "استخلاص الرؤى والتنبؤ"],
      ["Team Training & Automated Refresh", "تدريب الفريق والتحديث الآلي"],
    ],
  },
  {
    slug: "seo",
    name: ["SEO", "تحسين محركات البحث (SEO)"],
    sub: ["Get found, get chosen", "اجعل عملاءك يجدونك"],
    short: [
      "Keyword, content and technical SEO that lifts your search rankings.",
      "تحسين الكلمات المفتاحية والمحتوى والجوانب التقنية لرفع ترتيبك في البحث.",
    ],
    desc: [
      [
        "When customers search for what you offer, you should be the first result. Our SEO specialists improve your visibility on Google with research-driven, white-hat optimisation.",
        "عندما يبحث العملاء عمّا تقدمه، يجب أن تكون أول النتائج. يرفع مختصو السيو لدينا ظهورك في جوجل عبر تحسين قائم على البحث وباستخدام أساليب نظيفة.",
      ],
      [
        "We cover technical SEO, on-page content, local SEO and link building in both English and Arabic, with transparent monthly reporting.",
        "نغطي السيو التقني ومحتوى الصفحات والسيو المحلي وبناء الروابط بالعربية والإنجليزية، مع تقارير شهرية شفافة.",
      ],
    ],
    includes: [
      [
        "Keyword research (English & Arabic)",
        "بحث الكلمات المفتاحية (عربي وإنجليزي)",
      ],
      ["Technical SEO audit & fixes", "تدقيق السيو التقني وإصلاحه"],
      [
        "On-page optimisation & content strategy",
        "تحسين الصفحات واستراتيجية المحتوى",
      ],
      ["Local SEO & Google Business Profile", "السيو المحلي وملف نشاط جوجل"],
      ["Quality backlink building", "بناء روابط خلفية عالية الجودة"],
      ["Monthly ranking & traffic reports", "تقارير الترتيب والزيارات الشهرية"],
    ],
    strategy: [
      ["Website & Competitor SEO Audit", "تدقيق السيو للموقع والمنافسين"],
      ["Keyword & Search-intent Research", "بحث الكلمات المفتاحية ونية البحث"],
      [
        "Technical Fixes & Site Speed Optimisation",
        "الإصلاحات التقنية وتحسين سرعة الموقع",
      ],
      [
        "On-page Optimisation & Content Creation",
        "تحسين الصفحات وإنشاء المحتوى",
      ],
      ["Link Building & Local Listings", "بناء الروابط والإدراج المحلي"],
      [
        "Rank Tracking, Reporting & Refinement",
        "تتبع الترتيب والتقارير والتحسين المستمر",
      ],
    ],
  },
  {
    slug: "software-testing",
    name: ["Software Testing", "اختبار البرمجيات"],
    sub: ["Ship quality, not bugs", "أطلق جودة لا أخطاء"],
    short: [
      "Manual and automated QA that catches issues before your users do.",
      "اختبار يدوي وآلي يكتشف المشكلات قبل المستخدمين.",
    ],
    desc: [
      [
        "Bugs found after launch are costly. Our QA engineers test your web, mobile and desktop software thoroughly, so you release with confidence.",
        "الأخطاء المكتشفة بعد الإطلاق مكلفة. يختبر مهندسو الجودة لدينا برمجيات الويب والجوال وسطح المكتب بعمق لتطلق بثقة.",
      ],
      [
        "We combine manual, exploratory and automated testing with performance and security checks, and give you clear bug reports your developers can act on.",
        "نجمع بين الاختبار اليدوي والاستكشافي والآلي مع فحوصات الأداء والأمان، ونقدّم تقارير أخطاء واضحة يمكن لمطوريك العمل عليها مباشرة.",
      ],
    ],
    includes: [
      ["Functional & regression testing", "الاختبار الوظيفي واختبار الانحدار"],
      [
        "Test automation (Selenium / Cypress / Playwright)",
        "أتمتة الاختبارات (Selenium / Cypress / Playwright)",
      ],
      ["Mobile & cross-browser testing", "اختبار الجوال والمتصفحات المتعددة"],
      ["Performance & load testing", "اختبار الأداء والتحميل"],
      ["API & security testing", "اختبار واجهات API والأمان"],
      [
        "Detailed bug reports & QA sign-off",
        "تقارير أخطاء مفصلة واعتماد الجودة",
      ],
    ],
    strategy: [
      [
        "Requirement Review & Test Planning",
        "مراجعة المتطلبات وتخطيط الاختبار",
      ],
      ["Test Case & Test Data Design", "تصميم حالات الاختبار وبياناته"],
      ["Manual & Exploratory Testing", "الاختبار اليدوي والاستكشافي"],
      ["Automation Script Development", "تطوير سكربتات الأتمتة"],
      ["Performance & Security Testing", "اختبار الأداء والأمان"],
      [
        "Bug Reporting, Retesting & Release Sign-off",
        "تقارير الأخطاء وإعادة الاختبار واعتماد الإطلاق",
      ],
    ],
  },
  {
    slug: "saas-development",
    name: ["SaaS Development", "تطوير منصات SaaS"],
    sub: [
      "Build a scalable subscription platform",
      "ابنِ منصة اشتراكات قابلة للتوسع",
    ],
    short: [
      "Multi-tenant, subscription-ready SaaS platforms built to scale.",
      "منصات SaaS متعددة المستأجرين وجاهزة للاشتراكات وقابلة للتوسع.",
    ],
    desc: [
      [
        "We architect and build Software-as-a-Service products designed for growth — multi-tenant, secure, and ready for subscription billing from day one.",
        "نصمم وننفذ منتجات البرمجيات كخدمة (SaaS) المصممة للنمو، متعددة المستأجرين وآمنة وجاهزة لفوترة الاشتراكات منذ اليوم الأول.",
      ],
      [
        "Our cloud-native approach means your platform scales smoothly from the first ten customers to ten thousand, with monitoring and DevOps built in.",
        "يضمن نهجنا السحابي الأصلي أن تتوسع منصتك بسلاسة من أول عشرة عملاء إلى عشرة آلاف، مع مراقبة وDevOps مدمجين.",
      ],
    ],
    includes: [
      ["Multi-tenant architecture", "بنية متعددة المستأجرين"],
      [
        "Subscription plans, billing & invoices",
        "خطط الاشتراك والفوترة والفواتير",
      ],
      ["Role-based access & admin panel", "صلاحيات الأدوار ولوحة الإدارة"],
      [
        "Usage analytics & customer dashboards",
        "تحليلات الاستخدام ولوحات العملاء",
      ],
      ["Public APIs, webhooks & integrations", "واجهات API وWebhooks وتكاملات"],
      [
        "Cloud deployment, CI/CD & auto-scaling",
        "النشر السحابي وCI/CD والتوسع التلقائي",
      ],
    ],
    strategy: [
      [
        "Market Fit & Business Model Definition",
        "تحديد ملاءمة السوق ونموذج العمل",
      ],
      [
        "Multi-tenant Architecture & Data Design",
        "تصميم البنية متعددة المستأجرين والبيانات",
      ],
      [
        "Core Features & Subscription Billing Build",
        "بناء المزايا الأساسية وفوترة الاشتراكات",
      ],
      ["Security, Roles & Compliance Layer", "طبقة الأمان والأدوار والامتثال"],
      [
        "Cloud Deployment, CI/CD & Monitoring",
        "النشر السحابي وCI/CD والمراقبة",
      ],
      ["Launch, Onboarding Flows & Scaling", "الإطلاق ومسارات التسجيل والتوسع"],
    ],
  },
  {
    slug: "ui-ux-design",
    name: ["UI/UX Design", "تصميم واجهات وتجربة المستخدم"],
    sub: ["Designs people enjoy using", "تصاميم يستمتع الناس باستخدامها"],
    short: [
      "Research-led interface and experience design for web and mobile.",
      "تصميم واجهات وتجارب قائم على البحث للويب والجوال.",
    ],
    desc: [
      [
        "Great products are easy and enjoyable to use. Our designers combine user research, clear information architecture and beautiful visuals to craft experiences people love.",
        "المنتجات الرائعة سهلة وممتعة الاستخدام. يجمع مصممونا بين أبحاث المستخدمين وهندسة معلومات واضحة وتصاميم جميلة لصنع تجارب يحبها الناس.",
      ],
      [
        "We deliver developer-ready design systems with full English and Arabic (RTL) support, accessible and consistent across web and mobile.",
        "نسلّم أنظمة تصميم جاهزة للمطورين بدعم كامل للعربية والإنجليزية (RTL)، سهلة الوصول ومتسقة عبر الويب والجوال.",
      ],
    ],
    includes: [
      [
        "User research, personas & journeys",
        "أبحاث المستخدمين والشخصيات ومسارات الرحلة",
      ],
      ["Wireframes & interactive prototypes", "الهياكل والنماذج التفاعلية"],
      ["High-fidelity UI design (Figma)", "تصميم واجهات عالي الدقة (Figma)"],
      [
        "Design systems & component libraries",
        "أنظمة التصميم ومكتبات المكونات",
      ],
      ["Bilingual & RTL-ready layouts", "تصاميم ثنائية اللغة وجاهزة لـ RTL"],
      [
        "Usability testing & design handoff",
        "اختبار قابلية الاستخدام وتسليم التصميم للمطورين",
      ],
    ],
    strategy: [
      ["User & Stakeholder Research", "أبحاث المستخدمين وأصحاب المصلحة"],
      [
        "Information Architecture & User Flows",
        "هندسة المعلومات ومسارات المستخدم",
      ],
      [
        "Wireframing & Low-fidelity Prototypes",
        "الهيكلة والنماذج منخفضة الدقة",
      ],
      ["Visual Design & Design System", "التصميم البصري ونظام التصميم"],
      ["Usability Testing & Iteration", "اختبار قابلية الاستخدام والتحسين"],
      ["Developer Handoff & Design QA", "تسليم المطورين ومراجعة جودة التنفيذ"],
    ],
  },
];

// -------------------------------------------------------------------
// SECTION HEADING (the "Services" page header)
// -------------------------------------------------------------------
const SECTION = {
  title: loc(["Our", "خدماتنا"]),
  highlightText: loc(["Services", "المتميزة"]),
  subTitle: loc([
    "End-to-end IT, software and digital solutions that help your business grow.",
    "حلول متكاملة في تقنية المعلومات والبرمجيات والتحول الرقمي تساعد عملك على النمو.",
  ]),
};

// -------------------------------------------------------------------
// RUN
// -------------------------------------------------------------------
async function seedServices() {
  const uri = process.env.DATABASE_URL || process.env.DATABASE_URL;
  if (!uri)
    throw new Error("DATABASE_URL (or DATABASE_URL) is not set in .env");

  await mongoose.connect(uri);
  console.log("✅ MongoDB connected");

  // Services is a single-section document: replace it instead of duplicating
  const removed = await Services.deleteMany({});
  console.log(
    `🗑️  Removed ${removed.deletedCount} existing services document(s)`,
  );

  const doc = await Services.create({
    ...SECTION,
    service: SERVICES.map(buildService),
    isDeleted: false,
  });

  console.log(`🌱 Seeded Services section with ${doc.service.length} services`);
}

seedServices()
  .catch((err) => {
    console.error("❌ Seeding failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    console.log("🔌 MongoDB disconnected");
  });
