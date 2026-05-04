



        document.addEventListener("DOMContentLoaded", function () {
          // ================= Global Variables =================

          let currentSaturation = 1;

          let currentContrast = 1;

          let currentBrightness = 1;

          let isInverted = false;

          let isGrayscale = false; // Flag to enable/disable grayscale

          // ================= Apply Filters =================

          function applyAllFilters() {
            const targetElement =
              document.querySelector("#mainContent") || document.body;

            let filters = [];

            // Order matters for filter application, but for these, it's fine.

            // Apply Grayscale filter first if active.

            if (isGrayscale) {
              filters.push("grayscale(1)");
            } else if (currentSaturation !== 1) {
              // Only apply saturation if not in grayscale mode and value is not default (1)

              filters.push(`saturate(${currentSaturation})`);
            }

            if (currentContrast !== 1)
              filters.push(`contrast(${currentContrast})`);

            if (currentBrightness !== 1)
              filters.push(`brightness(${currentBrightness})`);

            if (isInverted) filters.push("invert(1)");

            targetElement.style.filter =
              filters.length > 0 ? filters.join(" ") : "none";
          }

          // ================= Panel Toggle =================

          const toggleBtn = document.querySelector("#togglePanel");

          const closeBtn = document.querySelector("#closePanel");

          const panel = document.querySelector("#accessibilityPanel");

          toggleBtn.addEventListener("click", () => {
            panel.classList.toggle("active");

            panel.setAttribute(
              "aria-hidden",
              !panel.classList.contains("active"),
            );
          });

          closeBtn.addEventListener("click", () => {
            panel.classList.remove("active");

            panel.setAttribute("aria-hidden", "true");
          });

          document
            .querySelectorAll("#accessibilityPanel button")
            .forEach((button) => {
              button.addEventListener("click", (e) => {
                e.preventDefault();

                e.stopPropagation();
              });
            });

          // ================= Text Size =================

          let fontSizeLevel = 0;

          const fontSizes = [16, 18, 20, 24];

          const fontSizeLabels = ["", "●", "●●", "●●●"];

          const increaseTextBtn = document.getElementById("increaseText");

          function updateFontSize() {
            const currentSize = fontSizes[fontSizeLevel];

            document.body.style.fontSize = currentSize + "px";

            document
              .querySelectorAll("p, h6")
              .forEach((el) => (el.style.fontSize = currentSize + "px"));

            increaseTextBtn.innerHTML = `

                <i class="fas fa-search-plus"></i> Bigger Text

                ${fontSizeLevel > 0 ? `<br><span style="color: var(--primary-blue); font-size: 1.1em;">${fontSizeLabels[fontSizeLevel]}</span>` : ""}

            `;

            increaseTextBtn.classList.toggle("active", fontSizeLevel > 0);
          }

          increaseTextBtn.addEventListener("click", () => {
            fontSizeLevel = (fontSizeLevel + 1) % fontSizes.length;

            updateFontSize();
          });

          // ================= High Contrast Mode =================

          const contrastBtn = document.getElementById("contrast");

          contrastBtn.addEventListener("click", () => {
            contrastBtn.classList.toggle("active");

            document.body.classList.toggle("high-contrast");

            contrastBtn.innerHTML = `

                <i class="fas fa-${contrastBtn.classList.contains("active") ? "sun" : "moon"}"></i>

                ${contrastBtn.classList.contains("active") ? "Light Mode" : "Dark Mode"}

            `;
          });

          // ================= Highlight Links =================

          const highlightBtn = document.getElementById("highlightLinks");

          highlightBtn.addEventListener("click", () => {
            highlightBtn.classList.toggle("active");

            document.querySelectorAll("a").forEach((link) => {
              link.classList.toggle(
                "highlighted-link",
                highlightBtn.classList.contains("active"),
              );
            });
          });

          // ================= Screen Reader =================

          let readingModeOn = false;

          let clickListener = null;

          const screenReaderBtn = document.getElementById("screenReader");

          screenReaderBtn.addEventListener("click", () => {
            readingModeOn = !readingModeOn;

            screenReaderBtn.classList.toggle("active", readingModeOn);

            screenReaderBtn.innerHTML = `

                <i class="fas fa-volume-${readingModeOn ? "mute" : "up"}"></i>

                Screen Reader ${readingModeOn ? "Off" : ""}

            `;

            if (readingModeOn) {
              if ("speechSynthesis" in window) {
                const testSpeech = new SpeechSynthesisUtterance(
                  "Screen reader activated. Click on any text to hear it read aloud.",
                );

                window.speechSynthesis.speak(testSpeech);
              } else {
                alert("Speech synthesis not supported in this browser");
              }

              clickListener = function (e) {
                if (e.target.closest("#accessibilityPanel")) return;

                const text =
                  e.target.innerText ||
                  e.target.textContent ||
                  e.target.alt ||
                  e.target.title ||
                  "No readable text found.";

                if (text.trim().length > 0) {
                  window.speechSynthesis.cancel();

                  const speech = new SpeechSynthesisUtterance(text);

                  speech.rate = 0.8;

                  speech.pitch = 1;

                  speech.volume = 0.9;

                  speech.onstart = () =>
                    (e.target.style.outline = "3px solid #007bff");

                  speech.onend = () => (e.target.style.outline = "");

                  window.speechSynthesis.speak(speech);
                }
              };

              document.addEventListener("click", clickListener);
            } else {
              window.speechSynthesis.cancel();

              if (clickListener) {
                document.removeEventListener("click", clickListener);

                clickListener = null;
              }

              document
                .querySelectorAll("*")
                .forEach((el) => (el.style.outline = ""));
            }
          });

          // ================= Line Spacing =================

          let spacingLevel = 0;

          const spacingValues = ["normal", "1.8", "2.2", "2.6"]; // Changed first value to 'normal' to fix layout

          const spacingLabels = ["", "●", "●●", "●●●"];

          const spacingButton = document.getElementById("increaseSpacing");

          // NEW: Only select text tags, do not select DIVs or SECTIONS

          const textSelectors =
            "p, h1, h2, h3, h4, h5, h6, span, a, li, blockquote, label";

          function updateLineSpacing() {
            const currentValue = spacingValues[spacingLevel];

            // Target only text elements within mainContent to avoid breaking the header/nav

            const container =
              document.getElementById("mainContent") || document.body;

            container.querySelectorAll(textSelectors).forEach((el) => {
              el.style.lineHeight = currentValue;
            });

            spacingButton.innerHTML = `

                <i class="fas fa-arrows-alt-v"></i> Line Height

                ${spacingLevel > 0 ? `<br><span style="color: var(--primary-blue); font-size: 1.1em;">${spacingLabels[spacingLevel]}</span>` : ""}

            `;

            spacingButton.classList.toggle("active", spacingLevel > 0);
          }

          spacingButton.addEventListener("click", () => {
            spacingLevel = (spacingLevel + 1) % spacingValues.length;

            updateLineSpacing();
          });

          // ================= Letter Spacing =================

          let letterSpacingLevel = 0;

          const letterSpacingValues = ["normal", "1px", "2px", "3px"]; // Use 'normal' for default

          const letterSpacingLabels = ["", "●", "●●", "●●●"];

          const letterSpacingBtn = document.getElementById("letterSpacing");

          function updateLetterSpacing() {
            const currentValue = letterSpacingValues[letterSpacingLevel];

            // Target only text elements

            const container =
              document.getElementById("mainContent") || document.body;

            container.querySelectorAll(textSelectors).forEach((el) => {
              el.style.letterSpacing = currentValue;
            });

            letterSpacingBtn.innerHTML = `

                <i class="fas fa-arrows-alt-h"></i> Letter Spacing

                ${letterSpacingLevel > 0 ? `<br><span style="color: var(--primary-blue); font-size: 1.1em;">${letterSpacingLabels[letterSpacingLevel]}</span>` : ""}

            `;

            letterSpacingBtn.classList.toggle("active", letterSpacingLevel > 0);
          }

          letterSpacingBtn.addEventListener("click", () => {
            letterSpacingLevel =
              (letterSpacingLevel + 1) % letterSpacingValues.length;

            updateLetterSpacing();
          });

          // ================= Toggle Images =================

          let imagesHidden = false;

          const toggleImagesBtn = document.getElementById("toggleImages");

          toggleImagesBtn.addEventListener("click", () => {
            imagesHidden = !imagesHidden;

            document
              .querySelectorAll("img")
              .forEach(
                (img) => (img.style.display = imagesHidden ? "none" : ""),
              );

            toggleImagesBtn.classList.toggle("active", imagesHidden);

            toggleImagesBtn.innerHTML = `

                <i class="fas fa-image${imagesHidden ? "-slash" : ""}"></i>

                ${imagesHidden ? "Show Images" : "Hide Images"}

            `;
          });

          // ================= Text Alignment =================

          let alignLevel = 0;

          const alignments = ["left", "center", "right"];

          const alignLabels = ["", "●", "●●"];

          const alignBtn = document.getElementById("toggleTextAlign");

          function updateTextAlignment() {
            const currentAlign = alignments[alignLevel];

            document.body.style.textAlign = currentAlign;

            alignBtn.innerHTML = `

                <i class="fas fa-align-${currentAlign}"></i> Text Align

                ${alignLevel > 0 ? `<br><span style="color: var(--primary-blue); font-size: 1.1em;">${alignLabels[alignLevel]}</span>` : ""}

            `;

            alignBtn.classList.toggle("active", alignLevel > 0);
          }

          alignBtn.addEventListener("click", () => {
            alignLevel = (alignLevel + 1) % alignments.length;

            updateTextAlignment();
          });

          // ================= Pause Animations =================

          let animationsPaused = false;

          const toggleAnimationsBtn =
            document.getElementById("toggleAnimations");

          toggleAnimationsBtn.addEventListener("click", () => {
            animationsPaused = !animationsPaused;

            document.body.classList.toggle(
              "animations-paused",
              animationsPaused,
            );

            toggleAnimationsBtn.classList.toggle("active", animationsPaused);

            toggleAnimationsBtn.innerHTML = `

                <i class="fas fa-${animationsPaused ? "play" : "pause"}-circle"></i>

                ${animationsPaused ? "Resume Anim" : "Pause Animation"}

            `;
          });

          // ================= Saturation (FIXED) =================

          let saturationLevel = 0;

          // 1: Normal, 0.3: Low Saturation, 1.8: High Saturation, 0: Grayscale (handled by flag)

          const saturationSteps = [1, 0.3, 1.8, 1]; // Use 1 for the last step as it will be handled by isGrayscale

          const saturationLabels = ["", "●", "●●", "BW"];

          const saturationBtn = document.getElementById("saturationControl");

          function applySaturation() {
            if (saturationLevel === 3) {
              // Grayscale mode

              currentSaturation = 1; // Reset saturation value to default (no separate saturate filter)

              isGrayscale = true; // Enable the grayscale flag
            } else {
              // Saturation mode (Normal, Low, High)

              currentSaturation = saturationSteps[saturationLevel];

              isGrayscale = false; // Disable the grayscale flag
            }

            applyAllFilters();

            saturationBtn.innerHTML = `

                <i class="fas fa-palette"></i> Saturation

                ${saturationLevel > 0 ? `<br><span style="color: var(--primary-blue); font-size: 1.1em;">${saturationLabels[saturationLevel]}</span>` : ""}

            `;

            saturationBtn.classList.toggle("active", saturationLevel > 0);
          }

          saturationBtn.addEventListener("click", () => {
            saturationLevel = (saturationLevel + 1) % saturationSteps.length;

            applySaturation();
          });

          // ================= Contrast Control (FIXED/Verified) =================

          let contrastLevel = 0;

          const contrastSteps = [
            { contrast: 1, brightness: 1, invert: false }, // Default

            { contrast: 1.5, brightness: 1, invert: false }, // High Contrast

            { contrast: 1, brightness: 1, invert: true }, // Inverted Colors

            { contrast: 1.8, brightness: 0.9, invert: false }, // Very High Contrast

            { contrast: 1.2, brightness: 1.3, invert: false }, // Low Contrast / High Brightness
          ];

          const contrastLabels = ["", "●", "Invert", "●●●", "Bright"];

          const contrastControlBtn = document.getElementById("contrastControl");

          function applyContrastStep() {
            const step = contrastSteps[contrastLevel];

            currentContrast = step.contrast;

            currentBrightness = step.brightness;

            isInverted = step.invert;

            applyAllFilters();

            contrastControlBtn.innerHTML = `

                <i class="fas fa-adjust"></i> Contrast +

                ${contrastLevel > 0 ? `<br><span style="color: var(--primary-blue); font-size: 1.1em;">${contrastLabels[contrastLevel]}</span>` : ""}

            `;

            contrastControlBtn.classList.toggle("active", contrastLevel > 0);
          }

          contrastControlBtn.addEventListener("click", () => {
            contrastLevel = (contrastLevel + 1) % contrastSteps.length;

            applyContrastStep();
          });

          // ================= Reset All =================

          const resetBtn = document.getElementById("resetAccessibility");

          resetBtn.addEventListener("click", () => {
            // Reset Text Size

            fontSizeLevel = 0;
            updateFontSize();

            // Reset Dark Mode

            document.body.classList.remove("high-contrast");

            contrastBtn.classList.remove("active");

            contrastBtn.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';

            // Reset Highlight Links

            highlightBtn.classList.remove("active");

            document
              .querySelectorAll("a")
              .forEach((link) => link.classList.remove("highlighted-link"));

            // Reset Screen Reader

            readingModeOn = false;
            screenReaderBtn.classList.remove("active");

            screenReaderBtn.innerHTML =
              '<i class="fas fa-volume-up"></i> Screen Reader';

            window.speechSynthesis.cancel();

            if (clickListener) {
              document.removeEventListener("click", clickListener);
              clickListener = null;
            }

            document
              .querySelectorAll("*")
              .forEach((el) => (el.style.outline = ""));

            // Reset Spacing

            spacingLevel = 0;
            updateLineSpacing();

            letterSpacingLevel = 0;
            updateLetterSpacing();

            // Reset Images

            imagesHidden = false;
            document
              .querySelectorAll("img")
              .forEach((img) => (img.style.display = ""));

            toggleImagesBtn.classList.remove("active");

            toggleImagesBtn.innerHTML = `<i class="fas fa-image"></i> Hide Images`;

            // Reset Text Alignment

            alignLevel = 0;
            updateTextAlignment();

            // Reset Animations

            animationsPaused = false;
            document.body.classList.remove("animations-paused");

            toggleAnimationsBtn.classList.remove("active");

            toggleAnimationsBtn.innerHTML = `<i class="fas fa-pause-circle"></i> Pause Animation`;

            // Reset Saturation and Contrast/Filters

            saturationLevel = 0;
            currentSaturation = 1;
            isGrayscale = false;

            contrastLevel = 0;
            currentContrast = 1;
            currentBrightness = 1;
            isInverted = false;

            applyAllFilters(); // Apply the reset filter state

            saturationBtn.innerHTML =
              '<i class="fas fa-palette"></i> Saturation';
            saturationBtn.classList.remove("active");

            contrastControlBtn.innerHTML =
              '<i class="fas fa-adjust"></i> Contrast +';
            contrastControlBtn.classList.remove("active");

            document.body.style.fontSize = "";
            document.body.style.textAlign = "";

            document
              .querySelectorAll(
                "body *:not(script):not(style):not(#accessibilityPanel *):not(#accessibilityPanel)",
              )

              .forEach((el) => {
                el.style.lineHeight = "";
                el.style.letterSpacing = "";
              });
          });

          // ================= Init =================

          updateFontSize();

          updateLineSpacing();

          updateLetterSpacing();

          updateTextAlignment();

          applySaturation();

          applyContrastStep();
        });
      function toggleMenu(){
document.getElementById("menu").classList.toggle("active");
}