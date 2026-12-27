"""Add allergen and pork/alcohol tags to the food catalog, based on dish names.

Run once from services/ml-api:  python -m scripts.tag_ingredients

The catalog has no ingredient lists, so the rules lean towards caution: a dish
is tagged when it is usually made with something, not only when its name says
so. A missing tag does not prove that a dish is safe.

After the first run, correct tags by hand in combined_food.csv. The script
refuses to run again, so it never overwrites those corrections.
"""

import csv
import re

from app.catalog import CATALOG_PATH

# Dishes normally seasoned with soy sauce (which contains wheat) and sesame oil.
SOY_SAUCE_DISHES = (
    r"asian|chinese|japanese|korean|vietnamese|chinois|stir.?fr\w*|fried .?rice|teriyaki|hoisin|"
    r"nasi goreng|mee|mee-hoon|kuih-teow|(?:masak )?kicap|lo mein|pad see ew|pad thai|yakisoba|"
    r"udon|soba|gyoza|dumplings?|pot ?stickers?|(?:spring|summer|springtime|egg) ?rolls?|"
    r"springrolls|bibimbap|general tso\S*|orange .*chicken|"
    r"mongolian|sweet.and.sour|egg foo young|moo goo|dan dan|mapo|poke|larb|banh mi|b\?nh m|"
    r"lions head|red-cooked|red-braised|hong shao|adobo|beef and .*broccoli|chicken (?:and|&) broccoli|"
    r"yu xiang|qiezi|braised (?:stuffed )?tofu|braised eggplant|stuffed tofu|lettuce wraps?|"
    r"sticky .*wings|sticky noodles|noodle toss|noodle bowls?|noodle salad|seitan|tofu poke|"
    r"peanut chicken|bok choy|soy roast duck|e-fu|har gow|gai pan|kimchi|soondubu|singapore .*noodles|"
    r"nasi ayam|sesame(?! sweet)|chilli paneer|hawaiian|sticky(?! rice)|asparagus rafts|sweet heat"
)

# Allergen -> what to look for in the dish name.
ALLERGENS = {
    "peanuts": (
        r"thai|mee goreng|"
        r"peanuts?|satay|pad thai|nasi lemak|dan dan|mixed nuts?|nuts?|nutted|trail mix|"
        r"energy bar|protein bar|granola|(?:spring|summer|springtime) ?rolls?|springrolls|"
        r"noodle salad|thai .*salad|banh mi|b\?nh m|chinese chicken salad|kuih-teow bandung|"
        r"mee bandung|mee-hoon bandung"
    ),
    "tree_nuts": (
        r"vegan pancakes|vegan overnight oats|gobhi mussallam|mixed green spring salad|tenders|"
        r"nuts?|nutted|almonds?|cashews?|kaju|walnuts?|pecans?|pistachios?|chestnuts?|hazelnuts?|"
        r"trail mix|granola|energy bar|protein bar|plant-based milk|pesto|korma|kurma|"
        r"tikka masala|butter chicken|vegan cheese|vegan (?:tofu )?lasagna|vegan pizza|laddoo|"
        r"yumballs|biriyani|chinese chicken salad|fat bombs|nasi minyak|"
        r"(?:keto|paleo) .*(?:naan|pizza|roti|rolls|fritters|fried (?:chicken|fish)|puffs|"
        r"meatballs|cakes|spring rolls)|meatballs .*(?:keto|paleo)|fish cakes|parmesan with zucchini"
    ),
    "milk": (
        r"(?:oatmeal|oats|porridge|breakfast bowl|smoothie)(?!.*plantmilk)|popcorn(?! with)|trail mix|masala|dhal|jalfrezi|gobhi|pot roast|garlic shrimp|fried chicken|curry puffs|roll-ups|keto noodles|meatless balls|canap\?s|blackened|roti with|mixed green spring salad|veggie sandwich|green sandwich|"
        r"milk|yogh?urt|cheese|cheesy|paneer|halloumi|butter|cream|creamy|raita|lasagna|pizza|"
        r"parmesan|caesar|pancakes|corn ?bread|naan|(?:mashed|baked) potato(?:es)?|frittata|"
        r"omelet|scrambled eggs|protein (?:powder|shake|bar|smoothie)|energy bar|"
        r"parfait|korma|kurma|tikka masala|tandoori|saag|palak|kofta|scampi|scaloppini|pesto|"
        r"casserole|kugel|burrito|fajitas|tacos?|tostados|mediterranean|chocolate|fritters|"
        r"roti canai|roti telur|borscht|dip|bake|biriyani|nasi minyak|meatballs?|pie|cake|"
        r"kaya|laddoo|dal fry|mulligatawny|vichyssoise|fat bombs|fathead|granola|nom kugel|"
        r"spinach bites|coronation|moosewood\S* .*burgers"
    ),
    "eggs": (
        r"sandwich(?:es)?|chicken and avocado salad|ayam goreng|tenders|meatless balls|protein bar|"
        r"eggs?|telur|omelet|frittata|pancakes|mayo|aioli|caesar|chicken salad|tuna salad|"
        r"tuna-noodle|potato salad|coleslaw|slaw|fried .?rice|fried quinoa|nasi goreng|"
        r"nasi lemak|nasi dagang|mee|kuih-teow|pad thai|pad see ew|lo mein|e-fu|yee mein|"
        r"laksa\S*|noodles?|kugel|kaya|meatballs?|fish cakes|fritters|burgers?|loaf|lasagna|"
        r"corn ?bread|naan|fried chicken|fried fish|parmesan|crispy|crusted|kofta|curry puffs|"
        r"biriyani|bibimbap|banh mi|b\?nh m|chawanmushi|ice cream|cake|bake|pie|fathead|"
        r"flatbread|roti canai|sesame .*chicken|sweet.and.sour|orange .*chicken|general tso\S*|"
        r"almond chicken|dumplings?|spring rolls|springrolls|casserole|pasta|coronation|"
        r"spinach bites|canap\?s|scaloppini"
    ),
    "fish": (
        r"bbq|barbecued?|pot roast|whole30\? sriracha|"
        r"fish|catfish|tuna|salmon|sardines?|halibut|ikan|caesar|nasi (?:lemak|goreng|dagang)|"
        r"sambal|berlada|thai|vietnamese|\S*pho\S*|pad (?:thai|see ew)|laksa\S*|kimchi|"
        r"curry paste|(?:green|red|yellow) (?:coconut )?curry|larb|khing|tom kha|banh mi|b\?nh m|mee|"
        r"mee-hoon|kuih-teow|"
        r"summer rolls|spring rolls|springtime rolls|springrolls|southeast asian|miso|udon|soba|"
        r"japanese|yakisoba|chawanmushi|korean|soondubu|bibimbap|lemongrass|coconut curry|"
        r"river noodles|satay|poke|singapore .*noodles|iridofu"
    ),
    "shellfish": (
        r"shrimp\w*|prawns?|crab|lobster|udang|sotong|squid|scampi|har gow|mee|mee-hoon|"
        r"kuih-teow|nasi (?:lemak|goreng|dagang)|laksa\S*|sambal|berlada|asam|masak lemak|"
        r"kimchi|curry paste|thai|(?:green|red|yellow) (?:coconut )?curry|khing|coconut curry|"
        r"chinese|vietnamese|stir.?fr\w*|lo mein|e-fu|pad (?:thai|see ew)|river noodles|"
        r"moo goo|egg foo young|mongolian|beef and .*broccoli|chicken (?:and|&) broccoli|"
        r"mapo|mushroom and bok choy|lions head|(?:spring|summer|springtime|egg) ?rolls?|"
        r"springrolls|singapore .*noodles|pineapple fried rice|egg flower|soondubu|soybean milk|"
        r"dumplings?|pot ?stickers?|braised stuffed tofu|curry puffs|satay|noodle toss"
    ),
    "soy": (
        r"trail mix|vegan chili|vegan pancakes|vegan overnight oats|vegan .*paneer|bbq|barbecued?|pot roast|buddha bowl|"
        rf"{SOY_SAUCE_DISHES}|tofu|tempeh|soy\w*|edamame|miso|iridofu|satay|thai|vegan cheese|"
        r"vegan burgers?|vegan burger|plant-based milk|protein (?:powder|shake|bar|smoothie)|"
        r"energy bar|gardein|beyond chicken|chocolate|vegetarian chicken|egg drop soup|"
        r"egg flower|vegetarian chili|paneer \(with tofu\)|laksa\S*|glazed|char siu|\S*pho\S*"
    ),
    "gluten": (
        r"thai|scampi|tenders|meatless balls|bbq|barbecued?|pot roast|fried halloumi|deviled eggs|"
        rf"{SOY_SAUCE_DISHES}|bread|toast|sandwich(?:es)?|wraps?|burritos?|tortilla|buns?|"
        r"burgers?|pasta|spaghetti|lasagna|noodles?|roti|naan|capati|pita|crackers|pancakes|"
        r"granola|oats|oatmeal|pizza|flatbread|couscous|bulgur|tabbouleh|cake|cakes|pie|"
        r"pretzel|yee mein|energy bar|protein bar|kugel|casserole|corn ?bread|meatballs?|loaf|"
        r"stew|beer|curry puffs|fritters|fried (?:chicken|fish)|ayam goreng|crispy|crusted|"
        r"parmesan|scaloppini|kaya|hero|canap\?s|fajitas|tacos?|sausage|miso|"
        r"satay|kofta|mulligatawny|laksa\S*|rolls?|popcorn chicken|pockets|bake|spinach bites|"
        r"tostados|egg drop soup|egg flower|almond chicken|glazed|vegetarian chicken|gardein|"
        r"lobster. roll|e-fu|beyond chicken"
    ),
    "sesame": (
        r"buddha bowl|"
        rf"{SOY_SAUCE_DISHES}|sesame|tahini|til laddoo|hummus|buns?|burgers?|seeds|granola|"
        r"energy bar|crackers|trail mix|thai .*(?:chicken|noodles?|salad)|satay|egg drop soup|"
        r"egg flower|tofu salad|pita|edamame|miso|mediterranean|iridofu|sandwich(?:es)? on|"
        r"yumballs"
    ),
}

# Phrases that contain an allergen's name but not the allergen.
NOT_MILK = (
    r"(?:coconut|almond|soybean|soy|plant-based|oat|condensed coconut) milk|coconut yogurt|"
    r"(?:peanut|almond|nut|cashew) butter|(?:vegan|cashew) (?:cheese|cream sauce)|soy paneer"
)
NOT_PEANUT = r"pine nuts|nut.free"
NOT_TREE_NUT = r"nut.free|almond flour free"
NOT_EGG = (
    r'"egg"|eggless|(?:zucchini|rice|soba|udon|kelp|squash|zoodle|sweet potato) noodles?|'
    r"lentil pasta|chickpea pasta"
)
WHEAT_FREE_NOODLES = (
    r"(?:zucchini|rice|kelp|squash|sweet potato) noodles?|spaghetti squash|lentil pasta|"
    r"chickpea pasta"
)
WHEAT_FREE = r"gluten.free|gf|grain.free|paleo|aip|whole ?30\S*"

# Named in the dish, or a standard ingredient of it: rice wine in Chinese cooking,
# mirin or sake in Japanese and Korean cooking, white wine in scampi.
PORK_OR_ALCOHOL = (
    r"pork|bacon|ham|sausage|chorizo|lard|char siu|hong shao|lions head|nom nom paleo|"
    r"mixed green spring salad|wine|riesling|beer|sake|rum|vodka|whisk(?:e)?y|bourbon|"
    r"singapore sling|scampi|scaloppini|teriyaki|chinese|lo mein|moo goo|mongolian|e-fu|"
    r"har gow|chow fun|red-cooked|red-braised|general tso\S*|sesame .*chicken|"
    r"orange chicken|beef and .*broccoli|japanese|yakisoba|udon|iridofu|satoimo|"
    r"chawanmushi|korean|soondubu|beef stew"
)
# Usually made with pork, unless the name mentions another main ingredient.
USUALLY_PORK = (
    r"pot ?stickers?|dumplings?|gyoza|stuffed tofu|qiezi he|egg foo young|mapo|egg rolls?|"
    r"dan dan|yu xiang|singapore .*noodles|meatballs?|banh mi|b\?nh m|vietnamese .*rolls|"
    r"vindaloo|paleo fried rice|roll-ups|bibimbap"
)
NOT_PORK = (
    r"vegan|vegetarian|veggie|edamame|tofu b\?nh m\?|lamb|beef|chicken(?! thigh roll)|turkey|"
    r"shrimp\w*|meatless"
)


def has(pattern: str, name: str) -> bool:
    return re.search(rf"(?<!\w)(?:{pattern})(?!\w)", name) is not None


def find_allergens(food_name: str) -> list[str]:
    name = food_name.lower()
    text = {allergen: name for allergen in ALLERGENS}
    text["peanuts"] = re.sub(NOT_PEANUT, "", name)
    text["tree_nuts"] = re.sub(NOT_TREE_NUT, "", name)
    text["milk"] = re.sub(NOT_MILK, "plantmilk", name)
    text["eggs"] = re.sub(NOT_EGG, "", name)
    text["gluten"] = re.sub(WHEAT_FREE_NOODLES, "", name)

    found = {allergen for allergen, words in ALLERGENS.items() if has(words, text[allergen])}
    if has("vegan", name):
        found -= {"milk", "eggs", "fish", "shellfish"}
    if has(WHEAT_FREE, name):
        found.discard("gluten")
    if has(NOT_TREE_NUT, name):
        found.discard("tree_nuts")
    return [allergen for allergen in ALLERGENS if allergen in found]


def may_have_pork_or_alcohol(food_name: str) -> bool:
    name = food_name.lower()
    return has(PORK_OR_ALCOHOL, name) or (
        has(USUALLY_PORK, name) and not has(NOT_PORK, name)
    )


def main() -> None:
    with open(CATALOG_PATH, encoding="utf-8", newline="") as file:
        foods = list(csv.DictReader(file))
    if "allergens" in foods[0]:
        raise SystemExit("The catalog already has tags. Edit combined_food.csv by hand instead.")

    for food in foods:
        food["allergens"] = ";".join(find_allergens(food["Food_name"]))
        food["pork_or_alcohol"] = str(may_have_pork_or_alcohol(food["Food_name"])).upper()

    with open(CATALOG_PATH, "w", encoding="utf-8", newline="") as file:
        writer = csv.DictWriter(file, foods[0].keys(), lineterminator="\n")
        writer.writeheader()
        writer.writerows(foods)
    print(f"Tagged {len(foods)} foods in {CATALOG_PATH}")


if __name__ == "__main__":
    main()
