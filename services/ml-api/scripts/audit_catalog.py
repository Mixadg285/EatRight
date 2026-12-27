"""Find suspicious entries in the food catalog and write them to a review list.

Run from services/ml-api:  python -m scripts.audit_catalog

The catalog itself is never changed. Foods to leave out of meal plans are marked
there with in_meal_plans=FALSE. Dish names are matched against word lists,
so a clean result does not prove that a dish suits a diet.
"""

import re

import pandas as pd

from app.catalog import BASE_DIR, load_food_catalog

REVIEW_PATH = BASE_DIR / "dataset" / "review" / "catalog_review.csv"

# "certain": the name itself contradicts the label.
# "check": the dish is usually made with something that breaks the label.
CERTAIN, CHECK = "certain", "check"

MEAT_OR_FISH = (
    r"chicken|beef|steak|lamb|mutton|pork|bacon|ham|turkey|duck|bison|sausage|hens?|cockerel|"
    r"pot roast|fish|tuna|salmon|sardines?|halibut|shrimps?|prawns?|squid|crab|gai pan|har gow|"
    r"ayam|daging|ikan|udang|sotong|kambing"
)
USUALLY_MEAT_OR_FISH = (
    r"kimchi|soondubu|chorizo|wings|pot ?stickers|dumplings: those|egg drop soup|egg foo young|"
    r"kofta|qiezi he|curry puffs|pho|vindaloo|mulligatawny|stuffed tofu|chawanmushi|lo mein|"
    r"pad thai|pad see ew|phat phrik khing|(?:mee|mee-hoon|kuih-teow) goreng|red curry|"
    r"spring rolls \(paleo\)|biriyani|roti with curried filling|satay noodle|parmesan|"
    r"tom kha|pineapple fried rice|paleo fried rice|soybean milk soup|keto low carb curry"
)
EGG_DAIRY_OR_HONEY = (
    r"eggs?|frittata|yogurt|cottage cheese|cheese|paneer|halloumi|honey|milk tea|butter chicken"
)
USUALLY_EGG_OR_DAIRY = (
    r"naan|lasagna|pancakes|protein (?:powder|shake|bar|smoothie)|ice cream|raita|aioli|"
    r"omelet|pesto|green bean casserole|kugel|bibimbap|"
    r"kohlrabi fritters|tofu b\?nh"
)
# Marked "not vegetarian", although nothing in the name is meat or fish.
LIKELY_VEGAN = (
    r"black bean (?:burgers?|soup|salad|and sweet potato burrito)|bean burgers?|bean burrito|"
    r"overnight oats|quinoa porridge|toast with avocado|tempeh|hummus|almonds?|almond butter|"
    r"banana|popcorn|trail mix|pasta with marinara sauce|portobello meatless balls"
)
LIKELY_VEGETARIAN = r"protein (?:powder|shake|bar|smoothie)|energy bar|vegetarian chicken"
# Phrases that contain a listed word but describe a plant-based food.
PLANT_BASED = (
    r'"chicken"|"egg"|eggless|vegan cheese|cashew cheese|coconut yogurt|soy paneer|'
    r"vegan pesto|tofu lasagna"
)
NOT_A_MEAL = (
    r"singapore sling|rhubarb blush|ketchup|sriracha mayo|whole30\? sriracha|curry paste|"
    r"orange vinaigrette|dipping sauce for|chutney$|avocado garlic chutney|pumpkin chutney|"
    r"golden milk tea|curry dip|raita \(indian"
)
ALCOHOL = r"singapore sling|beer|wine|riesling|sake|rum|vodka|whisk(?:e)?y"

CALORIE_CHECK = 0.20
CALORIE_CERTAIN = 0.50
MAX_MEAL_KCAL = 1200


def has(pattern: str, name: str) -> bool:
    return re.search(rf"(?<!\w)(?:{pattern})(?!\w)", name) is not None


def diet_issue(food: pd.Series):
    """Return (confidence, vegan, vegetarian, reason), or None if nothing stands out."""
    raw = food["Food_name"].lower()
    name = re.sub(PLANT_BASED, "", raw)
    says_vegan = has("vegan", raw)
    says_vegetarian = has("vegetarian(?:'s)?", raw)

    if says_vegan and not food["is_vegan"]:
        return CERTAIN, True, True, "Name says vegan, label says no"
    if food["is_vegan"] and not food["is_vegetarian"]:
        return CERTAIN, True, True, "Marked vegan but not vegetarian"
    if says_vegan:
        return None
    if not food["is_vegetarian"]:
        if not has(MEAT_OR_FISH, name) or says_vegetarian:
            if has(LIKELY_VEGETARIAN, raw):
                return CHECK, False, True, "Marked not vegetarian, but no meat or fish in the name"
            if has(LIKELY_VEGAN, name):
                return CHECK, True, True, "Marked not vegetarian, but no meat or fish in the name"
        return None

    if not says_vegetarian:
        if has(MEAT_OR_FISH, name):
            return CERTAIN, False, False, "Name contains meat or fish"
        if has(USUALLY_MEAT_OR_FISH, name):
            return CHECK, False, False, "Usually made with meat, fish or their sauce or stock"

    if food["is_vegan"]:
        if has(EGG_DAIRY_OR_HONEY, name) and not has("tofu omelet", name):
            return CERTAIN, False, True, "Name contains egg, dairy or honey"
        if has(USUALLY_EGG_OR_DAIRY, name):
            return CHECK, False, True, "Usually made with egg or dairy"
    return None


def calorie_issue(food: pd.Series):
    """Return (confidence, reason), or None if calories and macros agree."""
    expected = food["kcal_from_macros"]
    gap = abs(food["Calories"] - expected) / expected if expected else 0
    if gap > CALORIE_CHECK:
        return (
            CERTAIN if gap > CALORIE_CERTAIN else CHECK,
            f"Calories differ from macros by {gap:.0%}",
        )
    if food["Calories"] > MAX_MEAL_KCAL:
        return CHECK, "Very large portion, possibly a whole recipe"
    return None


def audit(foods: pd.DataFrame) -> pd.DataFrame:
    foods = foods.copy()
    foods["kcal_from_macros"] = (
        4 * foods["Protein"] + 4 * foods["Carbohydrates"] + 9 * foods["Fats"]
    ).round()
    key = foods["Food_name"].str.lower()
    spread = foods.groupby(key)["Calories"].transform(lambda kcal: kcal.max() / kcal.min())

    rows = []
    for index, food in foods.iterrows():
        base = {
            "csv_line": index + 2,  # line 1 is the header
            "food_name": food["Food_name"],
            "food_type": food["Food_type"],
            "meal_type": food["Meal_type"],
        }

        def add(issue, confidence, reason, suggestion, **extra):
            rows.append(
                {
                    **base,
                    "issue": issue,
                    "confidence": confidence,
                    "reason": reason,
                    "suggestion": suggestion,
                    **extra,
                }
            )

        if diet := diet_issue(food):
            confidence, vegan, vegetarian, reason = diet
            add(
                "diet_label",
                confidence,
                reason,
                f"vegan={vegan}, vegetarian={vegetarian}",
                current=f"vegan={food['is_vegan']}, vegetarian={food['is_vegetarian']}",
            )
        if calories := calorie_issue(food):
            confidence, reason = calories
            add(
                "calories",
                confidence,
                reason,
                "leave out of meal plans until checked against a source",
                current=f"{food['Calories']:g} kcal",
                kcal_from_macros=food["kcal_from_macros"],
                protein=food["Protein"],
                carbohydrates=food["Carbohydrates"],
                fats=food["Fats"],
            )
        if spread[index] > 1.5:
            add(
                "duplicate",
                CHECK,
                "Same name appears with very different calories",
                "keep one entry",
                current=f"{food['Calories']:g} kcal",
            )
        name = food["Food_name"].lower()
        if has(ALCOHOL, name):
            add("alcohol", CHECK, "Name mentions alcohol", "leave out of meal plans")
        if has(NOT_A_MEAL, name):
            add("not_a_meal", CHECK, "Drink, sauce or condiment", "leave out of meal plans")

    review = pd.DataFrame(rows)
    order = ["diet_label", "alcohol", "not_a_meal", "calories", "duplicate"]
    review["issue"] = pd.Categorical(review["issue"], order)
    review["confidence"] = pd.Categorical(review["confidence"], [CERTAIN, CHECK])
    review = review.sort_values(["issue", "confidence", "reason", "food_name", "csv_line"])
    review["your_decision"] = ""
    return review[
        [
            "issue",
            "confidence",
            "food_name",
            "current",
            "suggestion",
            "your_decision",
            "reason",
            "kcal_from_macros",
            "protein",
            "carbohydrates",
            "fats",
            "food_type",
            "meal_type",
            "csv_line",
        ]
    ]


def main() -> None:
    foods = load_food_catalog()
    review = audit(foods)
    REVIEW_PATH.parent.mkdir(parents=True, exist_ok=True)
    # "x" mode: never overwrite decisions someone has already filled in.
    with open(REVIEW_PATH, "x", encoding="utf-8-sig", newline="") as file:
        review.to_csv(file, index=False)

    print(review.groupby(["issue", "confidence"], observed=True).size().to_string())
    print(f"\n{review['csv_line'].nunique()} of {len(foods)} foods need a look: {REVIEW_PATH}")


if __name__ == "__main__":
    main()
