"""Body metrics and the daily calorie prediction."""

import pandas as pd

from .schemas import ActivityLevel, CaloriesRequest, DietaryPreference, Gender, WeightGoal

# (upper BMI limit, label). The position is also the value the model was trained on.
BMI_CATEGORIES = [
    (18.5, "Underweight"),
    (25, "Normal"),
    (30, "Overweight"),
    (float("inf"), "Obese"),
]

ACTIVITY_CODES = {level: code for code, level in enumerate(ActivityLevel)}
DIET_CODES = {diet: code for code, diet in enumerate(DietaryPreference)}

GOAL_ADJUSTMENT_KCAL = {
    WeightGoal.weight_gain: 500,
    WeightGoal.weight_loss: -500,
    WeightGoal.maintain: 0,
}
MIN_DAILY_KCAL = 800.0
MAX_DAILY_KCAL = 6000.0


def compute_bmi(weight_kg: float, height_cm: float) -> float:
    height_m = height_cm / 100
    return weight_kg / (height_m * height_m)


def bmi_category(bmi: float) -> tuple[int, str]:
    """Return the category's model code and its label."""
    for code, (limit, label) in enumerate(BMI_CATEGORIES):
        if bmi < limit:
            return code, label
    raise ValueError(f"Invalid BMI: {bmi}")


def compute_bmr(age: int, gender: Gender, height_cm: float, weight_kg: float) -> float:
    """Basal metabolic rate, using the revised Harris-Benedict equation."""
    if gender == Gender.male:
        return 88.362 + 13.397 * weight_kg + 4.799 * height_cm - 5.677 * age
    return 447.593 + 9.247 * weight_kg + 3.098 * height_cm - 4.330 * age


def predict_daily_calories(model, person: CaloriesRequest) -> float:
    bmi = compute_bmi(person.weight_kg, person.height_cm)
    features = pd.DataFrame(
        [
            {
                "Age": person.age,
                "Gender": int(person.gender == Gender.male),
                "Height": person.height_cm,
                "Weight": person.weight_kg,
                "Activity Level": ACTIVITY_CODES[person.activity_level],
                "Dietary Preference": DIET_CODES[person.dietary_preference],
                "BMI": bmi,
                "BMI Category": bmi_category(bmi)[0],
                "BMR": compute_bmr(
                    person.age, person.gender, person.height_cm, person.weight_kg
                ),
            }
        ]
    )
    return float(model.predict(features)[0])


def adjust_for_goal(calories: float, goal: WeightGoal) -> float:
    """Apply the weight goal and keep the target in a plausible range."""
    adjusted = calories + GOAL_ADJUSTMENT_KCAL[goal]
    return max(MIN_DAILY_KCAL, min(adjusted, MAX_DAILY_KCAL))
