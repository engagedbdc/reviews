"""Turn Windsor.ai google_my_business review rows into a review-widget feed.

Usage: python3 make_feed.py STORE_SLUG RAW_ROWS.json OUTPUT.json
RAW_ROWS.json is a JSON list of rows with fields account_name, review_create_time,
review_star_rating, review_reviewer, review_comment, review_reply_comment.
Rows whose account_name contains "Service" are tagged as service-department reviews.
"""
import datetime, json, re, sys

STORES = {
    "walnut-creek-honda": {"name": "Walnut Creek Honda", "serviceTab": "Service department",
                           "serviceLabel": "Google review · Service department"},
    "oakland-acura": {"name": "Oakland Acura", "serviceTab": "Service & parts",
                      "serviceLabel": "Google review · Service & parts"},
    "oakland-kia": {"name": "Oakland Kia", "serviceTab": "Service & parts",
                    "serviceLabel": "Google review · Service & parts"},
}
STARS = {"ONE": 1, "TWO": 2, "THREE": 3, "FOUR": 4, "FIVE": 5}


def clean(text):
    text = (text or "").replace("&amp;", "&").strip()
    m = re.search(r"\(Translated by Google\)\s*(.*?)\s*\(Original\)", text, re.S)
    return m.group(1).strip() if m else text


def short_name(name):
    name = (name or "Google user").replace("&amp;", "&").strip()
    parts = name.split()
    if len(parts) >= 2 and parts[-1][:1].isalpha():
        return parts[0][:1].upper() + parts[0][1:] + " " + parts[-1][0].upper() + "."
    return name[:1].upper() + name[1:]


def pacific_date(ts):
    t = datetime.datetime.fromisoformat(ts.replace("Z", "+00:00")) - datetime.timedelta(hours=8)
    return t.strftime("%Y-%m-%d")


def main(slug, raw_path, out_path):
    rows = json.load(open(raw_path))
    if isinstance(rows, dict):
        rows = rows.get("data", [])
    reviews = []
    for r in rows:
        text = clean(r.get("review_comment"))
        if not text:
            continue
        reviews.append({
            "n": short_name(r.get("review_reviewer")),
            "d": pacific_date(r["review_create_time"]),
            "s": STARS.get(r.get("review_star_rating"), 5),
            "p": "Service" if "Service" in (r.get("account_name") or "") else "Dealership",
            "t": text,
            "r": clean(r.get("review_reply_comment")),
        })
    reviews.sort(key=lambda x: x["d"], reverse=True)
    feed = {"updated": datetime.date.today().isoformat(), "store": STORES[slug], "reviews": reviews}
    json.dump(feed, open(out_path, "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"{slug}: {len(reviews)} written reviews -> {out_path}")


if __name__ == "__main__":
    main(*sys.argv[1:4])
