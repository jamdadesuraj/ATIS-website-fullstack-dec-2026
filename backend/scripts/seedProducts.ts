import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { Products } from "../src/app/modules/products/product.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

// One specification row: label + value in both languages
const spec = (
  labelEn: string,
  labelAr: string,
  valueEn: string,
  valueAr: string,
) => ({
  label: L(labelEn, labelAr),
  value: L(valueEn, valueAr),
});

const product = (
  images: string[],
  category: Text,
  productName: Text,
  shortDesc: Text,
  desc: Text,
  specifications: ReturnType<typeof spec>[],
) => ({
  images,
  category,
  productName,
  shortDesc,
  desc,
  specifications,
  isDeleted: false,
});

// NOTE: replace the image paths with your real uploaded images
const items = [
  // ───────────────────────── 1. POS SYSTEM ─────────────────────────
  product(
    ["/img/products/pos-system.jpg"],
    L("Point of Sale", "نقاط البيع"),
    L("POS System", "نظام نقاط البيع"),
    L(
      "Fast touchscreen POS for restaurants, cafes and retail stores with sales, stock and reporting in one place.",
      "نظام نقاط بيع سريع بشاشة لمس للمطاعم والمقاهي ومتاجر التجزئة، يجمع المبيعات والمخزون والتقارير في مكان واحد.",
    ),
    L(
      "Our POS systems make billing quick and simple for your staff and customers. They handle orders, payments, discounts and receipts, keep your stock updated in real time and give you clear daily sales reports. The system is installed, configured and tested at your location, and works with receipt printers, barcode scanners, cash drawers and card machines.",
      "تجعل أنظمة نقاط البيع لدينا عملية الفوترة سريعة وبسيطة لموظفيك وعملائك. تدير الطلبات والمدفوعات والخصومات والإيصالات، وتحدّث المخزون لحظياً، وتوفر لك تقارير مبيعات يومية واضحة. يتم تركيب النظام وإعداده واختباره في موقعك، ويعمل مع طابعات الإيصالات وقارئات الباركود وأدراج النقود وأجهزة البطاقات.",
    ),
    [
      spec(
        "Display",
        "الشاشة",
        '15" or 17" capacitive touchscreen',
        "شاشة لمس سعوية 15 أو 17 بوصة",
      ),
      spec(
        "Processor & Memory",
        "المعالج والذاكرة",
        "Intel Core i3/i5, 8 GB RAM, SSD storage",
        "معالج Intel Core i3/i5 وذاكرة 8 جيجابايت وتخزين SSD",
      ),
      spec(
        "Connectivity",
        "الاتصال",
        "Ethernet, Wi-Fi, USB and serial ports",
        "إيثرنت وواي فاي ومنافذ USB ومنفذ تسلسلي",
      ),
      spec(
        "Peripherals",
        "الملحقات",
        "Receipt printer, barcode scanner, cash drawer, card reader",
        "طابعة إيصالات وقارئ باركود ودرج نقود وقارئ بطاقات",
      ),
      spec(
        "Software",
        "البرنامج",
        "Sales, inventory, staff roles and daily reports",
        "المبيعات والمخزون وصلاحيات الموظفين والتقارير اليومية",
      ),
      spec(
        "Warranty & Support",
        "الضمان والدعم",
        "1 year warranty with on-site support",
        "ضمان سنة مع دعم فني في الموقع",
      ),
    ],
  ),

  // ───────────────────────── 2. NETWORK SWITCH ─────────────────────────
  product(
    ["/img/products/network-switch.jpg"],
    L("Networking", "الشبكات"),
    L("Network Switch", "سويتش الشبكة"),
    L(
      "Reliable managed and unmanaged switches with PoE options to connect your computers, phones, cameras and access points.",
      "سويتشات موثوقة مُدارة وغير مُدارة مع خيارات PoE لربط أجهزة الكمبيوتر والهواتف والكاميرات ونقاط الوصول.",
    ),
    L(
      "A good switch is the base of every office network. We supply and install switches from 8 to 48 ports with Gigabit speed, fibre uplinks and Power over Ethernet, so you can power IP phones, CCTV cameras and Wi-Fi access points with one cable. Managed models support VLANs, traffic control and remote monitoring for a secure and stable network.",
      "السويتش الجيد هو أساس كل شبكة مكتبية. نوفر ونركّب سويتشات من 8 إلى 48 منفذاً بسرعة جيجابت ووصلات ألياف ضوئية وخاصية الطاقة عبر الإيثرنت، لتشغيل هواتف IP وكاميرات المراقبة ونقاط الواي فاي بكابل واحد. وتدعم الموديلات المُدارة الشبكات الافتراضية والتحكم في حركة البيانات والمراقبة عن بُعد لشبكة آمنة ومستقرة.",
    ),
    [
      spec(
        "Ports",
        "المنافذ",
        "8, 16, 24 or 48 Gigabit ports",
        "8 أو 16 أو 24 أو 48 منفذ جيجابت",
      ),
      spec(
        "Uplinks",
        "وصلات الربط",
        "SFP / SFP+ fibre uplinks",
        "وصلات ألياف ضوئية SFP / SFP+",
      ),
      spec(
        "PoE",
        "الطاقة عبر الإيثرنت",
        "PoE / PoE+ models available",
        "متوفر بموديلات PoE / PoE+",
      ),
      spec(
        "Management",
        "الإدارة",
        "Managed (VLAN, QoS, SNMP) or unmanaged",
        "مُدار (VLAN وQoS وSNMP) أو غير مُدار",
      ),
      spec(
        "Mounting",
        "التركيب",
        '19" rack mount or desktop',
        "تركيب في راك 19 بوصة أو على المكتب",
      ),
      spec(
        "Warranty",
        "الضمان",
        "Up to 3 years manufacturer warranty",
        "ضمان الشركة المصنعة حتى 3 سنوات",
      ),
    ],
  ),

  // ───────────────────────── 3. CCTV ─────────────────────────
  product(
    ["/img/products/cctv.jpg"],
    L("Security & Surveillance", "الأمن والمراقبة"),
    L("CCTV", "كاميرات المراقبة"),
    L(
      "High-definition IP and analog cameras with night vision, recording and remote viewing from your phone.",
      "كاميرات IP وتناظرية عالية الدقة مع رؤية ليلية وتسجيل ومشاهدة عن بُعد من هاتفك.",
    ),
    L(
      "We design and install complete CCTV systems for offices, shops, warehouses, homes and factories. We choose the right camera types and positions to cover every important area, record to NVR or DVR storage, and set up secure remote viewing so you can watch live video and playback from your phone or computer at any time.",
      "نصمم ونركّب أنظمة مراقبة متكاملة للمكاتب والمحلات والمستودعات والمنازل والمصانع. نختار أنواع الكاميرات ومواقعها بما يغطي كل المناطق المهمة، ونسجل على أجهزة NVR أو DVR، ونجهز المشاهدة الآمنة عن بُعد لتشاهد البث المباشر والتسجيلات من هاتفك أو حاسوبك في أي وقت.",
    ),
    [
      spec(
        "Resolution",
        "الدقة",
        "2 MP, 4 MP, 5 MP and 8 MP (4K)",
        "2 ميجابكسل و4 و5 و8 ميجابكسل (4K)",
      ),
      spec(
        "Camera Types",
        "أنواع الكاميرات",
        "Dome, bullet, PTZ and varifocal",
        "قبة وبولت وPTZ وعدسة متغيرة",
      ),
      spec(
        "Night Vision",
        "الرؤية الليلية",
        "IR up to 30 m and colour night vision",
        "أشعة تحت حمراء حتى 30 متراً ورؤية ليلية ملونة",
      ),
      spec(
        "Recording",
        "التسجيل",
        "NVR / DVR with up to 16 TB per disk",
        "NVR / DVR بسعة تصل إلى 16 تيرابايت للقرص",
      ),
      spec(
        "Protection",
        "الحماية",
        "IP66 weatherproof and vandal-resistant",
        "مقاومة للماء والغبار IP66 ومقاومة للتخريب",
      ),
      spec(
        "Remote Access",
        "الوصول عن بُعد",
        "Mobile app and web viewing with alerts",
        "تطبيق جوال وعرض عبر الويب مع تنبيهات",
      ),
    ],
  ),

  // ───────────────────────── 4. ROUTERS & WIFI ACCESS POINTS ─────────────────────────
  product(
    ["/img/products/routers-wifi.jpg"],
    L("Networking", "الشبكات"),
    L("Routers & WiFi Access Points", "الراوترات ونقاط الوصول اللاسلكية"),
    L(
      "Business-grade routers and Wi-Fi 6 access points for strong, secure coverage across your whole site.",
      "راوترات ونقاط وصول Wi-Fi 6 للأعمال لتغطية قوية وآمنة في كامل موقعك.",
    ),
    L(
      "We plan and install wired and wireless networks that stay fast even when many people are connected. Our routers support load balancing and failover between internet lines, and our Wi-Fi 6 access points give seamless roaming, guest networks and central management, so your staff and visitors always have a stable connection.",
      "نخطط ونركّب شبكات سلكية ولاسلكية تبقى سريعة حتى مع اتصال عدد كبير من المستخدمين. تدعم راوتراتنا توزيع الأحمال والتبديل التلقائي بين خطوط الإنترنت، وتوفر نقاط الوصول Wi-Fi 6 تنقلاً سلساً وشبكات للضيوف وإدارة مركزية، ليحصل موظفوك وزوارك دائماً على اتصال مستقر.",
    ),
    [
      spec(
        "Wi-Fi Standard",
        "معيار الواي فاي",
        "Wi-Fi 6 (802.11ax), dual band",
        "Wi-Fi 6 (802.11ax) ثنائي النطاق",
      ),
      spec(
        "Speed",
        "السرعة",
        "Up to 3000 Mbps combined",
        "حتى 3000 ميجابت في الثانية مجمعة",
      ),
      spec(
        "Coverage",
        "التغطية",
        "Ceiling and wall mount, up to 150 m² per unit",
        "تركيب سقفي وجداري، تغطية حتى 150 م² للوحدة",
      ),
      spec(
        "Router Features",
        "مزايا الراوتر",
        "Dual WAN, load balancing, VPN, firewall",
        "WAN مزدوج وتوزيع أحمال وVPN وجدار حماية",
      ),
      spec(
        "Power",
        "الطاقة",
        "PoE powered access points",
        "نقاط وصول تعمل بتقنية PoE",
      ),
      spec(
        "Management",
        "الإدارة",
        "Central controller or cloud dashboard",
        "وحدة تحكم مركزية أو لوحة سحابية",
      ),
    ],
  ),

  // ───────────────────────── 5. DOOR ACCESS & TIME ATTENDANCE ─────────────────────────
  product(
    ["/img/products/door-access.jpg"],
    L("Security & Access Control", "الأمن والتحكم في الدخول"),
    L("Door Access & Time Attendance", "التحكم في الدخول والحضور والانصراف"),
    L(
      "Fingerprint, face and card readers that control who enters and record staff attendance automatically.",
      "قارئات بصمة ووجه وبطاقات تتحكم فيمن يدخل وتسجل حضور الموظفين تلقائياً.",
    ),
    L(
      "Control every door in your building and stop manual attendance sheets. Employees check in with a fingerprint, face or card, doors unlock only for approved people, and attendance records flow straight into reports for payroll. You can set different access times for each person and see a full log of who entered and when.",
      "تحكم في كل باب في مبناك وتخلص من كشوف الحضور اليدوية. يسجل الموظفون دخولهم بالبصمة أو الوجه أو البطاقة، ولا تُفتح الأبواب إلا للأشخاص المصرح لهم، وتنتقل سجلات الحضور مباشرة إلى تقارير الرواتب. ويمكنك تحديد أوقات دخول مختلفة لكل شخص ومشاهدة سجل كامل بمن دخل ومتى.",
    ),
    [
      spec(
        "Identification",
        "وسيلة التعريف",
        "Fingerprint, face recognition, RFID card, PIN",
        "بصمة وتعرف على الوجه وبطاقة RFID ورقم سري",
      ),
      spec(
        "User Capacity",
        "سعة المستخدمين",
        "Up to 3,000 users and 100,000 records",
        "حتى 3000 مستخدم و100,000 سجل",
      ),
      spec(
        "Door Control",
        "التحكم في الأبواب",
        "Electric lock, exit button and door sensor support",
        "يدعم القفل الكهربائي وزر الخروج وحساس الباب",
      ),
      spec(
        "Connectivity",
        "الاتصال",
        "TCP/IP, Wi-Fi and USB",
        "TCP/IP وواي فاي وUSB",
      ),
      spec(
        "Reports",
        "التقارير",
        "Attendance, late arrival, overtime and shift reports",
        "تقارير الحضور والتأخير والعمل الإضافي والورديات",
      ),
      spec(
        "Backup",
        "النسخ الاحتياطي",
        "Works offline and syncs when back online",
        "يعمل دون اتصال ويزامن البيانات عند عودة الشبكة",
      ),
    ],
  ),

  // ───────────────────────── 6. FORTIGATE ─────────────────────────
  product(
    ["/img/products/fortigate.jpg"],
    L("Network Security", "أمن الشبكات"),
    L("Fortigate", "فورتيجيت"),
    L(
      "Next-generation Fortinet firewalls that protect your network from threats while keeping your connection fast.",
      "جدران حماية Fortinet من الجيل الجديد تحمي شبكتك من التهديدات مع الحفاظ على سرعة الاتصال.",
    ),
    L(
      "Fortigate firewalls protect your business from viruses, ransomware, hackers and unsafe websites without slowing down your internet. We select the right model for your size, configure security policies, web filtering and secure VPN for remote staff, and provide ongoing monitoring and support to keep your protection up to date.",
      "تحمي جدران حماية فورتيجيت أعمالك من الفيروسات وبرامج الفدية والمخترقين والمواقع الخطرة دون إبطاء الإنترنت. نختار الموديل المناسب لحجم شركتك، ونضبط سياسات الحماية وتصفية المواقع وشبكة VPN آمنة للموظفين عن بُعد، ونقدم المراقبة والدعم المستمر لإبقاء حمايتك محدّثة.",
    ),
    [
      spec(
        "Series",
        "السلسلة",
        "FortiGate 40F to 200F and above",
        "من FortiGate 40F إلى 200F وما فوق",
      ),
      spec(
        "Security Features",
        "مزايا الحماية",
        "Firewall, IPS, antivirus, web and app filtering",
        "جدار حماية وIPS ومضاد فيروسات وتصفية المواقع والتطبيقات",
      ),
      spec(
        "VPN",
        "الشبكة الافتراضية الخاصة",
        "IPsec and SSL VPN for remote users",
        "IPsec وSSL VPN للمستخدمين عن بُعد",
      ),
      spec(
        "Ports",
        "المنافذ",
        "Gigabit Ethernet and SFP ports",
        "منافذ جيجابت إيثرنت وSFP",
      ),
      spec(
        "Management",
        "الإدارة",
        "Web interface, FortiCloud and central logging",
        "واجهة ويب وFortiCloud وسجلات مركزية",
      ),
      spec(
        "Licensing",
        "الترخيص",
        "Annual security subscription with updates",
        "اشتراك أمني سنوي مع التحديثات",
      ),
    ],
  ),

  // ───────────────────────── 7. IP-PABX (GRANDSTREAM) ─────────────────────────
  product(
    ["/img/products/ip-pabx.jpg"],
    L("Telephony & Communication", "الاتصالات والهواتف"),
    L("IP-PABX (Grandstream)", "سنترال IP-PABX (جراند ستريم)"),
    L(
      "Grandstream IP phone systems with extensions, call recording and call routing for offices of any size.",
      "أنظمة هاتف IP من جراند ستريم مع تحويلات وتسجيل مكالمات وتوجيه ذكي للمكالمات لمكاتب بأي حجم.",
    ),
    L(
      "Replace your old phone system with a modern IP-PABX that connects desk phones, mobile apps and softphones under one number. Features such as auto attendant, call queues, voicemail, call recording and call forwarding help you answer customers faster and look more professional, while cutting call costs.",
      "استبدل نظام الهاتف القديم بسنترال IP-PABX حديث يربط الهواتف المكتبية وتطبيقات الجوال والهواتف البرمجية تحت رقم واحد. وتساعدك مزايا مثل الرد الآلي وطوابير الانتظار والبريد الصوتي وتسجيل المكالمات وتحويلها على الرد على العملاء بسرعة أكبر وبمظهر احترافي، مع خفض تكلفة المكالمات.",
    ),
    [
      spec(
        "Extensions",
        "التحويلات",
        "From 50 to 3,000 users depending on model",
        "من 50 إلى 3000 مستخدم حسب الموديل",
      ),
      spec(
        "Concurrent Calls",
        "المكالمات المتزامنة",
        "Up to 150 simultaneous calls",
        "حتى 150 مكالمة متزامنة",
      ),
      spec(
        "Trunks",
        "خطوط الاتصال",
        "SIP, analog (FXO) and digital (E1/T1) lines",
        "خطوط SIP وتناظرية (FXO) ورقمية (E1/T1)",
      ),
      spec(
        "Call Features",
        "مزايا المكالمات",
        "Auto attendant, queues, voicemail, call recording",
        "رد آلي وطوابير وبريد صوتي وتسجيل مكالمات",
      ),
      spec(
        "Apps",
        "التطبيقات",
        "Mobile and desktop softphone apps",
        "تطبيقات هاتف برمجي للجوال والحاسوب",
      ),
      spec(
        "Warranty",
        "الضمان",
        "1 year warranty with remote setup support",
        "ضمان سنة مع دعم الإعداد عن بُعد",
      ),
    ],
  ),

  // ───────────────────────── 8. SERVERS & STORAGE ─────────────────────────
  product(
    ["/img/products/servers-storage.jpg"],
    L("Data Center", "مراكز البيانات"),
    L("Servers & Storage", "الخوادم وأنظمة التخزين"),
    L(
      "Rack and tower servers with secure, expandable storage and backup for your business applications and data.",
      "خوادم راك وبرج مع تخزين آمن وقابل للتوسع ونسخ احتياطي لتطبيقات وبيانات شركتك.",
    ),
    L(
      "We supply, install and configure servers and storage for file sharing, databases, virtualization, email and business software. Every setup includes RAID protection, backup planning and monitoring, so your data stays safe and available. We size the hardware for your needs today and leave room for growth tomorrow.",
      "نوفر ونركّب ونضبط الخوادم وأنظمة التخزين لمشاركة الملفات وقواعد البيانات والمحاكاة الافتراضية والبريد وبرامج الأعمال. يشمل كل تجهيز حماية RAID وخطة نسخ احتياطي ومراقبة، لتبقى بياناتك آمنة ومتاحة. نحدد حجم الأجهزة حسب احتياجك اليوم مع ترك مجال للنمو غداً.",
    ),
    [
      spec(
        "Form Factor",
        "الشكل",
        "1U / 2U rack and tower servers",
        "خوادم راك 1U / 2U وخوادم برج",
      ),
      spec(
        "Processor",
        "المعالج",
        "Intel Xeon or AMD EPYC",
        "Intel Xeon أو AMD EPYC",
      ),
      spec(
        "Memory",
        "الذاكرة",
        "32 GB up to 1 TB ECC RAM",
        "من 32 جيجابايت حتى 1 تيرابايت ECC",
      ),
      spec(
        "Storage",
        "التخزين",
        "SAS / SSD / NVMe, NAS and SAN options",
        "SAS / SSD / NVMe مع خيارات NAS وSAN",
      ),
      spec(
        "Data Protection",
        "حماية البيانات",
        "RAID, redundant power and scheduled backups",
        "RAID وطاقة احتياطية ونسخ احتياطي مجدول",
      ),
      spec(
        "Support",
        "الدعم",
        "Next business day on-site service available",
        "خدمة في الموقع في يوم العمل التالي",
      ),
    ],
  ),

  // ───────────────────────── 9. LAPTOPS & DESKTOPS ─────────────────────────
  product(
    ["/img/products/laptops-desktops.jpg"],
    L("Computing", "الحوسبة"),
    L("Laptops & Desktops", "اللابتوب وأجهزة سطح المكتب"),
    L(
      "Business laptops and desktop computers from trusted brands for office work, design and daily use.",
      "أجهزة لابتوب وكمبيوتر مكتبي للأعمال من علامات موثوقة للعمل المكتبي والتصميم والاستخدام اليومي.",
    ),
    L(
      "We supply business-ready laptops, desktops, workstations and monitors from leading brands, in the right power level for each role, from simple office work to design and engineering. Devices come set up with your software, security and user accounts, so your team can start working the same day.",
      "نوفر لابتوبات وأجهزة مكتبية ومحطات عمل وشاشات جاهزة للأعمال من أفضل العلامات التجارية، بالقوة المناسبة لكل وظيفة من الأعمال المكتبية البسيطة إلى التصميم والهندسة. تصل الأجهزة مجهزة ببرامجك والحماية وحسابات المستخدمين، ليبدأ فريقك العمل في اليوم نفسه.",
    ),
    [
      spec(
        "Brands",
        "العلامات التجارية",
        "Dell, HP, Lenovo and more",
        "Dell وHP وLenovo وغيرها",
      ),
      spec(
        "Processor",
        "المعالج",
        "Intel Core i3 / i5 / i7 / i9 or AMD Ryzen",
        "Intel Core i3 / i5 / i7 / i9 أو AMD Ryzen",
      ),
      spec("Memory", "الذاكرة", "8 GB to 64 GB RAM", "من 8 إلى 64 جيجابايت"),
      spec(
        "Storage",
        "التخزين",
        "256 GB to 2 TB SSD",
        "من 256 جيجابايت إلى 2 تيرابايت SSD",
      ),
      spec(
        "Display",
        "الشاشة",
        '14" to 17" laptops, 22" to 32" monitors',
        "لابتوب من 14 إلى 17 بوصة وشاشات من 22 إلى 32 بوصة",
      ),
      spec(
        "Warranty",
        "الضمان",
        "1 to 3 years manufacturer warranty",
        "ضمان الشركة المصنعة من سنة إلى 3 سنوات",
      ),
    ],
  ),

  // ───────────────────────── 10. PRINTERS & SCANNERS ─────────────────────────
  product(
    ["/img/products/printers-scanners.jpg"],
    L("Office Equipment", "المعدات المكتبية"),
    L("Printers & Scanners", "الطابعات والماسحات الضوئية"),
    L(
      "Laser and multifunction printers and fast document scanners for printing, copying and digital archiving.",
      "طابعات ليزر ومتعددة الوظائف وماسحات مستندات سريعة للطباعة والنسخ والأرشفة الرقمية.",
    ),
    L(
      "From a single desk printer to a shared office copier, we help you choose and set up the right printing and scanning equipment. Multifunction devices print, copy, scan and send to email or shared folders, and we can add print management and toner supply plans to keep your running costs under control.",
      "من طابعة مكتبية واحدة إلى آلة تصوير مشتركة للمكتب، نساعدك في اختيار وتجهيز معدات الطباعة والمسح المناسبة. تقوم الأجهزة متعددة الوظائف بالطباعة والنسخ والمسح والإرسال إلى البريد أو المجلدات المشتركة، ويمكننا إضافة إدارة الطباعة وخطط توريد الحبر للتحكم في تكاليف التشغيل.",
    ),
    [
      spec(
        "Types",
        "الأنواع",
        "Laser, inkjet and multifunction (print, copy, scan, fax)",
        "ليزر وحبر ومتعددة الوظائف (طباعة ونسخ ومسح وفاكس)",
      ),
      spec(
        "Print Speed",
        "سرعة الطباعة",
        "20 to 60 pages per minute",
        "من 20 إلى 60 صفحة في الدقيقة",
      ),
      spec("Paper Size", "حجم الورق", "A4 and A3", "A4 وA3"),
      spec(
        "Scanning",
        "المسح الضوئي",
        "Duplex automatic feeder, up to 600 dpi",
        "تغذية تلقائية على الوجهين حتى 600 نقطة في البوصة",
      ),
      spec(
        "Connectivity",
        "الاتصال",
        "USB, Ethernet, Wi-Fi and mobile printing",
        "USB وإيثرنت وواي فاي وطباعة من الجوال",
      ),
      spec(
        "Services",
        "الخدمات",
        "Installation, toner supply and maintenance plans",
        "التركيب وتوريد الحبر وخطط الصيانة",
      ),
    ],
  ),
];

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  const section =
    (await Products.findOne()) ??
    new Products({
      title: L("Technology Products", "منتجات التقنية"),
      highlightText: L("For Your Business", "لأعمالك"),
      subTitle: L(
        "From POS systems and CCTV to servers and networking, we supply, install and support the IT equipment your business depends on.",
        "من أنظمة نقاط البيع وكاميرات المراقبة إلى الخوادم والشبكات، نوفر ونركّب وندعم معدات تقنية المعلومات التي تعتمد عليها أعمالك.",
      ),
      product: [],
    });

  let added = 0;
  let updated = 0;

  for (const item of items) {
    const existing = section.product.find(
      (p: any) => p.productName?.en === item.productName.en,
    );
    if (existing) {
      // update in place so re-running refreshes the data
      (existing as any).set(item);
      updated++;
    } else {
      section.product.push(item as any);
      added++;
    }
  }

  section.markModified("product");
  await section.save();
  console.log(`Added ${added} products, updated ${updated}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
