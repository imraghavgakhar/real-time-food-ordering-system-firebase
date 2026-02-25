// ===============================
// 🎨 FOOD DISTRICT THEME SYSTEM
// NeonScam Manual RGB Cycle
// ===============================

const selector = document.getElementById("themeSelector");

// Default theme
const savedTheme = localStorage.getItem("fd_theme") || "theme-blackfire";
document.body.className = savedTheme;

if (selector) {

  // Show correct value in dropdown
  if (savedTheme.includes("neonscam")) {
    selector.value = "neonscam";
  } else {
    selector.value = savedTheme.replace("theme-", "");
  }

  selector.addEventListener("change", () => {

    let selected = selector.value;

    // 🎮 NeonScam manual RGB cycle
    if (selected === "neonscam") {

      const current = localStorage.getItem("fd_neonscam_color") || "red";

      let nextColor = "red";

      if (current === "red") nextColor = "green";
      else if (current === "green") nextColor = "blue";
      else if (current === "blue") nextColor = "red";

      localStorage.setItem("fd_neonscam_color", nextColor);

      const finalTheme = `theme-neonscam-${nextColor}`;

      document.body.className = finalTheme;
      localStorage.setItem("fd_theme", finalTheme);

      return;
    }

    // Regular themes
    const finalTheme = `theme-${selected}`;
    document.body.className = finalTheme;
    localStorage.setItem("fd_theme", finalTheme);
  });
}

const konami = [
  "ArrowUp","ArrowUp",
  "ArrowDown","ArrowDown",
  "ArrowLeft","ArrowRight",
  "ArrowLeft","ArrowRight",
  "b","a"
];

let input = [];

document.addEventListener("keydown", (e) => {

  input.push(e.key);
  input.splice(-konami.length - 1, input.length - konami.length);

  if (input.join("") === konami.join("")) {

    document.body.classList.add("neon-secret");

    setTimeout(() => {
      document.body.classList.remove("neon-secret");
    }, 5000);
  }
});
