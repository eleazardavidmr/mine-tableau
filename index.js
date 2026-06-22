const dsatValue = 9;
const csatValue = 1;
const CSATTarget = 100;
const declineRateTarget = 8;

const $tableBody = document.getElementById("table-body");

//agents
const agents = [
  {
    email: "eleazar.munoz@taskus.com",
    bundle: "core",
    tl: "Juan Giraldo",
    totalInteractions: 120,
    metrics: {
      surveys: {
        totalSurveys: 10,
        negativeSurveys: 3,
        positiveSurveys: undefined, //calc
        stt: undefined, //calc
        target: undefined, //calc
      },

      declineRate: {
        missedInteractions: 10,
        declineRate: undefined,
      },
    },
  },
  {
    email: "jhoan.perez@taskus.com",
    bundle: "core",
    tl: "Maria Perez",
    totalInteractions: 95,
    metrics: {
      surveys: {
        totalSurveys: 8,
        negativeSurveys: 2,
        positiveSurveys: undefined,
        stt: undefined,
        target: undefined,
      },

      declineRate: {
        missedInteractions: 4,
        declineRate: undefined,
      },
    },
  },
  {
    email: "kevin.smith@taskus.com",
    bundle: "special",
    tl: "Luis Ramos",
    totalInteractions: 150,
    metrics: {
      surveys: {
        totalSurveys: 12,
        negativeSurveys: 1,
        positiveSurveys: undefined,
        stt: undefined,
        target: undefined,
      },

      declineRate: {
        missedInteractions: 8,
        declineRate: undefined,
      },
    },
  },
  {
    email: "sarah.johnson@taskus.com",
    bundle: "core",
    tl: "Ana Torres",
    totalInteractions: 110,
    metrics: {
      surveys: {
        totalSurveys: 9,
        negativeSurveys: 2,
        positiveSurveys: undefined,
        stt: undefined,
        target: undefined,
      },

      declineRate: {
        missedInteractions: 6,
        declineRate: undefined,
      },
    },
  },
  {
    email: "michael.chen@taskus.com",
    bundle: "enterprise",
    tl: "Rafael Gomez",
    totalInteractions: 200,
    metrics: {
      surveys: {
        totalSurveys: 15,
        negativeSurveys: 4,
        positiveSurveys: undefined,
        stt: undefined,
        target: undefined,
      },

      declineRate: {
        missedInteractions: 20,
        declineRate: undefined,
      },
    },
  },
  {
    email: "linda.kim@taskus.com",
    bundle: "core",
    tl: "Diego Marquez",
    totalInteractions: 80,
    metrics: {
      surveys: {
        totalSurveys: 7,
        negativeSurveys: 1,
        positiveSurveys: undefined,
        stt: undefined,
        target: undefined,
      },

      declineRate: {
        missedInteractions: 3,
        declineRate: undefined,
      },
    },
  },
];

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

const renderTable = () => {
  // clear existing rows
  $tableBody.innerHTML = "";

  agents.forEach((agent) => {
    const { surveys, declineRate } = agent.metrics;
    const tr = document.createElement("tr");

    const cols = [
      agent.email,
      agent.totalInteractions,
      surveys.totalSurveys,
      surveys.negativeSurveys,
      `${surveys.target}%`,
      surveys.stt,
      declineRate.missedInteractions,
      `${declineRate.declineRate}%`,
    ];

    cols.forEach((value) => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });

    $tableBody.appendChild(tr);
  });
};

calcMetrics();

renderTable();
