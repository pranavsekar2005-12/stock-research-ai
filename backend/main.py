from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import yfinance as yf
import numpy as np
import difflib
import re
import os
import json
import time

from dotenv import load_dotenv
from google import genai
from google.genai import types


# ============================================================
# GEMINI / ENVIRONMENT CONFIGURATION
# ============================================================

load_dotenv()

GEMINI_API_KEY = os.getenv(
    "GEMINI_API_KEY"
)

gemini_client = (
    genai.Client(
        api_key=GEMINI_API_KEY
    )
    if GEMINI_API_KEY
    else None
)

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.6-flash"
)


# ============================================================
# FASTAPI APP
# ============================================================

app = FastAPI(
    title="Eridani AI Stock Research API"
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# COMPANY DATABASE
# ============================================================

COMPANY_ALIASES = {

    "tcs": "TCS.NS",
    "tata consultancy services": "TCS.NS",
    "tata consultancy": "TCS.NS",
    "tcs limited": "TCS.NS",
    "tata consultancy services limited": "TCS.NS",

    "infosys": "INFY.NS",
    "infosys ltd": "INFY.NS",
    "infosys limited": "INFY.NS",
    "infoses": "INFY.NS",

    "reliance": "RELIANCE.NS",
    "reliance industries": "RELIANCE.NS",
    "reliance industries limited": "RELIANCE.NS",

    "hdfc": "HDFCBANK.NS",
    "hdfc bank": "HDFCBANK.NS",
    "hdfc bank limited": "HDFCBANK.NS",

    "icici": "ICICIBANK.NS",
    "icici bank": "ICICIBANK.NS",
    "icici bank limited": "ICICIBANK.NS",

    "sbi": "SBIN.NS",
    "state bank of india": "SBIN.NS",

    "wipro": "WIPRO.NS",
    "wipro limited": "WIPRO.NS",

    "hcl": "HCLTECH.NS",
    "hcl technologies": "HCLTECH.NS",
    "hcl technologies limited": "HCLTECH.NS",

    "itc": "ITC.NS",
    "itc limited": "ITC.NS",

    "bharti airtel": "BHARTIARTL.NS",
    "airtel": "BHARTIARTL.NS",

    "asian paints": "ASIANPAINT.NS",

    "maruti": "MARUTI.NS",
    "maruti suzuki": "MARUTI.NS",

    "larsen toubro": "LT.NS",
    "l&t": "LT.NS",
}


# ============================================================
# NORMALIZE USER INPUT
# ============================================================

def normalize_text(text):

    text = str(text).lower().strip()

    text = text.replace(".", "")
    text = text.replace("-", " ")
    text = text.replace("_", " ")

    text = re.sub(
        r"\s+",
        " ",
        text
    )

    return text


# ============================================================
# FIND COMPANY / TICKER
# ============================================================

def resolve_ticker(user_input):

    cleaned = normalize_text(
        user_input
    )

    # --------------------------------------------------------
    # DIRECT ALIAS
    # --------------------------------------------------------

    if cleaned in COMPANY_ALIASES:

        return COMPANY_ALIASES[
            cleaned
        ]

    # --------------------------------------------------------
    # DIRECT NSE TICKER
    # --------------------------------------------------------

    upper_input = (
        str(user_input)
        .strip()
        .upper()
    )

    if upper_input.endswith(".NS"):

        return upper_input

    # --------------------------------------------------------
    # COMPACT COMPARISON
    # --------------------------------------------------------

    compact_input = (
        cleaned
        .replace(" ", "")
    )

    for alias, ticker in COMPANY_ALIASES.items():

        alias_compact = (
            alias
            .replace(" ", "")
        )

        if compact_input == alias_compact:

            return ticker

    # --------------------------------------------------------
    # FUZZY MATCHING
    # --------------------------------------------------------

    aliases = list(
        COMPANY_ALIASES.keys()
    )

    matches = difflib.get_close_matches(
        cleaned,
        aliases,
        n=1,
        cutoff=0.70
    )

    if matches:

        return COMPANY_ALIASES[
            matches[0]
        ]

    # --------------------------------------------------------
    # FUZZY MATCHING WITHOUT SPACES
    # --------------------------------------------------------

    compact_aliases = {

        alias.replace(" ", ""):
        ticker

        for alias, ticker
        in COMPANY_ALIASES.items()

    }

    compact_matches = difflib.get_close_matches(

        compact_input,

        list(
            compact_aliases.keys()
        ),

        n=1,

        cutoff=0.70

    )

    if compact_matches:

        return compact_aliases[
            compact_matches[0]
        ]

    return None


# ============================================================
# GET LATEST AVAILABLE PRICE
# ============================================================

def get_latest_price(ticker):

    stock = yf.Ticker(
        ticker
    )

    # --------------------------------------------------------
    # METHOD 1: FAST INFO
    # --------------------------------------------------------

    try:

        fast_info = stock.fast_info

        last_price = fast_info.get(
            "last_price"
        )

        if (
            last_price is not None
            and np.isfinite(
                float(last_price)
            )
        ):

            return float(
                last_price
            )

    except Exception as error:

        print(
            "Fast price unavailable:",
            error
        )

    # --------------------------------------------------------
    # METHOD 2: HISTORICAL FALLBACK
    # --------------------------------------------------------

    try:

        recent_data = stock.history(
            period="5d",
            auto_adjust=False
        )

        if (
            recent_data is not None
            and not recent_data.empty
            and "Close" in recent_data.columns
        ):

            close_prices = (
                recent_data["Close"]
                .dropna()
            )

            if not close_prices.empty:

                return float(
                    close_prices.iloc[-1]
                )

    except Exception as error:

        print(
            "Historical price fallback failed:",
            error
        )

    return None


# ============================================================
# EVIDENCE-BASED STOCK ASSESSMENT
# ============================================================

def calculate_assessment(
    five_year_return,
    volatility,
    max_drawdown,
    growth
):

    positive_signals = 0
    negative_signals = 0
    available_metrics = 0

    reasons = []

    # --------------------------------------------------------
    # 5-YEAR RETURN
    # --------------------------------------------------------

    if five_year_return is not None:

        available_metrics += 1

        if five_year_return > 10:

            positive_signals += 1

            reasons.append(
                "The 5-year return is positive."
            )

        elif five_year_return < 0:

            negative_signals += 1

            reasons.append(
                "The 5-year return is negative."
            )

        else:

            reasons.append(
                "The 5-year return is positive but relatively modest."
            )

    # --------------------------------------------------------
    # REVENUE GROWTH
    # --------------------------------------------------------

    revenue_growth = growth.get(
        "revenue_growth"
    )

    if revenue_growth is not None:

        available_metrics += 1

        if revenue_growth > 0:

            positive_signals += 1

            reasons.append(
                "Revenue growth is positive."
            )

        elif revenue_growth < 0:

            negative_signals += 1

            reasons.append(
                "Revenue growth is negative."
            )

    # --------------------------------------------------------
    # PROFIT GROWTH
    # --------------------------------------------------------

    profit_growth = growth.get(
        "profit_growth"
    )

    if profit_growth is not None:

        available_metrics += 1

        if profit_growth > 0:

            positive_signals += 1

            reasons.append(
                "Profit growth is positive."
            )

        elif profit_growth < 0:

            negative_signals += 1

            reasons.append(
                "Profit growth is negative."
            )

    # --------------------------------------------------------
    # PROFIT MARGIN
    # --------------------------------------------------------

    profit_margin = growth.get(
        "profit_margin"
    )

    if profit_margin is not None:

        available_metrics += 1

        if profit_margin > 10:

            positive_signals += 1

            reasons.append(
                "Profit margin is above 10%."
            )

        elif profit_margin < 0:

            negative_signals += 1

            reasons.append(
                "Profit margin is negative."
            )

    # --------------------------------------------------------
    # EBITDA MARGIN
    # --------------------------------------------------------

    ebitda_margin = growth.get(
        "ebitda_margin"
    )

    if ebitda_margin is not None:

        available_metrics += 1

        if ebitda_margin > 10:

            positive_signals += 1

            reasons.append(
                "EBITDA margin is above 10%."
            )

        elif ebitda_margin < 0:

            negative_signals += 1

            reasons.append(
                "EBITDA margin is negative."
            )

    # --------------------------------------------------------
    # VOLATILITY
    # --------------------------------------------------------

    if volatility is not None:

        available_metrics += 1

        if volatility < 25:

            positive_signals += 1

            reasons.append(
                "Historical volatility is below 25%."
            )

        elif volatility > 40:

            negative_signals += 1

            reasons.append(
                "Historical volatility is above 40%."
            )

    # --------------------------------------------------------
    # MAX DRAWDOWN
    # --------------------------------------------------------

    if max_drawdown is not None:

        available_metrics += 1

        if max_drawdown > -30:

            positive_signals += 1

            reasons.append(
                "Maximum historical drawdown is above -30%."
            )

        elif max_drawdown < -50:

            negative_signals += 1

            reasons.append(
                "Maximum historical drawdown is below -50%."
            )

    # --------------------------------------------------------
    # INSUFFICIENT DATA
    # --------------------------------------------------------

    if available_metrics < 3:

        return {

            "label": "Insufficient Data",

            "score": None,

            "positive_signals":
                positive_signals,

            "negative_signals":
                negative_signals,

            "available_metrics":
                available_metrics,

            "reasons":
                reasons

        }

    # --------------------------------------------------------
    # SCORE
    # --------------------------------------------------------

    score = (
        positive_signals
        - negative_signals
    )

    # --------------------------------------------------------
    # FINAL ASSESSMENT
    # --------------------------------------------------------

    if score >= 2:

        label = "Bullish"

    elif score <= -2:

        label = "Bearish"

    else:

        label = "Neutral"

    return {

        "label": label,

        "score": score,

        "positive_signals":
            positive_signals,

        "negative_signals":
            negative_signals,

        "available_metrics":
            available_metrics,

        "reasons":
            reasons

    }


# ============================================================
# ANALYZE STOCK
# ============================================================

@app.get(
    "/analyze/{user_input}"
)
def analyze_stock(user_input: str):

    ticker = resolve_ticker(
        user_input
    )

    # --------------------------------------------------------
    # COMPANY NOT FOUND
    # --------------------------------------------------------

    if not ticker:

        raise HTTPException(
            status_code=404,
            detail="No matching company found."
        )

    company = yf.Ticker(
        ticker
    )

    # --------------------------------------------------------
    # GET 5 YEAR DATA
    # --------------------------------------------------------

    try:

        data = company.history(
            period="5y",
            auto_adjust=False
        )

    except Exception as error:

        print(
            "History error:",
            error
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve stock data."
        )

    if (
        data is None
        or data.empty
    ):

        raise HTTPException(
            status_code=404,
            detail="No stock data found."
        )

    # --------------------------------------------------------
    # CLOSE DATA
    # --------------------------------------------------------

    close = (
        data["Close"]
        .dropna()
    )

    if close.empty:

        raise HTTPException(
            status_code=404,
            detail="No closing price data found."
        )

    # ========================================================
    # CURRENT PRICE
    # ========================================================

    latest_price = get_latest_price(
        ticker
    )

    if latest_price is None:

        latest_price = float(
            close.iloc[-1]
        )

    # ========================================================
    # FIVE YEAR RETURN
    # ========================================================

    first_price = float(
        close.iloc[0]
    )

    last_close = float(
        close.iloc[-1]
    )

    if first_price != 0:

        five_year_return = (
            (
                last_close /
                first_price
            ) - 1
        ) * 100

    else:

        five_year_return = None

    # ========================================================
    # VOLATILITY
    # ========================================================

    daily_returns = (
        close
        .pct_change()
        .dropna()
    )

    if not daily_returns.empty:

        volatility = (
            daily_returns.std()
            * np.sqrt(252)
            * 100
        )

    else:

        volatility = None

    # ========================================================
    # MAX DRAWDOWN
    # ========================================================

    running_max = (
        close
        .cummax()
    )

    drawdown_series = (
        close /
        running_max
    ) - 1

    max_drawdown = (
        drawdown_series.min()
        * 100
    )

    # ========================================================
    # FINANCIAL DATA
    # ========================================================

    financials = {}

    try:

        income_statement = (
            company.income_stmt
        )

        if (
            income_statement is not None
            and not income_statement.empty
        ):

            revenue = (
                income_statement
                .loc["Total Revenue"]
                .iloc[0]
                if "Total Revenue"
                in income_statement.index
                else None
            )

            net_income = (
                income_statement
                .loc["Net Income"]
                .iloc[0]
                if "Net Income"
                in income_statement.index
                else None
            )

            ebitda = (
                income_statement
                .loc["EBITDA"]
                .iloc[0]
                if "EBITDA"
                in income_statement.index
                else None
            )

            financials = {

                "revenue":
                    safe_number(
                        revenue
                    ),

                "net_income":
                    safe_number(
                        net_income
                    ),

                "ebitda":
                    safe_number(
                        ebitda
                    )

            }

    except Exception as error:

        print(
            "Financial data error:",
            error
        )

    # ========================================================
    # EPS
    # ========================================================

    try:

        info = company.info

        eps = info.get(
            "trailingEps"
        )

        financials["eps"] = (
            safe_number(eps)
        )

    except Exception as error:

        print(
            "EPS error:",
            error
        )

        financials["eps"] = None

    # ========================================================
    # GROWTH
    # ========================================================

    growth = {

        "revenue_growth": None,

        "profit_growth": None,

        "eps_growth": None,

        "profit_margin": None,

        "ebitda_margin": None

    }

    try:

        income_statement = (
            company.income_stmt
        )

        if (
            income_statement is not None
            and not income_statement.empty
        ):

            # ------------------------------------------------
            # REVENUE GROWTH
            # ------------------------------------------------

            if (
                "Total Revenue"
                in income_statement.index
                and len(
                    income_statement.columns
                ) >= 2
            ):

                revenues = (
                    income_statement
                    .loc[
                        "Total Revenue"
                    ]
                    .dropna()
                )

                if len(revenues) >= 2:

                    current_revenue = float(
                        revenues.iloc[0]
                    )

                    previous_revenue = float(
                        revenues.iloc[1]
                    )

                    if previous_revenue != 0:

                        growth[
                            "revenue_growth"
                        ] = (
                            (
                                current_revenue /
                                previous_revenue
                            ) - 1
                        ) * 100

            # ------------------------------------------------
            # PROFIT GROWTH
            # ------------------------------------------------

            if (
                "Net Income"
                in income_statement.index
                and len(
                    income_statement.columns
                ) >= 2
            ):

                profits = (
                    income_statement
                    .loc[
                        "Net Income"
                    ]
                    .dropna()
                )

                if len(profits) >= 2:

                    current_profit = float(
                        profits.iloc[0]
                    )

                    previous_profit = float(
                        profits.iloc[1]
                    )

                    if previous_profit != 0:

                        growth[
                            "profit_growth"
                        ] = (
                            (
                                current_profit /
                                previous_profit
                            ) - 1
                        ) * 100

            # ------------------------------------------------
            # PROFIT MARGIN
            # ------------------------------------------------

            if (
                financials.get(
                    "revenue"
                ) is not None
                and financials.get(
                    "net_income"
                ) is not None
            ):

                revenue_value = float(
                    financials[
                        "revenue"
                    ]
                )

                net_income_value = float(
                    financials[
                        "net_income"
                    ]
                )

                if revenue_value != 0:

                    growth[
                        "profit_margin"
                    ] = (
                        net_income_value /
                        revenue_value
                    ) * 100

            # ------------------------------------------------
            # EBITDA MARGIN
            # ------------------------------------------------

            if (
                financials.get(
                    "revenue"
                ) is not None
                and financials.get(
                    "ebitda"
                ) is not None
            ):

                revenue_value = float(
                    financials[
                        "revenue"
                    ]
                )

                ebitda_value = float(
                    financials[
                        "ebitda"
                    ]
                )

                if revenue_value != 0:

                    growth[
                        "ebitda_margin"
                    ] = (
                        ebitda_value /
                        revenue_value
                    ) * 100

    except Exception as error:

        print(
            "Growth calculation error:",
            error
        )

    # ========================================================
    # ASSESSMENT
    # ========================================================

    assessment = calculate_assessment(

        five_year_return=
            safe_number(
                five_year_return
            ),

        volatility=
            safe_number(
                volatility
            ),

        max_drawdown=
            safe_number(
                max_drawdown
            ),

        growth=
            growth

    )

    # ========================================================
    # RETURN RESULT
    # ========================================================

    return {

        "ticker":
            ticker,

        "current_price":
            safe_number(
                latest_price
            ),

        "five_year_return":
            safe_number(
                five_year_return
            ),

        "volatility":
            safe_number(
                volatility
            ),

        "max_drawdown":
            safe_number(
                max_drawdown
            ),

        "financials":
            financials,

        "growth":
            growth,

        "assessment":
            assessment

    }


# ============================================================
# AI REQUEST MODEL
# ============================================================

class AIRequest(BaseModel):

    company: str

    metrics: dict

    assessment: dict | None = None


# ============================================================
# ASK ERIDANI AI — GEMINI
# ============================================================

@app.post(
    "/ask-ai"
)
async def ask_ai(
    request: AIRequest
):

    # ========================================================
    # CHECK GEMINI CONFIGURATION
    # ========================================================

    if gemini_client is None:

        raise HTTPException(
            status_code=500,
            detail=(
                "Gemini API key is not configured. "
                "Check your .env file for GEMINI_API_KEY."
            )
        )

    # ========================================================
    # ACTUAL BACKEND DATA
    # ========================================================

    actual_data = {

        "company":
            request.company,

        "metrics":
            request.metrics,

        "assessment":
            request.assessment

    }

    try:

        data_text = json.dumps(

            actual_data,

            indent=2,

            ensure_ascii=False,

            allow_nan=False

        )

    except Exception as error:

        print(
            "Data serialization error:",
            error
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to prepare stock data for AI."
        )

    # ========================================================
    # STRICT ANTI-HALLUCINATION SYSTEM INSTRUCTION
    # ========================================================

    system_instruction = """
You are Eridani AI, an evidence-based stock research assistant.

Your ONLY factual source for this request is the JSON data supplied
by the Eridani AI backend.

STRICT RULES:

1. Use ONLY the supplied JSON data.
2. NEVER invent a number.
3. NEVER estimate a missing number.
4. NEVER assume a missing value.
5. NEVER use outside financial information.
6. NEVER introduce facts that are not present in the JSON.
7. If a value is null, missing, or unavailable, explicitly say:
   "Data unavailable."
8. When mentioning a number, use the supplied value.
9. Display percentages and decimal values to a maximum of 2 decimal places.
10. Never create a percentage that was not supplied.
11. Do not predict a future stock price.
12. Do not guarantee that the stock will rise or fall.
13. Do not claim that the stock is definitely a buy or sell.
14. If the backend assessment says "Insufficient Data",
    preserve that conclusion.
15. Clearly distinguish factual data from interpretation.
16. Do not use external knowledge about the company.
17. Keep the explanation understandable for a normal investor.

Never fill gaps with assumptions.
"""


    # ========================================================
    # USER PROMPT
    # ========================================================

    user_prompt = f"""
Analyze the following stock data for:

{request.company}

Write ONLY an AI Summary.

Rules:

1. Write exactly 3 complete sentences.
2. Keep the summary under 80 words.
3. Use ONLY the supplied backend data.
4. Never invent, estimate, or assume any value.
5. Do not use Markdown headings.
6. Do not create sections or lists.
7. Display percentages and decimal values to a maximum of 2 decimal places.
8. Never stop in the middle of a sentence.
9. Focus on:
   - 5-Year Return
   - Volatility
   - Maximum Drawdown
   - Revenue Growth
   - Profit Growth
   - Profit Margin
   - EBITDA Margin
10. Do not include raw Revenue, Net Income, EBITDA, or EPS values.
11. Do not give a buy or sell recommendation.
12. Return ONLY the summary text.

BACKEND DATA:

{data_text}
"""
    # ========================================================
    # CALL GEMINI WITH RETRIES
    # ========================================================

    max_attempts = 3
    answer = None

    for attempt in range(1, max_attempts + 1):

        try:

            response = gemini_client.models.generate_content(

                model=GEMINI_MODEL,

                contents=user_prompt,

                config=types.GenerateContentConfig(

                    system_instruction=
                        system_instruction,

                    temperature=0.1,

                    max_output_tokens=3000

                )

            )

            answer = (
                getattr(
                    response,
                    "text",
                    None
                )
                or ""
            ).strip()

            if answer:

                break

            print(
                f"Gemini attempt {attempt}/{max_attempts} "
                "returned an empty response."
            )

        except Exception as error:

            error_text = str(
                error
            )

            print(
                f"Gemini attempt {attempt}/{max_attempts} failed:",
                error_text
            )

            temporary_error = (
                "503" in error_text
                or "UNAVAILABLE" in error_text
                or "Service Unavailable" in error_text
                or "high demand" in error_text.lower()
            )

            if temporary_error and attempt < max_attempts:

                wait_seconds = 2 * attempt

                print(
                    f"Gemini temporarily unavailable. "
                    f"Retrying in {wait_seconds} seconds..."
                )

                time.sleep(
                    wait_seconds
                )

                continue

            raise
    # ========================================================
    # CHECK FINAL AI ANSWER
    # ========================================================

    if not answer:

        raise HTTPException(
            status_code=503,
            detail=(
                "Gemini returned no usable response."
            )
        )


    # ========================================================
    # RETURN FINAL AI RESPONSE
    # ========================================================

    return {

        "success":
            True,

        "company":
            request.company,

        "answer":
            answer,

        "assessment":
            request.assessment
    }
# ============================================================
# CHART ENDPOINT
# ============================================================

@app.get(
    "/chart/{user_input}"
)
def stock_chart(
    user_input: str,
    period: str = "5y"
):

    ticker = resolve_ticker(
        user_input
    )

    if not ticker:

        raise HTTPException(
            status_code=404,
            detail="No matching company found."
        )

    allowed_periods = {

        "6mo": "6mo",

        "1y": "1y",

        "2y": "2y",

        "3y": "3y",

        "5y": "5y"

    }

    period = period.lower()

    if period not in allowed_periods:

        period = "5y"

    try:

        company = yf.Ticker(
            ticker
        )

        data = company.history(
            period=allowed_periods[
                period
            ],
            auto_adjust=False
        )

    except Exception as error:

        print(
            "Chart error:",
            error
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve chart data."
        )

    if (
        data is None
        or data.empty
    ):

        raise HTTPException(
            status_code=404,
            detail="No chart data found."
        )

    chart_data = []

    for index, row in data.iterrows():

        try:

            close_price = float(
                row["Close"]
            )

            chart_data.append({

                "date":
                    index.strftime(
                        "%Y-%m-%d"
                    ),

                "close":
                    close_price

            })

        except Exception:

            continue

    return {

        "ticker":
            ticker,

        "period":
            period,

        "data":
            chart_data

    }


# ============================================================
# SAFE NUMBER
# ============================================================

def safe_number(value):

    try:

        if value is None:

            return None

        number = float(
            value
        )

        if not np.isfinite(
            number
        ):

            return None

        return number

    except Exception:

        return None


# ============================================================
# ROOT
# ============================================================

@app.get("/")
def root():

    return {

        "message":
            "Eridani AI Stock Research API",

        "status":
            "running",

        "ai_provider":
            "Gemini"

    }
