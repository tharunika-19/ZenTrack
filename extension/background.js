
const API_URL = "http://localhost:3000/api/jobs";

async function saveJob(job) {
  try {
    const { savedUrls = [] } =
      await chrome.storage.local.get("savedUrls");

    if (savedUrls.includes(job.url)) {
      return { success: true, duplicate: true };
    }

    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(job)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not save job");
    }

    await chrome.storage.local.set({
      savedUrls: [...savedUrls, job.url]
    });

    return { success: true, job: result.job };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "AUTO_EXTRACT") {
    saveJob(message.job);
  }

  if (message.action === "MANUAL_EXTRACT") {
    saveJob(message.job).then(sendResponse);
    return true;
  }
});
