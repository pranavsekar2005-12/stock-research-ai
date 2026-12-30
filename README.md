# Eridani AI: stock research dashboard

Type the name of a major Indian company and see how its stock has performed, in plain words.

## What it does
- Shows up to five years of prices
- Works out return, volatility, maximum drawdown and growth
- Rates the stock bullish, neutral or bearish
- Writes a short AI summary using only the fetched figures

It does not give buy or sell advice.

## Built with
Python, FastAPI, yfinance, Google Gemini API, HTML, CSS and JavaScript

## Run it
1. Install the packages:
   `pip install fastapi uvicorn yfinance numpy python-dotenv google-genai`
2. Create a file called `.env` with your own key:
   `GEMINI_API_KEY=your_key_here`
3. Start the backend:
   `uvicorn backend.main:app --reload`
4. Open `frontend/index.html` in your browser.
