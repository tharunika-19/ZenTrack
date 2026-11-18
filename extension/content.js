
function extractJob() {
  const headings = [...document.querySelectorAll("h1, h2, h3")]
    .map(el => el.innerText.trim())
    .filter(text =>
      text.length > 3 &&
      !/registration successful|thank you|congratulations/i.test(text)
    );

  let role = headings[0] || document.title;
  let company = "Unknown company";

  const allText = document.body.innerText;
  const lines = allText.split("\n").map(x => x.trim()).filter(Boolean);

  const roleIndex = lines.findIndex(x => x === role);

  if (roleIndex >= 0 && lines[roleIndex + 1]) {
    company = lines[roleIndex + 1];
  }

  const locationText =
    document.querySelector('[class*="location"]')?.innerText?.trim() || "";

  return {
    company,
    role,
    location: locationText,
    portal: window.location.hostname,
    url: window.location.href,
    status: "viewed"
  };
}

// Extract ONLY when the popup explicitly requests it.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "EXTRACT_JOB") {
    sendResponse({ job: extractJob() });
  }
});
