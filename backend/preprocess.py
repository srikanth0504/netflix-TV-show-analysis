"""
Netflix Dataset Preprocessing Module
Handles data loading, cleaning, feature engineering, and analytics computations.
"""

import pandas as pd
import numpy as np
import os
import json

DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "netflix_titles.csv")
PROCESSED_PATH = os.path.join(os.path.dirname(__file__), "data", "netflix_processed.csv")


def load_and_clean():
    """Load raw CSV and perform comprehensive data cleaning."""
    df = pd.read_csv(DATA_PATH)

    # --- Fill missing values ---
    df["director"] = df["director"].fillna("Unknown")
    df["cast"] = df["cast"].fillna("Unknown")
    df["country"] = df["country"].fillna("Unknown")
    df["rating"] = df["rating"].fillna("Not Rated")
    df["date_added"] = df["date_added"].str.strip()
    df["date_added"] = pd.to_datetime(df["date_added"], errors="coerce")

    # --- Feature Engineering ---
    df["year_added"] = df["date_added"].dt.year.astype("Int64")
    df["month_added"] = df["date_added"].dt.month.astype("Int64")
    df["month_name"] = df["date_added"].dt.month_name()

    # Extract primary country (first listed)
    df["primary_country"] = df["country"].apply(
        lambda x: x.split(",")[0].strip() if isinstance(x, str) else "Unknown"
    )

    # Extract genres (listed_in) as list
    df["genres"] = df["listed_in"].apply(
        lambda x: [g.strip() for g in x.split(",")] if isinstance(x, str) else []
    )
    df["primary_genre"] = df["genres"].apply(lambda x: x[0] if len(x) > 0 else "Unknown")

    # Duration parsing
    df["duration_int"] = df["duration"].apply(_parse_duration)
    df["duration_type"] = df["duration"].apply(
        lambda x: "Seasons" if "Season" in str(x) else "Minutes"
    )

    # Clean up ratings that are actually durations (data quality issue)
    invalid_ratings = ["74 min", "84 min", "66 min"]
    df.loc[df["rating"].isin(invalid_ratings), "rating"] = "Not Rated"

    # Save processed file
    df.to_csv(PROCESSED_PATH, index=False)
    return df


def _parse_duration(val):
    """Extract numeric duration from string like '90 min' or '2 Seasons'."""
    if pd.isna(val):
        return 0
    val = str(val)
    parts = val.split()
    try:
        return int(parts[0])
    except (ValueError, IndexError):
        return 0


def get_processed_df():
    """Get the processed dataframe (load from cache if available)."""
    if os.path.exists(PROCESSED_PATH):
        df = pd.read_csv(PROCESSED_PATH)
        df["genres"] = df["genres"].apply(
            lambda x: eval(x) if isinstance(x, str) and x.startswith("[") else []
        )
        return df
    return load_and_clean()


def compute_kpis(df):
    """Compute high-level KPI metrics for the dashboard."""
    total_titles = len(df)
    total_movies = len(df[df["type"] == "Movie"])
    total_shows = len(df[df["type"] == "TV Show"])
    total_countries = df["primary_country"].nunique()
    total_directors = df[df["director"] != "Unknown"]["director"].nunique()
    avg_movie_duration = round(
        df[(df["type"] == "Movie") & (df["duration_type"] == "Minutes")]["duration_int"].mean(), 1
    )
    total_genres = df["primary_genre"].nunique()
    year_range = f"{int(df['release_year'].min())} - {int(df['release_year'].max())}"

    return {
        "totalTitles": int(total_titles),
        "totalMovies": int(total_movies),
        "totalShows": int(total_shows),
        "totalCountries": int(total_countries),
        "totalDirectors": int(total_directors),
        "avgMovieDuration": float(avg_movie_duration) if not np.isnan(avg_movie_duration) else 0,
        "totalGenres": int(total_genres),
        "yearRange": year_range,
    }


def compute_type_distribution(df):
    """Donut/Pie chart: Movies vs TV Shows distribution."""
    counts = df["type"].value_counts()
    return [{"name": k, "value": int(v)} for k, v in counts.items()]


def compute_rating_distribution(df):
    """Bar chart: distribution of content by rating."""
    counts = df["rating"].value_counts().head(12)
    return [{"name": k, "value": int(v)} for k, v in counts.items()]


def compute_yearly_growth(df):
    """Line/Area chart: content added each year."""
    counts = df.dropna(subset=["year_added"]).groupby("year_added")["show_id"].count()
    counts = counts.sort_index()
    data = []
    for year, count in counts.items():
        data.append({"year": int(year), "count": int(count)})
    return data


def compute_yearly_type_growth(df):
    """Stacked bar chart: movies vs shows added per year."""
    grp = df.dropna(subset=["year_added"]).groupby(["year_added", "type"])["show_id"].count().unstack(fill_value=0)
    data = []
    for year in grp.index:
        row = {"year": int(year)}
        for col in grp.columns:
            row[col] = int(grp.loc[year, col])
        data.append(row)
    return data


def compute_top_countries(df, top_n=10):
    """Horizontal bar chart: top countries producing content."""
    counts = df["primary_country"].value_counts().head(top_n)
    return [{"name": k, "value": int(v)} for k, v in counts.items()]


def compute_top_genres(df, top_n=10):
    """Bar chart: most popular genres."""
    all_genres = []
    for g_list in df["genres"]:
        if isinstance(g_list, list):
            all_genres.extend(g_list)
    genre_counts = pd.Series(all_genres).value_counts().head(top_n)
    return [{"name": k, "value": int(v)} for k, v in genre_counts.items()]


def compute_genre_by_type(df, top_n=8):
    """Stacked bar chart: genre distribution by type (Movie vs TV Show)."""
    all_rows = []
    for _, row in df.iterrows():
        if isinstance(row["genres"], list):
            for g in row["genres"]:
                all_rows.append({"genre": g, "type": row["type"]})
    genre_df = pd.DataFrame(all_rows)
    top_genres = genre_df["genre"].value_counts().head(top_n).index.tolist()
    filtered = genre_df[genre_df["genre"].isin(top_genres)]
    pivot = filtered.groupby(["genre", "type"]).size().unstack(fill_value=0)
    data = []
    for genre in pivot.index:
        row = {"genre": genre}
        for col in pivot.columns:
            row[col] = int(pivot.loc[genre, col])
        data.append(row)
    return data


def compute_monthly_pattern(df):
    """Bar chart: content added by month (seasonal pattern)."""
    month_order = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ]
    counts = df.dropna(subset=["month_name"])["month_name"].value_counts()
    data = []
    for m in month_order:
        data.append({"month": m[:3], "count": int(counts.get(m, 0))})
    return data


def compute_duration_distribution(df):
    """Histogram-like: movie duration buckets."""
    movies = df[(df["type"] == "Movie") & (df["duration_type"] == "Minutes")].copy()
    bins = [0, 30, 60, 90, 120, 150, 180, 300]
    labels = ["0-30", "31-60", "61-90", "91-120", "121-150", "151-180", "180+"]
    movies["bucket"] = pd.cut(movies["duration_int"], bins=bins, labels=labels, right=True)
    counts = movies["bucket"].value_counts()
    return [{"range": label, "count": int(counts.get(label, 0))} for label in labels]


def compute_top_directors(df, top_n=10):
    """Bar chart: most prolific directors."""
    directors = df[df["director"] != "Unknown"]["director"].value_counts().head(top_n)
    return [{"name": k, "value": int(v)} for k, v in directors.items()]


def compute_release_year_distribution(df):
    """Area chart: content by original release year."""
    counts = df["release_year"].value_counts().sort_index()
    # Only show from 2000 onwards for clarity
    counts = counts[counts.index >= 2000]
    return [{"year": int(k), "count": int(v)} for k, v in counts.items()]


def get_filter_options(df):
    """Get available filter options for dropdowns."""
    types = sorted(df["type"].unique().tolist())
    ratings = sorted(df["rating"].dropna().unique().tolist())
    years = sorted(df.dropna(subset=["year_added"])["year_added"].astype(int).unique().tolist())
    countries = sorted(df["primary_country"].unique().tolist())
    genres = sorted(set(g for gl in df["genres"] if isinstance(gl, list) for g in gl))
    return {
        "types": types,
        "ratings": ratings,
        "years": years,
        "countries": countries[:50],  # Limit to top 50
        "genres": genres,
    }


def apply_filters(df, filters):
    """Apply user-selected filters to the dataframe."""
    filtered = df.copy()

    if filters.get("type") and filters["type"] != "All":
        filtered = filtered[filtered["type"] == filters["type"]]

    if filters.get("rating") and filters["rating"] != "All":
        filtered = filtered[filtered["rating"] == filters["rating"]]

    if filters.get("year") and filters["year"] != "All":
        filtered = filtered[filtered["year_added"] == int(filters["year"])]

    if filters.get("country") and filters["country"] != "All":
        filtered = filtered[filtered["primary_country"] == filters["country"]]

    if filters.get("genre") and filters["genre"] != "All":
        filtered = filtered[filtered["genres"].apply(
            lambda x: filters["genre"] in x if isinstance(x, list) else False
        )]

    return filtered


if __name__ == "__main__":
    print("Preprocessing Netflix dataset...")
    df = load_and_clean()
    print(f"Processed {len(df)} records.")
    print(f"Columns: {df.columns.tolist()}")
    print(f"KPIs: {json.dumps(compute_kpis(df), indent=2)}")
    print("Done.")
