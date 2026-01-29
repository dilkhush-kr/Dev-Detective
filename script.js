const usernameInput = document.getElementById("usernameInput");
const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");
const error = document.getElementById("error");

const profile = document.getElementById("profile");
const avatar = document.getElementById("avatar");
const nameEl = document.getElementById("name");
const bioEl = document.getElementById("bio");
const joinDateEl = document.getElementById("joinDate");
const profileLink = document.getElementById("profileLink");
const reposSection = document.getElementById("repos");
const repoList = document.getElementById("repoList");

const user1Input = document.getElementById("user1");
const user2Input = document.getElementById("user2");
const battleBtn = document.getElementById("battleBtn");

const player1Div = document.getElementById("player1");
const player2Div = document.getElementById("player2");



searchBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  if (username === "") return;
  fetchUser(username);
});

async function fetchUser(username) {
  // UI states
  loading.classList.remove("hidden");
  error.classList.add("hidden");
  profile.classList.add("hidden");

  reposSection.classList.add("hidden");
  repoList.innerHTML = "";



  try {
    const res = await fetch(`https://api.github.com/users/${username}`);

    if (!res.ok) {
      throw new Error("User not found");
    }

    const data = await res.json();

    // Fill UI
    avatar.src = data.avatar_url;
    nameEl.textContent = data.name || "No name available";
    bioEl.textContent = data.bio || "No bio available";
    joinDateEl.textContent = `Joined: ${new Date(data.created_at).toDateString()}`;
    profileLink.href = data.html_url;

    profile.classList.remove("hidden");
    fetchRepos(data.repos_url);
  } catch (err) {
    error.classList.remove("hidden");
  } finally {
    loading.classList.add("hidden");
  }

}

async function fetchRepos(reposUrl) {
  repoList.innerHTML = "";
  reposSection.classList.add("hidden");

  const res = await fetch(reposUrl);
  const repos = await res.json();

  const latestRepos = repos
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  latestRepos.forEach(repo => {
    const li = document.createElement("li");

    const link = document.createElement("a");
    link.href = repo.html_url;
    link.target = "_blank";
    link.textContent = repo.name;

    const date = document.createElement("span");
    const formattedDate = new Date(repo.created_at)
      .toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });

    date.textContent = ` — ${formattedDate}`;

    li.appendChild(link);
    li.appendChild(date);
    repoList.appendChild(li);
  });

  reposSection.classList.remove("hidden");
}


battleBtn.addEventListener("click", () => {
  const user1 = user1Input.value.trim();
  const user2 = user2Input.value.trim();

  if (!user1 || !user2) {
    alert("Please enter both usernames");
    return;
  }

  startBattle(user1, user2);
});


async function startBattle(user1, user2) {
  player1Div.className = "player-card";
  player2Div.className = "player-card";

  const [res1, res2] = await Promise.all([
    fetch(`https://api.github.com/users/${user1}`),
    fetch(`https://api.github.com/users/${user2}`)
  ]);

  if (!res1.ok || !res2.ok) {
    alert("One or both users not found");
    return;
  }

  const data1 = await res1.json();
  const data2 = await res2.json();

  renderPlayer(player1Div, data1);
  renderPlayer(player2Div, data2);

  if (data1.followers > data2.followers) {
    player1Div.classList.add("winner");
    player2Div.classList.add("loser");
  } else if (data2.followers > data1.followers) {
    player2Div.classList.add("winner");
    player1Div.classList.add("loser");
  }
}

function renderPlayer(container, data) {
  container.innerHTML = `
    <img src="${data.avatar_url}" />
    <h3>${data.login}</h3>
    <p>Followers: ${data.followers}</p>
  `;
}
