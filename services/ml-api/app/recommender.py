"""Chooses foods for a meal plan and finds foods similar to a given one."""

from typing import Collection, Optional

import numpy as np
import pandas as pd

from .catalog import MACROS
from .schemas import Allergen, DietaryPreference, MealRecommendationRequest, MealType

# Share of the daily calories given to each meal.
MEAL_SHARES = {
    MealType.breakfast: 0.227,
    MealType.lunch: 0.409,
    MealType.dinner: 0.273,
    MealType.snack: 0.091,
}
# Try the closest foods first, and look further only if nothing fits.
CALORIE_TOLERANCES = (0.15, 0.25)

# One-hot meal columns, in the order the KNN model was trained on.
KNN_MEAL_ORDER = [
    MealType.breakfast,
    MealType.dinner,
    MealType.general,
    MealType.lunch,
    MealType.snack,
]


class Recommender:
    def __init__(self, foods: pd.DataFrame, scaler, knn):
        self.foods = foods
        self.scaler = scaler
        self.knn = knn

    def build_meal_plan(
        self,
        daily_calories: float,
        diet: DietaryPreference,
        prefer_local: bool,
        allergies: Collection[Allergen] = (),
        halal_only: bool = False,
    ) -> dict[str, list[dict]]:
        return {
            meal.value: self.pick_food(
                daily_calories * share, meal, diet, prefer_local, allergies, halal_only
            )
            for meal, share in MEAL_SHARES.items()
        }

    def pick_food(
        self,
        target_calories: float,
        meal: MealType,
        diet: DietaryPreference,
        prefer_local: bool = False,
        allergies: Collection[Allergen] = (),
        halal_only: bool = False,
    ) -> list[dict]:
        """Pick one food near the calorie target, favouring the closest ones.

        The result is a list, which is empty when nothing matches. Diet, allergy
        and halal limits are never relaxed to fill a meal.
        """
        foods = self.foods
        allowed = foods["in_meal_plans"] & (foods["Meal_type"] == meal.value)
        if diet == DietaryPreference.vegan:
            allowed &= foods["is_vegan"]
        elif diet == DietaryPreference.vegetarian:
            allowed &= foods["is_vegetarian"]
        if allergies:
            allowed &= foods["allergens"].map(set(allergies).isdisjoint)
        if halal_only:
            allowed &= ~foods["pork_or_alcohol"]

        for tolerance in CALORIE_TOLERANCES:
            lower = target_calories * (1 - tolerance)
            upper = target_calories * (1 + tolerance)
            matches = foods[allowed & foods["Calories"].between(lower, upper)]
            if not matches.empty:
                break
        else:
            return []

        if prefer_local:
            local = matches[matches["Food_type"] == "Local"]
            if not local.empty:
                matches = local

        chosen = np.random.choice(
            matches.index,
            size=1,
            replace=False,
            p=_closeness_weights(matches["Calories"], target_calories),
        )
        columns = ["Food_name", *MACROS, "Meal_type", "Food_type"]
        return matches.loc[chosen, columns].to_dict("records")

    def find_food(self, name: str) -> Optional[pd.Series]:
        matches = self.foods[self.foods["Food_name"].str.lower() == name.strip().lower()]
        return None if matches.empty else matches.iloc[0]

    def similar_to_food(self, food: pd.Series, top_n: int, prefer_local: bool) -> list[dict]:
        return self._nearest(
            macros=[food[column] for column in MACROS],
            is_vegan=food["is_vegan"],
            is_vegetarian=food["is_vegetarian"],
            meal=MealType(food["Meal_type"]),
            top_n=top_n,
            prefer_local=prefer_local,
            exclude_name=food["Food_name"],
        )

    def similar_to_macros(
        self, request: MealRecommendationRequest, meal: MealType
    ) -> list[dict]:
        return self._nearest(
            macros=[request.calories, request.protein, request.carbohydrates, request.fats],
            is_vegan=request.is_vegan,
            is_vegetarian=request.is_vegetarian,
            meal=meal,
            top_n=request.top_n,
            prefer_local=request.prefer_local_food,
        )

    def _nearest(
        self,
        macros: list[float],
        is_vegan: bool,
        is_vegetarian: bool,
        meal: MealType,
        top_n: int,
        prefer_local: bool,
        exclude_name: Optional[str] = None,
    ) -> list[dict]:
        # The KNN model was trained on scaled macros, so queries must be scaled too.
        scaled = self.scaler.transform(pd.DataFrame([macros], columns=MACROS))[0]
        meal_flags = [int(meal == option) for option in KNN_MEAL_ORDER]
        query = pd.DataFrame(
            [[*scaled, int(is_vegan), int(is_vegetarian), *meal_flags]],
            columns=self.knn.feature_names_in_,
        )
        distances, positions = self.knn.kneighbors(query, n_neighbors=top_n + 1)

        results = []
        for distance, position in zip(distances[0], positions[0]):
            food = self.foods.iloc[int(position)]
            if exclude_name and food["Food_name"].lower() == exclude_name.lower():
                continue
            results.append(
                {
                    "food_name": food["Food_name"],
                    "calories": float(food["Calories"]),
                    "protein": float(food["Protein"]),
                    "carbohydrates": float(food["Carbohydrates"]),
                    "fats": float(food["Fats"]),
                    "meal_type": food["Meal_type"],
                    "is_vegan": bool(food["is_vegan"]),
                    "is_vegetarian": bool(food["is_vegetarian"]),
                    "food_type": food["Food_type"],
                    "distance": float(distance),
                }
            )
        results = results[:top_n]

        if prefer_local:
            results.sort(key=lambda food: food["food_type"] != "Local")
        return results


def infer_meal_type(calories: float) -> MealType:
    if calories <= 250:
        return MealType.snack
    if calories <= 400:
        return MealType.breakfast
    if calories <= 550:
        return MealType.lunch
    return MealType.dinner


def _closeness_weights(calories: pd.Series, target: float) -> np.ndarray:
    """Probabilities that shrink linearly with distance from the target."""
    distances = (calories - target).abs().to_numpy(dtype=float)
    furthest = distances.max()
    weights = (furthest - distances) / furthest if furthest > 0 else np.ones_like(distances)
    if weights.sum() <= 0:
        weights = np.ones_like(distances)
    return weights / weights.sum()
