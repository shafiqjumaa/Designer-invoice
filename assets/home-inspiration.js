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
  const photoUrl = index => `assets/home-backgrounds/coast-${String(index + 1).padStart(2, "0")}.webp`;
  let index = 0;
  let listeners;

  function background() {
    return `<div class="home-photos" aria-hidden="true">
      <img class="home-photo is-current" src="${photoUrl(index)}" alt="" fetchpriority="high">
      <img class="home-photo" alt="">
    </div>`;
  }

  function card() {
    const quote = quotes[index];
    return `<section class="home-inspiration" tabindex="0" aria-label="اقتباسات ملهمة" aria-description="استخدم عجلة الماوس أو مفاتيح الأسهم لتبديل الاقتباس.">
      <figure class="home-quote" aria-live="polite" aria-atomic="true">
        <span class="home-quote-mark" aria-hidden="true">“</span>
        <blockquote cite="${quote.source}"><p>${quote.text}</p></blockquote>
        <figcaption><a href="${quote.source}" target="_blank" rel="noopener noreferrer" title="مصدر الاقتباس">${quote.name}</a></figcaption>
      </figure>
    </section>`;
  }

  function mount(stage) {
    listeners?.abort();
    listeners = undefined;
    if (!stage) return;

    listeners = new AbortController();
    const {signal} = listeners;
    const gestureArea = stage.querySelector(".home-dashboard") || stage;
    const card = gestureArea.querySelector(".home-inspiration");
    const figure = card.querySelector("figure");
    const blockquote = figure.querySelector("blockquote");
    const quoteText = blockquote.querySelector("p");
    const author = figure.querySelector("a");
    const photos = [...stage.querySelectorAll(".home-photo")];
    let activePhoto = 0;
    let request = 0;
    let wheelDirection = 0;
    let wheelDistance = 0;
    let lastWheelTime = -Infinity;
    let touchStart;

    function updateQuote({text, name, source}) {
      quoteText.textContent = text;
      author.textContent = name;
      author.href = source;
      blockquote.cite = source;
    }

    async function move(step) {
      index = (index + step + quotes.length) % quotes.length;
      const quote = quotes[index];
      const upcoming = photos[1 - activePhoto];
      upcoming.src = photoUrl(index);
      const photoRequest = ++request;
      const loaded = await upcoming.decode().then(() => true, () => false);
      if (signal.aborted || request !== photoRequest) return;
      if (loaded) {
        upcoming.classList.add("is-current");
        photos[activePhoto].classList.remove("is-current");
        activePhoto = 1 - activePhoto;
      }
      updateQuote(quote);
    }

    gestureArea.addEventListener("wheel", event => {
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? gestureArea.clientHeight : 1;
      if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();

      const direction = Math.sign(event.deltaY);
      if (direction !== wheelDirection || event.timeStamp - lastWheelTime > 180) wheelDistance = 0;
      wheelDirection = direction;
      lastWheelTime = event.timeStamp;
      const previousDistance = wheelDistance;
      wheelDistance += Math.abs(event.deltaY) * unit;
      if (previousDistance < 42 && wheelDistance >= 42) move(direction);
    }, {signal, passive: false});

    card.addEventListener("keydown", event => {
      if (event.target !== card || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const steps = {ArrowDown: 1, ArrowUp: -1, ArrowLeft: 1, ArrowRight: -1};
      const step = steps[event.key];
      if (step) {
        event.preventDefault();
        if (!event.repeat) move(step);
      }
    }, {signal});

    gestureArea.addEventListener("pointerdown", event => {
      if (event.pointerType === "touch" && event.isPrimary && !event.target.closest("a, button")) {
        touchStart = {x: event.clientX, y: event.clientY};
      }
    }, {signal});
    gestureArea.addEventListener("pointercancel", () => { touchStart = undefined; }, {signal});
    gestureArea.addEventListener("pointerup", event => {
      if (event.pointerType !== "touch" || !event.isPrimary || !touchStart) return;
      const dx = event.clientX - touchStart.x;
      const dy = event.clientY - touchStart.y;
      touchStart = undefined;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.35) move(Math.sign(dx));
    }, {signal});
  }

  return {background, card, mount};
})();
