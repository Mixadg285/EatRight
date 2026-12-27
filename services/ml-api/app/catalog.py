"""Loads the food catalog and the trained models from disk."""

from pathlib import Path

import joblib
import pandas as pd

from .schemas import Allergen

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"
CATALOG_PATH = BASE_DIR / "dataset" / "combined_food.csv"

FLAGS = ["is_vegan", "is_vegetarian", "in_meal_plans", "pork_or_alcohol"]
MACROS = ["Calories", "Protein", "Carbohydrates", "Fats"]


def load_model(name: str):
    return joblib.load(MODEL_DIR / f"{name}.joblib")


def parse_allergens(text: str) -> frozenset[Allergen]:
    """Turn "milk;eggs" into a set. A misspelled one raises, so it cannot go unnoticed."""
    return frozenset(Allergen(name.strip()) for name in text.split(";") if name.strip())


def load_food_catalog(path: Path = CATALOG_PATH) -> pd.DataFrame:
    """Read the catalog. Row order matters: the KNN model refers to rows by position."""
    foods = pd.read_csv(path)
    for column in ("Food_name", "Food_type"):
        foods[column] = foods[column].astype(str).str.strip()
    foods["Meal_type"] = foods["Meal_type"].astype(str).str.strip().str.title()
    for column in FLAGS:
        foods[column] = foods[column].astype(str).str.strip().str.lower() == "true"
    foods["allergens"] = foods["allergens"].fillna("").map(parse_allergens)
    foods[MACROS] = foods[MACROS].apply(pd.to_numeric, errors="coerce")
    return foods.dropna(subset=MACROS).reset_index(drop=True)
