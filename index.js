const express = require("express");
const { Octokit } = require("@octokit/rest");

const app = express();
const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });
const PORT = process.env.PORT || 3000;

async function addLabel(owner, repo, pr, label) {
  await octokit.issues.addLabels({
    owner,
    repo,
    issue_number: pr,
    labels: [label],
  });
}

async function removeLabel(owner, repo, pr, label) {
  try {
    await octokit.issues.removeLabel({
      owner,
      repo,
      issue_number: pr,
      name: label,
    });
  } catch (err) {
    if (err.status !== 404) throw err;
  }
}

app.get("/label", async (req, res) => {
  const { repo, pr, status } = req.query;

  if (!repo || !pr || !status) {
    return res.status(400).json({ error: "Missing required params: repo, pr, status" });
  }

  const [owner, repoName] = repo.split("/");
  if (!owner || !repoName) {
    return res.status(400).json({ error: "repo must be in owner/repo format" });
  }

  const prNumber = parseInt(pr, 10);
  if (isNaN(prNumber)) {
    return res.status(400).json({ error: "pr must be a number" });
  }

  try {
    switch (status) {
      case "testing":
        await addLabel(owner, repoName, prNumber, "qa/testing");
        await removeLabel(owner, repoName, prNumber, "qa/failed");
        break;
      case "ready":
        await removeLabel(owner, repoName, prNumber, "qa/testing");
        await addLabel(owner, repoName, prNumber, "qa/passed");
        break;
      default:
        await removeLabel(owner, repoName, prNumber, "qa/testing");
        await addLabel(owner, repoName, prNumber, "qa/failed");
        break;
    }

    res.json({ ok: true, repo, pr: prNumber, status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`github-labeler listening on port ${PORT}`);
});
