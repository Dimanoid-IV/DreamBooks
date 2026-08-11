"use client";

import Image from "next/image";
import { FormEvent, useEffect, useMemo, useState } from "react";

type Language = "ru" | "et";
type Format = "pdf" | "print";
type Locker = { id: string; city: string; name: string; address: string };

const copy = {
  ru: {
    nav: ["Как это работает", "Темы", "Цены", "FAQ"],
    badge: "Новый раздел DreamBooks",
    title: "Раскраска, в которой ребёнок становится главным героем",
    lead: "Загрузите одно фото и бесплатно посмотрите цветную обложку и одну страницу будущей книги до покупки.",
    primary: "Создать бесплатное превью",
    secondary: "Посмотреть процесс",
    privacy: "Фото защищено и используется только для создания книги",
    specs: ["24 страницы", "20×20 см", "Цветная обложка", "RU / ET"],
    examplesTitle: "Посмотрите, как история превращается в раскраску",
    examplesLead: "Три примера: слева цветная обложка, справа — связанная с ней страница для раскрашивания.",
    howTitle: "Сначала убедитесь, потом заказывайте",
    howLead: "Платить до знакомства с результатом не нужно.",
    builderTitle: "Создайте превью своей книги",
    builderLead: "Шесть понятных шагов — данные сохраняются при переключении языка.",
    themesTitle: "Выберите мир приключений",
    pricingTitle: "Два удобных формата",
    pricingLead: "Одинаковая персональная история — в цифровом или печатном виде.",
    faqTitle: "Частые вопросы",
    finalTitle: "Покажите ребёнку первые две страницы бесплатно",
    finalLead: "Если превью понравится, продолжим генерацию всей книги после оплаты.",
  },
  et: {
    nav: ["Kuidas see töötab", "Teemad", "Hinnad", "KKK"],
    badge: "DreamBooksi uus jaotis",
    title: "Värviraamat, kus sinu lapsest saab peategelane",
    lead: "Laadi üles üks foto ning vaata enne ostu tasuta värvilist kaant ja üht värvimislehte.",
    primary: "Loo tasuta eelvaade",
    secondary: "Vaata protsessi",
    privacy: "Foto on kaitstud ja seda kasutatakse ainult raamatu loomiseks",
    specs: ["24 lehekülge", "20×20 cm", "Värviline kaas", "RU / ET"],
    examplesTitle: "Vaata, kuidas loost saab värviraamat",
    examplesLead: "Kolm näidet: vasakul värviline kaas, paremal sellega seotud värvimisleht.",
    howTitle: "Vaata tulemust enne tellimist",
    howLead: "Enne eelvaatega tutvumist ei pea maksma.",
    builderTitle: "Loo oma raamatu eelvaade",
    builderLead: "Kuus selget sammu — keele vahetamine ei kustuta andmeid.",
    themesTitle: "Vali seiklusmaailm",
    pricingTitle: "Kaks mugavat formaati",
    pricingLead: "Sama isiklik lugu digitaalse või trükitud raamatuna.",
    faqTitle: "Korduma kippuvad küsimused",
    finalTitle: "Näita lapsele kahte esimest pilti tasuta",
    finalLead: "Kui eelvaade meeldib, loome pärast makset kogu raamatu.",
  },
};

const themes = [
  { id: "forest", icon: "✦", ru: "Лесная почта", et: "Metsapost", color: "mint" },
  { id: "space", icon: "✺", ru: "Звёздная мастерская", et: "Tähetöökoda", color: "blue" },
  { id: "dino", icon: "◒", ru: "Спасатели динозавров", et: "Dinosauruste päästjad", color: "apricot" },
  { id: "ocean", icon: "≈", ru: "Океанский маяк", et: "Ookeani tuletorn", color: "aqua" },
  { id: "clouds", icon: "☁", ru: "Облачные гонки", et: "Pilvevõistlus", color: "lavender" },
  { id: "inventors", icon: "⌁", ru: "Маленькие изобретатели", et: "Väikesed leiutajad", color: "yellow" },
];

const examples = [
  { id: "forest", image: "/example-forest-pair.png", ru: "Лесная почта", et: "Metsapost" },
  { id: "space", image: "/example-space-pair.png", ru: "Звёздная мастерская", et: "Tähetöökoda" },
  { id: "dino", image: "/example-dino-pair.png", ru: "Спасатели динозавров", et: "Dinosauruste päästjad" },
];

const lockers = [
  { id: "UNS-TLN-001", city: "Tallinn", name: "Lasnamäe Centrum Unisend", address: "Mustakivi tee 13" },
  { id: "UNS-TLN-002", city: "Tallinn", name: "Kristiine Keskus Unisend", address: "Endla 45" },
  { id: "UNS-TLN-003", city: "Tallinn", name: "Ülemiste Keskus Unisend", address: "Suur-Sõjamäe 4" },
  { id: "UNS-TRT-001", city: "Tartu", name: "Lõunakeskus Unisend", address: "Ringtee 75" },
  { id: "UNS-TRT-002", city: "Tartu", name: "Tasku Keskus Unisend", address: "Turu 2" },
  { id: "UNS-PRN-001", city: "Pärnu", name: "Kaubamajakas Unisend", address: "Papiniidu 8" },
  { id: "UNS-NRV-001", city: "Narva", name: "Astri Keskus Unisend", address: "Tallinna mnt 41" },
  { id: "UNS-VIL-001", city: "Viljandi", name: "Uku Keskus Unisend", address: "Tallinna 41" },
];

const steps = {
  ru: ["Тема", "О ребёнке", "Фото", "Превью", "Формат", "Оплата"],
  et: ["Teema", "Lapsest", "Foto", "Eelvaade", "Formaat", "Makse"],
};

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function ColoringExperience() {
  const [language, setLanguage] = useState<Language>("ru");
  const [step, setStep] = useState(0);
  const [theme, setTheme] = useState("forest");
  const [childName, setChildName] = useState("");
  const [age, setAge] = useState("5");
  const [interests, setInterests] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);
  const [format, setFormat] = useState<Format>("pdf");
  const [lockerOptions, setLockerOptions] = useState<Locker[]>(lockers);
  const [lockerQuery, setLockerQuery] = useState("");
  const [lockerId, setLockerId] = useState(lockers[0].id);
  const [ordered, setOrdered] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<{ cover?: string; page?: string }>({});
  const t = copy[language];

  const filteredLockers = useMemo(() => {
    const query = lockerQuery.trim().toLowerCase();
    if (!query) return lockerOptions;
    return lockerOptions.filter((locker) => `${locker.city} ${locker.name} ${locker.address}`.toLowerCase().includes(query));
  }, [lockerOptions, lockerQuery]);

  const selectedLocker = lockerOptions.find((locker) => locker.id === lockerId) ?? lockerOptions[0] ?? lockers[0];

  useEffect(() => {
    const requestedLanguage = new URLSearchParams(window.location.search).get("lang");
    if (requestedLanguage === "ru" || requestedLanguage === "et") {
      setLanguage(requestedLanguage);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/lockers")
      .then((response) => response.json() as Promise<{ lockers?: Locker[] }>)
      .then((data) => {
        if (active && data.lockers?.length) {
          setLockerOptions(data.lockers);
          setLockerId(data.lockers[0].id);
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const openBuilder = () => {
    setStep(0);
    scrollToId("builder");
  };

  const createPreview = async () => {
    if (!photoFile || !accepted) return;
    setStep(3);
    setGenerating(true);
    setPreviewReady(false);
    setPreviewUrls({});
    const minimumDelay = new Promise((resolve) => window.setTimeout(resolve, 1500));
    try {
      const form = new FormData();
      form.set("photo", photoFile);
      form.set("childName", childName);
      form.set("age", age);
      form.set("theme", theme);
      const [response] = await Promise.all([fetch("/api/preview", { method: "POST", body: form }), minimumDelay]);
      if (response.ok) {
        const result = await response.json() as { coverUrl?: string; pageUrl?: string };
        setPreviewUrls({ cover: result.coverUrl, page: result.pageUrl });
      }
    } catch {
      await minimumDelay;
    } finally {
      setGenerating(false);
      setPreviewReady(true);
    }
  };

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    const data = new FormData(event.currentTarget);
    const payload = {
      language,
      theme,
      childName,
      age: Number(age),
      interests,
      format,
      customerName: String(data.get("customerName") || ""),
      email: String(data.get("email") || ""),
      phone: String(data.get("phone") || ""),
      locker: format === "print" ? selectedLocker : null,
    };
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { checkoutUrl?: string; error?: string };
      if (!response.ok) throw new Error(result.error || "checkout_failed");
      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
        return;
      }
    } catch {
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
    setOrdered(true);
  };

  return (
    <main>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="#top" aria-label="DreamBooks.ee">
            <span className="brand-mark">D</span>
            <span>DreamBooks.ee</span>
          </a>
          <nav className="desktop-nav" aria-label={language === "ru" ? "Основная навигация" : "Põhinavigatsioon"}>
            {t.nav.map((item, index) => (
              <button key={item} onClick={() => scrollToId(["how", "themes", "pricing", "faq"][index])}>{item}</button>
            ))}
          </nav>
          <div className="header-actions">
            <div className="language-switch" aria-label="Language">
              <button className={language === "ru" ? "active" : ""} onClick={() => setLanguage("ru")}>RU</button>
              <button className={language === "et" ? "active" : ""} onClick={() => setLanguage("et")}>ET</button>
            </div>
            <button className="button primary compact" onClick={openBuilder}>{language === "ru" ? "Создать" : "Loo"}</button>
          </div>
        </div>
      </header>

      <section id="top" className="hero">
        <div className="shell hero-grid">
          <div className="hero-art">
            <div className="hero-image-frame">
              <Image src="/hero-book.png" alt={language === "ru" ? "Цветная обложка и страница персональной раскраски" : "Isikliku värviraamatu värviline kaas ja värvimisleht"} fill priority sizes="(max-width: 900px) 100vw, 50vw" />
            </div>
            <div className="floating-label label-one">{language === "ru" ? "Превью до оплаты" : "Eelvaade enne makset"}</div>
            <div className="floating-label label-two">{language === "ru" ? "1 обложка + 1 страница" : "1 kaas + 1 leht"}</div>
          </div>
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" />{t.badge}</span>
            <h1>{t.title}</h1>
            <p className="lead">{t.lead}</p>
            <div className="hero-buttons">
              <button className="button primary" onClick={openBuilder}>{t.primary}</button>
              <button className="button secondary" onClick={() => scrollToId("how")}>{t.secondary}</button>
            </div>
            <p className="privacy-line"><span>✓</span>{t.privacy}</p>
          </div>
        </div>
      </section>

      <section className="spec-strip" aria-label="Book specifications">
        <div className="shell specs">{t.specs.map((spec, index) => <div key={spec}><strong>{["24", "20×20", "CMYK", "RU/ET"][index]}</strong><span>{spec}</span></div>)}</div>
      </section>

      <section className="section examples-section" aria-labelledby="examples-title">
        <div className="shell">
          <div className="section-heading centered">
            <span className="kicker">01 — {language === "ru" ? "ПРИМЕРЫ" : "NÄITED"}</span>
            <h2 id="examples-title">{t.examplesTitle}</h2>
            <p>{t.examplesLead}</p>
          </div>
          <div className="examples-grid">
            {examples.map((example) => (
              <article className="example-card" key={example.id}>
                <div className="example-pair">
                  <figure>
                    <div className="example-image example-cover"><Image src={example.image} alt="" fill sizes="(max-width: 760px) 82vw, 380px" /></div>
                    <figcaption>{language === "ru" ? "Цветная обложка" : "Värviline kaas"}</figcaption>
                  </figure>
                  <span className="example-arrow" aria-hidden="true">→</span>
                  <figure>
                    <div className="example-image example-page"><Image src={example.image} alt="" fill sizes="(max-width: 760px) 82vw, 380px" /></div>
                    <figcaption>{language === "ru" ? "Страница раскраски" : "Värvimisleht"}</figcaption>
                  </figure>
                </div>
                <h3>{example[language]}</h3>
                <button onClick={() => { setTheme(example.id); openBuilder(); }}>{language === "ru" ? "Создать свой вариант" : "Loo oma variant"}</button>
              </article>
            ))}
          </div>
          <div className="examples-cta">
            <button className="button primary" onClick={openBuilder}>{t.primary}</button>
            <span>{language === "ru" ? "Ваш ребёнок будет создан по загруженному фото" : "Sinu lapse tegelaskuju luuakse üleslaaditud foto põhjal"}</span>
          </div>
        </div>
      </section>

      <section id="how" className="section">
        <div className="shell">
          <div className="section-heading centered"><span className="kicker">02 — {language === "ru" ? "ПРОЦЕСС" : "PROTSESS"}</span><h2>{t.howTitle}</h2><p>{t.howLead}</p></div>
          <div className="process-grid">
            {[
              [language === "ru" ? "Расскажите о ребёнке" : "Räägi lapsest", language === "ru" ? "Выберите тему, имя, возраст и интересы." : "Vali teema ning lisa nimi, vanus ja huvid."],
              [language === "ru" ? "Получите 2 изображения" : "Saa 2 pilti", language === "ru" ? "Цветную обложку и одну страницу раскраски." : "Värviline kaas ja üks värvimisleht."],
              [language === "ru" ? "Выберите формат" : "Vali formaat", language === "ru" ? "PDF за €7.99 или печать с Unisend." : "PDF €7.99 või trükiraamat Unisendiga."],
              [language === "ru" ? "Получите готовую книгу" : "Saa valmis raamat", language === "ru" ? "По email или в выбранном пакомате." : "E-postiga või valitud pakiautomaati."],
            ].map(([title, body], index) => <article className="process-card" key={title}><span>{index + 1}</span><h3>{title}</h3><p>{body}</p></article>)}
          </div>
        </div>
      </section>

      <section id="builder" className="section builder-section">
        <div className="shell builder-shell">
          <div className="section-heading"><span className="kicker">03 — {language === "ru" ? "БЕСПЛАТНОЕ ПРЕВЬЮ" : "TASUTA EELVAADE"}</span><h2>{t.builderTitle}</h2><p>{t.builderLead}</p></div>
          <div className="builder-card">
            <div className="stepper" aria-label={language === "ru" ? "Этапы создания" : "Loomise etapid"}>
              {steps[language].map((label, index) => <div className={index === step ? "current" : index < step ? "done" : ""} key={label}><span>{index < step ? "✓" : index + 1}</span><small>{label}</small></div>)}
            </div>

            <div className="builder-content">
              {step === 0 && <div><h3>{t.themesTitle}</h3><div className="theme-picker">{themes.map((item) => <button className={`${theme === item.id ? "selected" : ""} theme-${item.color}`} key={item.id} onClick={() => setTheme(item.id)}><span>{item.icon}</span><strong>{item[language]}</strong></button>)}</div><div className="builder-nav end"><button className="button primary" onClick={() => setStep(1)}>{language === "ru" ? "Продолжить" : "Jätka"}</button></div></div>}

              {step === 1 && <div className="form-step"><h3>{language === "ru" ? "Расскажите о будущем герое" : "Räägi tulevasest kangelasest"}</h3><div className="form-grid"><label><span>{language === "ru" ? "Имя ребёнка" : "Lapse nimi"}</span><input value={childName} onChange={(e) => setChildName(e.target.value)} placeholder={language === "ru" ? "Например, Мия" : "Näiteks Mia"} /></label><label><span>{language === "ru" ? "Возраст" : "Vanus"}</span><select value={age} onChange={(e) => setAge(e.target.value)}>{[3,4,5,6,7,8,9].map((value) => <option key={value}>{value}</option>)}</select></label><label className="full"><span>{language === "ru" ? "Что ребёнок любит?" : "Mis lapsele meeldib?"}</span><textarea value={interests} onChange={(e) => setInterests(e.target.value)} placeholder={language === "ru" ? "Лисы, космос, собирать конструктор…" : "Rebased, kosmos, klotsidega ehitamine…"} /></label></div><div className="builder-nav"><button className="text-button" onClick={() => setStep(0)}>{language === "ru" ? "Назад" : "Tagasi"}</button><button className="button primary" disabled={!childName.trim()} onClick={() => setStep(2)}>{language === "ru" ? "К фотографии" : "Foto juurde"}</button></div></div>}

              {step === 2 && <div className="form-step"><h3>{language === "ru" ? "Добавьте одно чёткое фото" : "Lisa üks selge foto"}</h3><label className={`upload-zone ${photoName ? "has-file" : ""}`}><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const file = e.target.files?.[0] ?? null; setPhotoFile(file); setPhotoName(file?.name ?? ""); }} /><span className="upload-icon">↑</span><strong>{photoName || (language === "ru" ? "Выбрать фото ребёнка" : "Vali lapse foto")}</strong><small>{language === "ru" ? "JPG, PNG или WebP · лицо видно прямо" : "JPG, PNG või WebP · nägu otsevaates"}</small></label><label className="consent"><input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} /><span>{language === "ru" ? "Я подтверждаю согласие на обработку фото для создания книги. Фото не используется в рекламе или аналитике." : "Nõustun foto töötlemisega raamatu loomiseks. Fotot ei kasutata reklaamis ega analüütikas."}</span></label><div className="builder-nav"><button className="text-button" onClick={() => setStep(1)}>{language === "ru" ? "Назад" : "Tagasi"}</button><button className="button primary" disabled={!photoName || !accepted} onClick={createPreview}>{language === "ru" ? "Создать 2 превью" : "Loo 2 eelvaadet"}</button></div></div>}

              {step === 3 && <div className="preview-step"><h3>{generating ? (language === "ru" ? "Готовим первые изображения…" : "Loome esimesi pilte…") : (language === "ru" ? "Ваше превью готово" : "Sinu eelvaade on valmis")}</h3><div className="preview-grid"><figure className={generating ? "loading" : ""}><div className={`preview-image cover-preview ${previewUrls.cover ? "live-preview" : ""}`}><Image src={previewUrls.cover || "/hero-book.png"} alt="" fill sizes="400px" unoptimized={Boolean(previewUrls.cover)} /></div><figcaption><strong>{language === "ru" ? "Цветная обложка" : "Värviline kaas"}</strong><span>{generating ? "•••" : "✓"}</span></figcaption></figure><figure className={generating ? "loading" : ""}><div className={`preview-image page-preview ${previewUrls.page ? "live-preview" : ""}`}><Image src={previewUrls.page || "/hero-book.png"} alt="" fill sizes="400px" unoptimized={Boolean(previewUrls.page)} /></div><figcaption><strong>{language === "ru" ? "Страница раскраски" : "Värvimisleht"}</strong><span>{generating ? "•••" : "✓"}</span></figcaption></figure></div>{previewReady && <><p className="preview-note">{language === "ru" ? "Это бесплатный пример. После оплаты будут созданы остальные страницы и собран полный PDF." : "See on tasuta näidis. Pärast makset loome ülejäänud lehed ja kogu PDF-i."}</p><div className="builder-nav"><button className="text-button" onClick={() => setStep(2)}>{language === "ru" ? "Другое фото" : "Teine foto"}</button><button className="button primary" onClick={() => setStep(4)}>{language === "ru" ? "Выбрать формат" : "Vali formaat"}</button></div></>}</div>}

              {step === 4 && <div><h3>{language === "ru" ? "Как вы хотите получить книгу?" : "Kuidas soovid raamatu saada?"}</h3><div className="format-picker"><button className={format === "pdf" ? "selected" : ""} onClick={() => setFormat("pdf")}><span className="format-icon">PDF</span><strong>{language === "ru" ? "Цифровая книга" : "Digiraamat"}</strong><b>€7.99</b><small>{language === "ru" ? "Ссылка придёт по email после генерации" : "Link saabub pärast loomist e-postiga"}</small></button><button className={format === "print" ? "selected" : ""} onClick={() => setFormat("print")}><span className="popular">{language === "ru" ? "ПОПУЛЯРНО" : "POPULAARNE"}</span><span className="format-icon">20×20</span><strong>{language === "ru" ? "Печатная книга" : "Trükiraamat"}</strong><b>€16.99</b><small>+ Unisend €3.00 · {language === "ru" ? "итого" : "kokku"} €19.99</small></button></div><div className="builder-nav"><button className="text-button" onClick={() => setStep(3)}>{language === "ru" ? "Назад" : "Tagasi"}</button><button className="button primary" onClick={() => setStep(5)}>{language === "ru" ? "К оформлению" : "Vormistama"}</button></div></div>}

              {step === 5 && !ordered && <form className="checkout" onSubmit={submitOrder}><div className="checkout-fields"><h3>{language === "ru" ? "Данные для заказа" : "Tellimuse andmed"}</h3><label><span>{language === "ru" ? "Ваше имя" : "Sinu nimi"}</span><input name="customerName" required /></label><label><span>Email</span><input name="email" type="email" required /></label>{format === "print" && <><label><span>{language === "ru" ? "Телефон" : "Telefon"}</span><input name="phone" type="tel" placeholder="+372" required /></label><div className="locker-field"><label><span>{language === "ru" ? "Найти пакомат Unisend" : "Leia Unisendi pakiautomaat"}</span><input value={lockerQuery} onChange={(e) => setLockerQuery(e.target.value)} placeholder={language === "ru" ? "Город или адрес" : "Linn või aadress"} /></label><div className="locker-list" role="listbox">{filteredLockers.map((locker) => <button type="button" role="option" aria-selected={locker.id === lockerId} className={locker.id === lockerId ? "selected" : ""} onClick={() => setLockerId(locker.id)} key={locker.id}><strong>{locker.name}</strong><span>{locker.city}, {locker.address}</span></button>)}{filteredLockers.length === 0 && <p>{language === "ru" ? "Ничего не найдено" : "Tulemusi ei leitud"}</p>}</div></div></>}</div><aside className="order-summary"><span className="summary-label">{language === "ru" ? "ВАШ ЗАКАЗ" : "SINU TELLIMUS"}</span><h4>{format === "pdf" ? (language === "ru" ? "Персональная книга PDF" : "Isiklik PDF-raamat") : (language === "ru" ? "Печатная книга" : "Trükiraamat")}</h4><dl><div><dt>{language === "ru" ? "Книга" : "Raamat"}</dt><dd>{format === "pdf" ? "€7.99" : "€16.99"}</dd></div>{format === "print" && <div><dt>Unisend</dt><dd>€3.00</dd></div>}<div className="total"><dt>{language === "ru" ? "Итого" : "Kokku"}</dt><dd>{format === "pdf" ? "€7.99" : "€19.99"}</dd></div></dl>{format === "print" && <p className="locker-summary"><strong>{selectedLocker.name}</strong><br />{selectedLocker.address}, {selectedLocker.city}</p>}<button className="button primary full" disabled={submitting}>{submitting ? (language === "ru" ? "Создаём заказ…" : "Loome tellimust…") : (language === "ru" ? "Перейти к оплате" : "Mine maksma")}</button><small>{language === "ru" ? "Демо-режим: реальная оплата включится после добавления платёжных ключей." : "Demorežiim: päris makse aktiveerub pärast maksevõtmete lisamist."}</small></aside></form>}

              {step === 5 && ordered && <div className="success-state"><span>✓</span><h3>{language === "ru" ? "Заказ принят" : "Tellimus on vastu võetud"}</h3><p>{format === "pdf" ? (language === "ru" ? "После оплаты книга будет создана в фоне, а защищённая ссылка придёт на ваш email." : "Pärast makset luuakse raamat taustal ja turvaline link saabub e-postiga.") : (language === "ru" ? "После оплаты готовая книга и данные заказа будут переданы DreamBooks в печать. Вы получите подтверждение по email." : "Pärast makset edastatakse valmis raamat ja tellimuse andmed DreamBooksile trükiks. Kinnitus saabub e-postiga.")}</p><button className="button secondary" onClick={() => { setOrdered(false); setStep(0); }}>{language === "ru" ? "Создать ещё одну" : "Loo veel üks"}</button></div>}
            </div>
          </div>
        </div>
      </section>

      <section id="themes" className="section">
        <div className="shell"><div className="section-heading split"><div><span className="kicker">04 — {language === "ru" ? "ТЕМЫ" : "TEEMAD"}</span><h2>{t.themesTitle}</h2></div><p>{language === "ru" ? "Каждая тема получает свой сюжет, обложку и 24 связанные страницы." : "Iga teema saab oma loo, kaane ja 24 seotud lehekülge."}</p></div><div className="catalog-grid">{themes.map((item) => <article key={item.id}><div className={`catalog-art theme-${item.color}`}><span>{item.icon}</span><small>DreamBooks</small></div><h3>{item[language]}</h3><p>{language === "ru" ? "Персональное приключение с именем, интересами и узнаваемым героем." : "Isiklik seiklus nime, huvide ja äratuntava kangelasega."}</p><button onClick={() => { setTheme(item.id); openBuilder(); }}>{language === "ru" ? "Выбрать тему" : "Vali teema"}</button></article>)}</div></div>
      </section>

      <section id="pricing" className="section pricing-section">
        <div className="shell"><div className="section-heading centered"><span className="kicker">05 — {language === "ru" ? "ФОРМАТЫ" : "FORMAADID"}</span><h2>{t.pricingTitle}</h2><p>{t.pricingLead}</p></div><div className="price-grid"><article><span className="price-type">PDF</span><h3>{language === "ru" ? "Цифровая книга" : "Digiraamat"}</h3><p>{language === "ru" ? "24 страницы в файле 20×20 см. Защищённая ссылка придёт на email, когда генерация завершится." : "24 lehekülge 20×20 cm failina. Turvaline link saabub e-postiga, kui loomine on valmis."}</p><strong>€7.99</strong><button className="button secondary full" onClick={() => { setFormat("pdf"); openBuilder(); }}>{language === "ru" ? "Выбрать PDF" : "Vali PDF"}</button></article><article className="featured"><span className="price-badge">{language === "ru" ? "ПОПУЛЯРНЫЙ ВЫБОР" : "POPULAARNE VALIK"}</span><span className="price-type">20×20</span><h3>{language === "ru" ? "Печатная книга" : "Trükiraamat"}</h3><p>{language === "ru" ? "24 страницы, цветная обложка и доставка в выбранный пакомат Unisend по Эстонии." : "24 lehekülge, värviline kaas ja tarne valitud Unisendi pakiautomaati Eestis."}</p><strong>€16.99 <small>+ €3.00</small></strong><div className="total-pill">{language === "ru" ? "Всего с доставкой" : "Koos tarnega"} €19.99</div><button className="button primary full" onClick={() => { setFormat("print"); openBuilder(); }}>{language === "ru" ? "Заказать печать" : "Telli trükiraamat"}</button></article></div></div>
      </section>

      <section id="faq" className="section faq-section"><div className="shell faq-shell"><div className="section-heading"><span className="kicker">06 — FAQ</span><h2>{t.faqTitle}</h2></div><div className="faq-list">{[
        [language === "ru" ? "Что создаётся до оплаты?" : "Mis luuakse enne makset?", language === "ru" ? "Одна цветная обложка и одна чёрно-белая страница раскраски. Полная книга создаётся только после оплаты." : "Üks värviline kaas ja üks mustvalge värvimisleht. Kogu raamat luuakse alles pärast makset."],
        [language === "ru" ? "Когда придёт PDF?" : "Millal PDF saabub?", language === "ru" ? "Генерация продолжается в фоне. Когда все страницы и файл готовы, клиент получает письмо с защищённой ссылкой." : "Loomine jätkub taustal. Kui kõik lehed ja fail on valmis, saab klient turvalise lingiga kirja."],
        [language === "ru" ? "Как выбрать пакомат?" : "Kuidas pakiautomaati valida?", language === "ru" ? "На этапе оформления можно искать пакоматы Unisend по городу, названию или адресу." : "Vormistamisel saab Unisendi pakiautomaate otsida linna, nime või aadressi järgi."],
        [language === "ru" ? "Куда попадает печатный заказ?" : "Kuhu trükitellimus saadetakse?", language === "ru" ? "Готовый печатный файл и данные заказа безопасно передаются команде DreamBooks, а клиент получает подтверждение." : "Valmis trükifail ja tellimuse andmed edastatakse turvaliselt DreamBooksi tiimile ning klient saab kinnituse."],
      ].map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></div></section>

      <section className="final-cta"><div className="shell final-card"><span className="final-orb">✦</span><h2>{t.finalTitle}</h2><p>{t.finalLead}</p><button className="button light" onClick={openBuilder}>{t.primary}</button></div></section>

      <footer><div className="shell footer-grid"><div><a className="brand footer-brand" href="#top"><span className="brand-mark">D</span><span>DreamBooks.ee</span></a><p>{language === "ru" ? "Персональные детские истории и раскраски, созданные специально для вашего ребёнка." : "Isiklikud lasteraamatud ja värviraamatud, mis on loodud just sinu lapsele."}</p></div><div><strong>{language === "ru" ? "Продукт" : "Toode"}</strong><button onClick={() => scrollToId("themes")}>{language === "ru" ? "Темы" : "Teemad"}</button><button onClick={() => scrollToId("pricing")}>{language === "ru" ? "Цены" : "Hinnad"}</button></div><div><strong>{language === "ru" ? "Поддержка" : "Tugi"}</strong><button onClick={() => scrollToId("faq")}>FAQ</button><a href="mailto:dreambooks.ee@gmail.com">dreambooks.ee@gmail.com</a></div><div><strong>{language === "ru" ? "Доставка" : "Tarne"}</strong><span>Unisend Eesti</span><span>€3.00</span></div></div><div className="shell copyright">© 2026 DreamBooks.ee</div></footer>
    </main>
  );
}
