"""Body metrics and the daily calorie estimate."""

from .schemas import ActivityLevel, CaloriesRequest, Gender, WeightGoal

# (upper BMI limit, label)
BMI_CATEGORIES = [
    (18.5, "Underweight"),
    (25, "Normal"),
    (30, "Overweight"),
    (float("inf"), "Obese"),
]

# Standard multipliers from resting to total daily energy use.
ACTIVITY_MULTIPLIERS = {
    ActivityLevel.sedentary: 1.2,
    ActivityLevel.lightly_active: 1.375,
    ActivityLevel.moderate: 1.55,
    ActivityLevel.active: 1.725,
    ActivityLevel.very_active: 1.9,
}

GOAL_ADJUSTMENT_KCAL = {
    WeightGoal.weight_gain: 500,
    WeightGoal.weight_loss: -500,
    WeightGoal.maintain: 0,
}
# Lower intakes are generally advised only under medical supervision.
MIN_DAILY_KCAL = 1200.0
MAX_DAILY_KCAL = 6000.0


def compute_bmi(weight_kg: float, height_cm: float) -> float:
    height_m = height_cm / 100
    return weight_kg / (height_m * height_m)


def bmi_category(bmi: float) -> str:
    for limit, label in BMI_CATEGORIES:
        if bmi < limit:
            return label
    raise ValueError(f"Invalid BMI: {bmi}")


def compute_bmr(age: int, gender: Gender, height_cm: float, weight_kg: float) -> float:
    """Basal metabolic rate, using the Mifflin-St Jeor equation."""
    offset = 5 if gender == Gender.male else -161
    return 10 * weight_kg + 6.25 * height_cm - 5 * age + offset


def estimate_daily_calories(person: CaloriesRequest) -> float:
    """Calories that keep the person's weight stable.

    A formula replaced the original random forest here. notebooks/calorie_model.ipynb
    compares the two.
    """
    bmr = compute_bmr(person.age, person.gender, person.height_cm, person.weight_kg)
    return bmr * ACTIVITY_MULTIPLIERS[person.activity_level]


def adjust_for_goal(calories: float, goal: WeightGoal) -> float:
    """Apply the weight goal and keep the target in a plausible range."""
    adjusted = calories + GOAL_ADJUSTMENT_KCAL[goal]
    return max(MIN_DAILY_KCAL, min(adjusted, MAX_DAILY_KCAL))
