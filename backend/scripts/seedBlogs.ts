import "dotenv/config";
import mongoose from "mongoose";
// adjust the path and export name to match your model
import { Blog } from "../src/app/modules/blog/blog.model";

const L = (en: string, ar: string) => ({ en, ar });

type Text = ReturnType<typeof L>;

// Long text: paragraphs are joined with a blank line between them
const LP = (en: string[], ar: string[]) => L(en.join("\n\n"), ar.join("\n\n"));

const AUTHOR = L("Editorial Team", "فريق التحرير");

const post = (
  img: string,
  category: Text,
  title: Text,
  shortDesc: Text,
  desc: Text,
  readTime: Text,
  blockquote: Text,
) => ({
  img,
  category,
  title,
  shortDesc,
  desc,
  readTime,
  author: AUTHOR,
  blockquote,
  status: "active" as const,
});

// NOTE: replace the image paths with your real uploaded images
const blogList = [
  // ───────────────────────── 1 ─────────────────────────
  post(
    "/img/blogs/ai-chatbot.jpg",
    L("AI & Automation", "الذكاء الاصطناعي والأتمتة"),
    L(
      "Why Your Business Needs an AI Chatbot",
      "لماذا تحتاج شركتك إلى روبوت محادثة ذكي",
    ),
    L(
      "Customers expect fast answers at any hour. Here is how an AI chatbot helps you reply instantly and win more leads.",
      "يتوقع العملاء إجابات سريعة في أي وقت. إليك كيف يساعدك روبوت المحادثة الذكي على الرد فوراً وكسب عملاء أكثر.",
    ),
    LP(
      [
        "Today customers rarely wait for office hours. They message a company from their phone at night, on weekends and during holidays, and they expect a reply within minutes. A team of people cannot cover every hour, but an AI chatbot can.",
        "A well-trained chatbot answers common questions about prices, delivery, opening hours and orders, collects the visitor's contact details and passes the conversation to a person when the question is complicated. This means your team spends its time on real conversations instead of repeating the same answers all day.",
        "To get good results, start with the ten questions your customers ask most often, train the bot on your own content in Arabic and English, and connect it to your CRM so every lead is saved. Then review the conversations every month and improve the answers.",
      ],
      [
        "اليوم نادراً ما ينتظر العملاء ساعات الدوام. فهم يراسلون الشركة من هواتفهم ليلاً وفي عطلات نهاية الأسبوع والأعياد، ويتوقعون رداً خلال دقائق. لا يستطيع فريق من الموظفين تغطية كل الساعات، لكن روبوت المحادثة الذكي يستطيع ذلك.",
        "يجيب الروبوت المدرّب جيداً عن الأسئلة الشائعة حول الأسعار والتوصيل ومواعيد العمل والطلبات، ويجمع بيانات التواصل مع الزائر، ويحوّل المحادثة إلى موظف عندما يكون السؤال معقداً. وهذا يعني أن فريقك يقضي وقته في المحادثات المهمة بدلاً من تكرار الإجابات نفسها طوال اليوم.",
        "للحصول على نتائج جيدة، ابدأ بأكثر عشرة أسئلة يطرحها عملاؤك، ودرّب الروبوت على محتواك الخاص بالعربية والإنجليزية، واربطه بنظام إدارة العملاء ليتم حفظ كل عميل محتمل. ثم راجع المحادثات كل شهر وحسّن الإجابات.",
      ],
    ),
    L("5 min read", "5 دقائق قراءة"),
    L(
      "A chatbot does not replace your team, it gives them time for the conversations that matter.",
      "الروبوت لا يحل محل فريقك، بل يمنحه الوقت للمحادثات التي تهم فعلاً.",
    ),
  ),

  // ───────────────────────── 2 ─────────────────────────
  post(
    "/img/blogs/ai-automation.jpg",
    L("AI & Automation", "الذكاء الاصطناعي والأتمتة"),
    L(
      "How AI Automation Saves Your Team Hours Every Week",
      "كيف توفر الأتمتة بالذكاء الاصطناعي ساعات من وقت فريقك كل أسبوع",
    ),
    L(
      "From approvals to data entry, see which repetitive tasks you can hand over to AI agents first.",
      "من الموافقات إلى إدخال البيانات، تعرّف على المهام المتكررة التي يمكنك تسليمها أولاً لوكلاء الذكاء الاصطناعي.",
    ),
    LP(
      [
        "Most teams lose a surprising amount of time on small manual tasks: copying data between systems, chasing approvals, renaming files and reading the same type of document again and again. Each task is small, but together they take hours every week.",
        "AI automation handles these steps for you. An AI agent can read an invoice, enter its details in your system, send it to the right person for approval and remind them if they forget. It works all day without getting tired and makes fewer mistakes than manual entry.",
        "The best way to begin is to list the tasks your team repeats every day, choose one that is simple but time-consuming, and automate it first. Once you see the saved hours, it becomes easy to decide what to automate next.",
      ],
      [
        "تفقد معظم الفرق قدراً مفاجئاً من الوقت في مهام يدوية صغيرة: نسخ البيانات بين الأنظمة، ومتابعة الموافقات، وإعادة تسمية الملفات، وقراءة نوع المستندات نفسه مراراً. كل مهمة صغيرة، لكنها معاً تستهلك ساعات كل أسبوع.",
        "تتولى الأتمتة بالذكاء الاصطناعي هذه الخطوات نيابة عنك. يستطيع الوكيل الذكي قراءة فاتورة وإدخال بياناتها في نظامك وإرسالها إلى الشخص المناسب للموافقة وتذكيره إذا نسي. يعمل طوال اليوم دون تعب ويرتكب أخطاء أقل من الإدخال اليدوي.",
        "أفضل طريقة للبدء هي أن تدوّن المهام التي يكررها فريقك كل يوم، وتختار مهمة بسيطة لكنها تستهلك وقتاً، وتؤتمتها أولاً. وعندما ترى الساعات التي وفرتها، يصبح من السهل تحديد ما ستؤتمته بعد ذلك.",
      ],
    ),
    L("4 min read", "4 دقائق قراءة"),
    L(
      "Automate the work nobody enjoys, and your people can focus on the work only they can do.",
      "أتمت العمل الذي لا يحبه أحد، ليتفرغ فريقك للعمل الذي لا ينجزه سواهم.",
    ),
  ),

  // ───────────────────────── 3 ─────────────────────────
  post(
    "/img/blogs/pos-system.jpg",
    L("Business Technology", "تقنية الأعمال"),
    L(
      "Choosing the Right POS System for Your Restaurant or Store",
      "كيف تختار نظام نقاط البيع المناسب لمطعمك أو متجرك",
    ),
    L(
      "A good POS does more than print receipts. Learn what to check before you buy one for your business.",
      "نظام نقاط البيع الجيد يفعل أكثر من طباعة الإيصالات. تعرّف على ما يجب فحصه قبل شرائه لعملك.",
    ),
    LP(
      [
        "A point of sale system is the centre of daily business in a shop or restaurant. It takes orders, accepts payments, updates stock and shows you how much you sold. Choosing the wrong one slows down your staff and gives you reports you cannot trust.",
        "Start by thinking about how you work. A restaurant needs table management, kitchen orders and split bills, while a retail store needs barcode scanning, product variants and stock alerts. Check that the system works with your receipt printer, cash drawer and card machine, and that it still works when the internet is down.",
        "Also ask about training, support and reports. A system your staff can learn in one hour and that gives you clear daily and monthly sales reports will pay for itself much faster than a complicated one with features you never use.",
      ],
      [
        "نظام نقاط البيع هو مركز العمل اليومي في أي متجر أو مطعم. فهو يستقبل الطلبات ويقبل المدفوعات ويحدّث المخزون ويعرض لك حجم مبيعاتك. واختيار النظام الخطأ يبطئ موظفيك ويعطيك تقارير لا يمكنك الوثوق بها.",
        "ابدأ بالتفكير في طريقة عملك. يحتاج المطعم إلى إدارة الطاولات وطلبات المطبخ وتقسيم الفواتير، بينما يحتاج متجر التجزئة إلى قراءة الباركود وتنويعات المنتجات وتنبيهات المخزون. تأكد أن النظام يعمل مع طابعة الإيصالات ودرج النقود وجهاز البطاقات، وأنه يواصل العمل عند انقطاع الإنترنت.",
        "اسأل أيضاً عن التدريب والدعم والتقارير. النظام الذي يتعلمه موظفوك في ساعة واحدة ويقدم لك تقارير مبيعات يومية وشهرية واضحة سيعوّض تكلفته أسرع بكثير من نظام معقد بمزايا لا تستخدمها.",
      ],
    ),
    L("5 min read", "5 دقائق قراءة"),
    L(
      "The best POS is the one your staff can use quickly on the busiest day of the week.",
      "أفضل نظام نقاط بيع هو الذي يستطيع موظفوك استخدامه بسرعة في أكثر أيام الأسبوع ازدحاماً.",
    ),
  ),

  // ───────────────────────── 4 ─────────────────────────
  post(
    "/img/blogs/cctv-guide.jpg",
    L("Security & Surveillance", "الأمن والمراقبة"),
    L(
      "CCTV Buying Guide: How to Choose the Right Cameras",
      "دليل شراء كاميرات المراقبة: كيف تختار الكاميرات المناسبة",
    ),
    L(
      "Resolution, night vision, storage and placement all matter. Use this guide to plan a CCTV system that really protects you.",
      "الدقة والرؤية الليلية والتخزين ومواقع التركيب كلها مهمة. استخدم هذا الدليل لتخطيط نظام مراقبة يحميك فعلاً.",
    ),
    LP(
      [
        "Many people buy cameras by looking only at the number of megapixels, but a good CCTV system depends on more than resolution. The place where each camera is installed, the lighting, the lens and the recording storage decide whether you can actually see a face or a number plate when something happens.",
        "Begin by walking around your site and marking the important areas: entrances, parking, cash counters, stores and corridors. Choose dome cameras for indoor areas, bullet cameras for outdoor use and PTZ cameras for large open spaces. Check that outdoor cameras are weatherproof and have night vision.",
        "Finally, plan the recording. Decide how many days of video you need to keep, choose an NVR or DVR with enough disk space, and set up remote viewing with alerts so you can check your site from your phone.",
      ],
      [
        "يشتري كثيرون الكاميرات بالنظر إلى عدد الميجابكسل فقط، لكن نظام المراقبة الجيد يعتمد على أكثر من الدقة. فمكان تركيب كل كاميرا والإضاءة والعدسة ومساحة التخزين هي التي تحدد إن كنت ستستطيع رؤية وجه أو لوحة سيارة عند وقوع حدث.",
        "ابدأ بالتجول في موقعك وتحديد المناطق المهمة: المداخل ومواقف السيارات ومكاتب النقد والمخازن والممرات. اختر كاميرات القبة للأماكن الداخلية وكاميرات البولت للاستخدام الخارجي وكاميرات PTZ للمساحات المفتوحة الكبيرة. وتأكد أن الكاميرات الخارجية مقاومة للعوامل الجوية ولديها رؤية ليلية.",
        "وأخيراً خطط للتسجيل. حدد عدد الأيام التي تحتاج إلى حفظ الفيديو لها، واختر جهاز NVR أو DVR بمساحة قرص كافية، وجهز المشاهدة عن بُعد مع التنبيهات لتتفقد موقعك من هاتفك.",
      ],
    ),
    L("6 min read", "6 دقائق قراءة"),
    L(
      "A camera in the wrong place is just decoration, so plan the coverage before you pick the model.",
      "الكاميرا في المكان الخطأ مجرد ديكور، لذلك خطط للتغطية قبل أن تختار الموديل.",
    ),
  ),

  // ───────────────────────── 5 ─────────────────────────
  post(
    "/img/blogs/firewall.jpg",
    L("Cybersecurity", "الأمن السيبراني"),
    L(
      "Why a Firewall Is the First Line of Defence for Your Network",
      "لماذا يُعد جدار الحماية خط الدفاع الأول عن شبكتك",
    ),
    L(
      "Ransomware and phishing attacks are growing. See how a business firewall stops threats before they reach your computers.",
      "تزداد هجمات برامج الفدية والتصيّد. تعرّف على كيف يوقف جدار حماية الشركات التهديدات قبل أن تصل إلى حواسيبك.",
    ),
    LP(
      [
        "Every business that uses the internet is a possible target. Attackers do not only go after large companies, they scan for any network with weak protection. A single infected computer can lock your files, stop your work for days and cost far more than the security that could have prevented it.",
        "A business firewall sits between your network and the internet and checks all traffic. It blocks harmful websites, stops known attacks, filters applications and lets your staff connect safely from home using a VPN. Modern firewalls do this without slowing down your connection.",
        "A firewall works best together with good habits: keep devices updated, use strong passwords with two-step verification, back up your data regularly and train staff to recognise suspicious emails. Protection is a combination of technology and awareness.",
      ],
      [
        "كل شركة تستخدم الإنترنت هي هدف محتمل. فالمهاجمون لا يستهدفون الشركات الكبيرة فقط، بل يفحصون أي شبكة ضعيفة الحماية. وقد يؤدي جهاز واحد مصاب إلى تشفير ملفاتك وتعطيل عملك لأيام، بتكلفة أكبر بكثير من تكلفة الحماية التي كانت ستمنع ذلك.",
        "يقع جدار حماية الشركات بين شبكتك والإنترنت ويفحص كل حركة البيانات. فهو يحجب المواقع الضارة ويوقف الهجمات المعروفة ويصفّي التطبيقات ويتيح لموظفيك الاتصال بأمان من المنزل عبر الشبكة الافتراضية الخاصة. وتؤدي جدران الحماية الحديثة ذلك دون إبطاء اتصالك.",
        "ويعمل جدار الحماية بأفضل صورة مع العادات الجيدة: حافظ على تحديث الأجهزة، واستخدم كلمات مرور قوية مع التحقق بخطوتين، وانسخ بياناتك احتياطياً بانتظام، ودرّب الموظفين على اكتشاف الرسائل المشبوهة. فالحماية مزيج من التقنية والوعي.",
      ],
    ),
    L("5 min read", "5 دقائق قراءة"),
    L(
      "Security is cheaper before an attack than after one.",
      "الحماية أقل تكلفة قبل الهجوم منها بعده.",
    ),
  ),

  // ───────────────────────── 6 ─────────────────────────
  post(
    "/img/blogs/mobile-app.jpg",
    L("Mobile Apps", "تطبيقات الجوال"),
    L(
      "Building a Mobile App: From Idea to App Store",
      "بناء تطبيق جوال: من الفكرة إلى المتجر",
    ),
    L(
      "A clear look at the steps of mobile app development, from first sketches to launch on iOS and Android.",
      "نظرة واضحة على مراحل تطوير تطبيق الجوال، من الرسومات الأولى إلى الإطلاق على iOS وأندرويد.",
    ),
    LP(
      [
        "Every good app starts with a simple question: what problem does it solve for the user? Before writing any code, define who will use the app, what they need to do in it and how it is different from what already exists. A clear idea saves months of changes later.",
        "Next comes design. Wireframes show the screens and the flow, and the visual design gives the app its look and feel. Test these designs with a few real users early, because it is much cheaper to change a drawing than a finished app. Then developers build the app for iOS and Android, either natively or with a cross-platform tool, and connect it to a secure backend.",
        "After testing, you publish the app on the App Store and Google Play, but the work does not end there. Watch user feedback and crash reports, release updates regularly and add new features based on what people actually use.",
      ],
      [
        "يبدأ كل تطبيق جيد بسؤال بسيط: ما المشكلة التي يحلها للمستخدم؟ قبل كتابة أي كود، حدد من سيستخدم التطبيق وما الذي يحتاج إلى فعله فيه وما الذي يميزه عما هو موجود. فالفكرة الواضحة توفر شهوراً من التعديلات لاحقاً.",
        "ثم يأتي التصميم. تُظهر المخططات الأولية الشاشات وتسلسل الاستخدام، ويمنح التصميم المرئي التطبيق شكله وإحساسه. اختبر هذه التصاميم مع عدد من المستخدمين الحقيقيين مبكراً، فتعديل رسم أرخص بكثير من تعديل تطبيق جاهز. بعدها يبني المطورون التطبيق لنظامي iOS وأندرويد، سواء بشكل أصلي أو بأداة متعددة المنصات، ويربطونه بخادم آمن.",
        "بعد الاختبار تنشر التطبيق على آب ستور وجوجل بلاي، لكن العمل لا ينتهي هنا. تابع آراء المستخدمين وتقارير الأعطال، وأصدر تحديثات بانتظام، وأضف مزايا جديدة بناءً على ما يستخدمه الناس فعلاً.",
      ],
    ),
    L("6 min read", "6 دقائق قراءة"),
    L(
      "Launching the app is the beginning of the product, not the end of the project.",
      "إطلاق التطبيق هو بداية المنتج وليس نهاية المشروع.",
    ),
  ),

  // ───────────────────────── 7 ─────────────────────────
  post(
    "/img/blogs/ecommerce-features.jpg",
    L("E-Commerce", "التجارة الإلكترونية"),
    L(
      "7 Features Every Modern E-Commerce Website Needs",
      "7 مزايا يحتاجها كل موقع تجارة إلكترونية حديث",
    ),
    L(
      "Fast pages, easy checkout and trusted payments make the difference between a visitor and a customer.",
      "الصفحات السريعة والدفع السهل وطرق الدفع الموثوقة هي الفرق بين زائر وعميل.",
    ),
    LP(
      [
        "An online store is not only a website with products. It is a shop that must be easy to use, fast and trustworthy, because customers leave quickly when something feels difficult. These seven features make the biggest difference.",
        "First, a fast and mobile-friendly design, since most shoppers browse on their phones. Second, clear product pages with good photos and honest descriptions. Third, powerful search and filters. Fourth, a short checkout with guest ordering. Fifth, local and secure payment methods, including cash on delivery where customers expect it. Sixth, order tracking and email or message updates. Seventh, simple returns and visible customer support.",
        "Add Arabic and English versions of your store if you serve both audiences, and review your analytics every month to see where visitors leave. Small improvements to checkout often increase sales more than any advertising.",
      ],
      [
        "المتجر الإلكتروني ليس مجرد موقع يعرض منتجات. إنه متجر يجب أن يكون سهل الاستخدام وسريعاً وجديراً بالثقة، لأن العملاء يغادرون بسرعة عندما يشعرون بصعوبة. هذه المزايا السبع هي الأكثر تأثيراً.",
        "أولاً تصميم سريع ومناسب للجوال، فمعظم المتسوقين يتصفحون من هواتفهم. ثانياً صفحات منتجات واضحة بصور جيدة ووصف صادق. ثالثاً بحث ومرشحات قوية. رابعاً إتمام شراء قصير مع إمكانية الطلب كضيف. خامساً طرق دفع محلية وآمنة، بما فيها الدفع عند الاستلام حيث يتوقعه العملاء. سادساً تتبع الطلب وتحديثات عبر البريد أو الرسائل. سابعاً إرجاع بسيط ودعم عملاء ظاهر.",
        "أضف نسختين عربية وإنجليزية لمتجرك إذا كنت تخدم الجمهورين، وراجع إحصائياتك كل شهر لترى أين يغادر الزوار. وغالباً ما تزيد التحسينات الصغيرة في إتمام الشراء المبيعات أكثر من أي إعلان.",
      ],
    ),
    L("5 min read", "5 دقائق قراءة"),
    L(
      "Every extra step at checkout costs you customers, so keep it short.",
      "كل خطوة إضافية عند إتمام الشراء تكلفك عملاء، لذا اجعلها قصيرة.",
    ),
  ),

  // ───────────────────────── 8 ─────────────────────────
  post(
    "/img/blogs/wifi-6.jpg",
    L("Networking", "الشبكات"),
    L(
      "Wi-Fi 6 for Offices: What You Need to Know",
      "الواي فاي 6 للمكاتب: ما الذي يجب أن تعرفه",
    ),
    L(
      "Slow Wi-Fi hurts productivity. Find out how Wi-Fi 6 access points and a good network plan fix it.",
      "الواي فاي البطيء يضر بالإنتاجية. اكتشف كيف تحل نقاط الوصول Wi-Fi 6 وخطة الشبكة الجيدة هذه المشكلة.",
    ),
    LP(
      [
        "When an office grows, the home-style router in the corner stops being enough. Laptops, phones, printers, video calls and cloud apps all compete for the same connection, and people start to complain that the internet is slow.",
        "Wi-Fi 6 was designed for exactly this situation. It serves many devices at the same time, gives more stable speeds in crowded places and uses less battery on phones and laptops. Business access points are installed on the ceiling, powered through the network cable and managed from one place, so people can walk through the building without losing the connection.",
        "But hardware is only half of the solution. A site survey to choose the right number and position of access points, a strong switch behind them and a separate guest network make the difference between Wi-Fi that works on paper and Wi-Fi that works every day.",
      ],
      [
        "عندما يكبر المكتب، لا يعود الراوتر المنزلي في الزاوية كافياً. فأجهزة اللابتوب والهواتف والطابعات ومكالمات الفيديو وتطبيقات السحابة تتنافس جميعاً على الاتصال نفسه، ويبدأ الناس بالشكوى من بطء الإنترنت.",
        "صُمم الواي فاي 6 لهذا الوضع تحديداً. فهو يخدم عدداً كبيراً من الأجهزة في الوقت نفسه، ويعطي سرعات أكثر استقراراً في الأماكن المزدحمة، ويستهلك بطارية أقل في الهواتف واللابتوبات. تُركّب نقاط الوصول المخصصة للأعمال في السقف وتعمل بالطاقة عبر كابل الشبكة وتُدار من مكان واحد، فيتنقل الأشخاص في المبنى دون فقدان الاتصال.",
        "لكن الأجهزة نصف الحل فقط. فمسح الموقع لاختيار العدد والمواقع المناسبة لنقاط الوصول، وسويتش قوي خلفها، وشبكة منفصلة للضيوف، هي ما يفرّق بين واي فاي يعمل على الورق وواي فاي يعمل كل يوم.",
      ],
    ),
    L("4 min read", "4 دقائق قراءة"),
    L(
      "Good Wi-Fi is planned, not guessed.",
      "الواي فاي الجيد يُخطَّط له ولا يُخمَّن.",
    ),
  ),

  // ───────────────────────── 9 ─────────────────────────
  post(
    "/img/blogs/predictive-analytics.jpg",
    L("Data & Analytics", "البيانات والتحليلات"),
    L(
      "Predictive Analytics: Turning Business Data into Forecasts",
      "التحليلات التنبؤية: تحويل بيانات أعمالك إلى توقعات",
    ),
    L(
      "You already collect data every day. Learn how forecasting models turn it into better decisions about stock, sales and risk.",
      "أنت تجمع البيانات كل يوم بالفعل. تعرّف على كيف تحولها نماذج التنبؤ إلى قرارات أفضل بشأن المخزون والمبيعات والمخاطر.",
    ),
    LP(
      [
        "Every sale, invoice, visit and support ticket leaves a trace of data. Most businesses only look at this data after the fact, in a monthly report. Predictive analytics uses the same data to look forward and answer questions such as how much stock to order, which customers may leave and where cash flow may become tight.",
        "The process starts with preparing the data, because a model is only as good as the information it learns from. Then forecasting models are trained, tested against past results and shown in simple dashboards that managers can read without any technical knowledge.",
        "You do not need to start with a huge project. Pick one question that costs you money today, for example over-stocking a popular product, and build a forecast for that. When the results prove their value, extend the same approach to other parts of the business.",
      ],
      [
        "كل عملية بيع وفاتورة وزيارة وتذكرة دعم تترك أثراً من البيانات. وتنظر معظم الشركات إلى هذه البيانات بعد وقوع الحدث فقط، في تقرير شهري. أما التحليلات التنبؤية فتستخدم البيانات نفسها لتنظر إلى الأمام وتجيب عن أسئلة مثل: كم من المخزون يجب طلبه، وأي العملاء قد يغادرون، وأين قد يضيق التدفق النقدي.",
        "تبدأ العملية بتجهيز البيانات، لأن النموذج لا يكون أفضل من المعلومات التي يتعلم منها. ثم تُدرَّب نماذج التنبؤ وتُختبر مقابل النتائج السابقة وتُعرض في لوحات معلومات بسيطة يستطيع المديرون قراءتها دون أي معرفة تقنية.",
        "لا تحتاج إلى البدء بمشروع ضخم. اختر سؤالاً واحداً يكلفك مالاً اليوم، مثل تكديس منتج رائج، وابنِ توقعاً له. وعندما تثبت النتائج قيمتها، وسّع الأسلوب نفسه إلى بقية أجزاء العمل.",
      ],
    ),
    L("5 min read", "5 دقائق قراءة"),
    L(
      "Data tells you what happened, prediction helps you decide what to do next.",
      "البيانات تخبرك بما حدث، والتنبؤ يساعدك على تقرير ما تفعله بعد ذلك.",
    ),
  ),

  // ───────────────────────── 10 ─────────────────────────
  post(
    "/img/blogs/servers-cloud.jpg",
    L("Cloud & Servers", "السحابة والخوادم"),
    L(
      "Servers vs Cloud: Where Should Your Business Data Live?",
      "الخوادم المحلية أم السحابة: أين يجب أن تُحفظ بيانات شركتك؟",
    ),
    L(
      "On-site servers, cloud hosting or a mix of both? Compare cost, control and security to choose what fits your company.",
      "خوادم داخل الشركة أم استضافة سحابية أم مزيج منهما؟ قارن التكلفة والتحكم والأمان لتختار ما يناسب شركتك.",
    ),
    LP(
      [
        "Many companies ask whether they should buy their own servers or move everything to the cloud. The honest answer is that both can be right, depending on your size, your software and your rules about where data must be kept.",
        "On-site servers give you full control, fast access inside the office and a one-time hardware cost, but you are responsible for power, cooling, backups and repairs. The cloud removes that work and lets you grow in minutes, but you pay every month and depend on your internet connection.",
        "Many businesses choose a mix: critical systems and file storage on a local server with RAID and backups, and email, collaboration tools and off-site backup in the cloud. Whatever you choose, test your backups regularly, because a backup you have never restored is only a hope.",
      ],
      [
        "تسأل كثير من الشركات: هل نشتري خوادمنا الخاصة أم ننقل كل شيء إلى السحابة؟ والجواب الصادق أن الخيارين قد يكونان صحيحين حسب حجمك وبرامجك والقواعد التي تحدد مكان حفظ البيانات.",
        "تمنحك الخوادم داخل الشركة تحكماً كاملاً ووصولاً سريعاً داخل المكتب وتكلفة أجهزة تُدفع مرة واحدة، لكنك مسؤول عن الكهرباء والتبريد والنسخ الاحتياطي والإصلاح. أما السحابة فتزيل هذا العمل وتتيح لك التوسع في دقائق، لكنك تدفع كل شهر وتعتمد على اتصال الإنترنت.",
        "ويختار كثير من الشركات مزيجاً: الأنظمة الحرجة وتخزين الملفات على خادم محلي مع RAID ونسخ احتياطي، والبريد وأدوات التعاون والنسخ الاحتياطي خارج الموقع على السحابة. ومهما اخترت، اختبر نسخك الاحتياطية بانتظام، فالنسخة التي لم تستعدها قط ليست سوى أمل.",
      ],
    ),
    L("6 min read", "6 دقائق قراءة"),
    L(
      "A backup you have never restored is only a hope.",
      "النسخة الاحتياطية التي لم تستعدها قط ليست سوى أمل.",
    ),
  ),
];

const heading = {
  title: L("Our Latest", "أحدث"),
  highlightText: L("Articles", "مقالاتنا"),
  subTitle: L(
    "Practical ideas and guides on AI, software, security and IT infrastructure to help your business grow.",
    "أفكار وأدلة عملية حول الذكاء الاصطناعي والبرمجيات والأمن والبنية التحتية التقنية لمساعدة أعمالك على النمو.",
  ),
};

const seed = async () => {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is missing in .env");
  await mongoose.connect(uri);

  const section =
    (await Blog.findOne()) ?? new Blog({ ...heading, blogList: [] });

  let added = 0;
  let updated = 0;

  for (const item of blogList) {
    const existing = section.blogList.find(
      (b: any) => b.title?.en === item.title.en,
    );
    if (existing) {
      // update in place so re-running refreshes the data
      (existing as any).set(item);
      updated++;
    } else {
      section.blogList.push(item as any);
      added++;
    }
  }

  section.markModified("blogList");
  await section.save();
  console.log(`Added ${added} blog posts, updated ${updated}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
