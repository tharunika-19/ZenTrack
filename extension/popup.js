
const dashboardButton = document.getElementById("dashboard");
const button = document.getElementById("extract");
const message = document.getElementById("message");

// Dashboard URL — temporary local development address.
const DASHBOARD_URL = "http://localhost:3000";

// Open My Jen dashboard in a new tab.
dashboardButton.addEventListener("click", async () => {
  try {
    await chrome.tabs.create({
      url: DASHBOARD_URL
    });
    window.close();
  } catch (error) {
    message.textContent = "Could not open the dashboard.";
    message.className = "error";
  }
});

// Manually extract the current job.
button.addEventListener("click", async () => {
  button.disabled = true;
  message.className = "";
  message.textContent = "Extracting job details...";

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab?.id) {
      throw new Error("Could not find the active tab.");
    }

    const response = await chrome.tabs.sendMessage(tab.id, {
      action: "EXTRACT_JOB"
    });

    if (
      !response?.job?.company ||
      !response?.job?.role ||
      response.job.company === "Unknown company"
    ) {
      throw new Error(
        "Could not identify the company or job title. Open the actual job listing."
      );
    }

    message.textContent = "Saving " + response.job.role + "...";

    const result = await chrome.runtime.sendMessage({
      action: "MANUAL_EXTRACT",
      job: response.job
    });

    if (!result?.success) {
      throw new Error(
        result?.error || "The job could not be saved."
      );
    }

    if (result.duplicate) {
      message.textContent =
        "Already tracked! This job was not added again.";
    } else {
      message.textContent =
        "Saved successfully! " +
        response.job.role +
        " at " +
        response.job.company;
    }

    message.className = "success";

  } catch (error) {
    message.textContent =
      "Failed: " + (error.message || "Unknown error");
    message.className = "error";
  } finally {
    button.disabled = false;
  }
});
