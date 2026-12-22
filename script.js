// The parking lot: selecting a skill lights up every bay that lists it in data-skills.
const places = [...document.querySelectorAll("[data-skills]")];
const skillButtons = document.querySelectorAll("#skill-list button");
const used = document.getElementById("used");
const idleText = used.textContent;
const listFormat = new Intl.ListFormat("en-GB", { type: "conjunction" });

skillButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const skill = button.getAttribute("aria-pressed") === "true" ? null : button.textContent;
    skillButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === skill)));
    const matches = places.filter((place) => place.dataset.skills.split(", ").includes(skill));
    places.forEach((place) => place.classList.toggle("lit", matches.includes(place)));
    used.textContent = skill
      ? `${skill}: ${listFormat.format(matches.map((place) => place.dataset.place))}.`
      : idleText;
  });
});

// Motion: the hero car drives in, the job cars back into their bays, and the horn works.
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const car = document.getElementById("car");
const jobs = document.querySelector(".jobs");

if (!calm) {
  car.classList.add("arriving");
  jobs.classList.add("waiting");
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    jobs.classList.replace("waiting", "parked");
  }, { threshold: 0.35 }).observe(jobs);
}

car.addEventListener("click", () => {
  if (calm) {
    car.classList.add("honking");
    setTimeout(() => car.classList.remove("honking"), 1500);
  } else if (!car.classList.contains("leaving")) {
    car.classList.remove("arriving");
    car.classList.add("leaving");
  }
});
// Once it has driven off, it comes back around from the left.
car.addEventListener("animationend", (event) => {
  if (event.animationName === "leave") car.classList.replace("leaving", "arriving");
});
