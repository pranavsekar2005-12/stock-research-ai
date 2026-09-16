import yfinance as yf
import matplotlib.pyplot as plt

# ============================================================
# COMPANY SETTINGS
# ============================================================

# ============================================================
# COMPANY SELECTION
# ============================================================

company_input = input("Enter company ticker (example: TCS, INFY, RELIANCE): ").strip().upper()

ticker = company_input + ".NS"

company_name = company_input
# Create company object
company = yf.Ticker(ticker)


# ============================================================
# 1. GET 5 YEARS OF STOCK DATA
# ============================================================

data = company.history(period="5y")


# ============================================================
# 2. BASIC STOCK PERFORMANCE
# ============================================================

start_price = data["Close"].iloc[0]
end_price = data["Close"].iloc[-1]

total_return = ((end_price - start_price) / start_price) * 100

highest_price = data["Close"].max()
lowest_price = data["Close"].min()
average_price = data["Close"].mean()


# ============================================================
# 3. DAILY RETURNS
# ============================================================

data["Daily Return"] = data["Close"].pct_change()

# Annualized volatility
volatility = data["Daily Return"].std() * (252 ** 0.5) * 100


# ============================================================
# 4. MAXIMUM DRAWDOWN
# ============================================================

data["Peak"] = data["Close"].cummax()

data["Drawdown"] = (
    (data["Close"] - data["Peak"]) / data["Peak"]
)

max_drawdown = data["Drawdown"].min() * 100


# ============================================================
# 5. DISPLAY STOCK ANALYSIS
# ============================================================

print()
print(f"===== {company_name.upper()} STOCK ANALYSIS =====")

print(f"Starting Price : ₹{start_price:.2f}")
print(f"Current Price  : ₹{end_price:.2f}")
print(f"5-Year Return  : {total_return:.2f}%")

print(f"Highest Price  : ₹{highest_price:.2f}")
print(f"Lowest Price   : ₹{lowest_price:.2f}")
print(f"Average Price  : ₹{average_price:.2f}")

print(f"Volatility     : {volatility:.2f}%")
print(f"Max Drawdown   : {max_drawdown:.2f}%")


# ============================================================
# 6. YEAR-BY-YEAR PERFORMANCE
# ============================================================

data["Year"] = data.index.year

yearly_data = data.groupby("Year")["Close"].agg(
    Start="first",
    End="last",
    High="max",
    Low="min"
)

yearly_data["Return %"] = (
    (yearly_data["End"] - yearly_data["Start"])
    / yearly_data["Start"]
) * 100

print()
print("===== YEARLY PERFORMANCE =====")
print(yearly_data.round(2))


# ============================================================
# 7. FUNDAMENTAL ANALYSIS
# ============================================================

financials = company.financials

# Select important financial metrics
fundamental_data = financials.loc[
    [
        "Total Revenue",
        "Net Income",
        "EBITDA",
        "Basic EPS"
    ]
]

print()
print(f"===== {company_name.upper()} FUNDAMENTAL ANALYSIS =====")
print(fundamental_data)


# ============================================================
# 8. EXTRACT FINANCIAL METRICS
# ============================================================

revenue = financials.loc["Total Revenue"]
net_profit = financials.loc["Net Income"]
ebitda = financials.loc["EBITDA"]
eps = financials.loc["Basic EPS"]


# ============================================================
# 9. GROWTH CALCULATIONS
# ============================================================

revenue_growth = revenue.pct_change(periods=-1) * 100

profit_growth = net_profit.pct_change(periods=-1) * 100

eps_growth = eps.pct_change(periods=-1) * 100


# ============================================================
# 10. PROFITABILITY MARGINS
# ============================================================

profit_margin = (net_profit / revenue) * 100

ebitda_margin = (ebitda / revenue) * 100


# ============================================================
# 11. DISPLAY GROWTH & MARGINS
# ============================================================

print()
print(f"===== {company_name.upper()} GROWTH & MARGINS =====")

print()
print("Revenue Growth (%):")
print(revenue_growth.round(2))

print()
print("Profit Growth (%):")
print(profit_growth.round(2))

print()
print("EPS Growth (%):")
print(eps_growth.round(2))

print()
print("Profit Margin (%):")
print(profit_margin.round(2))

print()
print("EBITDA Margin (%):")
print(ebitda_margin.round(2))


# ============================================================
# 12. STOCK PRICE GRAPH
# ============================================================

plt.figure(figsize=(12, 6))

plt.plot(
    data.index,
    data["Close"],
    label=f"{company_name} Close Price"
)

plt.title(
    f"{company_name} - 5 Year Stock Performance"
)

plt.xlabel("Date")
plt.ylabel("Price (₹)")

plt.legend()
plt.grid(True)

plt.tight_layout()

plt.show()