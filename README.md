# EatRight

A mobile app that works out how many calories you need each day and turns that into a 3-day meal plan from a catalog of 1,125 foods. It includes a machine learning study of whether a trained model can beat the standard calorie formula.

**[Watch the demo video](https://drive.google.com/file/d/15REw8aW26HD81JsSTKEIp5awOft0sdvx/view?usp=drive_link)**

## Screenshots

| Onboarding | Plan meals | Track progress |
|:---:|:---:|:---:|
| <img src="https://github.com/user-attachments/assets/cf26ecb4-ed16-4623-b3a9-7bba47c04bf9" width="200" alt="Welcome slide"> | <img src="https://github.com/user-attachments/assets/5f6f478a-d81c-481c-9504-c8e948fb9d80" width="200" alt="Meal planning slide"> | <img src="https://github.com/user-attachments/assets/467f6f26-f0ef-4f7a-ae8e-cc2c878b0c26" width="200" alt="Progress slide"> |
| **Body metrics** | **Lifestyle and diet** | **Weight goal** |
| <img src="https://github.com/user-attachments/assets/9b04882c-9f58-44f8-bf8d-f3337f849ef9" width="200" alt="Body metrics form"> | <img src="https://github.com/user-attachments/assets/316b2cc8-775b-4c38-9eda-57579bf01395" width="200" alt="Lifestyle and diet form"> | <img src="https://github.com/user-attachments/assets/9487d0fb-3d92-46cb-8ac0-1a9df007355f" width="200" alt="Weight goal form"> |
| **Meal plan** | **Meals by type** | **Day by day** |
| <img src="https://github.com/user-attachments/assets/137efd97-74d0-43c1-85bf-134e8f17c0dd" width="200" alt="Meal plan result"> | <img src="https://github.com/user-attachments/assets/a9d7f11d-f228-4648-a92c-e969efdfd51d" width="200" alt="Meal plan result, continued"> | <img src="https://github.com/user-attachments/assets/d7a541ee-b264-4715-826e-e6414c5cdeed" width="200" alt="Meal plan result, continued"> |

<details>
<summary>Profile screen</summary>

<img src="https://github.com/user-attachments/assets/0d4b57b3-843e-4629-bc4b-2d9802bd3b2f" width="200" alt="Profile screen with BMI, calorie target and macronutrient chart">

</details>

## Features

- **Daily calorie target** from age, gender, height, weight and activity level, adjusted for your weight goal
- **3-day meal plans** with breakfast, lunch, dinner and a snack for each day
- **Diet and taste** options: vegetarian, vegan, and a preference for local food
- **Allergy filter** for nine common allergens, and a **halal option** that leaves out pork and alcohol
- **Health overview** with BMI, daily calorie target and a macronutrient chart
- **Sign-in** with Google, GitHub or Apple

## Architecture

```mermaid
flowchart LR
    App["Mobile app<br/>Expo, React Native"]
    ML["ML API<br/>FastAPI, scikit-learn"]
    Profile["Profile API<br/>Express"]
    Clerk["Clerk<br/>authentication"]
    DB[("Supabase<br/>PostgreSQL")]

    App -->|sign in| Clerk
    App -->|"profile + session token"| Profile
    App -->|"body metrics + session token"| ML
    ML -->|verify token| Clerk
    Profile -->|verify token| Clerk
    Profile --> DB
```

| Part | Technology |
|---|---|
| Mobile app | Expo SDK 58, React Native, TypeScript, Expo Router, Reanimated |
| ML API | Python, FastAPI, scikit-learn, pandas |
| Profile API | Node.js, Express 5, Supabase |
| Authentication | Clerk |

## How a meal plan is made

1. The **Mifflin-St Jeor** formula estimates resting energy use, which is multiplied by a standard factor for the activity level.
2. The weight goal adds or removes 500 kcal, and the result is kept between 1,200 and 6,000 kcal.
3. The total is split: breakfast 22.7%, lunch 40.9%, dinner 27.3%, snack 9.1%.
4. For each meal, the API finds foods within 15% of that target (25% if nothing is closer) that fit the diet, allergies and halal choice, then picks one at random. Closer matches are more likely, so plans vary but stay on target.

A separate endpoint, `/recommend-meals`, uses **k-nearest neighbours** to find foods similar to a given one. The app does not use it yet.

## Why a formula and not the model

The first version predicted calories with a random forest trained on 1,018 people. [The evaluation notebook](services/ml-api/notebooks/calorie_model.ipynb) tests it on 680 people it had not seen:

| Method | Average error |
|---|---|
| Random forest | 340 kcal |
| Mifflin-St Jeor × activity | 374 kcal |

The model wins narrowly on that dataset, but the dataset's targets are inconsistent: people with identical details differ by 238 kcal on average. The model is also far from the formula for small, older and heavy people. The formula is easier to check and behaves sensibly for everyone the app accepts, so the app uses it.

## Run it locally

You need Node.js 22.13 or newer, Python 3.13, and free [Clerk](https://clerk.com) and [Supabase](https://supabase.com) accounts. In Clerk, turn on the Google, GitHub and Apple sign-in options you want to use.

Clone the repository, then use a separate terminal for each part.

### 1. ML API

```bash
cd services/ml-api
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then fill in the value
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Interactive API docs are then at <http://localhost:8000/docs>.

### 2. Profile API

Run [`supabase/schema.sql`](services/profile-api/supabase/schema.sql) in the Supabase SQL editor. Then:

```bash
cd services/profile-api
npm install
cp .env.example .env             # then fill in the values
npm start
```

### 3. Mobile app

```bash
npm install
cp .env.example .env             # then fill in the values
npx expo start
```

`.env.example` explains which API address to use for a simulator, an emulator or a physical phone.

## Host the APIs

[`render.yaml`](render.yaml) describes both APIs for [Render](https://render.com)'s free plan.

1. In Render, choose **New > Blueprint**, connect this repository, and enter the values it asks for.
2. When both services are live, open `/health` on each address. It should show `{"status":"ok"}`.
3. Put the two `https://` addresses in the mobile app's `.env` and restart Expo with `npx expo start -c`.

Later pushes to `main` deploy by themselves once CI passes. Free services sleep after 15 minutes without traffic, so the first request can take about a minute.

## API

| Method | Path | Purpose |
|---|---|---|
| `POST` | `:8000/predict-calories` | Daily calories, BMI and BMR |
| `POST` | `:8000/predict_and_recommend` | Calorie target and a one-day meal plan |
| `POST` | `:8000/recommend-meals` | Foods similar to a food or a set of macros |
| `GET` | `:5000/api/user-profile/me` | The signed-in user's profile |
| `PUT` | `:5000/api/user-profile/me` | Create or update that profile |

Every endpoint above needs a Clerk session token, and each user can make 60 requests a minute to each API. The user is always taken from that token, so nobody can read or change another person's profile.

## Tests

```bash
npm run lint && npm run typecheck              # mobile app
cd services/profile-api && npm test            # profile API
cd services/ml-api && pip install -r requirements-dev.txt && pytest
```

GitHub Actions runs all of these on every pull request.

## Project structure

```text
assets/                 Images and Lottie animations
src/
  app/                  Screens (Expo Router)
  components/           UI, grouped by screen
  contexts/             Shared profile and meal plan state
  services/             API clients
  constants/ hooks/ types/ utils/
services/
  ml-api/               FastAPI service, trained models and food data
  profile-api/          Express service and database schema
```

## Known limitations

- Calorie targets are estimates for healthy adults. They do not account for pregnancy, illness or body composition.
- The original training code is lost, and the training data is not included because its licence is not confirmed.
- The similar-foods model knows only the first 650 foods in the catalog. Meal plans use 950 of the 1,125: the rest are drinks, sauces or foods whose calories clearly contradict their macros.
- Diet labels were corrected by dish name, not by recipe, so they are not a guarantee.
- Allergen and pork/alcohol tags are also based on dish names. They lean towards caution, but hidden ingredients and cross-contamination are not covered. The halal option does not know how meat was slaughtered.
- `/recommend-meals` does not apply the allergy and halal filters.
- Rate limits are counted in memory, so they apply per running server and reset when it restarts.
- The Terms of Service and Privacy Policy on the sign-in screen are placeholders.

> EatRight is a portfolio project, not medical advice. Talk to a professional before changing your diet.
