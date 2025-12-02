// Load Ringba function - exactly as provided but as JavaScript function
const loadRingba = () => {
  var script = document.createElement("script");
  script.src = "//b-js.ringba.com/CAd4c016a37829477688c3482fb6fd01de";
  let timeoutId = setTimeout(addRingbaTags, 1000);
  script.onload = function () {
    clearTimeout(timeoutId);
    addRingbaTags();
  };
  document.head.appendChild(script);
};

// Function to add tags - with age parameter and gtg added
function addRingbaTags() {
  let qualifiedValue =
    new URL(window.location.href).searchParams.get("qualified") || "unknown";
  let ageValue =
    new URL(window.location.href).searchParams.get("age") || "unknown";

  // Get gtg value from localStorage (set by gtg analysis script)
  let gtgValue = localStorage.getItem("gtg");

  // Initialize rgba_tags array if it doesn't exist
  window._rgba_tags = window._rgba_tags || [];

  // Push individual tags as separate objects
  window._rgba_tags.push({ type: "RT" });
  window._rgba_tags.push({ track_attempted: "yes" });
  window._rgba_tags.push({ qualified: qualifiedValue });
  window._rgba_tags.push({ age: ageValue });

  // Only add gtg parameter if it exists (not null/undefined)
  if (gtgValue !== null && gtgValue !== undefined && gtgValue !== "null") {
    window._rgba_tags.push({ gtg: gtgValue });
  }

  console.log("Sending initial tags to Ringba:", {
    type: "RT",
    track_attempted: "yes",
    qualified: qualifiedValue,
    age: ageValue,
    gtg: gtgValue,
  });

  var intervalId = setInterval(() => {
    if (window.testData && window.testData.rtkcid !== undefined) {
      // Push click-related tags
      window._rgba_tags.push({ clickid: window.testData.rtkcid });
      window._rgba_tags.push({ qualified: qualifiedValue });
      window._rgba_tags.push({ age: ageValue });

      // Only add gtg parameter if it exists (not null/undefined)
      if (gtgValue !== null && gtgValue !== undefined && gtgValue !== "null") {
        window._rgba_tags.push({ gtg: gtgValue });
      }

      console.log("Sending click tags to Ringba:", {
        clickid: window.testData.rtkcid,
        qualified: qualifiedValue,
        age: ageValue,
        gtg: gtgValue,
      });
      clearInterval(intervalId);
    }
  }, 500);
}

function startCountdown() {
  var timeLeft = 30;
  var countdownElement = document.getElementById("countdown");
  var countdownInterval = setInterval(function () {
    var minutes = Math.floor(timeLeft / 60);
    var seconds = timeLeft % 60;
    var formattedTime =
      (minutes < 10 ? "0" : "") +
      minutes +
      ":" +
      (seconds < 10 ? "0" : "") +
      seconds;
    countdownElement.innerHTML = formattedTime;
    if (timeLeft <= 0) {
      clearInterval(countdownInterval);
    }
    timeLeft--;
  }, 1000);
}

function updateAgeGroup(ageGroup) {
  let url = new URL(window.location.href);
  url.searchParams.delete("u65consumer");
  url.searchParams.delete("o65consumer");
  if (ageGroup === "under65") {
    url.searchParams.set("u65consumer", "true");
  } else if (ageGroup === "over65") {
    url.searchParams.set("o65consumer", "true");
  }
  window.history.replaceState({}, "", url);
}

function updateProgressBar(step, totalSteps) {
  const progressBar = document.getElementById("progress-bar");
  const stepIndicator = document.getElementById("step-indicator");
  const percentage = (step / totalSteps) * 100;
  if (progressBar) {
    progressBar.style.width = percentage + "%";
  }
  if (stepIndicator) {
    stepIndicator.textContent = `Step ${step} of ${totalSteps}`;
  }
}

function showStep(stepNumber) {
  // Hide all steps
  document.querySelectorAll(".form-step").forEach((step) => {
    step.classList.add("hidden");
  });

  // Show the requested step
  const stepElement = document.getElementById("step" + stepNumber);
  if (stepElement) {
    stepElement.classList.remove("hidden");
    updateProgressBar(stepNumber, 3);
  }
}

// Form button click handler
$("button.form-button").on("click", function () {
  const currentStep = $(this).attr("data-form-step");
  const buttonValue = $(this).attr("data-form-value");

  if (currentStep == "1") {
    // Age question answered
    var newUrl = new URL(window.location.href);

    if (buttonValue == "below 65") {
      newUrl.searchParams.delete("age");
      newUrl.searchParams.set("age", "65");
      updateAgeGroup("under65");
    } else if (buttonValue == "65 - 70") {
      newUrl.searchParams.delete("age");
      newUrl.searchParams.set("age", "70");
      updateAgeGroup("over65");
    } else if (buttonValue == "71 - 75") {
      newUrl.searchParams.delete("age");
      newUrl.searchParams.set("age", "75");
    } else if (buttonValue == "76 and older") {
      newUrl.searchParams.delete("age");
      newUrl.searchParams.set("age", "80");
    }

    // Update the URL with the new age parameter
    window.history.replaceState({}, "", newUrl);

    // Show step 2 (Medicare question)
    setTimeout(() => {
      showStep(2);
      scrollToForm();
    }, 300);
  }

  if (currentStep == "2") {
    // Medicare question answered
    var newUrl = new URL(window.location.href);

    if (buttonValue == "Yes") {
      newUrl.searchParams.delete("qualified");
      newUrl.searchParams.set("qualified", "yes");
    } else if (buttonValue == "No") {
      newUrl.searchParams.delete("qualified");
      newUrl.searchParams.set("qualified", "no");
    }

    // Load Ringba and call addRingbaTags after qualification
    setTimeout(() => {
      loadRingba();
    }, 100);

    // Update the URL with the new qualified parameter
    window.history.replaceState({}, "", newUrl);

    // Show step 3 (Congratulations)
    setTimeout(() => {
      showStep(3);
      startCountdown();
      scrollToForm();
    }, 300);
  }
});

function scrollToForm() {
  const formContainer = document.querySelector(".max-w-2xl");
  if (formContainer) {
    // Account for sticky header when scrolling
    const headerHeight = document.querySelector("header")?.offsetHeight || 0;
    const elementPosition =
      formContainer.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - headerHeight - 20; // 20px extra padding

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  }
}

// Initialize - show step 1 on page load
$(document).ready(function () {
  showStep(1);
  updateProgressBar(1, 3);
});

let userId = localStorage.getItem("user_id");
if (!userId) {
  userId = Math.random().toString(36).substring(2) + Date.now().toString(36);
  localStorage.setItem("user_id", userId);
}
