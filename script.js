/* ==========================================================
   القائمة
   ========================================================== */
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const navLinks = document.querySelectorAll(".main-nav a");

const hymnsSection = document.getElementById("hymns");

if (hymnsSection) {
  hymnsSection.hidden = true;
}

// فتح وقفل القائمة على الموبايل
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", function () {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.textContent = isOpen ? "✕ القائمة" : "☰ القائمة";
  });
}

// قفل القائمة لما تدوس على أي لينك
navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    if (mainNav) mainNav.classList.remove("open");
    if (menuToggle) menuToggle.textContent = "☰ القائمة";

    if (hymnsSection) {
      hymnsSection.hidden = link.getAttribute("href") !== "#hymns";
    }
  });
});

// تغيير القائمة النشطة تلقائيًا
const sections = document.querySelectorAll("section[id]");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        }
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );

  sections.forEach(function (section) {
    observer.observe(section);
  });
}

/* ==========================================================
   إغلاق مربعات الخدمات داخل المناسبات
   ========================================================== */
function closeAllServices(container) {
  if (!container) return;

  const cards = container.querySelectorAll("[data-service-card]");

  cards.forEach(function (card) {
    const panel = document.getElementById(
      card.getAttribute("aria-controls")
    );

    card.setAttribute("aria-expanded", "false");

    if (panel) panel.hidden = true;
  });
}

/* ==========================================================
   كروت الألحان الأساسية
   ========================================================== */
const hymnCards = document.querySelectorAll("[data-hymn-card]");

hymnCards.forEach(function (card) {
  card.addEventListener("click", function () {
    const panelId = card.getAttribute("aria-controls");
    const panel = document.getElementById(panelId);

    if (!panel) return;

    const isAlreadyOpen =
      card.getAttribute("aria-expanded") === "true";

    hymnCards.forEach(function (otherCard) {
      const otherPanel = document.getElementById(
        otherCard.getAttribute("aria-controls")
      );

      otherCard.setAttribute("aria-expanded", "false");

      if (otherPanel) otherPanel.hidden = true;
    });

    closeAllOccasions();

    if (!isAlreadyOpen) {
      card.setAttribute("aria-expanded", "true");
      panel.hidden = false;

      setTimeout(function () {
        panel.scrollIntoView({
          behavior: "smooth",
          block: "nearest"
        });
      }, 100);
    }
  });
});

/* ==========================================================
   كروت المناسبات
   ========================================================== */
const occasionCards = document.querySelectorAll("[data-occasion-card]");

function closeAllOccasions() {
  occasionCards.forEach(function (card) {
    const list = document.getElementById(
      card.getAttribute("aria-controls")
    );

    card.setAttribute("aria-expanded", "false");

    if (list) {
      closeAllServices(list);
      list.hidden = true;
    }
  });
}

occasionCards.forEach(function (card) {
  card.addEventListener("click", function () {
    const list = document.getElementById(
      card.getAttribute("aria-controls")
    );

    if (!list) return;

    const isAlreadyOpen =
      card.getAttribute("aria-expanded") === "true";

    closeAllOccasions();

    if (!isAlreadyOpen) {
      card.setAttribute("aria-expanded", "true");
      list.hidden = false;

      setTimeout(function () {
        list.scrollIntoView({
          behavior: "smooth",
          block: "nearest"
        });
      }, 100);
    }
  });
});

/* ==========================================================
   التاريخ الميلادي والقبطي
   ========================================================== */
const copticMonths = [
  "توت", "بابه", "هاتور", "كيهك", "طوبة", "أمشير", "برمهات",
  "برمودة", "بشنس", "بؤونة", "أبيب", "مسرى", "النسيء"
];

function toArabicDigits(n) {
  return String(n).replace(/\d/g, function (digit) {
    return "٠١٢٣٤٥٦٧٨٩"[digit];
  });
}

function gregorianToJdn(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;

  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function jdnToCoptic(jdn) {
  const days = jdn - 1825030;
  const cycle = Math.floor(days / 1461);
  const r = days - cycle * 1461;

  let yearOffset;
  let dayOfYear;

  if (r < 365) {
    yearOffset = 0;
    dayOfYear = r;
  } else if (r < 730) {
    yearOffset = 1;
    dayOfYear = r - 365;
  } else if (r < 1096) {
    yearOffset = 2;
    dayOfYear = r - 730;
  } else {
    yearOffset = 3;
    dayOfYear = r - 1096;
  }

  return {
    year: cycle * 4 + yearOffset + 1,
    month: Math.floor(dayOfYear / 30) + 1,
    day: (dayOfYear % 30) + 1
  };
}

function easterJdn(year) {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;

  return gregorianToJdn(year, month, day) + 13;
}

/* ==========================================================
   المناسبة الكنسية
   ========================================================== */
const MAJOR = "عيد سيدي كبير";
const MINOR = "عيد سيدي صغير";

const fixedFeasts = [
  [1, 1, "عيد النيروز", "رأس السنة القبطية"],
  [1, 17, "عيد الصليب المجيد", "ظهور الصليب"],
  [4, 29, "عيد الميلاد المجيد", MAJOR],
  [5, 6, "عيد الختان", MINOR],
  [5, 10, "برامون الغطاس", "صوم"],
  [5, 11, "عيد الغطاس المجيد", MAJOR],
  [5, 13, "عرس قانا الجليل", MINOR],
  [5, 21, "نياحة السيدة العذراء", "عيد"],
  [6, 8, "دخول المسيح الهيكل", MINOR],
  [7, 10, "عيد الصليب المجيد", "استرداد عود الصليب"],
  [7, 29, "عيد البشارة المجيد", MAJOR],
  [8, 23, "استشهاد مارجرجس", "عيد كنيستنا"],
  [9, 14, "نياحة الأنبا باخوميوس", "عيد كنيستنا"],
  [9, 24, "دخول المسيح أرض مصر", MINOR],
  [11, 5, "عيد الرسل", "عيد"],
  [12, 13, "عيد التجلي", MINOR],
  [12, 16, "صعود جسد السيدة العذراء", "عيد"]
];

const holyWeekDays = {
  "-6": "اثنين البصخة",
  "-5": "ثلاثاء البصخة",
  "-4": "أربعاء البصخة",
  "-3": "خميس العهد",
  "-2": "الجمعة العظيمة",
  "-1": "سبت النور"
};

function getOccasion(now) {
  const jdn = gregorianToJdn(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate()
  );

  const cop = jdnToCoptic(jdn);
  const m = cop.month;
  const d = cop.day;
  const weekday = (jdn + 1) % 7;

  const easter = easterJdn(now.getFullYear());
  const dE = jdn - easter;

  if (dE === 0) {
    return { name: "عيد القيامة المجيد", sub: "المسيح قام" };
  }

  if (dE === -7) {
    return { name: "أحد الشعانين", sub: MAJOR };
  }

  if (dE === -8) {
    return { name: "سبت لعازر", sub: "عيد" };
  }

  if (dE >= -6 && dE <= -1) {
    return {
      name: "أسبوع الآلام",
      sub: holyWeekDays[String(dE)]
    };
  }

  if (dE === 39) {
    return { name: "عيد الصعود المجيد", sub: MAJOR };
  }

  if (dE === 49) {
    return { name: "عيد العنصرة", sub: "حلول الروح القدس" };
  }

  for (let i = 0; i < fixedFeasts.length; i++) {
    const f = fixedFeasts[i];

    if (f[0] === m && f[1] === d) {
      return { name: f[2], sub: f[3] };
    }
  }

  if (dE >= -55 && dE <= -9) {
    return {
      name: "الصوم الكبير",
      sub: "اليوم " + toArabicDigits(dE + 56) + " من ٥٥"
    };
  }

  if (dE >= -69 && dE <= -67) {
    return {
      name: "صوم يونان",
      sub: "اليوم " + toArabicDigits(dE + 70) + " من ٣"
    };
  }

  if (dE >= 1 && dE <= 48) {
    return {
      name: "الخماسين المقدسة",
      sub: "اليوم " + toArabicDigits(dE + 1) + " من ٥٠"
    };
  }

  const easterCoptic = jdnToCoptic(easter);
  const easterDayOfYear =
    (easterCoptic.month - 1) * 30 + easterCoptic.day;

  const apostlesStart = easter + 50;
  const apostlesEnd = easter + (304 - easterDayOfYear);

  if (jdn >= apostlesStart && jdn <= apostlesEnd) {
    return {
      name: "صوم الرسل",
      sub:
        "اليوم " +
        toArabicDigits(jdn - apostlesStart + 1) +
        " من " +
        toArabicDigits(apostlesEnd - apostlesStart + 1)
    };
  }

  if (m === 3 && d >= 16) {
    return {
      name: "صوم الميلاد المجيد",
      sub: "اليوم " + toArabicDigits(d - 15) + " من ٤٣"
    };
  }

  if (m === 4 && d <= 28) {
    return {
      name: "صوم الميلاد المجيد",
      sub: "اليوم " + toArabicDigits(15 + d) + " من ٤٣"
    };
  }

  if (m === 12 && d <= 15) {
    return {
      name: "صوم السيدة العذراء",
      sub: "اليوم " + toArabicDigits(d) + " من ١٥"
    };
  }

  const inPentecost = dE >= 0 && dE <= 49;

  const nativityToTheophany =
    (m === 4 && d >= 29) ||
    (m === 5 && d <= 9);

  if (
    (weekday === 3 || weekday === 5) &&
    !inPentecost &&
    !nativityToTheophany
  ) {
    return {
      name: weekday === 3 ? "صوم الأربعاء" : "صوم الجمعة",
      sub: "صوم أسبوعي"
    };
  }

  return null;
}

/* ==========================================================
   عرض التاريخ والمناسبة
   ========================================================== */
const now = new Date();
const dateBox = document.getElementById("dateBox");

if (dateBox) {
  const copticDate = jdnToCoptic(
    gregorianToJdn(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate()
    )
  );

  const line1 = document.createElement("div");
  line1.className = "date-line1";

  const dayName = document.createElement("span");
  dayName.className = "date-day";
  dayName.textContent =
    now.toLocaleDateString("ar-EG", { weekday: "long" }) + " ";

  const fullDate = document.createElement("span");
  fullDate.textContent = now.toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  line1.append(dayName, fullDate);

  const line2 = document.createElement("div");
  line2.className = "date-line2";

  const copticText = document.createElement("span");
  copticText.textContent =
    toArabicDigits(copticDate.day) + " " +
    copticMonths[copticDate.month - 1] + " " +
    toArabicDigits(copticDate.year);

  const eraText = document.createElement("span");
  eraText.className = "date-era";
  eraText.textContent = " للشهداء";

  line2.append(copticText, eraText);
  dateBox.append(line1, line2);
}

const occasion = getOccasion(now);

const occasionBox = document.getElementById("occasionBox");
const occasionStrip = document.getElementById("occasionStrip");

if (occasion) {
  if (occasionBox) {
    const nameEl = document.createElement("div");
    nameEl.className = "occasion-name";
    nameEl.textContent = occasion.name;

    const subEl = document.createElement("div");
    subEl.className = "occasion-sub";
    subEl.textContent = occasion.sub;

    occasionBox.append(nameEl, subEl);
    occasionBox.hidden = false;
  }

  if (occasionStrip) {
    const stripName = document.createElement("span");
    stripName.className = "occasion-strip-name";
    stripName.textContent = occasion.name;

    const stripSub = document.createElement("span");
    stripSub.className = "occasion-strip-sub";
    stripSub.textContent = " · " + occasion.sub;

    occasionStrip.append(stripName, stripSub);
    occasionStrip.hidden = false;
  }
}

/* ==========================================================
   تقسيم خدمات وألحان المناسبات
   ========================================================== */

const occasionsServices = [
  {
    containerId: "christmasHymnsCatalog",
    occasion: "عيد الميلاد المجيد",
    services: [
      "ألحان رفع البخور",
      "ألحان القداس"
    ]
  },
  {
    containerId: "epiphanyHymns",
    occasion: "عيد الغطاس المجيد",
    services: [
      "ألحان برامون عيد الغطاس",
      "ألحان رفع البخور",
      "ألحان صلاة اللقان",
      "ألحان القداس"
    ]
  },
  {
    containerId: "lentHymns",
    occasion: "الصوم الكبير",
    services: [
      "ألحان تسبحة نصف الليل",
      "ألحان رفع البخور",
      "ألحان القداس",
      "ألحان جمعة ختام الصوم وصلاة مسحة المرضى"
    ]
  }
];

/* ==========================================================
   إنشاء لحن أرباع الناقوس
   ========================================================== */
function createNakoosHymn() {
  const hymn = document.createElement("div");
  hymn.className = "christmas-hymn";
  hymn.setAttribute("data-search-item", "");

  hymn.dataset.searchTitle = "أرباع الناقوس";
  hymn.dataset.searchDescription =
    "أرباع الناقوس ضمن ألحان رفع البخور لعيد الميلاد";
  hymn.dataset.searchCategory = "عيد الميلاد المجيد";
  hymn.dataset.searchKeywords =
    "أرباع الناقوس رفع البخور عيد الميلاد";

  const hymnButton = document.createElement("button");
  hymnButton.type = "button";
  hymnButton.className = "christmas-hymn-heading";
  hymnButton.setAttribute("aria-expanded", "false");

  const headingText = document.createElement("span");

  const hymnName = document.createElement("strong");
  hymnName.textContent = "أرباع الناقوس";

  const subtitle = document.createElement("small");
  subtitle.textContent = "اضغط لعرض التفاصيل";

  headingText.append(hymnName, subtitle);

  const arrow = document.createElement("span");
  arrow.className = "christmas-hymn-arrow";
  arrow.textContent = "⌄";

  hymnButton.append(headingText, arrow);

  const content = document.createElement("div");
  content.className = "christmas-hymn-content";
  content.hidden = true;

  const lyricsTitle = document.createElement("h5");
  lyricsTitle.textContent = "كلمات اللحن";

  const lyrics = document.createElement("div");
  lyrics.className = "hymn-lyrics";
  lyrics.textContent = "سيتم إضافة كلمات اللحن هنا.";

  const performerTitle = document.createElement("h5");
  performerTitle.textContent = "اختار المؤدي";

  const performerSelect = document.createElement("select");
  performerSelect.className = "hymn-performer-select";

  const performers = [
    "اختار المؤدي",
    "المعلم إبراهيم عياد",
    "المعلم جاد لويس",
    "خورس الكنيسة"
  ];

  performers.forEach(function (name, index) {
    const option = document.createElement("option");
    option.value = index === 0 ? "" : name;
    option.textContent = name;
    performerSelect.appendChild(option);
  });

  const audioMessage = document.createElement("p");
  audioMessage.className = "service-empty-message";
  audioMessage.textContent = "اختار المؤدي لعرض التسجيل.";

  performerSelect.addEventListener("change", function () {
    audioMessage.textContent = performerSelect.value
      ? "تسجيل " + performerSelect.value + " لم يُضف بعد."
      : "اختار المؤدي لعرض التسجيل.";
  });

  content.append(
    lyricsTitle,
    lyrics,
    performerTitle,
    performerSelect,
    audioMessage
  );

  hymnButton.addEventListener("click", function () {
    const isOpen =
      hymnButton.getAttribute("aria-expanded") === "true";

    hymnButton.setAttribute(
      "aria-expanded",
      String(!isOpen)
    );

    content.hidden = isOpen;
  });

  hymn.append(hymnButton, content);

  return hymn;
}

/* ==========================================================
   إنشاء مربع خدمة داخل المناسبة
   ========================================================== */
function createOccasionService(serviceName, occasionName, index) {
  const group = document.createElement("div");
  group.className = "occasion-card-group christmas-service-group";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "occasion-card christmas-service-card";
  button.setAttribute("data-service-card", "");
  button.setAttribute("aria-expanded", "false");

  const occasionKey = occasionName.replace(/[^\u0621-\u064A0-9]/g, "");
  const panelId = "service-" + occasionKey + "-" + index;

  button.setAttribute("aria-controls", panelId);

  // إضافة بيانات البحث للخدمة
  button.setAttribute("data-search-item", "");
  button.dataset.searchTitle = serviceName;
  button.dataset.searchDescription =
    serviceName + " ضمن " + occasionName;
  button.dataset.searchCategory = occasionName;
  button.dataset.searchKeywords =
    occasionName + " " + serviceName;

  const buttonContent = document.createElement("span");
  buttonContent.className = "occasion-card-content";

  const title = document.createElement("strong");
  title.textContent = serviceName;

  const subtitle = document.createElement("span");
  subtitle.textContent = "عرض الألحان";

  buttonContent.append(title, subtitle);

  const icon = document.createElement("span");
  icon.className = "occasion-card-list-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "☷";

  button.append(buttonContent, icon);

  const panel = document.createElement("div");
  panel.className = "occasion-hymns-list christmas-service-panel";
  panel.id = panelId;
  panel.hidden = true;

  const panelTitle = document.createElement("h4");
  panelTitle.textContent = serviceName;

  // إضافة أرباع الناقوس في رفع بخور عيد الميلاد فقط
  if (
    occasionName === "عيد الميلاد المجيد" &&
    serviceName === "ألحان رفع البخور"
  ) {
    panel.append(panelTitle, createNakoosHymn());
  } else {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "service-empty-message";
    emptyMessage.textContent =
      "سيتم إضافة ألحان هذه الخدمة بعد تجهيزها ومراجعتها.";

    panel.append(panelTitle, emptyMessage);
  }

  button.addEventListener("click", function () {
    const isOpen =
      button.getAttribute("aria-expanded") === "true";

    closeAllServices(group.parentElement);

    if (!isOpen) {
      button.setAttribute("aria-expanded", "true");
      panel.hidden = false;

      setTimeout(function () {
        panel.scrollIntoView({
          behavior: "smooth",
          block: "nearest"
        });
      }, 100);
    }
  });

  group.append(button, panel);

  return group;
}

/* ==========================================================
   تجهيز بيانات البحث للمناسبات الموجودة في HTML
   ========================================================== */
function prepareOccasionSearch() {
  occasionCards.forEach(function (card) {
    const title =
      card.querySelector("strong")?.textContent.trim() ||
      "مناسبة كنسية";

    const description =
      card.querySelector("span:not(.occasion-card-list-icon)")?.textContent.trim() ||
      title;

    card.setAttribute("data-search-item", "");
    card.dataset.searchTitle = title;
    card.dataset.searchDescription = description;
    card.dataset.searchCategory = "ألحان المناسبات";
    card.dataset.searchKeywords =
      title + " " + description + " " +
      card.getAttribute("aria-controls");
  });

  hymnCards.forEach(function (card) {
    const title =
      card.querySelector("strong")?.textContent.trim() ||
      "قسم الألحان";

    const description =
      card.querySelector(".hymn-card-content span")?.textContent.trim() ||
      title;

    card.setAttribute("data-search-item", "");
    card.dataset.searchTitle = title;
    card.dataset.searchDescription = description;
    card.dataset.searchCategory = "الألحان";
    card.dataset.searchKeywords = title + " " + description;
  });
}

/* ==========================================================
   عرض مربعات خدمات المناسبات
   ========================================================== */
function renderOccasionServices() {
  occasionsServices.forEach(function (occasion) {
    const container = document.getElementById(
      occasion.containerId
    );

    if (!container) return;

    container.replaceChildren();

    const servicesContainer = document.createElement("div");
    servicesContainer.className =
      "occasion-cards christmas-services";

    occasion.services.forEach(function (serviceName, index) {
      servicesContainer.appendChild(
        createOccasionService(
          serviceName,
          occasion.occasion,
          index
        )
      );
    });

    container.appendChild(servicesContainer);
  });
}

renderOccasionServices();
prepareOccasionSearch();

/* ==========================================================
   محرك البحث الشامل
   ========================================================== */
const siteSearch = document.getElementById("siteSearch");
const searchResults = document.getElementById("searchResults");
const clearSearch = document.getElementById("clearSearch");

function normalizeSearchText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/ـ/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getSearchItemData(item) {
  const title =
    item.dataset.searchTitle ||
    item.querySelector("h1, h2, h3, h4, h5, strong")?.textContent ||
    "محتوى الموقع";

  const description =
    item.dataset.searchDescription ||
    item.querySelector("p")?.textContent ||
    item.textContent;

  const keywords = item.dataset.searchKeywords || "";
  const category = item.dataset.searchCategory || "محتوى الموقع";

  const searchableText = normalizeSearchText(
    title + " " + description + " " + keywords + " " + item.textContent
  );

  return {
    element: item,
    title: title.trim(),
    description: description.trim(),
    category,
    searchableText
  };
}

/* ==========================================================
   فتح الأقسام المخفية للوصول إلى نتيجة البحث
   ========================================================== */
function revealSearchResult(target) {
  if (!target) return;

  // جمع العناصر المخفية الموجودة بين النتيجة والصفحة
  const hiddenParents = [];
  let parent = target.parentElement;

  while (parent && parent !== document.body) {
    if (parent.hidden) {
      hiddenParents.push(parent);
    }

    parent = parent.parentElement;
  }

  // فتح العناصر من الخارج إلى الداخل
  hiddenParents.reverse().forEach(function (hiddenElement) {
    if (hiddenElement.id === "hymns") {
      hiddenElement.hidden = false;
      return;
    }

    const controllingButton = document.querySelector(
      '[aria-controls="' + hiddenElement.id + '"]'
    );

    if (
      controllingButton &&
      controllingButton.getAttribute("aria-expanded") !== "true"
    ) {
      controllingButton.click();
    } else {
      hiddenElement.hidden = false;
    }
  });

  // لو النتيجة نفسها زر لفتح مناسبة أو خدمة، افتحه
  if (
    target.matches("button[aria-controls]") &&
    target.getAttribute("aria-expanded") !== "true"
  ) {
    target.click();
  }

  // تحديث حالة قائمة الموقع
  if (hymnsSection && hymnsSection.contains(target)) {
    navLinks.forEach(function (link) {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === "#hymns"
      );
    });
  }

  setTimeout(function () {
    target.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    target.classList.remove("search-highlight");
    void target.offsetWidth;
    target.classList.add("search-highlight");
  }, 150);
}

/* ==========================================================
   جمع كل العناصر القابلة للبحث
   ========================================================== */
function getAllSearchItems() {
  const selectors = [
    "[data-search-item]",
    "[data-occasion-card]",
    "[data-hymn-card]",
    "[data-service-card]"
  ].join(",");

  const allItems = document.querySelectorAll(selectors);
  const uniqueItems = [];

  allItems.forEach(function (item) {
    if (!uniqueItems.includes(item)) {
      uniqueItems.push(item);
    }
  });

  return uniqueItems;
}

/* ==========================================================
   تنفيذ البحث
   ========================================================== */
function performSiteSearch() {
  if (!siteSearch || !searchResults || !clearSearch) return;

  const rawQuery = siteSearch.value;
  const query = normalizeSearchText(rawQuery);

  searchResults.replaceChildren();

  clearSearch.hidden = !rawQuery;
  searchResults.hidden = !query;

  if (!query) return;

  const queryWords = query.split(" ").filter(Boolean);
  const items = getAllSearchItems();
  const matches = [];

  items.forEach(function (item) {
    // لا نستبعد العناصر الموجودة داخل أقسام مخفية
    if (item.closest("#search")) return;

    const data = getSearchItemData(item);

    const isMatch = queryWords.every(function (word) {
      return data.searchableText.includes(word);
    });

    if (isMatch) {
      matches.push(data);
    }
  });

  // ترتيب النتائج: تطابق اسم العنصر أولًا
  matches.sort(function (a, b) {
    const aTitle = normalizeSearchText(a.title);
    const bTitle = normalizeSearchText(b.title);

    return (
      Number(bTitle.includes(query)) -
      Number(aTitle.includes(query))
    );
  });

  if (matches.length === 0) {
    const empty = document.createElement("div");
    empty.className = "search-empty";
    empty.textContent =
      "ملقيناش نتيجة مطابقة. جرّب كلمة تانية أو اكتب جزء من الاسم.";

    searchResults.appendChild(empty);
    return;
  }

  const heading = document.createElement("div");
  heading.className = "search-results-heading";
  heading.textContent = "نتائج البحث: " + matches.length;

  searchResults.appendChild(heading);

  matches.slice(0, 30).forEach(function (match) {
    const result = document.createElement("button");
    result.type = "button";
    result.className = "search-result-item";

    const title = document.createElement("strong");
    title.textContent = match.title;

    const description = document.createElement("span");
    description.textContent = match.description.slice(0, 150);

    const category = document.createElement("span");
    category.className = "search-result-category";
    category.textContent = match.category;

    result.append(title, description, category);

    result.addEventListener("click", function () {
      revealSearchResult(match.element);
    });

    searchResults.appendChild(result);
  });
}

/* ==========================================================
   تشغيل البحث ومسحه
   ========================================================== */
if (siteSearch) {
  siteSearch.addEventListener("input", performSiteSearch);
}

if (clearSearch) {
  clearSearch.addEventListener("click", function () {
    if (!siteSearch) return;

    siteSearch.value = "";
    performSiteSearch();
    siteSearch.focus();
  });
}