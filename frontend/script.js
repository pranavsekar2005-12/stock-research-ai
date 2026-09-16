// ============================================================
// ERIDANI AI - STOCK RESEARCH FRONTEND
// ============================================================


// ============================================================
// DOM ELEMENTS
// ============================================================

const stockInput =
    document.getElementById("stockInput");

const analyzeBtn =
    document.getElementById("analyzeBtn");

const periodSelect =
    document.getElementById("periodSelect");

const askAiBtn =
    document.getElementById("askAiBtn");

const aiPanel =
    document.getElementById("aiInsights");

const aiAnswer =
    document.getElementById("aiAnswer");

const aiBarCanvas =
    document.getElementById("aiBarChart");

const aiPieCanvas =
    document.getElementById("aiPieChart");

const aiSentimentText =
    document.getElementById("aiSentimentText");

const aiReasons =
    document.getElementById("aiReasons");


// ============================================================
// GLOBAL VARIABLES
// ============================================================

let stockChart = null;

let aiBarChart = null;

let aiPieChart = null;

let currentTicker = null;

let currentAnalysisResult = null;

let aiRequestInProgress = false;


// ============================================================
// INITIAL PAGE STATE
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        clearStockDetails();

        hideMessage();

        const dashboard =
            document.getElementById(
                "dashboard"
            );

        if (dashboard) {

            dashboard.style.display =
                "none";

        }

        hideAIInsights();

        prepareAskAIButton();

    }
);


// ============================================================
// EVENT LISTENERS
// ============================================================

if (analyzeBtn) {

    analyzeBtn.addEventListener(
        "click",
        analyzeStock
    );

}

if (stockInput) {

    stockInput.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Enter"
            ) {

                event.preventDefault();

                analyzeStock();

            }

        }
    );

}

if (periodSelect) {

    periodSelect.addEventListener(
        "change",
        changeChartPeriod
    );

}

if (askAiBtn) {

    askAiBtn.addEventListener(
        "click",
        askAI
    );

}


// ============================================================
// ASK ERIDANI AI BUTTON
// ============================================================

function prepareAskAIButton() {

    if (!askAiBtn) {

        return;

    }

    askAiBtn.style.position =
        "static";

    askAiBtn.style.top =
        "auto";

    askAiBtn.style.right =
        "auto";

    askAiBtn.style.zIndex =
        "2";

    askAiBtn.style.display =
        "none";

    askAiBtn.style.alignItems =
        "center";

    askAiBtn.style.justifyContent =
        "center";

    askAiBtn.style.gap =
        "8px";

    askAiBtn.style.padding =
        "12px 20px";

    askAiBtn.style.border =
        "none";

    askAiBtn.style.borderRadius =
        "10px";

    askAiBtn.style.background =
        "linear-gradient(135deg, #5b5bf7, #7c4dff)";

    askAiBtn.style.color =
        "#ffffff";

    askAiBtn.style.fontSize =
        "15px";

    askAiBtn.style.fontWeight =
        "800";

    askAiBtn.style.cursor =
        "pointer";

    askAiBtn.style.whiteSpace =
        "nowrap";

    askAiBtn.style.boxShadow =
        "0 8px 24px rgba(91, 91, 247, 0.35)";

    askAiBtn.style.transition =
        "transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease";

    askAiBtn.innerHTML = `
        <span
            aria-hidden="true"
            style="
                font-size:18px;
                line-height:1;
            "
        >✦</span>
        Ask Eridani AI
    `;

    askAiBtn.onmouseenter =
        function () {

            if (!askAiBtn.disabled) {

                askAiBtn.style.transform =
                    "translateY(-2px)";

                askAiBtn.style.boxShadow =
                    "0 10px 28px rgba(91, 91, 247, 0.45)";

            }

        };

    askAiBtn.onmouseleave =
        function () {

            askAiBtn.style.transform =
                "translateY(0)";

            askAiBtn.style.boxShadow =
                "0 8px 24px rgba(91, 91, 247, 0.35)";

        };

}


// ============================================================
// SHOW ASK ERIDANI AI BUTTON
// ============================================================

function showAskAIButton() {

    if (!askAiBtn) {

        return;

    }

    prepareAskAIButton();

    askAiBtn.style.display =
        "inline-flex";

    askAiBtn.style.visibility =
        "visible";

    askAiBtn.style.opacity =
        "1";

    askAiBtn.disabled =
        false;

}


// ============================================================
// MAIN STOCK ANALYSIS
// ============================================================

async function analyzeStock() {

    const userInput =
        stockInput
            ? stockInput.value.trim()
            : "";

    hideMessage();

    currentAnalysisResult =
        null;

    currentTicker =
        null;

    resetAI();

    if (!userInput) {

        showMessage(
            "Please enter a company name or stock symbol."
        );

        return;

    }

    const dashboard =
        document.getElementById(
            "dashboard"
        );

    if (dashboard) {

        dashboard.style.display =
            "none";

    }

    if (analyzeBtn) {

        analyzeBtn.textContent =
            "Analyzing...";

        analyzeBtn.disabled =
            true;

    }

    try {

        const analysisResponse =
            await fetch(
                `http://127.0.0.1:8000/analyze/${encodeURIComponent(userInput)}`
            );

        if (
            analysisResponse.status === 404
        ) {

            showMessage(
                `No match found for "${userInput}".`
            );

            return;

        }

        if (!analysisResponse.ok) {

            throw new Error(
                "Unable to analyze the stock."
            );

        }

        const result =
            await analysisResponse.json();

        console.log(
            "Eridani AI stock analysis:",
            result
        );

        currentAnalysisResult =
            result;

        currentTicker =
            result.ticker ||
            userInput;

        if (dashboard) {

            dashboard.style.display =
                "block";

        }

        setText(
            "companyName",
            result.ticker || ""
        );

        setText(
            "tickerName",
            "Stock Market Analysis"
        );

        setText(
            "currentPrice",
            formatPrice(
                result.current_price
            )
        );

        setText(
            "fiveYearReturn",
            formatPercentage(
                result.five_year_return
            )
        );

        setText(
            "volatility",
            formatPercentage(
                result.volatility
            )
        );

        setText(
            "drawdown",
            formatPercentage(
                result.max_drawdown
            )
        );

        if (result.financials) {

            setText(
                "revenue",
                formatNumber(
                    result.financials.revenue
                )
            );

            setText(
                "netIncome",
                formatNumber(
                    result.financials.net_income
                )
            );

            setText(
                "ebitda",
                formatNumber(
                    result.financials.ebitda
                )
            );

            setText(
                "eps",
                formatPrice(
                    result.financials.eps
                )
            );

        }

        if (result.growth) {

            setText(
                "revenueGrowth",
                formatPercentage(
                    result.growth.revenue_growth
                )
            );

            setText(
                "profitGrowth",
                formatPercentage(
                    result.growth.profit_growth
                )
            );

            setText(
                "epsGrowth",
                formatPercentage(
                    result.growth.eps_growth
                )
            );

            setText(
                "profitMargin",
                formatPercentage(
                    result.growth.profit_margin
                )
            );

            setText(
                "ebitdaMargin",
                formatPercentage(
                    result.growth.ebitda_margin
                )
            );

        }

        showAskAIButton();

        const chartResponse =
            await fetch(
                `http://127.0.0.1:8000/chart/${encodeURIComponent(currentTicker)}?period=5y`
            );

        if (
            chartResponse.status === 404
        ) {

            showMessage(
                `No chart data found for "${userInput}".`
            );

            return;

        }

        if (!chartResponse.ok) {

            throw new Error(
                "Unable to load chart data."
            );

        }

        const chartResult =
            await chartResponse.json();

        drawStockChart(
            chartResult
        );

        setTimeout(
            function () {

                scrollToChart();

            },
            400
        );

    }

    catch (error) {

        console.error(
            "Eridani AI Error:",
            error
        );

        showMessage(
            "Could not connect to Eridani AI backend. Make sure the Python backend is running."
        );

    }

    finally {

        if (analyzeBtn) {

            analyzeBtn.textContent =
                "Analyze";

            analyzeBtn.disabled =
                false;

        }

    }

}


// ============================================================
// ASK ERIDANI AI
// ============================================================

async function askAI() {

    if (aiRequestInProgress) {

        return;

    }

    if (
        !currentAnalysisResult ||
        !currentTicker
    ) {

        showMessage(
            "Please analyze a company first."
        );

        return;

    }

    const panel =
        document.getElementById(
            "aiInsights"
        );

    if (!panel) {

        console.error(
            "AI Insights section was not found."
        );

        return;

    }

    panel.style.display =
        "block";

    showAILoadingState();

    aiRequestInProgress =
        true;

    if (askAiBtn) {

        askAiBtn.disabled =
            true;

        askAiBtn.style.opacity =
            "0.7";

        askAiBtn.style.cursor =
            "not-allowed";

        askAiBtn.innerHTML = `
            <span
                aria-hidden="true"
                style="
                    font-size:18px;
                    line-height:1;
                "
            >✦</span>
            Analyzing...
        `;

    }

    setTimeout(
        function () {

            panel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        },
        100
    );

    try {

        const response =
            await fetch(
                "http://127.0.0.1:8000/ask-ai",
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({

                            company:
                                currentTicker,

                            question:
                                "Give a concise stock analysis based ONLY on the actual financial and market data supplied. Explain the strengths, weaknesses, risks, and outlook. Do not invent, estimate, or assume any numbers that are not present in the supplied data.",

                            metrics:
                                currentAnalysisResult,

                            assessment:
                                currentAnalysisResult.assessment ||
                                null

                        })

                }
            );

        if (
            !response.ok
        ) {

            let errorMessage =
                "Unable to generate AI insights.";

            try {

                const errorData =
                    await response.json();

                if (
                    errorData &&
                    errorData.detail
                ) {

                    errorMessage =
                        errorData.detail;

                }

            }

            catch (parseError) {

                console.error(
                    "AI error response:",
                    parseError
                );

            }

            throw new Error(
                errorMessage
            );

        }

        const aiResult =
            await response.json();

        console.log(
            "AI response:",
            aiResult
        );

        const answer =
            aiResult.answer ||
            aiResult.response ||
            aiResult.message ||
            aiResult.insights;

        if (!answer) {

            throw new Error(
                "The AI did not return a readable answer."
            );

        }
renderAIAnswer(
    answer
);
        createAIBarChart(
            currentAnalysisResult
        );

        const sentiment =
            calculateSentimentSignals(
                currentAnalysisResult
            );

        createAIPieChart(
            sentiment
        );

        displaySentiment(
            sentiment,
            aiResult
        );

        displayKeyInsights(
            currentAnalysisResult
        );

        setTimeout(
            function () {

                panel.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            },
            250
        );

    }

    catch (error) {

        console.error(
            "Ask Eridani AI Error:",
            error
        );

        renderAIError(
            error.message ||
            "Unable to generate AI insights."
        );

    }

    finally {

        aiRequestInProgress =
            false;

        if (askAiBtn) {

            askAiBtn.disabled =
                false;

            askAiBtn.style.opacity =
                "1";

            askAiBtn.style.cursor =
                "pointer";

            askAiBtn.innerHTML = `
                <span
                    aria-hidden="true"
                    style="
                        font-size:18px;
                        line-height:1;
                    "
                >✦</span>
                Ask Eridani AI
            `;

        }

    }

}


// ============================================================
// AI LOADING STATE
// ============================================================

function showAILoadingState() {

    if (aiAnswer) {

        aiAnswer.innerHTML = `
            <div class="ai-answer-shell">

                <div class="ai-answer-section">

                    <h4>
                        AI Analysis
                    </h4>

                    <p>
                        Eridani AI is analyzing the actual
                        stock data and preparing evidence-based
                        insights...
                    </p>

                </div>

            </div>
        `;

    }

    if (aiSentimentText) {

        aiSentimentText.innerHTML =
            `
                <div class="ai-answer-section">

                    <p>
                        Calculating sentiment from the
                        available stock metrics...
                    </p>

                </div>
            `;

    }

    if (aiReasons) {

        aiReasons.innerHTML =
            "";

    }

}

// ============================================================
// RENDER AI SUMMARY
// ============================================================

function renderAIAnswer(
    answer
) {

    if (!aiAnswer) {

        return;

    }

    aiAnswer.innerHTML = `

        <div
            class="ai-summary-text"
        >

            ${formatAIReadableText(
                answer
            )}

        </div>

    `;

}
// ============================================================
// PARSE AI MARKDOWN-STYLE HEADINGS
// ============================================================

function parseAISections(
    answer
) {

    const lines =
        String(answer)
            .replace(
                /\r/g,
                ""
            )
            .split(
                "\n"
            );

    const sections = [];

    let current =
        null;

    lines.forEach(
        function (line) {

            const headingMatch =
                line.match(
                    /^\s*#{1,4}\s*(.+?)\s*$/
                );

            if (headingMatch) {

                if (current) {

                    current.content =
                        current.content
                            .join("\n")
                            .trim();

                    sections.push(
                        current
                    );

                }

                current = {

                    title:
                        headingMatch[1]
                            .replace(
                                /\*\*/g,
                                ""
                            )
                            .trim(),

                    content:
                        []

                };

                return;

            }

            if (!current) {

                current = {

                    title:
                        "AI Summary",

                    content:
                        []

                };

            }

            current.content.push(
                line
            );

        }
    );

    if (current) {

        current.content =
            current.content
                .join("\n")
                .trim();

        sections.push(
            current
        );

    }

    return sections.filter(
        function (section) {

            return (
                section.content &&
                section.content.trim()
            );

        }
    );

}


// ============================================================
// FORMAT SECTION CONTENT
// ============================================================

function formatSectionContent(
    content
) {

    const safe =
        escapeHtml(
            content
        );

    const lines =
        safe
            .split("\n")
            .map(
                function (line) {

                    return line.trim();

                }
            )
            .filter(Boolean);

    if (!lines.length) {

        return "";

    }

    const listLike =
        lines.every(
            function (line) {

                return (
                    line.startsWith("- ") ||
                    line.startsWith("* ") ||
                    /^\d+\.\s/.test(line)
                );

            }
        );

    if (listLike) {

        return `
            <ul>
                ${
                    lines
                        .map(
                            function (line) {

                                return `
                                    <li>
                                        ${line
                                            .replace(
                                                /^[-*]\s+/,
                                                ""
                                            )
                                            .replace(
                                                /^\d+\.\s+/,
                                                ""
                                            )}
                                    </li>
                                `;

                            }
                        )
                        .join("")

                }
            </ul>
        `;

    }

    return `
        ${lines
            .map(
                function (line) {

                    return `
                        <p>
                            ${line}
                        </p>
                    `;

                }
            )
            .join("")
        }
    `;

}
// ============================================================
// BUILD ACTUAL NUMBER CARDS
// ============================================================

function buildActualNumberCards(
    result
) {

    const cards = [];

    const financials =
        result.financials || {};

    const growth =
        result.growth || {};

    const metrics = [

        [
            "Current Price",
            result.current_price,
            "price"
        ],

        [
            "5-Year Return",
            result.five_year_return,
            "percent"
        ],

        [
            "Volatility",
            result.volatility,
            "percent"
        ],

        [
            "Max Drawdown",
            result.max_drawdown,
            "percent"
        ],

        [
            "Revenue",
            financials.revenue,
            "number"
        ],

        [
            "Net Income",
            financials.net_income,
            "number"
        ],

        [
            "EBITDA",
            financials.ebitda,
            "number"
        ],

        [
            "EPS",
            financials.eps,
            "price"
        ],

        [
            "Revenue Growth",
            growth.revenue_growth,
            "percent"
        ],

        [
            "Profit Growth",
            growth.profit_growth,
            "percent"
        ],

        [
            "EPS Growth",
            growth.eps_growth,
            "percent"
        ],

        [
            "Profit Margin",
            growth.profit_margin,
            "percent"
        ],

        [
            "EBITDA Margin",
            growth.ebitda_margin,
            "percent"
        ]

    ];

    metrics.forEach(
        function (item) {

            const label =
                item[0];

            const value =
                item[1];

            const type =
                item[2];

            if (
                value !== null &&
                value !== undefined &&
                value !== "" &&
                Number.isFinite(
                    Number(value)
                )
            ) {

                cards.push(`
                    <div class="ai-number-card">

                        <div class="label">
                            ${escapeHtml(label)}
                        </div>

                        <div class="value">
                            ${escapeHtml(
                                formatByType(
                                    value,
                                    type
                                )
                            )}
                        </div>

                    </div>
                `);

            }

        }
    );

    return cards.join("");

}


// ============================================================
// CREATE AI BAR CHART
// ============================================================

function createAIBarChart(
    result
) {

    if (!aiBarCanvas) {

        return;

    }

    if (
        typeof Chart === "undefined"
    ) {

        console.error(
            "Chart.js is not loaded."
        );

        return;

    }

    if (aiBarChart) {

        aiBarChart.destroy();

        aiBarChart =
            null;

    }

    const financials =
        result.financials || {};

    const labels = [];

    const values = [];

    const revenue =
        toNumber(
            financials.revenue
        );

    const netIncome =
        toNumber(
            financials.net_income
        );

    const ebitda =
        toNumber(
            financials.ebitda
        );

    if (
        Number.isFinite(
            revenue
        )
    ) {

        labels.push(
            "Revenue"
        );

        values.push(
            revenue
        );

    }

    if (
        Number.isFinite(
            ebitda
        )
    ) {

        labels.push(
            "EBITDA"
        );

        values.push(
            ebitda
        );

    }

    if (
        Number.isFinite(
            netIncome
        )
    ) {

        labels.push(
            "Net Income"
        );

        values.push(
            netIncome
        );

    }

    if (!values.length) {

        return;

    }

    const chartWrapper =
        aiBarCanvas.parentElement;

    if (chartWrapper) {

        chartWrapper.classList.add(
            "ai-chart-box"
        );

        const existingValues =
            chartWrapper.nextElementSibling;

        if (
            existingValues &&
            existingValues.classList.contains(
                "ai-chart-values"
            )
        ) {

            existingValues.remove();

        }

        const valueCards =
            labels
                .map(
                    function (
                        label,
                        index
                    ) {

                        return `
                            <div class="ai-chart-value-card">

                                <div class="title">
                                    ${label}
                                </div>

                                <div class="number">
                                    ${formatLargeNumber(
                                        values[index]
                                    )}
                                </div>

                            </div>
                        `;

                    }
                )
                .join("");

        chartWrapper.insertAdjacentHTML(
            "afterend",
            `
                <div class="ai-chart-values">

                    ${valueCards}

                </div>
            `
        );

    }

    aiBarChart =
        new Chart(
            aiBarCanvas,
            {

                type:
                    "bar",

                data:
                    {

                        labels:
                            labels,

                        datasets:
                            [

                                {

                                    label:
                                        "Actual Financial Values",

                                    data:
                                        values,

                                    borderWidth:
                                        1,

                                    borderRadius:
                                        8,

                                    maxBarThickness:
                                        80

                                }

                            ]

                    },

                options:
                    {

                        responsive:
                            true,

                        maintainAspectRatio:
                            false,

                        interaction:
                            {

                                intersect:
                                    false,

                                mode:
                                    "index"

                            },

                        plugins:
                            {

                                legend:
                                    {

                                        display:
                                            false

                                    },

                                tooltip:
                                    {

                                        displayColors:
                                            false,

                                        callbacks:
                                            {

                                                title:
                                                    function () {

                                                        return "";

                                                    },

                                                label:
                                                    function (
                                                        context
                                                    ) {

                                                        return (
                                                            context.label +
                                                            ": " +
                                                            formatLargeNumber(
                                                                context.raw
                                                            )
                                                        );

                                                    }

                                            }

                                    }

                            },

                        scales:
                            {

                                x:
                                    {

                                        ticks:
                                            {

                                                color:
                                                    "#a9b2ca",

                                                font:
                                                    {
                                                        weight:
                                                            "600"
                                                    }

                                            },

                                        grid:
                                            {

                                                display:
                                                    false

                                            }

                                    },

                                y:
                                    {

                                        beginAtZero:
                                            true,

                                        ticks:
                                            {

                                                color:
                                                    "#8893ad",

                                                callback:
                                                    function (
                                                        value
                                                    ) {

                                                        return formatCompactCurrency(
                                                            value
                                                        );

                                                    }

                                            },

                                        grid:
                                            {

                                                color:
                                                    "rgba(255,255,255,0.06)"

                                            }

                                    }

                            }

                    }

            }

        );

}


// ============================================================
// SENTIMENT CALCULATION
// ============================================================

function calculateSentimentSignals(
    result
) {

    let bullish =
        0;

    let neutral =
        0;

    let bearish =
        0;

    const fiveYearReturn =
        toNumber(
            result.five_year_return
        );

    if (
        Number.isFinite(
            fiveYearReturn
        )
    ) {

        if (
            fiveYearReturn > 15
        ) {

            bullish++;

        }
        else if (
            fiveYearReturn >= 0
        ) {

            neutral++;

        }
        else {

            bearish++;

        }

    }

    const growth =
        result.growth || {};

    const revenueGrowth =
        toNumber(
            growth.revenue_growth
        );

    const profitGrowth =
        toNumber(
            growth.profit_growth
        );

    const epsGrowth =
        toNumber(
            growth.eps_growth
        );

    const profitMargin =
        toNumber(
            growth.profit_margin
        );

    const ebitdaMargin =
        toNumber(
            growth.ebitda_margin
        );

    const volatility =
        toNumber(
            result.volatility
        );

    const drawdown =
        toNumber(
            result.max_drawdown
        );

    const evaluatePositiveMetric =
        function (
            value,
            bullishThreshold,
            neutralFloor
        ) {

            if (
                !Number.isFinite(
                    value
                )
            ) {

                return;

            }

            if (
                value > bullishThreshold
            ) {

                bullish++;

            }
            else if (
                value >= neutralFloor
            ) {

                neutral++;

            }
            else {

                bearish++;

            }

        };

    evaluatePositiveMetric(
        revenueGrowth,
        5,
        0
    );

    evaluatePositiveMetric(
        profitGrowth,
        5,
        0
    );

    evaluatePositiveMetric(
        epsGrowth,
        5,
        0
    );

    evaluatePositiveMetric(
        profitMargin,
        15,
        5
    );

    evaluatePositiveMetric(
        ebitdaMargin,
        20,
        10
    );

    if (
        Number.isFinite(
            volatility
        )
    ) {

        if (
            volatility <= 25
        ) {

            bullish++;

        }
        else if (
            volatility <= 45
        ) {

            neutral++;

        }
        else {

            bearish++;

        }

    }

    if (
        Number.isFinite(
            drawdown
        )
    ) {

        if (
            drawdown >= -20
        ) {

            bullish++;

        }
        else if (
            drawdown >= -40
        ) {

            neutral++;

        }
        else {

            bearish++;

        }

    }

    return {

        bullish,
        neutral,
        bearish

    };

}


// ============================================================
// CREATE AI PIE CHART
// ============================================================

function createAIPieChart(
    sentiment
) {

    if (!aiPieCanvas) {

        return;

    }

    if (
        typeof Chart === "undefined"
    ) {

        return;

    }

    if (aiPieChart) {

        aiPieChart.destroy();

        aiPieChart =
            null;

    }

    const total =
        sentiment.bullish +
        sentiment.neutral +
        sentiment.bearish;

    if (
        total === 0
    ) {

        return;

    }

    const wrapper =
        aiPieCanvas.parentElement;

    if (wrapper) {

        wrapper.classList.add(
            "ai-pie-box"
        );

    }

    const percentage =
        function (
            value
        ) {

            return (
                value /
                total *
                100
            ).toFixed(
                1
            );

        };

    aiPieChart =
        new Chart(
            aiPieCanvas,
            {

                type:
                    "doughnut",

                data:
                    {

                        labels:
                            [
                                "Bullish",
                                "Neutral",
                                "Bearish"
                            ],

                        datasets:
                            [

                                {

                                    data:
                                        [
                                            sentiment.bullish,
                                            sentiment.neutral,
                                            sentiment.bearish
                                        ],

                                    borderWidth:
                                        3

                                }

                            ]

                    },

                options:
                    {

                        responsive:
                            true,

                        maintainAspectRatio:
                            false,

                        cutout:
                            "62%",

                        plugins:
                            {

                                legend:
                                    {

                                        position:
                                            "bottom",

                                        labels:
                                            {

                                                color:
                                                    "#dbe1ef",

                                                padding:
                                                    18,

                                                usePointStyle:
                                                    true

                                            }

                                    },

                                tooltip:
                                    {

                                        displayColors:
                                            false,

                                        callbacks:
                                            {

                                                label:
                                                    function (
                                                        context
                                                    ) {

                                                        const value =
                                                            Number(
                                                                context.raw
                                                            );

                                                        return (
                                                            context.label +
                                                            ": " +
                                                            value +
                                                            " signals (" +
                                                            percentage(
                                                                value
                                                            ) +
                                                            "%)"
                                                        );

                                                    }

                                            }

                                    }

                            }

                    }

            }

        );

    displaySentimentCards(
        sentiment,
        total
    );

}


// ============================================================
// DISPLAY SENTIMENT
// ============================================================

function displaySentiment(
    sentiment,
    aiResult
) {

    if (!aiSentimentText) {

        return;

    }

    const total =
        sentiment.bullish +
        sentiment.neutral +
        sentiment.bearish;

    if (
        total === 0
    ) {

        aiSentimentText.innerHTML = `
            <div class="ai-answer-section">

                <h4>
                    Market Sentiment
                </h4>

                <p>
                    Data unavailable.
                </p>

            </div>
        `;

        return;

    }

    let backendAssessment =
        "";

    if (
        aiResult &&
        aiResult.assessment
    ) {

        if (
            typeof aiResult.assessment ===
            "object"
        ) {

            backendAssessment =
                aiResult.assessment.label ||
                "";

        }
        else {

            backendAssessment =
                String(
                    aiResult.assessment
                );

        }

    }

    let overall =
        "";

    if (
        [
            "Bullish",
            "Neutral",
            "Bearish",
            "Insufficient Data"
        ].includes(
            backendAssessment
        )
    ) {

        overall =
            backendAssessment;

    }
    else {

        overall =
            "Neutral";

        if (
            sentiment.bullish >
                sentiment.neutral &&
            sentiment.bullish >
                sentiment.bearish
        ) {

            overall =
                "Bullish";

        }
        else if (
            sentiment.bearish >
                sentiment.neutral &&
            sentiment.bearish >
                sentiment.bullish
        ) {

            overall =
                "Bearish";

        }

    }

    aiSentimentText.innerHTML = `

        <div class="ai-sentiment-summary">

            <div class="sentiment-card overall">

                <div class="label">
                    Overall Assessment
                </div>

                <div class="value">
                    ${escapeHtml(
                        overall
                    )}
                </div>

            </div>

            <div class="sentiment-card bullish">

                <div class="label">
                    Bullish Signals
                </div>

                <div class="value">
                    ${sentiment.bullish}
                </div>

            </div>

            <div class="sentiment-card neutral">

                <div class="label">
                    Neutral Signals
                </div>

                <div class="value">
                    ${sentiment.neutral}
                </div>

            </div>

            <div class="sentiment-card bearish">

                <div class="label">
                    Bearish Signals
                </div>

                <div class="value">
                    ${sentiment.bearish}
                </div>

            </div>

        </div>

        ${
            backendAssessment
                ? `
                    <div class="ai-limitations">

                        Backend assessment:

                        <strong>
                            ${escapeHtml(
                                backendAssessment
                            )}
                        </strong>

                    </div>
                `
                : ""
        }

        <div class="ai-limitations">

            Bullish, Neutral and Bearish are evidence signals
            calculated from the actual retrieved metrics.
            They are indicators, not guaranteed predictions
            of future performance.

        </div>

    `;

}


function displaySentimentCards(
    sentiment,
    total
) {

    // Cards are created by displaySentiment.

}


// ============================================================
// DISPLAY KEY INSIGHTS
// ============================================================

function displayKeyInsights(
    result
) {

    if (!aiReasons) {

        return;

    }

    const growth =
        result.growth || {};

    const financials =
        result.financials || {};

    const insights = [];

    addInsight(
        insights,
        "5-Year Return",
        result.five_year_return,
        "percent"
    );

    addInsight(
        insights,
        "Revenue Growth",
        growth.revenue_growth,
        "percent"
    );

    addInsight(
        insights,
        "Profit Growth",
        growth.profit_growth,
        "percent"
    );

    addInsight(
        insights,
        "EPS Growth",
        growth.eps_growth,
        "percent"
    );

    addInsight(
        insights,
        "Profit Margin",
        growth.profit_margin,
        "percent"
    );

    addInsight(
        insights,
        "EBITDA Margin",
        growth.ebitda_margin,
        "percent"
    );

    addInsight(
        insights,
        "Volatility",
        result.volatility,
        "percent"
    );

    addInsight(
        insights,
        "Maximum Drawdown",
        result.max_drawdown,
        "percent"
    );

    addInsight(
        insights,
        "Revenue",
        financials.revenue,
        "number"
    );

    addInsight(
        insights,
        "Net Income",
        financials.net_income,
        "number"
    );

    addInsight(
        insights,
        "EBITDA",
        financials.ebitda,
        "number"
    );

    if (
        !insights.length
    ) {

        aiReasons.innerHTML = `
            <div class="ai-limitations">
                Data unavailable.
            </div>
        `;

        return;

    }

    aiReasons.innerHTML = `
        <div class="ai-insights-list">

            ${
                insights
                    .map(
                        function (
                            item
                        ) {

                            return `
                                <div class="ai-insight-item">

                                    <strong>
                                        ${escapeHtml(
                                            item.label
                                        )}
                                    </strong>

                                    :

                                    ${escapeHtml(
                                        item.value
                                    )}

                                </div>
                            `;

                        }
                    )
                    .join("")

            }

        </div>
    `;

}


function addInsight(
    collection,
    label,
    value,
    type
) {

    if (
        value === null ||
        value === undefined ||
        value === "" ||
        !Number.isFinite(
            Number(value)
        )
    ) {

        return;

    }

    collection.push({

        label,

        value:
            formatByType(
                value,
                type
            )

    });

}


// ============================================================
// RESET AI
// ============================================================

function resetAI() {

    aiRequestInProgress =
        false;

    hideAIInsights();

    if (aiAnswer) {

        aiAnswer.innerHTML =
            "";

        aiAnswer.style.display =
            "block";

    }

    if (aiSentimentText) {

        aiSentimentText.innerHTML =
            "";

    }

    if (aiReasons) {

        aiReasons.innerHTML =
            "";

    }

    if (aiBarChart) {

        aiBarChart.destroy();

        aiBarChart =
            null;

    }

    if (aiPieChart) {

        aiPieChart.destroy();

        aiPieChart =
            null;

    }

    if (askAiBtn) {

        prepareAskAIButton();

        askAiBtn.style.display =
            "none";

    }

}
// ============================================================
// HIDE AI INSIGHTS
// ============================================================

function hideAIInsights() {

    const panel =
        document.getElementById(
            "aiInsights"
        );

    if (panel) {

        panel.style.display =
            "none";

    }

}


// ============================================================
// AI ERROR
// ============================================================

function renderAIError(
    message
) {

    if (aiAnswer) {

        aiAnswer.innerHTML = `
            <div class="ai-answer-section">

                <h4>
                    AI Analysis
                </h4>

                <p>
                    ${escapeHtml(
                        message
                    )}
                </p>

            </div>
        `;

    }

    if (aiSentimentText) {

        aiSentimentText.innerHTML = `
            <div class="ai-limitations">

                AI assessment unavailable.

            </div>
        `;

    }

    if (aiReasons) {

        aiReasons.innerHTML =
            "";

    }

}


// ============================================================
// CHANGE CHART PERIOD
// ============================================================

async function changeChartPeriod() {

    if (!currentTicker) {

        return;

    }

    const period =
        periodSelect
            ? periodSelect.value
            : "5y";

    try {

        const response =
            await fetch(
                `http://127.0.0.1:8000/chart/${encodeURIComponent(currentTicker)}?period=${encodeURIComponent(period)}`
            );

        if (!response.ok) {

            throw new Error(
                "Unable to load chart."
            );

        }

        const result =
            await response.json();

        drawStockChart(
            result
        );

    }

    catch (error) {

        console.error(
            "Chart period error:",
            error
        );

        showMessage(
            "Unable to load the selected chart period."
        );

    }

}


// ============================================================
// DRAW MAIN STOCK CHART
// ============================================================

function drawStockChart(
    chartResult
) {

    if (
        !chartResult ||
        !chartResult.data ||
        !Array.isArray(
            chartResult.data
        )
    ) {

        console.error(
            "No chart data received."
        );

        return;

    }

    const chartData =
        chartResult.data;

    const labels =
        chartData.map(
            function (item) {

                return item.date;

            }
        );

    const prices =
        chartData.map(
            function (item) {

                return Number(
                    item.close
                );

            }
        );

    const canvas =
        document.getElementById(
            "stockChart"
        ) ||
        document.getElementById(
            "chart"
        );

    if (!canvas) {

        console.warn(
            "Chart canvas not found."
        );

        return;

    }

    if (
        typeof Chart === "undefined"
    ) {

        console.error(
            "Chart.js is not loaded."
        );

        showMessage(
            "Chart.js is not loaded in your HTML file."
        );

        return;

    }

    if (stockChart) {

        stockChart.destroy();

        stockChart =
            null;

    }

    const period =
        chartResult.period ||
        "5y";

    const periodLabel =
        getChartPeriodLabel(
            period
        );

    setText(
        "chartTitle",
        periodLabel
    );

    stockChart =
        new Chart(
            canvas,
            {

                type:
                    "line",

                data:
                    {

                        labels:
                            labels,

                        datasets:
                            [

                                {

                                    label:
                                        `${chartResult.ticker || currentTicker} - ${periodLabel}`,

                                    data:
                                        prices,

                                    borderWidth:
                                        2,

                                    pointRadius:
                                        0,

                                    tension:
                                        0.25,

                                    fill:
                                        true

                                }

                            ]

                    },

                options:
                    {

                        responsive:
                            true,

                        maintainAspectRatio:
                            false,

                        interaction:
                            {

                                intersect:
                                    false,

                                mode:
                                    "index"

                            },

                        plugins:
                            {

                                legend:
                                    {

                                        display:
                                            true

                                    },

                                tooltip:
                                    {

                                        callbacks:
                                            {

                                                label:
                                                    function (
                                                        context
                                                    ) {

                                                        return (
                                                            " ₹" +
                                                            Number(
                                                                context.raw
                                                            ).toFixed(
                                                                2
                                                            )
                                                        );

                                                    }

                                            }

                                    }

                            },

                        scales:
                            {

                                x:
                                    {

                                        ticks:
                                            {

                                                maxTicksLimit:
                                                    10

                                            }

                                    },

                                y:
                                    {

                                        ticks:
                                            {

                                                callback:
                                                    function (
                                                        value
                                                    ) {

                                                        return (
                                                            "₹" +
                                                            Number(
                                                                value
                                                            ).toFixed(
                                                                2
                                                            )
                                                        );

                                                    }

                                            }

                                    }

                            }

                    }

            }

        );

}


// ============================================================
// CHART PERIOD LABEL
// ============================================================

function getChartPeriodLabel(
    period
) {

    switch (
        String(
            period
        ).toLowerCase()
    ) {

        case "6mo":

            return "6 Month Price History";

        case "1y":

            return "1 Year Price History";

        case "2y":

            return "2 Year Price History";

        case "3y":

            return "3 Year Price History";

        case "5y":

            return "5 Year Price History";

        default:

            return "Price History";

    }

}


// ============================================================
// SCROLL TO MAIN STOCK CHART
// ============================================================

function scrollToChart() {

    const chartCanvas =
        document.getElementById(
            "stockChart"
        ) ||
        document.getElementById(
            "chart"
        );

    if (!chartCanvas) {

        return;

    }

    chartCanvas.scrollIntoView({

        behavior:
            "smooth",

        block:
            "center"

    });

}


// ============================================================
// HELPER - SET TEXT
// ============================================================

function setText(
    id,
    value
) {

    const element =
        document.getElementById(
            id
        );

    if (element) {

        element.textContent =
            value;

    }

}


// ============================================================
// HELPER - CONVERT TO NUMBER
// ============================================================

function toNumber(
    value
) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        return NaN;

    }

    const number =
        Number(
            value
        );

    return Number.isFinite(
        number
    )
        ? number
        : NaN;

}


// ============================================================
// HELPER - PRICE FORMAT
// ============================================================

function formatPrice(
    value
) {

    const number =
        toNumber(
            value
        );

    if (
        !Number.isFinite(
            number
        )
    ) {

        return "N/A";

    }

    return (
        `₹${number.toFixed(2)}`
    );

}


// ============================================================
// HELPER - PERCENTAGE FORMAT
// ============================================================

function formatPercentage(
    value
) {

    const number =
        toNumber(
            value
        );

    if (
        !Number.isFinite(
            number
        )
    ) {

        return "N/A";

    }

    return (
        `${number.toFixed(2)}%`
    );

}


// ============================================================
// HELPER - LARGE NUMBER FORMAT
// ============================================================

function formatNumber(
    value
) {

    const number =
        toNumber(
            value
        );

    if (
        !Number.isFinite(
            number
        )
    ) {

        return "N/A";

    }

    if (
        number >= 1e12
    ) {

        return (
            `₹${(
                number / 1e12
            ).toFixed(2)}T`
        );

    }

    if (
        number >= 1e9
    ) {

        return (
            `₹${(
                number / 1e9
            ).toFixed(2)}B`
        );

    }

    if (
        number >= 1e6
    ) {

        return (
            `₹${(
                number / 1e6
            ).toFixed(2)}M`
        );

    }

    if (
        number >= 1e3
    ) {

        return (
            `₹${(
                number / 1e3
            ).toFixed(2)}K`
        );

    }

    return (
        `₹${number.toFixed(2)}`
    );

}


// ============================================================
// HELPER - LARGE NUMBER DISPLAY
// ============================================================

function formatLargeNumber(
    value
) {

    const number =
        toNumber(
            value
        );

    if (
        !Number.isFinite(
            number
        )
    ) {

        return "Data unavailable";

    }

    if (
        Math.abs(number) >= 1e12
    ) {

        return (
            `₹${(
                number / 1e12
            ).toFixed(2)}T`
        );

    }

    if (
        Math.abs(number) >= 1e9
    ) {

        return (
            `₹${(
                number / 1e9
            ).toFixed(2)}B`
        );

    }

    if (
        Math.abs(number) >= 1e6
    ) {

        return (
            `₹${(
                number / 1e6
            ).toFixed(2)}M`
        );

    }

    if (
        Math.abs(number) >= 1e3
    ) {

        return (
            `₹${(
                number / 1e3
            ).toFixed(2)}K`
        );

    }

    return (
        `₹${number.toLocaleString(
            "en-IN",
            {
                maximumFractionDigits:
                    2
            }
        )}`
    );

}


// ============================================================
// HELPER - COMPACT CHART CURRENCY
// ============================================================

function formatCompactCurrency(
    value
) {

    const number =
        toNumber(
            value
        );

    if (
        !Number.isFinite(
            number
        )
    ) {

        return "";

    }

    if (
        Math.abs(number) >= 1e12
    ) {

        return (
            `₹${(
                number / 1e12
            ).toFixed(1)}T`
        );

    }

    if (
        Math.abs(number) >= 1e9
    ) {

        return (
            `₹${(
                number / 1e9
            ).toFixed(1)}B`
        );

    }

    if (
        Math.abs(number) >= 1e6
    ) {

        return (
            `₹${(
                number / 1e6
            ).toFixed(1)}M`
        );

    }

    if (
        Math.abs(number) >= 1e3
    ) {

        return (
            `₹${(
                number / 1e3
            ).toFixed(1)}K`
        );

    }

    return (
        `₹${number.toFixed(0)}`
    );

}


// ============================================================
// HELPER - FORMAT BY TYPE
// ============================================================

function formatByType(
    value,
    type
) {

    if (
        type === "price"
    ) {

        return formatPrice(
            value
        );

    }

    if (
        type === "percent"
    ) {

        return formatPercentage(
            value
        );

    }

    return formatLargeNumber(
        value
    );

}


// ============================================================
// SHOW MESSAGE BELOW SEARCH
// ============================================================

function showMessage(
    message
) {

    let messageElement =
        document.getElementById(
            "stockMessage"
        );

    if (!messageElement) {

        messageElement =
            document.createElement(
                "div"
            );

        messageElement.id =
            "stockMessage";

        const searchBox =
            document.querySelector(
                ".search-box"
            );

        if (searchBox) {

            searchBox.insertAdjacentElement(
                "afterend",
                messageElement
            );

        }

    }

    if (!messageElement) {

        return;

    }

    messageElement.textContent =
        message;

    messageElement.style.display =
        "block";

    messageElement.style.width =
        "100%";

    messageElement.style.textAlign =
        "center";

    messageElement.style.color =
        "#ffffff";

    messageElement.style.fontWeight =
        "bold";

    messageElement.style.fontSize =
        "16px";

    messageElement.style.background =
        "transparent";

    messageElement.style.border =
        "none";

    messageElement.style.boxShadow =
        "none";

    messageElement.style.padding =
        "0";

    messageElement.style.marginTop =
        "15px";

    messageElement.style.marginBottom =
        "15px";

    clearTimeout(
        window.stockMessageTimer
    );

    window.stockMessageTimer =
        setTimeout(
            function () {

                hideMessage();

            },
            5000
        );

}


// ============================================================
// HIDE MESSAGE
// ============================================================

function hideMessage() {

    const messageElement =
        document.getElementById(
            "stockMessage"
        );

    if (messageElement) {

        messageElement.style.display =
            "none";

        messageElement.textContent =
            "";

    }

    if (
        window.stockMessageTimer
    ) {

        clearTimeout(
            window.stockMessageTimer
        );

    }

}


// ============================================================
// CLEAR STOCK DETAILS
// ============================================================

function clearStockDetails() {

    setText(
        "companyName",
        ""
    );

    setText(
        "tickerName",
        ""
    );

    setText(
        "currentPrice",
        ""
    );

    setText(
        "fiveYearReturn",
        ""
    );

    setText(
        "volatility",
        ""
    );

    setText(
        "drawdown",
        ""
    );

    setText(
        "revenue",
        ""
    );

    setText(
        "netIncome",
        ""
    );

    setText(
        "ebitda",
        ""
    );

    setText(
        "eps",
        ""
    );

    setText(
        "revenueGrowth",
        ""
    );

    setText(
        "profitGrowth",
        ""
    );

    setText(
        "epsGrowth",
        ""
    );

    setText(
        "profitMargin",
        ""
    );

    setText(
        "ebitdaMargin",
        ""
    );

}


// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHtml(
    value
) {

    return String(
        value
    )

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}
// ============================================================
// FORMAT AI READABLE TEXT
// ============================================================

function formatAIReadableText(
    value
) {

    let text =
        String(
            value
        );


    // --------------------------------------------------------
    // REMOVE MARKDOWN BOLD
    // --------------------------------------------------------

    text =
        text.replace(
            /\*\*(.*?)\*\*/g,
            "$1"
        );


    // --------------------------------------------------------
    // REMOVE MARKDOWN HEADINGS
    // --------------------------------------------------------

    text =
        text.replace(
            /^#{1,4}\s*/gm,
            ""
        );


    // --------------------------------------------------------
    // FORMAT PERCENTAGES
    // Example:
    // -38.1837462%  →  -38.18%
    // --------------------------------------------------------

    text =
        text.replace(
            /(-?\d+\.\d{3,})%/g,
            function (
                match,
                number
            ) {

                const parsed =
                    Number(
                        number
                    );


                if (
                    !Number.isFinite(
                        parsed
                    )
                ) {

                    return match;

                }


                return (
                    parsed.toFixed(2) +
                    "%"
                );

            }
        );


    // --------------------------------------------------------
    // FORMAT LARGE FINANCIAL VALUES
    //
    // Example:
    // 2670210000000 → ₹2.67T
    // 492100000000  → ₹492.10B
    //
    // Only format numbers that look like large
    // financial values.
    // --------------------------------------------------------

    text =
        text.replace(
            /(?<![\d.])(\d{9,})(?![\d.])/g,
            function (
                match
            ) {

                const number =
                    Number(
                        match
                    );


                if (
                    !Number.isFinite(
                        number
                    )
                ) {

                    return match;

                }


                if (
                    number >=
                    1e12
                ) {

                    return (
                        "₹" +
                        (
                            number /
                            1e12
                        ).toFixed(2) +
                        "T"
                    );

                }


                if (
                    number >=
                    1e9
                ) {

                    return (
                        "₹" +
                        (
                            number /
                            1e9
                        ).toFixed(2) +
                        "B"
                    );

                }


                if (
                    number >=
                    1e6
                ) {

                    return (
                        "₹" +
                        (
                            number /
                            1e6
                        ).toFixed(2) +
                        "M"
                    );

                }


                return (
                    "₹" +
                    number.toLocaleString(
                        "en-IN"
                    )
                );

            }
        );


    // --------------------------------------------------------
    // FORMAT PRICE VALUES SUCH AS:
    // Current Price: 2270
    //
    // This intentionally avoids changing percentages
    // and already-formatted currency values.
    // --------------------------------------------------------

    text =
        text.replace(
            /(Current Price\s*:\s*)(\d+(?:\.\d+)?)(?![%\d])/gi,
            function (
                match,
                label,
                number
            ) {

                const parsed =
                    Number(
                        number
                    );


                if (
                    !Number.isFinite(
                        parsed
                    )
                ) {

                    return match;

                }


                return (
                    label +
                    "₹" +
                    parsed.toLocaleString(
                        "en-IN",
                        {
                            minimumFractionDigits:
                                2,

                            maximumFractionDigits:
                                2
                        }
                    )
                );

            }
        );


    // --------------------------------------------------------
    // SAFELY ESCAPE HTML
    // --------------------------------------------------------

    return escapeHtml(
        text
    )
        .replace(
            /\n/g,
            "<br>"
        );

}
// ============================================================
// CLEAN MARKDOWN FORMATTING
// ============================================================

function cleanMarkdownFormatting(
    value
) {

    return String(
        value
    )
        .replace(
            /^#{1,4}\s*/,
            ""
        )
        .replace(
            /\*\*/g,
            ""
        )
        .replace(
            /__/g,
            ""
        )
        .trim();

}


// ============================================================
// NORMALIZE AI SECTION TITLE
// ============================================================

function normalizeSectionTitle(
    title
) {

    return String(
        title
    )
        .replace(
            /\*\*/g,
            ""
        )
        .replace(
            /^#+\s*/,
            ""
        )
        .replace(
            /\s+/g,
            " "
        )
        .trim()
        .toLowerCase();

}