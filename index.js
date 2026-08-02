const dsatValue = 9;
const csatValue = 1;
const CSATTarget = 100;
const csatTargetThreshold = 81;
const declineRateTarget = 8;

const $tableBody = document.getElementById("table-body");
const $summaryCards = document.getElementById("summary-cards");
const $agentForm = document.getElementById("agent-form");

//agents (populated via the data entry form)
const agents = [];

const calcMetrics = () => {
  agents.forEach((agent) => {
    const { surveys, declineRate } = agent.metrics;

    const totalSurveys = Number(surveys.totalSurveys) || 0;
    const negativeSurveys = Number(surveys.negativeSurveys) || 0;

    // positive surveys
    const positiveSurveys = totalSurveys - negativeSurveys;
    surveys.positiveSurveys = positiveSurveys;

    // STT (keep original formula but use csatValue if desired)
    surveys.stt =
      negativeSurveys * dsatValue - positiveSurveys * (csatValue || 1);

    // target as percentage number (0-100) rounded to 2 decimals
    surveys.target =
      totalSurveys > 0
        ? Number(((positiveSurveys / totalSurveys) * CSATTarget).toFixed(2))
        : 0;

    // decline rate as percentage (0-100) rounded to 2 decimals
    const missed = Number(declineRate.missedInteractions) || 0;
    declineRate.declineRate = agent.totalInteractions
      ? Number(((missed / agent.totalInteractions) * 100).toFixed(2))
      : 0;
  });
};

const badgeSpan = (text, isGood) => {
  const span = document.createElement("span");
  span.className = `badge ${isGood ? "good" : "bad"}`;
  span.textContent = text;
  return span;
};

const renderTable = () => {
  // clear existing rows
  $tableBody.innerHTML = "";

  agents.forEach((agent, index) => {
    const { surveys, declineRate } = agent.metrics;
    const tr = document.createElement("tr");

    const plainCols = [
      agent.name,
      agent.totalInteractions,
      surveys.totalSurveys,
      surveys.negativeSurveys,
    ];

    plainCols.forEach((value) => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });

    const targetTd = document.createElement("td");
    targetTd.appendChild(
      badgeSpan(`${surveys.target}%`, surveys.target >= csatTargetThreshold),
    );
    tr.appendChild(targetTd);

    const sttTd = document.createElement("td");
    sttTd.textContent = surveys.stt;
    tr.appendChild(sttTd);

    const missedTd = document.createElement("td");
    missedTd.textContent = declineRate.missedInteractions;
    tr.appendChild(missedTd);

    const declineTd = document.createElement("td");
    declineTd.appendChild(
      badgeSpan(
        `${declineRate.declineRate}%`,
        declineRate.declineRate <= declineRateTarget,
      ),
    );
    tr.appendChild(declineTd);

    const actionsTd = document.createElement("td");
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-remove";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeAgent(index));
    actionsTd.appendChild(removeBtn);
    tr.appendChild(actionsTd);

    $tableBody.appendChild(tr);
  });
};

const summaryCard = (label, value, sub, statusClass) => {
  const card = document.createElement("div");
  card.className = "card";

  const labelEl = document.createElement("div");
  labelEl.className = "card-label";
  labelEl.textContent = label;

  const valueEl = document.createElement("div");
  valueEl.className = `card-value${statusClass ? ` ${statusClass}` : ""}`;
  valueEl.textContent = value;

  const subEl = document.createElement("div");
  subEl.className = "card-sub";
  subEl.textContent = sub;

  card.append(labelEl, valueEl, subEl);
  return card;
};

const renderSummaryCards = () => {
  $summaryCards.innerHTML = "";

  const totalAgents = agents.length;

  if (totalAgents === 0) {
    $summaryCards.append(
      summaryCard("Total agents", "0", "No agents added yet"),
      summaryCard("Avg CSAT", "—", `Target ≥ ${csatTargetThreshold}%`),
      summaryCard("Avg decline rate", "—", `Target ≤ ${declineRateTarget}%`),
      summaryCard("On target", "0/0", "CSAT & decline"),
    );
    return;
  }

  const avgCsat =
    agents.reduce((sum, agent) => sum + agent.metrics.surveys.target, 0) /
    totalAgents;

  const avgDeclineRate =
    agents.reduce(
      (sum, agent) => sum + agent.metrics.declineRate.declineRate,
      0,
    ) / totalAgents;

  const onTargetCount = agents.filter(
    (agent) =>
      agent.metrics.surveys.target >= csatTargetThreshold &&
      agent.metrics.declineRate.declineRate <= declineRateTarget,
  ).length;

  $summaryCards.append(
    summaryCard("Total agents", String(totalAgents), "Agents entered"),
    summaryCard(
      "Avg CSAT",
      `${avgCsat.toFixed(2)}%`,
      `Target ≥ ${csatTargetThreshold}%`,
      avgCsat >= csatTargetThreshold ? "good" : "bad",
    ),
    summaryCard(
      "Avg decline rate",
      `${avgDeclineRate.toFixed(2)}%`,
      `Target ≤ ${declineRateTarget}%`,
      avgDeclineRate <= declineRateTarget ? "good" : "bad",
    ),
    summaryCard(
      "On target",
      `${onTargetCount}/${totalAgents}`,
      "CSAT & decline",
    ),
  );
};

const render = () => {
  calcMetrics();
  renderTable();
  renderSummaryCards();
};

const removeAgent = (index) => {
  agents.splice(index, 1);
  render();
};

$agentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const totalInteractions = Number(
    document.getElementById("agent-total-interactions").value,
  );
  const totalSurveys = Number(
    document.getElementById("agent-total-surveys").value,
  );
  const negativeSurveys = Number(
    document.getElementById("agent-negative-surveys").value,
  );
  const missedInteractions = Number(
    document.getElementById("agent-missed-interactions").value,
  );

  agents.push({
    name: `Agent ${agents.length + 1}`,
    totalInteractions,
    metrics: {
      surveys: {
        totalSurveys,
        negativeSurveys,
        positiveSurveys: undefined, //calc
        stt: undefined, //calc
        target: undefined, //calc
      },
      declineRate: {
        missedInteractions,
        declineRate: undefined,
      },
    },
  });

  render();
  $agentForm.reset();
});

render();
