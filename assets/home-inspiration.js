const HomeInspiration = (() => {
  const quotes = [
    {
      text: "مهمّتنا أن نوصل الرسائل إلى جمهور أوسع، وأن نمنح الأفكار المهمة صوتًا.",
      name: "نادين شاهين",
      source: "https://www.eyemagazine.com/feature/article/reputations-nadine-chahine"
    },
    {
      text: "الأخطاء هي ما يتيح لنا أن نتطوّر.",
      name: "باولا شير",
      source: "https://www.psychologytoday.com/ca/blog/brainstorm/200905/paula-scher-failure"
    },
    {
      text: "على الفكرة الأولى لأي تصميم أن تنبع من بيئتها الثقافية والاجتماعية.",
      name: "طارق عتريسي",
      source: "https://www.atrissi.com/design/"
    },
    {
      text: "التصميم الجيد هو أقل قدر ممكن من التصميم.",
      name: "ديتر رامز",
      source: "https://www.design-museum.de/en/ueber-design/interviews/detailseiten/interview-dieter-rams.html"
    },
    {
      text: "أؤمن بالحوار والتعلّم المتبادل، وبالتصميم وسيلةً للتواصل بين الثقافات.",
      name: "هدى أبي فارس",
      source: "https://www.khtt.net/image/2017/4/11/the_past_meets_the_future_in_arabic_design_and_typography_today_casimir_the.pdf#page=2"
    },
    {
      text: "أريد للناس أن يدركوا قوة الأشياء وقدرتها على سرد القصص.",
      name: "ينكا إيلوري",
      source: "https://ventura.designmuseum.org/wp-content/uploads/2021/06/DM_DV_10YRS_Brochure.pdf#page=5"
    },
    {
      text: "الطريقة الوحيدة لإنجاز عمل عظيم هي أن تحبّ ما تفعله.",
      name: "ستيف جوبز",
      source: "https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says/"
    },
    {
      text: "غالبًا ما يكون التجريد أوضح شكل لما بداخلي ولا أستطيع إيضاحه إلا بالرسم.",
      name: "جورجيا أوكيف",
      source: "https://www.moma.org/collection/artists/4360"
    },
    {
      text: "التصميم واحد.",
      name: "ليلا وماسيمو فينيلي",
      source: "https://www.rit.edu/vignellicenter/vignelli-dialogue"
    },
    {
      text: "يمكنك أن تروي حياتك من جديد وتتذكّرها من شكل الملابس في خزانتك ووزنها ولونها ورائحتها.",
      name: "لويز بورجوا",
      source: "https://www.moma.org/louise_bourgeois/lb_essay_2017.pdf#page=23"
    }
  ];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const formatNumber = value => String(value).padStart(2, "0");
  const photoUrl = index => `assets/home-backgrounds/coast-${formatNumber(index + 1)}.webp`;
  const position = index => `${formatNumber(index + 1)} / ${formatNumber(quotes.length)}`;
  const rotationLabel = () => paused ? "تشغيل التبديل التلقائي" : "إيقاف التبديل التلقائي";
  let index = 0;
  let paused = motion.matches;
  let cleanup;

  function background() {
    return `<div class="home-photos" aria-hidden="true">
      <img class="home-photo is-current" src="${photoUrl(index)}" alt="" fetchpriority="high">
      <img class="home-photo" alt="">
    </div>`;
  }

  function card(icon) {
    const quote = quotes[index];
    return `<section class="home-inspiration" data-home-inspiration aria-label="اقتباسات ملهمة">
      <figure class="home-quote" aria-live="${paused ? "polite" : "off"}" aria-atomic="true">
        <span class="home-quote-mark" aria-hidden="true">“</span>
        <blockquote cite="${quote.source}"><p>${quote.text}</p></blockquote>
        <figcaption><a href="${quote.source}" target="_blank" rel="noopener noreferrer" title="مصدر الاقتباس">${quote.name}</a></figcaption>
      </figure>
      <div class="home-quote-controls">
        <button type="button" data-quote-action="previous" aria-label="الاقتباس السابق" title="الاقتباس السابق">${icon("chevronRight",18)}</button>
        <span class="home-quote-position" dir="ltr" aria-hidden="true">${position(index)}</span>
        <button type="button" data-quote-action="next" aria-label="الاقتباس التالي" title="الاقتباس التالي">${icon("chevronLeft",18)}</button>
        <button type="button" class="home-quote-toggle" data-quote-action="toggle" data-paused="${paused}" aria-label="${rotationLabel()}" title="${rotationLabel()}"><span aria-hidden="true"></span></button>
      </div>
    </section>`;
  }

  function mount(stage) {
    cleanup?.();
    cleanup = undefined;
    if (!stage) return;

    const listeners = new AbortController();
    const options = {signal: listeners.signal};
    const card = stage.querySelector("[data-home-inspiration]");
    const figure = card.querySelector("figure");
    const blockquote = figure.querySelector("blockquote");
    const quoteText = blockquote.querySelector("p");
    const author = figure.querySelector("a");
    const quotePosition = card.querySelector(".home-quote-position");
    const toggle = card.querySelector("[data-quote-action=toggle]");
    const photos = [...stage.querySelectorAll(".home-photo")];
    let activePhoto = 0;
    let request = 0;
    let timer;

    function move(step) {
      index = (index + step + quotes.length) % quotes.length;
      const {text, name, source} = quotes[index];
      quoteText.textContent = text;
      author.textContent = name;
      author.href = source;
      blockquote.cite = source;
      quotePosition.textContent = position(index);

      const upcoming = photos[1 - activePhoto];
      upcoming.src = photoUrl(index);
      const photoRequest = ++request;
      upcoming.decode().then(() => {
        if (listeners.signal.aborted || request !== photoRequest) return;
        upcoming.classList.add("is-current");
        photos[activePhoto].classList.remove("is-current");
        activePhoto = 1 - activePhoto;
      }).catch(() => {});
    }

    function schedule() {
      clearInterval(timer);
      if (!paused && !document.hidden) {
        timer = setInterval(() => {
          if (document.activeElement !== author) move(1);
        }, 10000);
      }
    }

    function updatePlayback() {
      toggle.dataset.paused = String(paused);
      toggle.setAttribute("aria-label", rotationLabel());
      toggle.title = rotationLabel();
      figure.setAttribute("aria-live", paused ? "polite" : "off");
      schedule();
    }

    card.addEventListener("click", event => {
      const action = event.target.closest("[data-quote-action]")?.dataset.quoteAction;
      if (action === "toggle") {
        paused = !paused;
        updatePlayback();
      } else if (action) {
        move(action === "next" ? 1 : -1);
        schedule();
      }
    }, options);
    document.addEventListener("visibilitychange", schedule, options);
    motion.addEventListener("change", event => {
      paused = event.matches;
      updatePlayback();
    }, options);
    schedule();
    cleanup = () => {
      listeners.abort();
      clearInterval(timer);
    };
  }

  return {background, card, mount};
})();
