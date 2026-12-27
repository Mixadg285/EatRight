"""Loads the food catalog and the trained models from disk."""

from pathlib import Path

import joblib
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"
CATALOG_PATH = BASE_DIR / "dataset" / "combined_food.csv"

MACROS = ["Calories", "Protein", "Carbohydrates", "Fats"]


def load_model(name: str):
    return joblib.load(MODEL_DIR / f"{name}.joblib")


def load_food_catalog(path: Path = CATALOG_PATH) -> pd.DataFrame:
    """Read the catalog. Row order matters: the KNN model refers to rows by position."""
    foods = pd.read_csv(path)
    for column in ("Food_name", "Food_type"):
        foods[column] = foods[column].astype(str).str.strip()
    foods["Meal_type"] = foods["Meal_type"].astype(str).str.strip().str.title()
    for column in ("is_vegan", "is_vegetarian", "in_meal_plans"):
        foods[column] = foods[column].astype(str).str.strip().str.lower() == "true"
    foods[MACROS] = foods[MACROS].apply(pd.to_numeric, errors="coerce")
    return foods.dropna(subset=MACROS).reset_index(drop=True)
