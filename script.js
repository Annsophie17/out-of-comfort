
const FUNCTION_URL =
  "https://srnaxnwlwzqwytbrenkc.supabase.co/functions/v1/ooc-join";

const SUPABASE_KEY =
  "sb_publishable_LfU3kV9H1ovk_ePJtpMamg_haCzrWCI";

const PLAYER_TOKEN_KEY = "ooc_player_token";
const PLAYER_DATA_KEY = "ooc_player_data";

// THREE-DOT MENU
document.querySelectorAll("[data-menu-toggle]").forEach((button) => {
  const menu = document.querySelector("[data-site-menu]");

  button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
    menu.hidden = isOpen;
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".site-menu-wrap")) {
      button.setAttribute("aria-expanded", "false");
      menu.hidden = true;
    }
  });
});

const challengeStart = new Date("2027-01-08T18:00:00+01:00");

const api = async (body, options = {}) => {
  const headers = {
    apikey: SUPABASE_KEY,
    ...options.headers,
  };

  const response = await fetch(FUNCTION_URL, {
    method: "POST",
    headers,
    body,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Something went wrong.");
  }

  return result;
};

async function postJSON(data, adminToken = null) {
  const headers = { "Content-Type": "application/json" };

  if (adminToken) {
    headers.Authorization = `Bearer ${adminToken}`;
  }

  return api(JSON.stringify(data), { headers });
}

// COUNTDOWN
const countdownFields = {
  days: document.querySelector("#days"),
  hours: document.querySelector("#hours"),
  minutes: document.querySelector("#minutes"),
  seconds: document.querySelector("#seconds"),
};

const countdownNote = document.querySelector("#countdown-note");

function updateCountdown() {
  const remaining = challengeStart.getTime() - Date.now();

  if (Number.isNaN(remaining)) return;

  if (remaining <= 0) {
    Object.values(countdownFields).forEach((field) => {
      if (field) field.textContent = "00";
    });

    if (countdownNote) countdownNote.textContent = "THE CHALLENGE IS LIVE";
    return;
  }

  const seconds = Math.floor(remaining / 1000);

  if (countdownFields.days) {
    countdownFields.days.textContent =
      String(Math.floor(seconds / 86400)).padStart(3, "0");
  }

  if (countdownFields.hours) {
    countdownFields.hours.textContent =
      String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0");
  }

  if (countdownFields.minutes) {
    countdownFields.minutes.textContent =
      String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  }

  if (countdownFields.seconds) {
    countdownFields.seconds.textContent =
      String(seconds % 60).padStart(2, "0");
  }
}

updateCountdown();
setInterval(updateCountdown, 1000);

// JOIN DIALOG
const joinDialog = document.querySelector(".join-dialog");
const joinForm = document.querySelector("#join-form");
const joinMessage = document.querySelector("#join-message");
const accessCode = document.querySelector("#access-code");

if (joinForm && accessCode) {
  let nameInput = document.querySelector("#player-name");

  if (!nameInput) {
    nameInput = document.createElement("input");
    nameInput.id = "player-name";
    nameInput.name = "playerName";
    nameInput.type = "text";
    nameInput.placeholder = "Your player name";
    nameInput.maxLength = 24;
    nameInput.required = true;
    nameInput.autocomplete = "nickname";
    accessCode.parentElement.insertBefore(nameInput, accessCode);
  }

  document.querySelectorAll("[data-open-join]").forEach((button) => {
    button.addEventListener("click", () => {
      joinDialog?.showModal();
      nameInput.focus();
    });
  });

  document.querySelector("[data-close-join]")?.addEventListener("click", () => {
    joinDialog?.close();
  });

  joinDialog?.addEventListener("click", (event) => {
    if (event.target === joinDialog) joinDialog.close();
  });

  joinForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const displayName = nameInput.value.trim();
    const code = accessCode.value.trim();

    if (!displayName || !code) {
      showJoinMessage("Please enter your name and challenge code.");
      return;
    }

    const submitButton = joinForm.querySelector('[type="submit"]');
    if (submitButton) submitButton.disabled = true;

    showJoinMessage("Joining the challenge...");

    try {
      const result = await postJSON({
        action: "join",
        displayName,
        accessCode: code,
      });

      localStorage.setItem(PLAYER_TOKEN_KEY, result.token);
      localStorage.setItem(PLAYER_DATA_KEY, JSON.stringify(result.player));

      showJoinMessage("You're in! Welcome to the challenge.");

      setTimeout(() => {
  window.location.href = "player.html";
}, 700);
    } catch (error) {
      showJoinMessage(error.message);
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

function showJoinMessage(message) {
  if (joinMessage) {
    joinMessage.textContent = message;
    joinMessage.classList.add("is-notice");
  }
}

// BASIC INTERFACE STYLES
const extraStyles = document.createElement("style");

extraStyles.textContent = `
  .ooc-panel {
    max-width: 900px;
    margin: 40px auto;
    padding: 24px;
    border: 1px solid #273029;
    border-radius: 16px;
    background: #101511;
    color: #f2f4ed;
  }

  .ooc-panel h2 { margin-top: 0; }

  .ooc-panel input,
  .ooc-panel button {
    box-sizing: border-box;
    margin: 6px 0;
    padding: 12px;
    border-radius: 8px;
    font: inherit;
  }

  .ooc-panel input {
    width: 100%;
    color: #f2f4ed;
    background: #080b09;
    border: 1px solid #374151;
  }

  .ooc-panel button {
    border: 0;
    background: #c6fa54;
    color: #080b09;
    font-weight: bold;
    cursor: pointer;
  }

  .ooc-panel button:disabled { opacity: .5; }

  .ooc-photo {
    width: 100%;
    max-height: 350px;
    object-fit: contain;
    border-radius: 10px;
    background: #080b09;
  }

  .ooc-submission {
    padding: 16px 0;
    border-bottom: 1px solid #273029;
  }

  .ooc-muted { color: #929b91; }
  .ooc-status { margin-top: 10px; }
  
.ooc-stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 12px;
  margin: 24px 0;
}

.ooc-stat {
  padding: 20px;
  background: #151c16;
  border: 1px solid #273029;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ooc-stat strong {
  font-size: 30px;
  color: #c6fa54;
}

.ooc-stat span {
  font-family: "DM Mono", monospace;
  font-size: 11px;
  color: #929b91;
  letter-spacing: 1px;
}

.ooc-submission {
  max-width: 420px;
}

.ooc-submission img {
  display: block;
  margin-top: 12px;
}
`;

document.head.appendChild(extraStyles);


// CREATE PLAYER AREA
function createPanel(id, heading) {
  let panel = document.getElementById(id);

  if (!panel) {
    panel = document.createElement("section");
    panel.id = id;
    panel.className = "ooc-panel";

    const main = document.querySelector("main") || document.body;
    main.appendChild(panel);
  }

  panel.innerHTML = `<h2>${heading}</h2>`;
  return panel;
}

async function renderPlayerArea() {
  const token = localStorage.getItem(PLAYER_TOKEN_KEY);
  const playerText = localStorage.getItem(PLAYER_DATA_KEY);

  const panel = createPanel("ooc-player-area", "YOUR CHALLENGE");

  if (!token || !playerText) {
    panel.innerHTML = `
      <h2>PLAYER LOGIN</h2>
      <p>You are not logged in yet.</p>
      <a href="index.html">Return to the homepage</a>
    `;
    return;
  }

  let savedPlayer;

  try {
    savedPlayer = JSON.parse(playerText);
  } catch {
    panel.textContent = "Could not load player information.";
    return;
  }

  panel.innerHTML = `
    <h2>YOUR CHALLENGE</h2>
    <p id="ooc-player-welcome"></p>

    <div id="ooc-player-stats"></div>

    <h3>MY PHOTOS</h3>
    <div id="ooc-player-photos">
      <p class="ooc-muted">Loading your photos...</p>
    </div>

    <h3>UPLOAD A PHOTO</h3>
    <p class="ooc-muted">
      Upload a photo with someone who has agreed to be photographed.
      Each approved photo earns one point.
    </p>

    <form id="ooc-player-upload">
      <label for="ooc-photo">Choose your photo</label>
      <input id="ooc-photo" type="file"
        accept="image/jpeg,image/png,image/webp" required>

      <label>
        <input id="ooc-consent" type="checkbox" required>
        I confirm that everyone shown has agreed to the photo
        being submitted for this challenge.
      </label>

      <button type="submit">SUBMIT PHOTO</button>
      <p class="ooc-status" id="ooc-upload-status"></p>
    </form>

    <button type="button" id="ooc-player-logout">LOG OUT</button>
  `;

  const welcome = panel.querySelector("#ooc-player-welcome");
  const statsContainer = panel.querySelector("#ooc-player-stats");
  const photosContainer = panel.querySelector("#ooc-player-photos");

  welcome.textContent = `Welcome, ${savedPlayer.display_name}!`;

  async function loadDashboard() {
    try {
      const result = await postJSON({
        action: "player-dashboard",
        token: token
      });

      const player = result.player || savedPlayer;
      const stats = result.stats || {};
      const photos = stats.photos || {};

      welcome.textContent = `Welcome, ${player.display_name || savedPlayer.display_name}!`;

      statsContainer.innerHTML = `
        <div class="ooc-stat-grid">
          <div class="ooc-stat">
            <strong>${Number(stats.points) || 0}</strong>
            <span>POINTS</span>
          </div>
          <div class="ooc-stat">
            <strong>${Number(photos.total) || 0}</strong>
            <span>PHOTOS UPLOADED</span>
          </div>
          <div class="ooc-stat">
            <strong>${Number(photos.approved) || 0}</strong>
            <span>APPROVED</span>
          </div>
          <div class="ooc-stat">
            <strong>${Number(photos.pending) || 0}</strong>
            <span>PENDING</span>
          </div>
        </div>
      `;

      photosContainer.innerHTML = "";

      if (!result.submissions || result.submissions.length === 0) {
        photosContainer.innerHTML =
          '<p class="ooc-muted">You have not uploaded any photos yet.</p>';
        return;
      }

      result.submissions.forEach((submission) => {
        const item = document.createElement("article");
        item.className = "ooc-submission";

        const status = document.createElement("p");
        status.className = "ooc-muted";
        status.textContent =
          `Status: ${submission.status.toUpperCase()}`;

        item.appendChild(status);

        if (submission.image_url) {
          const image = document.createElement("img");
          image.src = submission.image_url;
          image.alt = "Your submitted photo";
          image.className = "ooc-photo";
          item.appendChild(image);
        }

        if (submission.date) {
          const date = document.createElement("p");
          date.className = "ooc-muted";
          date.textContent = new Date(submission.date).toLocaleDateString();
          item.appendChild(date);
        }

        photosContainer.appendChild(item);
      });

    } catch (error) {
      photosContainer.textContent =
        `Could not load dashboard: ${error.message}`;
    }
  }

  await loadDashboard();

  const form = panel.querySelector("#ooc-player-upload");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const file = form.querySelector("#ooc-photo").files[0];
    const consent = form.querySelector("#ooc-consent").checked;
    const status = form.querySelector("#ooc-upload-status");
    const button = form.querySelector("button");

    if (!file || !consent) return;

    const data = new FormData();
    data.append("action", "upload");
    data.append("token", token);
    data.append("consent", "true");
    data.append("photo", file);

    button.disabled = true;
    status.textContent = "Uploading...";

    try {
      await api(data);
      status.textContent = "Photo submitted! Waiting for admin approval.";
      form.reset();
      await loadDashboard();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });

  panel.querySelector("#ooc-player-logout").addEventListener("click", () => {
    localStorage.removeItem(PLAYER_TOKEN_KEY);
    localStorage.removeItem(PLAYER_DATA_KEY);
    panel.innerHTML = `
      <h2>LOGGED OUT</h2>
      <p>You have successfully logged out.</p>
      <a href="index.html">Return to homepage</a>
    `;
  });
}

if (document.body.dataset.page === "player") {
  renderPlayerArea();
}


// LEADERBOARD
async function loadLeaderboard() {
  const container =
    document.querySelector("#leaderboard-list") ||
    document.querySelector(".leaderboard-list") ||
    document.querySelector("#leaderboard");

  if (!container) return;

  try {
    const result = await postJSON({ action: "leaderboard" });
    container.innerHTML = "";

    if (!result.leaderboard?.length) {
      container.textContent = "No players yet. Be the first to join!";
      return;
    }

    result.leaderboard.forEach((player, index) => {
      const row = document.createElement("div");
      row.className = "ooc-leaderboard-row";

      const name = document.createElement("span");
      name.textContent = `${index + 1}. ${player.name}`;

      const points = document.createElement("strong");
      points.textContent = `${player.points} PTS`;

      row.append(name, points);
      container.appendChild(row);
    });
  } catch (error) {
    console.error("Leaderboard:", error);
  }
}

loadLeaderboard();

// ADMIN AREA
function createAdminArea() {
  const panel = createPanel("ooc-admin-area", "ADMIN ACCESS");

  panel.innerHTML += `
    <p class="ooc-muted">Sign in with your admin account.</p>
    <form id="ooc-admin-login">
      <input id="ooc-admin-email" type="email" placeholder="Admin email" required>
      <input id="ooc-admin-password" type="password" placeholder="Password" required>
      <button type="submit">SIGN IN</button>
      <p id="ooc-admin-message" class="ooc-status"></p>
    </form>
   <div id="ooc-admin-players"></div>
<div id="ooc-admin-submissions"></div>
  `;

  const loginForm = panel.querySelector("#ooc-admin-login");
  const message = panel.querySelector("#ooc-admin-message");

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!window.supabase?.createClient) {
      message.textContent = "Supabase library has not loaded.";
      return;
    }

    const client = window.supabase.createClient(
      "https://srnaxnwlwzqwytbrenkc.supabase.co",
      SUPABASE_KEY
    );

    message.textContent = "Signing in...";

    const { data, error } = await client.auth.signInWithPassword({
      email: panel.querySelector("#ooc-admin-email").value,
      password: panel.querySelector("#ooc-admin-password").value,
    });

    if (error || !data.session) {
      message.textContent = error?.message || "Login failed.";
      return;
    }

    message.textContent = "Signed in. Loading submissions...";
  });
}
async function loadAdminPlayers(adminToken) {
  const container = document.querySelector("#ooc-admin-players");
  if (!container) return;

  container.innerHTML = `
    <h3>REGISTERED PLAYERS</h3>
    <p class="ooc-muted">Loading players...</p>
  `;

  try {
    const result = await postJSON(
      { action: "admin-players" },
      adminToken
    );

    container.innerHTML = "<h3>REGISTERED PLAYERS</h3>";

    if (!result.players?.length) {
      container.textContent = "No players registered yet.";
      return;
    }

    result.players.forEach((player, index) => {
      const card = document.createElement("article");
      card.className = "ooc-submission";

      const name = document.createElement("h4");
      name.textContent = `${index + 1}. ${player.display_name}`;

      const points = document.createElement("p");
      points.innerHTML = `<strong>${Number(player.points) || 0} POINTS</strong>`;

      const photos = document.createElement("p");
      photos.className = "ooc-muted";
      photos.textContent =
        `Photos: ${player.photos.total} total · ` +
        `${player.photos.approved} approved · ` +
        `${player.photos.pending} pending · ` +
        `${player.photos.rejected} rejected`;

      const status = document.createElement("p");
      status.textContent = player.is_kicked
        ? "STATUS: KICKED"
        : "STATUS: ACTIVE";

      const button = document.createElement("button");
      button.type = "button";
      button.textContent = player.is_kicked
        ? "RESTORE PLAYER"
        : "KICK PLAYER";

      button.addEventListener("click", async () => {
        const kicked = !player.is_kicked;

        const confirmed = confirm(
          kicked
            ? `Do you really want to kick ${player.display_name}?`
            : `Do you want to restore ${player.display_name}?`
        );

        if (!confirmed) return;

        button.disabled = true;

        try {
          await postJSON({
            action: "admin-player-status",
            playerId: player.id,
            kicked
          }, adminToken);

          await loadAdminPlayers(adminToken);
        } catch (error) {
          alert(error.message);
          button.disabled = false;
        }
      });

      card.append(name, points, photos, status, button);
      container.appendChild(card);
    });
  } catch (error) {
    container.textContent =
      `Could not load players: ${error.message}`;
  }
}
async function loadAdminPlayers(adminToken) {
  const container = document.querySelector("#ooc-admin-players");
  if (!container) return;

  container.innerHTML = `
    <h3>REGISTERED PLAYERS</h3>
    <p class="ooc-muted">Loading players...</p>
  `;

  try {
    const result = await postJSON(
      { action: "admin-players" },
      adminToken
    );

    container.innerHTML = "<h3>REGISTERED PLAYERS</h3>";

    if (!result.players?.length) {
      container.textContent = "No players registered yet.";
      return;
    }

    result.players.forEach((player, index) => {
      const card = document.createElement("article");
      card.className = "ooc-submission";

      const name = document.createElement("h4");
      name.textContent = `${index + 1}. ${player.display_name}`;

      const points = document.createElement("p");
      points.innerHTML = `<strong>${Number(player.points) || 0} POINTS</strong>`;

      const photos = document.createElement("p");
      photos.className = "ooc-muted";
      photos.textContent =
        `Photos: ${player.photos.total} total · ` +
        `${player.photos.approved} approved · ` +
        `${player.photos.pending} pending · ` +
        `${player.photos.rejected} rejected`;

      const status = document.createElement("p");
      status.textContent = player.is_kicked
        ? "STATUS: KICKED"
        : "STATUS: ACTIVE";

      const button = document.createElement("button");
      button.type = "button";
      button.textContent = player.is_kicked
        ? "RESTORE PLAYER"
        : "KICK PLAYER";

      button.addEventListener("click", async () => {
        const kicked = !player.is_kicked;

        const confirmed = confirm(
          kicked
            ? `Do you really want to kick ${player.display_name}?`
            : `Do you want to restore ${player.display_name}?`
        );

        if (!confirmed) return;

        button.disabled = true;

        try {
          await postJSON({
            action: "admin-player-status",
            playerId: player.id,
            kicked
          }, adminToken);

          await loadAdminPlayers(adminToken);
        } catch (error) {
          alert(error.message);
          button.disabled = false;
        }
      });

      card.append(name, points, photos, status, button);
      container.appendChild(card);
    });
  } catch (error) {
    container.textContent =
      `Could not load players: ${error.message}`;
  }
}
async function loadAdminSubmissions(adminToken) {
  const container = document.querySelector("#ooc-admin-submissions");
  if (!container) return;

  try {
    const result = await postJSON(
      { action: "admin-list" },
      adminToken
    );

    container.innerHTML = "<h3>PHOTO SUBMISSIONS</h3>";

    if (!result.submissions?.length) {
      container.textContent = "No submissions yet.";
      return;
    }

    result.submissions.forEach((submission) => {
      const item = document.createElement("article");
      item.className = "ooc-submission";

      const name = document.createElement("p");
      name.textContent =
        submission.players?.display_name || "Unknown player";

      const status = document.createElement("p");
      status.className = "ooc-muted";
      status.textContent = `Status: ${submission.status}`;

      item.append(name, status);

      if (submission.image_url) {
        const image = document.createElement("img");
        image.src = submission.image_url;
        image.alt = "Private photo submission";
        image.className = "ooc-photo";
        item.appendChild(image);
      }

      if (submission.status === "pending") {
        for (const choice of ["approved", "rejected"]) {
          const button = document.createElement("button");
          button.textContent = choice.toUpperCase();

          button.addEventListener("click", async () => {
            button.disabled = true;

            try {
              await postJSON(
                {
                  action: "admin-moderate",
                  submissionId: submission.id,
                  status: choice,
                },
                adminToken
              );

              await loadAdminSubmissions(adminToken);
              await loadLeaderboard();
            } catch (error) {
              alert(error.message);
              button.disabled = false;
            }
          });

          item.appendChild(button);
        }
      }

      container.appendChild(item);
    });
  } catch (error) {
    container.textContent = error.message;
  }
}

if (document.body.dataset.page === "admin") {
  createAdminArea();
}
