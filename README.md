# Home Energy Assistant — Web Client

React 19 + TypeScript + Vite + Tailwind CSS v4 front end for the Home Energy Assistant. You enter six room and outdoor sensor readings, and the app estimates current appliance load, projects daily and monthly energy, and points out the best window to run heavy appliances.

- **Live demo:** https://energy-consumption-prediction-clien.vercel.app
- **Backend (FastAPI + model):** https://github.com/5haled-Wael/home-energy-backend

## What it does

The input is kitchen temperature and humidity (T1, RH_1), living room temperature and humidity (T2, RH_2), outdoor temperature and humidity (T_out, RH_out), plus the hour and weekday. The API returns:

- Current estimated load in watts, a load band (Baseline / Moderate / Spike) and where that load sits in the day
- Projected daily and monthly kWh, cost and CO2, using the optional tariff and grid-factor inputs
- A 24-hour outlook with the best and peak 3-hour windows and the saving from shifting a heavy cycle
- Shapley driver attribution: which conditions push the estimate up or down, in watts
- An optional meter check that compares a real meter reading with the expected range

Pages: **Dashboard** (current load, outlook chart, drivers), **Predict** (what-if simulator with the sensor sliders and result card), **Model Performance** (how the deployed pipeline is built).

## Dataset

Built on the [UCI Appliances Energy Prediction dataset](https://archive.ics.uci.edu/dataset/374/appliances+energy+prediction): 10-minute readings from a low-energy house, covering indoor temperature and humidity in several rooms, outdoor weather, and appliance energy use in Wh. The model deliberately uses only the six sensors this UI can collect, so every prediction comes from values a user can actually enter.

## Model and pipeline

- RandomForest regressor, 150 trees, max depth 8, fitted on `log1p` of the 10-minute appliance energy target.
- Predictions are mapped back with Duan smearing (factor ≈ 1.30), so the number shown is an expected value rather than a median.
- 12 engineered features: six temperature and humidity differences, kitchen humidity, sin/cos encodings of hour and weekday, and a weekend flag.
- Driver attribution is an exact 4-group Shapley calculation in watts against a median-condition baseline home.
- The trained bundle and the feature-engineering module live in the backend repo; this client only talks to the API.

## Run locally

```bash
npm install
npm run dev
```

Copy the example env file and point it at the backend:

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL of the FastAPI backend. Falls back to `https://5alid.pythonanywhere.com` when unset. |

Other scripts: `npm run build` (type-check plus production build), `npm run preview`, `npm run lint`.

## A note on the outlook

The 24-hour outlook holds the sensor readings constant and varies only the hour and weekday. Daily and monthly figures are therefore a projection under current conditions, not a weather or occupancy forecast.
