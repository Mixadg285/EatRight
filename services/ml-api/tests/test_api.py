import pytest
from fastapi.testclient import TestClient

from app.main import app, recommender
from app.nutrition import adjust_for_goal, bmi_category, compute_bmi, compute_bmr
from app.recommender import Recommender
from app.schemas import DietaryPreference, Gender, MealType, WeightGoal

client = TestClient(app)

PROFILE = {
    "age": 22,
    "gender": "male",
    "height_cm": 175,
    "weight_kg": 60,
    "activity_level": "moderate",
    "dietary_preference": "Normal",
}


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


def test_bmi_and_bmr():
    assert compute_bmi(60, 175) == pytest.approx(19.59, abs=0.01)
    assert compute_bmr(22, Gender.male, 175, 60) == pytest.approx(1607.11, abs=0.01)
    assert compute_bmr(22, Gender.female, 175, 60) == pytest.approx(1449.30, abs=0.01)


@pytest.mark.parametrize(
    "bmi, expected",
    [
        (18.4, (0, "Underweight")),
        (18.5, (1, "Normal")),
        (25, (2, "Overweight")),
        (30, (3, "Obese")),
    ],
)
def test_bmi_category_boundaries(bmi, expected):
    assert bmi_category(bmi) == expected


def test_goal_adjustment_stays_in_range():
    assert adjust_for_goal(2000, WeightGoal.weight_gain) == 2500
    assert adjust_for_goal(2000, WeightGoal.weight_loss) == 1500
    assert adjust_for_goal(900, WeightGoal.weight_loss) == 800
    assert adjust_for_goal(5900, WeightGoal.weight_gain) == 6000


def test_predict_calories_is_unchanged():
    """Guards the saved model and its feature order."""
    body = client.post("/predict-calories", json=PROFILE).json()
    assert body["calories"] == pytest.approx(2376.24, abs=0.01)
    assert body["bmi_category"] == "Normal"


def test_meal_plan_has_every_meal_near_its_target():
    body = client.post("/predict_and_recommend", json=PROFILE).json()
    shares = {"Breakfast": 0.227, "Lunch": 0.409, "Dinner": 0.273, "Snack": 0.091}
    assert set(body["meal_plan"]) == set(shares)
    for meal, items in body["meal_plan"].items():
        assert len(items) == 1
        target = body["predicted_calories"] * shares[meal]
        assert items[0]["Meal_type"] == meal
        assert items[0]["Calories"] == pytest.approx(target, rel=0.15)


@pytest.mark.parametrize(
    "diet, column",
    [
        (DietaryPreference.vegan, "is_vegan"),
        (DietaryPreference.vegetarian, "is_vegetarian"),
    ],
)
def test_diet_is_respected(diet, column):
    foods = recommender.foods
    allowed = set(foods[foods[column]]["Food_name"])
    for _ in range(50):
        [food] = recommender.pick_food(400, MealType.lunch, diet)
        assert food["Food_name"] in allowed


def test_foods_left_out_of_meal_plans_are_never_picked():
    foods = recommender.foods
    assert not foods.loc[foods["Food_name"] == "Singapore Sling", "in_meal_plans"].any()

    only_excluded = foods.assign(in_meal_plans=False)
    picker = Recommender(only_excluded, scaler=None, knn=None)
    assert picker.pick_food(400, MealType.lunch, DietaryPreference.normal) == []


def test_every_vegan_food_is_also_vegetarian():
    foods = recommender.foods
    assert foods.loc[foods["is_vegan"], "is_vegetarian"].all()


@pytest.mark.parametrize(
    "name, vegan, vegetarian",
    [
        ("Steak with roasted vegetables", False, False),
        ("Greek yogurt with fruit", False, True),
        ("Banana", True, True),
        ("Capati", True, True),
    ],
)
def test_corrected_diet_labels(name, vegan, vegetarian):
    food = recommender.find_food(name)
    assert (food["is_vegan"], food["is_vegetarian"]) == (vegan, vegetarian)


def test_local_food_is_preferred():
    for _ in range(50):
        [food] = recommender.pick_food(
            400, MealType.lunch, DietaryPreference.normal, prefer_local=True
        )
        assert food["Food_type"] == "Local"


def test_no_match_returns_no_food():
    assert recommender.pick_food(1e6, MealType.lunch, DietaryPreference.normal) == []


def test_similar_foods_use_the_scale_the_model_was_trained_on():
    food = recommender.foods.iloc[0]
    body = client.post(
        "/recommend-meals",
        json={
            "calories": food["Calories"],
            "protein": food["Protein"],
            "carbohydrates": food["Carbohydrates"],
            "fats": food["Fats"],
            "is_vegan": bool(food["is_vegan"]),
            "is_vegetarian": bool(food["is_vegetarian"]),
            "meal_type": food["Meal_type"],
        },
    ).json()
    assert len(body["recommendations"]) == 5
    assert body["recommendations"][0]["distance"] == pytest.approx(0, abs=1e-6)


def test_similar_foods_exclude_the_food_itself():
    name = recommender.foods.iloc[0]["Food_name"]
    body = client.post("/recommend-meals", json={"food_name": name, "top_n": 3}).json()
    assert len(body["recommendations"]) == 3
    assert name not in {food["food_name"] for food in body["recommendations"]}


def test_unknown_food_returns_404():
    assert client.post("/recommend-meals", json={"food_name": "nope"}).status_code == 404


@pytest.mark.parametrize(
    "path, body",
    [
        ("/predict-calories", {**PROFILE, "age": 0}),
        ("/predict-calories", {**PROFILE, "gender": "unknown"}),
        ("/predict_and_recommend", {**PROFILE, "weight_goal": "bulk"}),
        ("/recommend-meals", {"calories": 300}),
    ],
)
def test_invalid_input_is_rejected(path, body):
    assert client.post(path, json=body).status_code == 422
