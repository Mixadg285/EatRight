"""EatRight ML API: calorie prediction and meal recommendations."""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .catalog import load_food_catalog, load_model
from .nutrition import (
    adjust_for_goal,
    bmi_category,
    compute_bmi,
    compute_bmr,
    predict_daily_calories,
)
from .recommender import Recommender, infer_meal_type
from .schemas import (
    CaloriesRequest,
    MealPlanResponse,
    MealRecommendationRequest,
    MealType,
    PredictionResponse,
    UserProfile,
)

app = FastAPI(title="EatRight Machine Learning API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

calorie_model = load_model("calorie_rf_model")
recommender = Recommender(
    foods=load_food_catalog(),
    scaler=load_model("food_scaler"),
    knn=load_model("meal_knn_model"),
)


@app.get("/health")
def health_check() -> dict:
    return {"status": "ok"}


@app.post("/predict-calories")
def predict_calories(request: CaloriesRequest) -> PredictionResponse:
    """Predict daily calories, along with BMI and BMR."""
    bmi = compute_bmi(request.weight_kg, request.height_cm)
    bmr = compute_bmr(request.age, request.gender, request.height_cm, request.weight_kg)
    return PredictionResponse(
        calories=predict_daily_calories(calorie_model, request),
        bmi=round(bmi, 2),
        bmi_category=bmi_category(bmi)[1],
        bmr=round(bmr, 2),
        activity_level=request.activity_level,
        dietary_preference=request.dietary_preference,
    )


@app.post("/predict_and_recommend")
def predict_and_recommend(user: UserProfile) -> MealPlanResponse:
    """Predict a daily calorie target and build a one-day meal plan for it."""
    calories = adjust_for_goal(predict_daily_calories(calorie_model, user), user.weight_goal)
    return MealPlanResponse(
        predicted_calories=calories,
        meal_plan=recommender.build_meal_plan(
            calories,
            user.dietary_preference,
            user.prefer_local_food,
            user.allergies,
            user.halal_only,
        ),
    )


@app.post("/recommend-meals")
def recommend_meals(request: MealRecommendationRequest) -> dict:
    """Find foods similar to a catalog food, or to a set of macros."""
    if request.food_name:
        food = recommender.find_food(request.food_name)
        if food is None:
            raise HTTPException(status_code=404, detail="Food name not found in catalog.")
        return {
            "predicted_meal_type": food["Meal_type"],
            "recommendations": recommender.similar_to_food(
                food, request.top_n, request.prefer_local_food
            ),
        }

    meal = request.meal_type
    if meal == MealType.general:
        meal = infer_meal_type(request.calories)
    return {
        "predicted_meal_type": meal.value,
        "recommendations": recommender.similar_to_macros(request, meal),
    }
