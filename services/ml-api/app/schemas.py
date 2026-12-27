"""Request and response models for the API."""

from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, model_validator


class Gender(str, Enum):
    male = "male"
    female = "female"


class ActivityLevel(str, Enum):
    sedentary = "sedentary"
    lightly_active = "lightly_active"
    moderate = "moderate"
    active = "active"
    very_active = "very_active"


class DietaryPreference(str, Enum):
    normal = "Normal"
    vegetarian = "vegetarian"
    vegan = "vegan"
    pescatarian = "pescatarian"


class Allergen(str, Enum):
    peanuts = "peanuts"
    tree_nuts = "tree_nuts"
    milk = "milk"
    eggs = "eggs"
    fish = "fish"
    shellfish = "shellfish"
    soy = "soy"
    gluten = "gluten"
    sesame = "sesame"


class WeightGoal(str, Enum):
    weight_gain = "weight_gain"
    weight_loss = "weight_loss"
    maintain = "maintain"


class MealType(str, Enum):
    breakfast = "Breakfast"
    lunch = "Lunch"
    dinner = "Dinner"
    snack = "Snack"
    general = "General"


class CaloriesRequest(BaseModel):
    age: int = Field(..., ge=1)
    gender: Gender
    height_cm: float = Field(..., gt=0)
    weight_kg: float = Field(..., gt=0)
    activity_level: ActivityLevel
    dietary_preference: DietaryPreference


class UserProfile(CaloriesRequest):
    weight_goal: WeightGoal = WeightGoal.maintain
    prefer_local_food: bool = False
    allergies: set[Allergen] = Field(default_factory=set)
    # No pork or alcohol. The catalog does not say how meat was slaughtered.
    halal_only: bool = False


class MealRecommendationRequest(BaseModel):
    food_name: Optional[str] = None
    calories: Optional[float] = Field(None, ge=0)
    protein: Optional[float] = Field(None, ge=0)
    carbohydrates: Optional[float] = Field(None, ge=0)
    fats: Optional[float] = Field(None, ge=0)
    is_vegan: bool = False
    is_vegetarian: bool = False
    meal_type: MealType = MealType.general
    prefer_local_food: bool = False
    top_n: int = Field(5, ge=1, le=20)

    @model_validator(mode="after")
    def require_food_or_macros(self) -> "MealRecommendationRequest":
        macros = (self.calories, self.protein, self.carbohydrates, self.fats)
        if not self.food_name and any(value is None for value in macros):
            raise ValueError(
                "Provide either food_name or all of calories, protein, carbohydrates, and fats."
            )
        return self


class PredictionResponse(BaseModel):
    calories: float
    bmi: float
    bmi_category: str
    bmr: float
    activity_level: ActivityLevel
    dietary_preference: DietaryPreference


class MealItem(BaseModel):
    Food_name: str
    Calories: float
    Protein: float
    Carbohydrates: float
    Fats: float
    Meal_type: str
    Food_type: str


class MealPlanResponse(BaseModel):
    predicted_calories: float
    meal_plan: dict[str, list[MealItem]]
