"""
Netflix Analytics Dashboard - Flask Backend API
Provides RESTful endpoints for the Vite frontend to consume.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from preprocess import (
    get_processed_df,
    load_and_clean,
    compute_kpis,
    compute_type_distribution,
    compute_rating_distribution,
    compute_yearly_growth,
    compute_yearly_type_growth,
    compute_top_countries,
    compute_top_genres,
    compute_genre_by_type,
    compute_monthly_pattern,
    compute_duration_distribution,
    compute_top_directors,
    compute_release_year_distribution,
    get_filter_options,
    apply_filters,
)

app = Flask(__name__)
CORS(app)

# Pre-load and preprocess on startup
print("Loading and preprocessing Netflix dataset...")
df_master = load_and_clean()
print(f"Dataset ready: {len(df_master)} records loaded.")


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "records": len(df_master)})


@app.route("/api/filters", methods=["GET"])
def filters():
    """Return available filter options."""
    options = get_filter_options(df_master)
    return jsonify(options)


@app.route("/api/dashboard", methods=["POST"])
def dashboard():
    """
    Main dashboard endpoint. Accepts filter parameters and returns
    all chart data + KPIs in a single response for performance.
    """
    filters = request.get_json() or {}
    df = apply_filters(df_master, filters)

    if len(df) == 0:
        return jsonify({"error": "No data matches the selected filters.", "kpis": {}, "charts": {}})

    response = {
        "kpis": compute_kpis(df),
        "charts": {
            "typeDistribution": compute_type_distribution(df),
            "ratingDistribution": compute_rating_distribution(df),
            "yearlyGrowth": compute_yearly_growth(df),
            "yearlyTypeGrowth": compute_yearly_type_growth(df),
            "topCountries": compute_top_countries(df),
            "topGenres": compute_top_genres(df),
            "genreByType": compute_genre_by_type(df),
            "monthlyPattern": compute_monthly_pattern(df),
            "durationDistribution": compute_duration_distribution(df),
            "topDirectors": compute_top_directors(df),
            "releaseYearDistribution": compute_release_year_distribution(df),
        },
        "recordCount": len(df),
    }
    return jsonify(response)


if __name__ == "__main__":
    app.run(debug=True, port=5001)
